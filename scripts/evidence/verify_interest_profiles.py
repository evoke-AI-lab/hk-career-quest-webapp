"""Verify 31.1 occupation profiles against the official CSV. No student data is used.

Download https://www.onetcenter.org/dl_files/database/db_31_1_csv/career_interest_types.csv
and run python3 scripts/evidence/verify_interest_profiles.py <path-to-csv>.
"""
import argparse
import csv
import hashlib
import json
from collections import Counter, defaultdict
from decimal import Decimal, ROUND_HALF_UP, getcontext
from pathlib import Path

getcontext().prec = 40
ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "src/data"
KEYS = "RIASEC"
NAMES = ("Realistic", "Investigative", "Artistic", "Social", "Enterprising", "Conventional")
DIGEST = "19f452d51b81a4d59389b500f85baf252563858f596124fe446dd436a9f41206"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check_source(path, generate):
    require(hashlib.sha256(path.read_bytes()).hexdigest() == DIGEST, "Check source revision before changing the pinned CSV")
    cards = json.loads((SOURCE / "careers_oss.json").read_text(encoding="utf8"), parse_float=Decimal)["cards"]
    by_soc = {card["soc"]: card for card in cards}
    require(len(by_soc) == len(cards) == 923, "Unexpected SOC count or duplicate")
    ratings, points = defaultdict(dict), defaultdict(dict)
    with path.open(encoding="utf-8-sig", newline="") as source:
        for row in csv.DictReader(source):
            soc, value = row["O*NET-SOC Code"], Decimal(row["Data Value"])
            require(soc in by_soc and by_soc[soc]["onet_title"] == row["Title"], "Check title for " + soc)
            if row["Scale ID"] == "OI":
                letter = KEYS[NAMES.index(row["Element Name"])]
                require(1 <= value <= 7 and letter not in ratings[soc], "Invalid rating " + soc)
                ratings[soc][letter] = value
            else:
                index = ["First", "Second", "Third"].index(row["Element Name"].split()[0])
                require(row["Scale ID"] == "IH" and value in range(7) and index not in points[soc], "Invalid code " + soc)
                points[soc][index] = (" " + KEYS)[int(value)]
    codes = {}
    for soc, card in sorted(by_soc.items()):
        require(set(ratings[soc]) == set(KEYS) and card["riasec"] == ratings[soc], "Mismatch in six ratings for " + soc)
        code = "".join(points[soc][i] for i in range(3)).rstrip()
        require(code and " " not in code and len(code) == len(set(code)) and card["riasec_top3"].startswith(code),
                "Check high points " + soc)
        codes[soc] = code
    file = SOURCE / "onetHighPoints.json"
    if generate:
        file.write_text(json.dumps(codes, indent=2) + "\n", encoding="utf8")
    require(json.loads(file.read_text(encoding="utf8")) == codes, "The app's O*NET codes differ from IH")
    print(f"{len(codes)} titles, {len(codes)*6} OI ratings and {len(codes)*3} IH positions verified",
          sorted(Counter(map(len, codes.values())).items()))
    return by_soc, ratings, codes


def unit(values):
    centred = [Decimal(v) - sum(values) / Decimal(6) for v in values]
    length = sum(v*v for v in centred).sqrt()
    return [v/length for v in centred]


def check_examples(path, export, source):
    # Recompute from the source data via Euclidean distance, independent of the app's JS Pearson formula.
    by_soc, ratings, codes = source
    examples = json.loads(path.read_text(encoding="utf8"))
    rows = []
    for name, case in examples.items():
        require(set(case["scores"]) == set(KEYS), name)
        require(set(case["percent"]) == set(ratings), name + " needs all occupations")
        you = unit([case["scores"][k] for k in KEYS])
        for soc, raw in ratings.items():
            job = unit([raw[k] for k in KEYS])
            distance = sum((a-b)**2 for a,b in zip(you,job)).sqrt()
            pct = int(((1-distance/2)*100).to_integral_value(rounding=ROUND_HALF_UP))
            require(pct == case["percent"][soc], f"{name}, {soc} expected {pct}")
            if name == "mixed":
                card = by_soc[soc]
                rows.append([card["id"],card["title_tc"],card["title_en"],soc,card["onet_title"],codes[soc],
                             *[raw[k] for k in KEYS], *[case["scores"][k] for k in KEYS], pct, card["urls"]["onet"],
                             "O*NET 31.1 USDOL/ETA, adapted by Starling Mind Limited. Synthetic quiz example.",
                             "https://creativecommons.org/licenses/by/4.0/"])
    print(f"{len(examples)*len(ratings)} interest percentages independently verified")
    if export:
        require(len(rows)==923, "Missing mixed example")
        with export.open("w", newline="", encoding="utf-8-sig") as f:
            out = csv.writer(f)
            out.writerow(["HKHC","職業","Career","SOC","O*NET title","O*NET IH",*["OI "+k for k in KEYS],
                          *["Example "+k for k in KEYS],"HK Career Quest similarity (%)","Check O*NET","Source","Licence"])
            out.writerows(sorted(rows))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--write-codes", action="store_true")
    parser.add_argument("--examples", type=Path)
    parser.add_argument("--export", type=Path)
    args = parser.parse_args()
    data = check_source(args.source, args.write_codes)
    if args.examples:
        check_examples(args.examples, args.export, data)
