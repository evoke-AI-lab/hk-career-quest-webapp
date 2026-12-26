from pathlib import Path
import collections, io, json, zipfile, sys
import openpyxl

infile = Path(sys.argv[1] if len(sys.argv) > 1 else "raw/db_31_1_excel.zip")
out = Path(sys.argv[2] if len(sys.argv) > 2 else "onet.json")
db = collections.defaultdict(lambda: collections.defaultdict(list))


def records(file):
    with zipfile.ZipFile(infile) as z:
        key = next(k for k in z.namelist() if k.endswith("/" + file + ".xlsx"))
        book = openpyxl.load_workbook(io.BytesIO(z.read(key)), read_only=True, data_only=True)
        it = book.active.values
        head = next(it)
        for row in it:
            yield dict(zip(head, row))
        book.close()


for r in records("Occupation Data"):
    d = db[r["O*NET-SOC Code"]]
    d["title"] = r["Title"]
    d["description"] = r["Description"]
for r in records("Career Interest Types"):
    if r["Scale ID"] == "OI":
        d = db[r["O*NET-SOC Code"]]
        d.setdefault("riasec", {})[r["Element Name"][0]] = r["Data Value"]
for dom in (
    "Essential Skills",
    "Transferable Skills",
    "Knowledge",
    "Abilities",
    "Work Activities",
    "Work Context",
):
    print(dom, flush=True)
    key = {
        "Essential Skills": "skills",
        "Transferable Skills": "tskills",
        "Knowledge": "knowledge",
        "Abilities": "abilities",
        "Work Activities": "activities",
        "Work Context": "context",
    }[dom]
    for r in records(dom):
        if (
            r["Scale ID"] != ("CX" if key == "context" else "IM")
            or r.get("Recommend Suppress") == "Y"
            or r.get("Not Relevant") == "Y"
            or r["Data Value"] is None
        ):
            continue
        db[r["O*NET-SOC Code"]][key].append({"name": r["Element Name"], "score": r["Data Value"]})
    for d in db.values():
        if key in d:
            d[key].sort(key=lambda x: -x["score"])
ratings = collections.defaultdict(dict)
for r in records("Task Ratings"):
    if r["Scale ID"] in ("IM", "RT") and r["Recommend Suppress"] != "Y":
        ratings[(r["O*NET-SOC Code"], r["Task ID"])][r["Scale ID"]] = r["Data Value"]
for r in records("Task Statements"):
    rating = ratings[(r["O*NET-SOC Code"], r["Task ID"])]
    db[r["O*NET-SOC Code"]]["tasks"].append(
        [
            r["Task ID"],
            r["Task"],
            r["Task Type"],
            r["Incumbents Responding"] or 0,
            rating.get("IM"),
            rating.get("RT"),
        ]
    )
for r in records("Related Occupations"):
    db[r["O*NET-SOC Code"]]["related"].append([r["Index"], r["Related O*NET-SOC Code"]])
for r in records("Software Skills"):
    db[r["O*NET-SOC Code"]]["software"].append(
        {
            "name": r["Workplace Example"],
            "hot": r["Hot Technology"] == "Y",
            "in_demand": r["In Demand"] == "Y",
        }
    )
for d in db.values():
    if "tasks" in d:
        d["tasks"].sort(key=lambda x: (x[2] != "Core", -(x[4] or 0), -(x[5] or 0), -int(x[3]), x[0]))
    if "related" in d:
        d["related"].sort()
    if "software" in d:
        d["software"].sort(key=lambda x: (x["hot"], x["in_demand"], x["name"]), reverse=True)
data = {s: d for s, d in db.items() if "riasec" in d}
print(len(data), collections.Counter(k for d in data.values() for k in d))
out.write_text(json.dumps(data, ensure_ascii=False))
