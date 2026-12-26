"""Read a fixed, bilingual edition of the Hong Kong statistics. No scraped pay or imputation."""

from decimal import Decimal, ROUND_HALF_UP
from functools import lru_cache
from io import StringIO
from pathlib import Path
import csv
import json
import re
import zipfile

HERE = Path(__file__).resolve().parent
FILES = json.loads((HERE / "source-files.json").read_text())
CURRENT, PRIOR = "202609", "202109"
# GHS table MOCC is a table key, not the first digit of the occupation index.
GHS = dict(zip("123456789", "123459678"))
AEHS = {**{k: "1_2_3" for k in "123"}, "4": "4", "5": "5", "6": "7_8", "7": "7_8", "8": "9"}
TEACHERS = {
    "KG": ("Kindergarten", "幼稚園", 3),
    "Primary": ("Primary", "小學", 6),
    "Secondary_Day": ("Day secondary", "中學日校", 9),
}


def require(condition, description):
    if not condition:
        raise ValueError(description)


def change(a, b):
    """Percent change of published figures, including any source rounding."""
    require(a > 0 and b > 0, (a, b))
    return float(
        ((Decimal(str(b)) / Decimal(str(a)) - 1) * 100).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)
    )


def record(en, tc, **data):
    return {"en": en.strip(), "tc": tc.strip(), **data}


def extract(raw, links):
    @lru_cache(None)
    def rows(table, lang):
        path = raw / (table + ("-tc" if lang == "tc" else "") + ".json")
        blob = json.loads(path.read_text(encoding="utf-8-sig"))
        require(blob["header"]["status"]["code"] == 0, path)
        return [r for r in blob["dataSet"] if r["period"] in (CURRENT, PRIOR, "202606", "2025")]

    def pair(table, pct=None, **keys):
        def pick(lang):
            candidates = [r for r in rows(table, lang) if all(r[k] == v for k, v in keys.items())]
            if pct:
                prefix = (
                    str(pct) + "<"
                    if lang == "en"
                    else {25: "第二十五", 50: "第五十", 75: "第七十五"}[pct] + "個"
                )
                candidates = [r for r in candidates if r["svDesc"].startswith(prefix)]
            require(len(candidates) == 1, (table, lang, keys, len(candidates)))
            r = candidates[0]
            require(isinstance(r["figure"], (int, float)) and not r["sd_value"], (table, r))
            return r

        en, tc = pick("en"), pick("tc")
        require(en["figure"] == tc["figure"], (table, en, tc))
        return en, tc

    def group(code):
        m = int(code) if code else ""
        en, tc = pair("210-06317A", MOCC=m, SEX="", freq="M3M", period=CURRENT, sv="MDNMEEEM_XFDH")
        prior, _ = pair("210-06317A", MOCC=m, SEX="", freq="M3M", period=PRIOR, sv="MDNMEEEM_XFDH")
        hrs, _ = pair("210-06312A", MOCC=m, SEX="", freq="Q", period=CURRENT, sv="MDNHRWKEM_XFDH")
        employed, _ = pair("210-06308A", MOCC=m, MIND="", freq="Q", period=CURRENT, sv="EM_XFDH")
        previous, _ = pair("210-06308A", MOCC=m, MIND="", freq="Q", period=PRIOR, sv="EM_XFDH")
        require(hrs["MOCCDesc"] == en["MOCCDesc"] == employed["MOCCDesc"], code)
        return record(
            en["MOCCDesc"],
            tc["MOCCDesc"],
            amount=en["figure"],
            previous=prior["figure"],
            change=change(prior["figure"], en["figure"]),
            hours=hrs["figure"],
            employedK=employed["figure"],
            previousK=previous["figure"],
            employmentChange=change(previous["figure"], employed["figure"]),
            range=AEHS.get(code),
        )

    def wages(code):
        q = [
            pair(
                "220-23014", pct=x, OCC="occ_new_" + code, freq="Y", period="2025", sv="MW", EMP_NATURE=1
            )
            for x in (25, 50, 75)
        ]
        values = [x[0]["figure"] for x in q]
        require(values == sorted(values), code)
        return record(q[0][0]["OCCDesc"], q[0][1]["OCCDesc"], quartiles=values)

    def named(code):
        ind = "" if code.startswith("9999") else "ind_WAGE_" + code[:-4]
        en, tc = pair(
            "220-19013", OCC="occ_wage_" + code, SEX="", IND=ind, period="202606", sv="WAGE_C", freq="M"
        )

        def average(key):
            data, _ = pair(
                "220-19013", OCC="occ_wage_" + code, SEX="", IND=ind, period="202606", sv=key, freq="M"
            )
            return data["figure"]

        return record(
            en["OCCDesc"],
            tc["OCCDesc"],
            amount=en["figure"],
            industry=ind,
            hours=average("NORMAL_HR"),
            days=average("STANDARD_DAY"),
            industryEn=en["INDDesc"] if ind else "Selected industries",
            industryTc=tc["INDDesc"] if ind else "選定行業",
        )

    def trade(code):
        en, tc = pair(
            "220-20001", OCC="occ_wage_works_2021_" + code, period=CURRENT, sv="ADW_2021", freq="M"
        )
        return record(en["OCCDesc"], tc["OCCDesc"], amount=en["figure"])

    def population(code):
        if code in TEACHERS:
            en, tc, col = TEACHERS[code]
            values = []
            for lang in ["en", "tc"]:
                text = (raw / ("teacher-" + lang + ".csv")).read_text(encoding="utf-8-sig")
                header, *years = list(csv.reader(StringIO(text)))
                require(header[col] == (code + "_Total" if lang == "en" else tc + "_總計"), header)
                (y,) = [r for r in years if r and r[0] == "2025/26"]
                require(int(y[col - 2]) + int(y[col - 1]) == int(y[col]), y)
                values.append(int(y[col]))
            require(values[0] == values[1], code)
            return record(en + " teachers", tc + "教師", count=values[0], series="edb")
        en, tc = pair("930-92082", OCC=code, period="2025", sv="REG_H_PRO", freq="Y")
        if code == "RN_PSYCHI":
            return record(
                "Registered nurses, psychiatric",
                "註冊護士（精神科）",
                count=en["figure"],
                series="register",
            )
        return record(en["OCCDesc"], tc["OCCDesc"], count=en["figure"], series="register")

    def ad(code, day):
        def get(lang):
            name = f"csb/{lang}{day}.txt"
            data = json.loads((raw / name).read_text(encoding="utf-8-sig"))
            (post,) = [p for p in data["common"][0]["vacancies"] if str(p["jobid"]) == code]
            require(post["ccym"] in ("HKD", "HK$", "HKD$", "港幣") and post["minpaym"] > 0, code)
            require(
                re.search(
                    r"(?<!\d)" + str(post["minpaym"]) + r"(?!\d)", post["entrypay"].replace(",", "")
                ),
                (code, lang),
            )
            return post, FILES[name]["url"]

        en, u1 = get("en")
        tc, u2 = get("tc")
        require(re.search(r"月薪|每月", tc["entrypay"]), code)
        require(en["minpaym"] == tc["minpaym"] and en["pubdate"] == tc["pubdate"], code)
        require(
            "2026-01-01" <= en["pubdate"] <= "2026-12-22" and en["pubdate"].replace("-", "") <= day, code
        )

        def plain(s):
            return " ".join(s.split())

        return record(
            plain(en["jobname"]),
            plain(tc["jobname"]),
            deptEn=plain(en["deptnamejve"]),
            deptTc=plain(tc["deptnamejve"]),
            amount=en["minpaym"],
            date=en["pubdate"],
            archiveEn=u1,
            archiveTc=u2,
        )

    with (HERE / "industry-labels.csv").open() as handle:
        captions = {
            row["industry"]: {lang: row[lang] for lang in ("en", "tc")} for row in csv.DictReader(handle)
        }
    require(set(captions).issubset(r["workplace"] for r in links), "Review workplace captions")

    def workplace(key):
        series, code = key.split("-", 1)
        table = "215-160" + series.zfill(2)
        annual = series == "10"
        require(series in ("3", "5", "10"), key)

        def pick(lang):
            selected = [
                r
                for r in rows(table, lang)
                if r["period"] == ("2025" if annual else CURRENT)
                and r["freq"] == ("Y" if annual else "M")
                and r.get("SEX", "") == ""
                and r["IND"] == "ind_" + code
            ]
            require(len(selected) == 3 and len({r["INDDesc"] for r in selected}) == 1, key)

            def value(r):
                v, status = r["figure"], r["sd_value"]
                if not status:
                    require(type(v) is int and v >= 0 and (not annual or v % 10 == 0), r)
                    return v
                require(status in ("[-\u00a735]", "[*1]") and v == "", r)
                return None if status == "[*1]" else "<10"

            return selected[0]["INDDesc"], {r["sv"]: value(r) for r in selected}

        en, stats = pick("en")
        tc, check = pick("tc")
        require(stats == check and set(stats) == {"PE", "EST", "VAC"} and type(stats["PE"]) is int, key)
        return record(
            en,
            tc,
            table=table,
            period="2025" if annual else "2026-09",
            sites=code.startswith("SITE"),
            people=stats["PE"],
            units=stats["EST"],
            vacancies=stats["VAC"],
            short=captions.get(key),
        )

    def projections():
        def table(idx):
            with zipfile.ZipFile(raw / f"lwb{idx}.zip") as z:
                content = z.read(("Table" if idx == 2 else "表") + " 4.csv").decode("big5")
                return list(csv.reader(StringIO(content)))[3:9]

        out = []
        for en, tc in zip(table(2), table(3), strict=True):
            require(en[1:5] == tc[1:5] and en[4].endswith("%"), en)
            out.append(
                record(
                    en[0],
                    tc[0],
                    actual=int(en[1]),
                    projected=int(en[2]),
                    annual=float(en[4].replace(" ", "").rstrip("%")),
                )
            )
        require(len(out) == 6, out)
        return out

    def graduates():
        def programmes(lang, level):
            with (raw / f"ugc{lang}.csv").open(encoding="utf-8-sig") as f:
                return [r for r in csv.reader(f) if r[:2] == ["2024/25", level]]

        out = []
        for en, tc in zip(
            programmes("en", "Undergraduate"), programmes("tc", "學士學位課程"), strict=True
        ):
            require(en[-1] == tc[-1] and len(en) == 4, (en, tc))
            k = int(en[-1])
            monthly = int((Decimal(k) * 1000 / 12).quantize(Decimal("1E2"), rounding=ROUND_HALF_UP))
            out.append(record(en[2], tc[2], annualK=k, monthly=monthly))
        require(len(out) == 7, out)
        return out

    def values(key):
        return sorted({row[key] for row in links if row[key]})

    index = json.loads((HERE / "hk-index.json").read_text())
    require(set(index) == set(values("hk_comparison")), "Check HK occupation index")
    for k, v in index.items():
        v["group"] = GHS[k[0]]
    context = json.loads((HERE / "local-context.json").read_text())
    reviewed = json.loads((HERE / "context-links.json").read_text())
    seen = set()
    require(set(context) == {k for r in links for k in r["guides"].split()}, "Local guides")
    for guide in context.values():
        for lang in ("en", "tc"):
            url = guide["url" + lang.title()].split("#")[0]
            require(
                url.startswith("https://")
                and url in reviewed
                and guide[lang]
                and guide["note" + lang.title()],
                url,
            )
            seen.add(url)
    require(seen == set(reviewed), "Local source list")
    surveys = json.loads((HERE / "surveys.json").read_text())
    examples = json.loads((HERE / "survey-jobs.json").read_text())
    require(set(examples) == set(values("vtc_job")), "Survey keys have changed")
    with (HERE / "survey-labels.csv").open() as handle:
        for label in csv.DictReader(handle):
            example = examples[label["survey"]]
            require("short" not in example and label["short_en"] and label["short_tc"], label)
            example["short"] = {"en": label["short_en"], "tc": label["short_tc"]}
    for code, r in examples.items():
        require(r["sector"] in surveys and r["staff"] > 0 and r["page"] > 0, code)
        require(r["vacancies"] is None or r["vacancies"] > 0, code)
        if r["vacancies"] is not None:
            actual = Decimal(r["rate"])
            v = r["vacancies"]
            require(
                0 <= actual <= 100
                and actual
                == (100 * Decimal(v) / (r["base"] + v)).quantize(actual, rounding=ROUND_HALF_UP),
                code,
            )
        if "band" in r:
            b = r["band"]
            require(b["pdfPageTc"] > 0, code)
            if "direct" in b:
                require(
                    20 <= b["direct"] <= r["staff"] and b["unit"] in ("day", "month") and b["jobCode"],
                    code,
                )
            require(r["staff"] >= 20 and 0 < b["share"] <= 100 and b["pdfPage"] > 0, code)
            require(b["low"] is None or b["high"] is None or b["high"] > b["low"] > 0, code)
    from registers import specialist_registers
    from scales import extract_scales

    profiles = json.loads((HERE / "profile-titles.json").read_text())
    keys = {
        row["edb_page"] + ".html#nav-career-" + row["edb_profile"] for row in links if row["edb_profile"]
    }
    require(set(profiles) == keys | set(values("dictionary")), "Check institutional profile references")
    return {
        "areas": json.loads((HERE / "hkqf-areas.json").read_text()),
        "profiles": profiles,
        "specialists": specialist_registers(raw, values("specialist")),
        "ranks": extract_scales(raw, values("swd_grade")),
        "guides": context,
        "surveys": {
            k: {f: b for f, b in v.items() if f not in ["sha256", "shaTc", "ref"]}
            for k, v in surveys.items()
        },
        "examples": examples,
        "workplaces": {k: workplace(k) for k in values("workplace")},
        "family": index,
        "groups": {k: group(k) for k in "123456789"},
        "overall": group(""),
        "ranges": {k: wages(k) for k in sorted(set(AEHS.values()))},
        "monthly": {k: named(k) for k in values("les_trade")},
        "daily": {k: trade(k) for k in values("public_works_trade")},
        "posts": {r["csb_id"]: ad(r["csb_id"], r["archived_asof"]) for r in links if r["csb_id"]},
        "counts": {k: population(k) for k in values("count_code")},
        "lwb": projections(),
        "ugc": graduates(),
    }
