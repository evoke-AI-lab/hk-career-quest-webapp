#!/usr/bin/env python3
"""
Strict uniqueness & quality gate for public/cards/*.webp artworks.
Verifies:
  1. Exact count of valid <slug>.webp files matching careers_oss.json slugs
  2. Every image is crisp 800x600 WebP (> 10 KB)
  3. Zero exact duplicate MD5 hashes
  4. Zero perceptual near-duplicate images (8x8 dHash Hamming distance <= 5)
"""

from __future__ import annotations

import hashlib
import json
import pathlib
import sys
from PIL import Image

ROOT = pathlib.Path(".")
DATA_PATH = ROOT / "src" / "data" / "careers_oss.json"
CARDS_DIR = ROOT / "public" / "cards"


def dhash64(path: pathlib.Path) -> int:
    with Image.open(path) as im:
        g = im.convert("L").resize((9, 8), Image.Resampling.LANCZOS)
        px = list(g.get_flattened_data())
        bits = 0
        for row in range(8):
            base = row * 9
            for col in range(8):
                bits = (bits << 1) | (1 if px[base + col] > px[base + col + 1] else 0)
        return bits


def main() -> int:
    strict_all = "--strict-923" in sys.argv
    data = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    expected_slugs = {c["slug"] for c in data["cards"]}

    webps = sorted(CARDS_DIR.glob("*.webp"))
    md5_map: dict[str, list[str]] = {}
    dhash_map: dict[str, int] = {}
    bad_size: list[tuple[str, tuple[int, int], int]] = []
    orphan_files: list[str] = []

    for p in webps:
        if p.stem not in expected_slugs:
            orphan_files.append(p.name)
        raw = p.read_bytes()
        h = hashlib.md5(raw).hexdigest()
        md5_map.setdefault(h, []).append(p.stem)
        with Image.open(p) as im:
            if im.size != (800, 600) or len(raw) <= 10240:
                bad_size.append((p.name, im.size, len(raw)))
        dhash_map[p.stem] = dhash64(p)

    dup_md5 = {k: v for k, v in md5_map.items() if len(v) > 1}
    stems = list(dhash_map.keys())
    near_dups: list[tuple[str, str, int]] = []
    for i in range(len(stems)):
        hi = dhash_map[stems[i]]
        for j in range(i + 1, len(stems)):
            dist = (hi ^ dhash_map[stems[j]]).bit_count()
            if dist <= 5:
                near_dups.append((stems[i], stems[j], dist))

    matched = len(expected_slugs & set(stems))
    print(f"Artwork Audit: {matched} / {len(expected_slugs)} exact slug WebPs present")
    print(f"  Unique MD5s      : {len(md5_map)} / {len(webps)} (exact dups: {len(dup_md5)})")
    print(f"  Near-dup dHash<=5: {len(near_dups)}")
    print(f"  Bad size / <10KB : {len(bad_size)}")
    print(f"  Orphan files     : {len(orphan_files)}")

    if dup_md5:
        print("  ERROR exact MD5 dups:", list(dup_md5.values())[:10])
    if near_dups:
        print("  WARNING near-dup dHash pairs:", near_dups[:10])
    if bad_size:
        print("  ERROR bad size:", bad_size[:10])
    if orphan_files:
        print("  WARNING orphans:", orphan_files[:10])

    ok = (not dup_md5) and (not bad_size) and (not near_dups)
    if strict_all:
        ok = ok and (matched == len(expected_slugs)) and (not orphan_files)
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
