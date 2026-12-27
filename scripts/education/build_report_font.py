"""Optional maintainer command. Pass the original Noto Sans HK variable TTF.
Install fonttools to rebuild the checked-in OFL subset after changing copy.
This is never run in a build or on learner input.
"""
import json
import sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

src = Path(__file__).resolve().parents[2] / "src"
deck = json.loads((src / "data/careers_oss.json").read_text())
strings = ["".join(chr(c) for c in range(32, 127)), "■·×÷−°®©•••〈〉（）／—–…‘’“”「」『』、，。：；！？%＋√≈"]
strings.extend(f.read_text() for f in src.rglob("*.ts*") if "test" not in f.name)
strings += [job[key] for job in deck["cards"] for key in ("title_en", "title_tc", "hook_en", "hook_tc")]
strings.append(json.dumps(deck["electives"], ensure_ascii=False))
font = TTFont(sys.argv[1], recalcTimestamp=False)
assert "Noto Sans HK" in font["name"].getDebugName(1)
chars = set("".join(strings))
opts = subset.Options()
opts.layout_features = []
opts.hinting = False
opts.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
opts.drop_tables += ["BASE", "vhea", "vmtx", "GDEF", "GPOS", "GSUB"]
subsetter = subset.Subsetter(options=opts)
subsetter.populate(text="".join(sorted(chars)))
subsetter.subset(font)
instantiateVariableFont(font, {"wght": 500}, inplace=True)
names = {1:"Quest Print", 2:"Regular", 3:"QuestPrint-Regular", 4:"Quest Print", 6:"QuestPrint-Regular"}
for entry in font["name"].names:
    if entry.nameID in names:
        entry.string = names[entry.nameID].encode(entry.getEncoding())
dest = src / "assets/fonts/report-hk.ttf"
font.save(dest)
missing = [ch for ch in sorted(chars) if not ch.isspace() and ord(ch) not in font.getBestCmap()]
print(len(font.getBestCmap()), "glyph mappings,", dest.stat().st_size, "bytes")
print("Outside font (inspect any new export text)", "".join(missing)[:140])
