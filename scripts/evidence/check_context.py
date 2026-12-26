"""Test the selected HK role links and cited PDF locations against their source pages."""

from functools import lru_cache
from pathlib import Path
import argparse
import csv
import hashlib
import json
import re
import subprocess
from lxml import html
from check_surveys import fetch, tidy
from hk import HERE, require
from ledger import INDEX


def audit(root, download):
    def data(file):
        return json.loads((HERE / file).read_text())

    @lru_cache(None)
    def read(file, url):
        return fetch(root / file, url, download)

    def pages(file, url):
        return subprocess.check_output(
            ["pdftotext", "-layout", read(file, url), "-"], encoding="utf-8"
        ).split("\f")

    guides = data("context-links.json")
    for url, item in guides.items():
        f = read("extra/" + item["file"], url)
        require(
            hashlib.sha256(f.read_bytes()).hexdigest() == item["sha256"],
            f"Content changed. Re-review the reference before updating its digest. {url}",
        )
    print(len(guides), "local context sources match the reviewed copies.")

    # This board publishes its page content in a bilingual external resource.
    aab = read("extra/aab-content.js", "https://www.admwing.gov.hk/js/content/aab.js")
    require(
        hashlib.sha256(aab.read_bytes()).hexdigest()
        == "d297ff370770619e509e27df8bc12b10be573dd4031a9d55443d1df74b7beb5c",
        "Check the Administrative Appeals Board text",
    )

    areas = data("hkqf-areas.json")
    for key in areas:
        for lang in ("en", "tc"):
            f = read(f"qf/{key}-{lang}-scs.html", f"https://www.hkqf.gov.hk/{key}/{lang}/scs")
            require(html.fromstring(f.read_bytes()).xpath("//a[contains(@href,'uoc/')]"), (key, lang))
    print(len(areas), "HKQF sector pages checked in both languages. Links only.")

    def index():
        rows = {}
        for page, content in enumerate(pages("hkisco.pdf", INDEX), 1):
            curr = None
            for line in content.splitlines():
                m = re.match(r"^\s*([1-9]\d{0,2})\s+(\S+)\s+(.+)$", line)
                if m:
                    curr = m[1]
                    rows[curr] = {"tc": m[2], "en": m[3].strip(), "page": page}
                elif curr and line.strip() and not line.startswith(("香港特", "職業編碼", "編碼")):
                    name = line.strip()
                    m = re.match(r"^([^\x00-\x7F]\S*)\s{2,}(.+)$", name)
                    if m:
                        rows[curr]["tc"] += m[1]
                        name = m[2].strip()
                    if re.match(r"[^\x00-\x7F]", name):
                        rows[curr]["tc"] += name
                    else:
                        rows[curr]["en"] += " " + name
        return rows

    official = index()
    families = data("hk-index.json")
    for code, recorded in families.items():
        require(official[code] == recorded, (code, official[code], recorded))
    print(len(families), "Hong Kong bilingual occupation groups and page references verified.")

    with open(HERE / "links.csv", encoding="utf-8-sig") as handle:
        records = list(csv.DictReader(handle))
    names = data("profile-titles.json")
    for lang in ("en", "tc"):
        tc = lang == "tc"
        dictionary = "https://occupation-dictionary.vtc.edu.hk" + ("/tc" if tc else "") + "/occupation"
        doc = read("od/" + ("tc-" if tc else "") + "occupation.html", dictionary)
        tree = html.fromstring(doc.read_text())
        ods = {
            a.get("href").split("/occupation/")[1]: tidy(a.text_content())
            for a in tree.xpath('//a[contains(@href,"/occupation/")]')
        }
        file = "ESLS_LCP%28" + ("Chi" if tc else "Eng") + "%29.pdf"
        esls = pages(
            "ldtc.pdf" if tc else file, "https://www.labour.gov.hk/common/public/pdf/sld/" + file
        )
        docs = {}
        counts = [0] * 3
        for row in records:
            if key := row["dictionary"]:
                require(ods.get(key) == names[key][lang], (lang, key, ods.get(key), names[key][lang]))
                counts[0] += 1
            if p := row["edb_profile"]:
                pg = row["edb_page"]
                if pg not in docs:
                    f = read(
                        f"edb/{lang}{pg}.html",
                        f"https://lifeplanning.edb.gov.hk/{lang}/career/career-information/{pg}.html",
                    )
                    docs[pg] = html.fromstring(f.read_text())
                name = names[pg + ".html#nav-career-" + p][lang]
                a = docs[pg].xpath(f'//a[@id="nav-career-{p}"]')
                require(a and all(tidy(it.text_content()) == name for it in a), (lang, pg, p, name))
                require(docs[pg].xpath(f'//*[@id="nav-career-{p}-tab"]'), (lang, pg, p))
                counts[1] += 1
            if code := row["esls_post"]:
                page = int(row["esls_" + lang + "_page"])
                require(
                    re.search(r"(?<![.0-9])" + re.escape(code) + r"(?![.0-9])", esls[page - 1]),
                    (code, page),
                )
                counts[2] += 1
        print(lang, *counts, "VTC profile links, EDB links and ESLS posts with page numbers verified.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("raw", type=Path, help="External source cache")
    parser.add_argument("--fetch", action="store_true", help="Download any missing files")
    args = parser.parse_args()
    audit(args.raw, args.fetch)
