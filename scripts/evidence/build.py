"""Rebuild the bilingual deck from pinned source editions and the reviewed crosswalk."""

from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import argparse
import csv
import hashlib
import json
import re
import subprocess
import sys
import tempfile
from hk import HERE, FILES, require, extract

ROOT = HERE.parents[1]
DATA = ROOT / "src/data"
EDUCATION = ROOT / "public/education"
LANGS = ("en", "tc")
KEYS = "RIASEC"
# Links for subject exploration, not entry, eligibility or qualification rules.
TOPICS = {
    "Biology": "bio",
    "Chemistry": "chem",
    "Physics": "phys",
    "Mathematics": "m1m2",
    "Computers and Electronics": "ict",
    "Telecommunications": "ict",
    "Economics and Accounting": "econ",
    "Administration and Management": "bafs",
    "Sales and Marketing": "bafs",
    "Personnel and Human Resources": "bafs",
    "Geography": "geog",
    "Fine Arts": "va",
    "Design": "dat",
    "Mechanical": "dat",
    "Building and Construction": "dat",
    "Engineering and Technology": "dat",
    "Medicine and Dentistry": "hmsc",
    "Therapy and Counseling": "hmsc",
    "Psychology": "hmsc",
    "History and Archeology": "history",
    "Food Production": "technology_living",
}


def related_topics(id_, job):
    chosen = {}
    for v in job.get("knowledge", []):
        name = v["name"]
        if v["score"] < 3 or name not in TOPICS:
            continue
        topic = TOPICS[name]
        if name == "Fine Arts" and id_ in (51, 334, 384, 385):
            topic = "music"
        if name == "Design" and id_ in (45, 46, 47, 48, 367, 369, 370, 372, 374):
            topic = "va"
        chosen.setdefault(topic, name)
        if len(chosen) == 3:
            break
    return chosen


def get_input(raw, download, strict):
    def prepare(name):
        entry = FILES[name]
        path = raw / name
        if not path.exists() and download:
            path.parent.mkdir(exist_ok=True, parents=True)
            with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
                subprocess.run(
                    [
                        "curl",
                        "-fsSL",
                        "--retry",
                        "3",
                        "--max-time",
                        "180",
                        "--proto",
                        "=https",
                        entry["url"],
                        "-o",
                        tmp.name,
                    ],
                    check=True,
                )
                Path(tmp.name).replace(path)
        require(path.is_file(), f"Missing {name}. Supply --fetch or place the source in {raw}")
        if hashlib.sha256(path.read_bytes()).hexdigest() != entry["sha256"]:
            require(not strict, f"Source bytes changed for {name}. Review before updating.")
            print("Source updated. Checking the fixed reference period in", name, file=sys.stderr)

    with ThreadPoolExecutor(3) as pool:
        list(pool.map(prepare, FILES))


def mapping(row, hk):
    family = row["hk_comparison"]
    fields = {
        "dictionary": row["dictionary"],
        "rank": row["swd_grade"],
        "workplace": row["workplace"],
        "family": family,
        "monthly": row["les_trade"],
        "daily": row["public_works_trade"],
        "post": row["csb_id"],
        "count": row["count_code"],
        "specialist": row["specialist"],
        "sector": row["vtc_industry"],
        "survey": row["vtc_job"],
    }
    if row["edb_profile"]:
        fields["edb"] = row["edb_page"] + ".html#nav-career-" + row["edb_profile"]
    if row["esls_post"]:
        fields["esls"] = {"code": row["esls_post"], **{l: int(row["esls_" + l + "_page"]) for l in LANGS}}
    fields = {k: v for k, v in fields.items() if v}
    require(not fields or family in hk["family"], row["id"])
    require(not ("monthly" in fields and "daily" in fields), row["id"])
    for k, name in [
        ("monthly", "monthly"),
        ("daily", "daily"),
        ("post", "posts"),
        ("count", "counts"),
        ("specialist", "specialists"),
        ("survey", "examples"),
        ("workplace", "workplaces"),
        ("rank", "ranks"),
        ("dictionary", "profiles"),
        ("edb", "profiles"),
    ]:
        if k in fields:
            require(fields[k] in hk[name], row["id"])
    if row["hkqf_area"]:
        require(row["hkqf_area"] in hk["areas"], row["id"])
        fields["area"] = row["hkqf_area"]
    if row["guides"]:
        keys = row["guides"].split()
        require(0 < len(keys) == len(set(keys)) <= 2 and all(k in hk["guides"] for k in keys), row["id"])
        fields["guides"] = keys
    return fields


def career(item, row, job, card_slugs, activities, hk):
    i = int(item["id"])
    require((row["id"], row["soc"]) == (item["id"], item["soc"]), i)
    c = {
        k: v
        for k, v in item.items()
        if v and k not in {"task_ids", "a_en", "b_en", "c_en", "a_tc", "b_tc", "c_tc"}
    }
    c.update(
        id=i,
        featured=item["featured"] == "1",
        soc_group=c["soc"][:2],
        onet_title=job["title"],
        description=job["description"],
        hk=mapping(row, hk),
    )
    c["riasec"] = {k: job["riasec"][k] for k in KEYS}
    order = c["riasec_top3"]
    require(
        len(set(order)) == 3
        and [c["riasec"][k] for k in order] == sorted(c["riasec"].values(), reverse=True)[:3],
        i,
    )
    require(all(1 <= n <= 7 for n in c["riasec"].values()), i)
    for key, count in {
        "skills": 10,
        "tskills": 25,
        "knowledge": 10,
        "abilities": 5,
        "activities": 3,
    }.items():
        c[key] = job.get(key, [])[:count]
        require(all(1 <= v["score"] <= 5 for v in c[key]), (i, key))
    topics = related_topics(i, job)
    c.update(dse=list(topics), topicBasis=topics)
    by_name = {x["name"]: x["score"] for x in job.get("activities", []) + job.get("context", [])}
    c["style"] = [
        by_name.get(k)
        for k in (
            "Working with Computers",
            "Contact With Others",
            "Thinking Creatively",
            "Analyzing Data or Information",
        )
    ]
    require(all(v is None or 1 <= v <= 5 for v in c["style"]), i)
    for r in c["activities"]:
        r["tc"] = activities[r["name"]][1]
    # Card copy is an educational adaptation. The original applicable task ID
    # and source text travel alongside each example, in the same order.
    table = {t[0]: t for t in job["tasks"]}
    ids = list(map(int, item["task_ids"].split()))
    require(len(set(ids)) == len(ids) == 3 and set(ids) <= table.keys(), (i, ids))
    c["tasks"] = [{"id": k, "text": table[k][1]} for k in ids]
    for lang in LANGS:
        c["quests_" + lang] = [item[f"{k}_{lang}"] for k in "abc"]
        require(len(set(c["quests_" + lang])) == 3 and all(c["quests_" + lang]), i)
        require(c["title_" + lang] and c["hook_" + lang], i)
    c["rel_deck"] = [card_slugs[soc] for _, soc in job.get("related", []) if soc in card_slugs][:6]
    c["urls"] = {"onet": "https://www.onetonline.org/link/summary/" + c["soc"]}
    c["tags"] = list(
        dict.fromkeys(
            [c["title_tc"]]
            + [
                w
                for w in re.findall(r"[a-z]{4,}", (c["title_en"] + " " + job["title"]).lower())
                if w
                not in ("with", "other", "except", "including", "related", "general", "only", "first")
            ]
        )
    )
    return c


def read(name):
    with (HERE / name).open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def emit(path, data, check):
    if check:
        require(path.read_bytes() == data, f"Rebuild differs: {path}")
    else:
        path.parent.mkdir(exist_ok=True, parents=True)
        path.write_bytes(data)


def build(raw, onet, check):
    links, items = read("links.csv"), read("cards.csv")
    require([int(x["id"]) for x in items] == list(range(1, 924)), "Invalid order")
    index = {r["soc"]: r["slug"] for r in items}
    require(
        len(index) == len(set(index.values())) == len(items) == len(onet),
        "Check SOC edition and unique IDs",
    )
    hk = extract(raw, links)
    translations = {
        k: (en, tc)
        for k, en, tc in [
            line.split("|") for line in (HERE / "activities.txt").read_text().splitlines() if line
        ]
    }
    cards = [
        career(i, r, onet[i["soc"]], index, translations, hk) for i, r in zip(items, links, strict=True)
    ]
    for k in ("title_en", "title_tc", "hook_en", "hook_tc"):
        require(len(set(c[k] for c in cards)) == len(cards), "Check duplicate " + k)
    require(sum(1 for c in cards if not c["skills"]) == 13, "Recheck missing O*NET data")
    meta = {
        "app_name_en": "HK Career Quest",
        "app_name_tc": "香港職涯探索卡",
        "version": "3.0.0",
        "card_count": len(cards),
        "featured_count": sum(c["featured"] for c in cards),
        "artwork_count": len(cards),
        "csd_period": "202609",
        "csd_prior": "202109",
        "ugc_year": "2024/25",
        "checked": "2026-12-23",
        "licenses": {
            "code": "MIT",
            "onet": "O*NET® 31.1 Database, USDOL/ETA, CC BY 4.0. Adapted.",
            "csd": "Statistical information from the Census and Statistics Department website. Intellectual property owner: HKSAR Government.",
            "datagovhk": "DATA.GOV.HK · CSB, EDB, LWB, UGC",
            "vtc": "Vocational Training Council · Manpower Surveys",
        },
    }
    cat = json.loads((HERE / "catalogue.json").read_text())
    for e in cat["electives"]:
        require(any(e["id"] in c["dse"] for c in cards), e)
    for name, obj in [("careers_oss", {"meta": meta, **cat, "cards": cards}), ("hk", hk)]:
        emit(
            DATA / (name + ".json"),
            (json.dumps(obj, separators=(",", ":"), ensure_ascii=False) + "\n").encode(),
            check,
        )
    from ledger import export

    export(cards, hk, lambda name, data: emit(EDUCATION / name, data, check))
    print("Verified", len(cards), "SOC records and", len(links), "Hong Kong mapping decisions.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("raw", type=Path, help="Folder for official downloads outside the source tree")
    parser.add_argument("--fetch", action="store_true", help="Download missing files only")
    parser.add_argument(
        "--strict", action="store_true", help="Require original SHA-256 for all downloads"
    )
    parser.add_argument("--check", action="store_true", help="Verify, do not overwrite outputs")
    parser.add_argument(
        "--cached-onet", type=Path, help="Optional output of extract_onet.py for authoring"
    )
    args = parser.parse_args()
    get_input(args.raw, args.fetch, args.strict)
    with tempfile.TemporaryDirectory() as td:
        cached = args.cached_onet or Path(td) / "onet.json"
        if not args.cached_onet:
            subprocess.run(
                [sys.executable, HERE / "extract_onet.py", args.raw / "db_31_1_excel.zip", cached],
                check=True,
            )
        build(args.raw, json.loads(cached.read_text()), args.check)
