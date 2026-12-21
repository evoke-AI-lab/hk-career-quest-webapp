#!/usr/bin/env python3
"""Convert one or more generated artwork images into crisp 800x600 (4:3) WebP cards
inside ./public/cards/<slug>.webp.

Usage:
  python3 scripts/save_art_webp.py <slug1>=<src_path1> <slug2>=<src_path2> ...
"""

import os
import sys
from PIL import Image, ImageFilter, ImageOps

OUT_DIR = "./public/cards"
os.makedirs(OUT_DIR, exist_ok=True)


def convert_one(slug: str, src_path: str) -> str:
    if not os.path.isfile(src_path):
        raise FileNotFoundError(f"Missing generated image for {slug}: {src_path}")
    out_path = os.path.join(OUT_DIR, f"{slug}.webp")
    with Image.open(src_path) as im:
        fitted = ImageOps.fit(im.convert("RGB"), (800, 600), method=Image.Resampling.LANCZOS)
        fitted = fitted.filter(ImageFilter.UnsharpMask(radius=0.65, percent=45, threshold=2))
        fitted.save(out_path, format="WEBP", quality=90, method=6)
    kb = os.path.getsize(out_path) / 1024.0
    return f"{slug}.webp ({kb:.1f} KB)"


def main() -> None:
    if len(sys.argv) < 2:
        print("Usage: save_art_webp.py slug=src_path ...", file=sys.stderr)
        sys.exit(2)
    saved = []
    for arg in sys.argv[1:]:
        if "=" not in arg:
            raise ValueError(f"Expected slug=path, got {arg}")
        slug, src_path = arg.split("=", 1)
        saved.append(convert_one(slug.strip(), src_path.strip()))
    print("SAVED:", ", ".join(saved))


if __name__ == "__main__":
    main()
