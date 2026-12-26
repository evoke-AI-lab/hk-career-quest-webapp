"""Cross-check the reviewed VTC statistics in both languages and in the dated PDFs.

Use an external cache. Changes to public pages must not silently change this edition.
"""

import argparse
from collections import defaultdict
from datetime import date
from decimal import Decimal, ROUND_HALF_UP
from functools import lru_cache
from pathlib import Path
import csv
import hashlib
import json
import re
import subprocess
import time

from lxml import html
from hk import HERE, require

SURVEYS = json.loads((HERE / "surveys.json").read_text())
BASE = "https://manpower-survey.vtc.edu.hk"


def tidy(value):
    return " ".join(value.split())


def fetch(path, url, allow):
    if not path.is_file() and allow:
        path.parent.mkdir(exist_ok=True, parents=True)
        time.sleep(0.8)
        temp = path.with_suffix(path.suffix + ".part")
        subprocess.run(
            [
                "curl",
                "-fsSL",
                "--retry",
                "2",
                "--max-time",
                "120",
                "--proto",
                "=https",
                url,
                "-o",
                str(temp),
            ],
            check=True,
        )
        temp.replace(path)
    require(path.is_file(), f"Missing {path}. Check --fetch or restore the correct edition.")
    return path


@lru_cache(None)
def page_rows(root, sector, page, lang, allow):
    suffix = "" if page == "1" else "/page" + page
    fname = sector + ("" if page == "1" else "-" + page) + ".html"
    url = BASE + ("/tc" if lang == "tc" else "") + "/industry/" + sector + "/jobs" + suffix
    source = fetch(root / "vtc" / (lang + "-" + fname), url, allow).read_text()
    dom = html.fromstring(source)
    charts = {}
    # Read only public aggregate job charts, joined on the displayed job's identifier.
    for match in re.finditer(
        r"\$\('#job_bar_chart-oid-(\d+)'\)\[0\]\.mpis_E_Chart.*?label:\s*\[(.*?)\].*?\bdata:\s*\[(.*?)\]",
        source,
        re.S,
    ):
        code, labels, numbers = match.groups()
        charts[code] = (re.findall("'([^']+)'", labels), json.loads("[" + numbers + "]"))
    items = {}
    for box in dom.xpath('//div[contains(@class,"result-blk js-select")]'):
        (code,) = box.xpath(".//input/@value")
        name = tidy("".join(box.xpath('.//p[contains(@class,"result-blk__title")]')[0].itertext()))
        headers = [
            tidy("".join(t.itertext())) for t in box.xpath('.//*[contains(@class,"item-count__header")]')
        ]
        if lang == "en" and headers:
            require(
                headers[0] in ("Employees", "Full-time Employees", "Practitioners", "HK employees")
                and "Vacanc" in headers[1],
                headers,
            )
        sub = level = ""
        for row in box.xpath('.//li[contains(@class,"introd-list__itm")]'):
            cells = [tidy("".join(t.itertext())) for t in row.xpath("./p")]
            if len(cells) == 2 and cells[0] in ("Sector", "行業", "Job Category", "技能類別"):
                sub = cells[1]
            if len(cells) == 2 and cells[0] in ("Job Level", "Job level", "技能等級", "職級"):
                level = cells[1]
        values = box.xpath(".//*[@data-counter-end]/@data-counter-end")
        notes = [
            tidy("".join(x.itertext())) for x in box.xpath('.//*[contains(@class,"item-count__remark")]')
        ]
        (rate,) = [
            n
            for s in notes
            if ("acancy" in s or "空缺率" in s)
            for n in re.findall(r"(\d+(?:\.\d+)?)\s*%", s)
        ]
        items[code] = (
            name,
            sub,
            values[:2],
            charts.get(code),
            headers[:2],
            level,
            rate,
            headers[2:],
            values[2:],
        )
    return items


@lru_cache(None)
def pdf_text(root, sector, allow):
    survey = SURVEYS[sector]
    pdf = fetch(root / "vtcreport" / (survey["ref"] + ".pdf"), survey["report"], allow)
    require(hashlib.sha256(pdf.read_bytes()).hexdigest() == survey["sha256"], survey["report"])
    text = subprocess.run(
        ["pdftotext", "-layout", str(pdf), "-"], capture_output=True, check=True
    ).stdout.decode()
    ref = date.fromisoformat(survey["date"])
    require(ref.strftime("%-d %B %Y") in tidy(text), (sector, "survey reference date"))
    return text


@lru_cache(None)
def pdf_rows(root, sector, allow, tc=False):
    s = SURVEYS[sector]
    if tc and s["report"] != s["reportTc"]:
        p = fetch(root / "vtcreport" / (s["ref"] + "tc.pdf"), s["reportTc"], allow)
        require(hashlib.sha256(p.read_bytes()).hexdigest() == s["shaTc"], s["reportTc"])
        text = subprocess.run(
            ["pdftotext", "-layout", str(p), "-"], capture_output=True, check=True
        ).stdout.decode()
    else:
        text = pdf_text(root, sector, allow)
    # The reports print ascending or descending pay bands. Keep the entire vector, including zeroes.
    rows = defaultdict(set)
    for page, contents in enumerate(text.split("\f"), 1):
        for line in contents.splitlines():
            if "%" not in line:
                continue
            line = re.sub(r"(?<=\d)[ ,](?=\d{3}(?!\d))", "", line)
            cells = tuple(float(v) for v in re.findall(r"(\d+(?:\.\d+)?)\s*%", line))
            if len(cells) < 5:
                continue
            for headcount in re.findall(r"(?<![.\d])\d+(?![\d.%])", line):
                rows[headcount, cells].add(page)
                rows[headcount, cells[::-1]].add(page)
    return rows


# VTC Building, Civil Engineering & Built Environment 2025, Appendix 7.
# Table 7.1 counts workers more broadly than Tables 7.3 and 7.4. The latter two
# only cover direct full-time employees. The printed codes join the PDF rows.
@lru_cache(None)
def construction_rows(root, sector, allow):
    pages = pdf_text(root, sector, allow).split("\f")
    require(SURVEYS[sector]["ref"] == "4", "Review survey edition")
    with (HERE / "construction.csv").open() as f:
        cross = list(csv.DictReader(f))

    def find(code, start, end):
        found = []
        for page in range(start, end + 1):
            text = pages[page - 1]
            for line in text.splitlines():
                if re.match(r"^\s*" + code + r"\s", line):
                    found.append((page, tidy(line).replace(",", "")))
        require(len(found) == 1, (code, found))
        return found[0]

    out = {}
    for row in cross:
        k, ref = row["id"], row["table_code"]
        emp_page, staff = find(ref, 138, 141)
        # The general-worker line (42A) has no trainee column.
        values = list(map(int, re.findall(r"\b\d+\b", staff[3:])))
        require(len(values) in (2, 3) and values[0] > 0, staff)
        page, line = find(ref, 146, 149)
        daily = page >= 148
        heading = tidy(pages[page - 1])
        require(("$2,501 or" if daily else "$100,001 or") in heading, heading[:500])
        bands = [2501, 2001, 1601, 1301, 1001] if daily else [100001, 75001, 50001, 35001, 25001, 20001]
        require(all(f"${n:,}" in heading for n in bands), heading[:480])
        m = re.search(r"(\d+) (\d+\.\d+%)", line)
        require(m, line)
        n = int(m[1])
        cells = [float(s) for s in re.findall(r"(\d+\.\d+)%", line)]
        require(cells.pop() == 100 and len(cells) == len(bands) + 1 and abs(sum(cells) - 100) < 0.4, line)
        require(20 <= n <= values[0] and cells.count(max(cells)) == 1, line)
        top = cells.index(max(cells))
        out[k] = (
            values[0],
            values[-1],
            dict(
                low=(bands + [None])[top],
                high=(None if not top else bands[top - 1] - 1),
                share=max(cells),
                pdfPage=page,
                direct=n,
                unit="day" if daily else "month",
                jobCode=ref,
                employeesPage=emp_page,
            ),
        )
    require(len(out) == len(cross), "Duplicate VTC ID")
    return out


def bounds(label):
    amounts = [int(v.replace(",", "")) for v in re.findall(r"\$([\d,]+)", label)]
    if len(amounts) == 2:
        return amounts
    if "below" in label.lower():
        return [None, amounts[0]]
    if "under" in label.lower():
        return [None, amounts[0] - 1]
    if label.lower().startswith(("over", "above")):
        return [amounts[0] + 1, None]
    require("or above" in label.lower() or "or more" in label.lower(), label)
    return [amounts[0], None]


def extract(root, allow):
    with (HERE / "survey-pages.csv").open() as f:
        selected = list(csv.DictReader(f))
    items = {}
    for row in selected:
        code, sector, page = row["id"], row["industry"], row["page"]
        en, tc = [page_rows(root, sector, page, l, allow)[code] for l in ("en", "tc")]
        require(en[2] == tc[2] and len(en[2]) == 2 and en[2][0], code)
        require(bool(en[3]) == bool(tc[3]) and en[0] and tc[0], code)
        staff, vacancies = en[2]
        title, title_tc = en[0], tc[0]
        require("Vacanc" in en[4][1] and "空缺" in tc[4][1], code)
        item = dict(
            unitEn=en[4][0],
            unitTc=tc[4][0],
            vacancyEn=en[4][1],
            vacancyTc=tc[4][1],
            en=title,
            tc=title_tc,
            sector=sector,
            subEn=en[1],
            subTc=tc[1],
            page=int(page),
            staff=int(staff),
            vacancies=int(vacancies) if vacancies else None,
        )
        require(en[6] == tc[6] and bool(en[5]) == bool(tc[5]), code)
        if en[5]:
            item.update(levelEn=en[5], levelTc=tc[5])
        if en[7]:
            require(en[8] == tc[8] and len(en[8]) == 1, code)
            if en[8][0]:
                item.update(otherEn=en[7][0], otherTc=tc[7][0], other=int(en[8][0]))
        if vacancies:
            # Ships use the HK and non-HK employee total in the denominator.
            base = item["other"] if sector == "maritime-services" else item["staff"]
            pct = Decimal(en[6])
            calc = (100 * Decimal(vacancies) / (base + int(vacancies))).quantize(
                pct, rounding=ROUND_HALF_UP
            )
            require(pct == calc, ("vacancy rate", code, pct, calc))
            item.update(rate=en[6], base=base)
        observed = pdf_rows(root, sector, allow)
        chinese = pdf_rows(root, sector, allow, True)
        if en[3]:
            labels, values = en[3]
            require(values == tc[3][1] and len(values) == len(labels), (code, labels))
            series = tuple(n or 0 for n in values)
            require(abs(sum(series) - 100) <= 0.4 and min(series) >= 0, code)
            peak = max(series)
            pages = observed.get((staff, series), set())
            # Our display rule, not VTC's. Omit small totals, ambiguous rows and tied peaks.
            if int(staff) >= 20 and len(pages) == 1 and series.count(peak) == 1:
                limits = [bounds(s) for s in labels]
                require(all(lo == hi + 1 for (_, hi), (lo, _) in zip(limits, limits[1:])), labels)
                low, high = limits[series.index(peak)]
                item["band"] = dict(low=low, high=high, share=peak, pdfPage=next(iter(pages)))
                cp = chinese.get((staff, series), set())
                if code == "23319":
                    # Chinese PDF p178 omits the last column on job 608. Check the
                    # printed job code and every percentage. Use p185 EN for total.
                    p = root / "vtcreport/16tc.pdf"
                    page178 = subprocess.run(
                        ["pdftotext", "-layout", "-f", "178", "-l", "178", str(p), "-"],
                        check=True,
                        capture_output=True,
                    ).stdout.decode()
                    (line,) = [s for s in page178.splitlines() if s.strip().startswith("608 ")]
                    values = tuple(float(v) for v in re.findall(r"(\d+(?:\.\d+)?)\s*%", line))
                    require(
                        "Marine Engineer" in page178
                        and series in (values, values[::-1])
                        and staff == "24",
                        code,
                    )
                    cp = {178}
                require(len(cp) == 1, (code, "Chinese PDF", cp))
                item["band"]["pdfPageTc"] = next(iter(cp))
        if SURVEYS[sector]["ref"] == "4":
            pair = construction_rows(root, sector, allow).get(code)
            if pair:
                all_staff, vacancies, band = pair
                require(
                    all_staff == item["staff"] and vacancies == (item["vacancies"] or 0),
                    (code, item, all_staff, vacancies),
                )
                require("band" not in item, code)
                item["band"] = {**band, "pdfPageTc": band["pdfPage"]}
            else:
                require(code == "27464" and en[0] == "Trackworker", (code, en[0]))
        require(code not in items, code)
        items[code] = item
    return items


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path)
    parser.add_argument("--fetch", action="store_true")
    parser.add_argument("--output", type=Path, help="Write a separate candidate for manual review")
    args = parser.parse_args()
    result = extract(args.cache, args.fetch)
    target = HERE / "survey-jobs.json"
    if args.output:
        require(args.output.resolve() != target.resolve(), "Choose an output outside the release")
        args.output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    else:
        require(result == json.loads(target.read_text()), "Review changes to VTC survey extracts")
    print(
        len(result),
        "survey groups checked,",
        sum("band" in r for r in result.values()),
        "with verified modal bands.",
    )
