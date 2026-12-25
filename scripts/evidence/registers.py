"""Check aggregate specialist tables. We do not use lists of individual practitioners."""

import re
import subprocess

from hk import FILES, require


def pages(pdf):
    # Some font and marked-content warnings in these PDFs do not affect the
    # tables. Check identifiers, ordering, totals and bilingual counts below.
    out = subprocess.run(["pdftotext", "-layout", pdf, "-"], capture_output=True, check=True)
    return out.stdout.decode("utf-8").split("\f")


def medical(raw, lang):
    name = "boards/mchk25" + ("Eng" if lang == "en" else "Chi") + ".pdf"
    parts = pages(raw / name)
    require(("31 December 2025" if lang == "en" else "2025年12月31日") in parts[47], name)
    require(("TABLE 10" if lang == "en" else "表10") in parts[47], name)
    require(re.search(r"8\s*917", parts[48]), name)
    found = {}
    for p in [48, 49]:
        for line in parts[p - 1].splitlines():
            if "ANNUAL REPORT" in line:
                continue
            row = re.fullmatch(r"(\d+)\.? (.+) (\d+)", " ".join(line.split()))
            if not row:
                continue
            num, label, value = row.groups()
            require(int(num) == len(found) + 1, (name, label))
            found["M" + num] = (label, int(value), FILES[name]["url"] + "#page=" + str(p))
    require(len(found) == 66 and sum(x[1] for x in found.values()) == 8917, name)
    return found


def specialist_registers(raw, keys):
    en, tc = medical(raw, "en"), medical(raw, "tc")
    rows = {}
    for k, (label, count, url) in en.items():
        require(count == tc[k][1], k)
        if k in keys:
            rows[k] = dict(
                en=label, tc=tc[k][0], count=count, year=2025, board="MCHK", urlEn=url, urlTc=tc[k][2]
            )
    name = "boards/dchk22.pdf"
    dental = pages(raw / name)[17]
    require("31 December 2022" in dental and "7.7" in dental, name)
    items = re.findall(r"^ *Specialist in (.+?) +(\d+) *$", dental, re.M)
    counts = {k.strip(): int(n) for k, n in items}
    require(len(counts) == 8 and sum(counts.values()) == 311 and "311 dentists" in dental, name)
    zh = (raw / "boards/dchk-tc.html").read_text()
    names = {
        "DS": ("Oral & Maxillofacial Surgery", "口腔頜面外科"),
        "DO": ("Orthodontics", "牙齒矯正科"),
        "DP": ("Prosthodontics", "修復齒科"),
    }
    url = FILES[name]["url"] + "#page=18"
    for k, (title, translated) in names.items():
        require(translated + "專科" in zh, title)
        if k in keys:
            rows[k] = dict(
                en=title,
                tc=translated,
                count=counts[title],
                year=2022,
                board="DCHK",
                urlEn=url,
                urlTc=url,
            )
    require(set(rows) == set(keys), keys)
    return rows
