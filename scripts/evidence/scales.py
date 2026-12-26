"""Read SWD's dated NGO grade examples and verify each pay point with both CSB pages."""

from lxml import html
from pathlib import Path
import re
import subprocess
from hk import require


def lookup(raw, page):
    def read(language):
        f = raw / "swd" / f"{page}-{language}.html"
        rows = html.fromstring(f.read_text()).xpath("//tr")
        data = [[" ".join(td.text_content().split()) for td in tr] for tr in rows]
        require(data[0][2].endswith(("1.4.2026", "2026年4月1日起")), data[0])
        amounts = {}
        for label, _, today in data[2:]:
            for code in re.findall(r"[0-9]+[ABC]?", label):
                require(code not in amounts, code)
                amounts[code] = int(today.replace(",", ""))
        return amounts

    en = read("english")
    require(en == read("tc_chi"), page)
    return en


def extract_scales(raw, ranks):
    table = {"MPS": lookup(raw, 42), "MOD": lookup(raw, 43)}
    one, two = [raw / "swd" / f"{lang}.pdf" for lang in ("en", "tc")]
    require(one.read_bytes() == two.read_bytes(), "SWD rank publications now differ")
    text = subprocess.check_output(["pdftotext", "-layout", one, "-"], encoding="utf-8")
    require("1.4.2026" in text and "July 2026" in text and "Lump Sum Grant" in text, "SWD edition")
    rows = {}
    checked = {"MPS": set(), "MOD": set()}
    scale = "MPS"
    for i, part in enumerate(text.split("\f"), start=1):
        for line in part.splitlines():
            line = " ".join(line.split())
            if "Model Scale I Pay Scale" in line:
                scale = "MOD"
            # The right-hand pay table runs independently of the rank list at left.
            match = re.search(r"(?:^| )(\d+(?:\(\d+[ABC]\))?) ([0-9]+,[0-9]{3})$", line)
            if match:
                label, money = match.groups()
                for p in re.findall(r"[0-9]+[ABC]?", label):
                    require(table[scale][p] == int(money.replace(",", "")), (scale, p, money))
                    checked[scale].add(p)
                line = line[: match.start()]
            rank = re.fullmatch(r"(\S+) (.+) ([0-9]+[ABC]?) ([0-9]+[ABC]?) ([0-9]+[ABC]?)", line)
            if not rank:
                continue
            tc, en, *points = rank.groups()
            if en not in ranks:
                continue
            values = [table[scale][p] for p in points]
            require(values == sorted(values) and en not in rows, en)
            rows[en] = dict(tc=tc, en=en, scale=scale, page=i, points=points, amounts=values)
    for k, values in table.items():
        require(checked[k] == set(values), (k, set(values) - checked[k]))
    require(set(rows) == set(ranks), set(ranks) - set(rows))
    return rows
