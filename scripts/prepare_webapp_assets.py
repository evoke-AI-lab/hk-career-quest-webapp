#!/usr/bin/env python3
"""Prepare Retina 768x512 WebP career realm illustrations, PWA PNG icons,
and verified open-source data & governance files for the Vite React PWA."""

import glob
import os
import shutil
from PIL import Image, ImageDraw, ImageOps

SRC_OSS = "../hk_career_quest_oss"
WEBAPP_DIR = "."
ARTIFACT_DIR = "../artifact-output"

REALM_TO_PREFIX = {
    "card_medicine_clinical": "card_medicine_clinical",
    "card_nursing_rehab": "card_nursing_rehab",
    "card_pharmacy_biotech": "card_pharmacy_biotech",
    "card_vet_green_esg": "card_vet_green",
    "card_ai_software": "card_ai_software",
    "card_robotics_em": "card_robotics_em",
    "card_arch_civil": "card_arch_civil",
    "card_aviation_maritime": "card_aviation_maritime",
    "card_finance_fintech": "card_finance_fintech",
    "card_law_policy": "card_law_policy",
    "card_business_marketing": "card_business_marketing",
    "card_design_film": "card_design_film",
    "card_media_music": "card_media_music",
    "card_education_sports": "card_education_sports",
    "card_psych_social": "card_psych_social",
    "card_hospitality_safety": "card_hospitality_safety",
}

RETINA_SIZE = (768, 512)
WEBP_QUALITY = 84


def find_latest_image(prefix: str) -> str:
    matches = []
    for ext in ("jpg", "jpeg", "png", "webp"):
        matches.extend(glob.glob(os.path.join(ARTIFACT_DIR, f"{prefix}_*.{ext}")))
        exact = os.path.join(ARTIFACT_DIR, f"{prefix}.{ext}")
        if os.path.isfile(exact):
            matches.append(exact)
    if not matches:
        raise FileNotFoundError(f"No source artwork for prefix {prefix!r}")
    matches.sort(key=lambda p: os.path.getmtime(p), reverse=True)
    return matches[0]


def make_pwa_icon(size: int, out_path: str) -> None:
    # Draw crisp anti-aliased compass-card emblem using 4x supersampling
    hi = size * 4
    im = Image.new("RGBA", (hi, hi), (0, 0, 0, 0))
    dr = ImageDraw.Draw(im)

    pad = int(hi * 0.04)
    radius = int(hi * 0.22)
    dr.rounded_rectangle([pad, pad, hi - pad, hi - pad], radius=radius, fill=(20, 83, 154, 255))

    in_pad = int(hi * 0.12)
    in_radius = int(hi * 0.15)
    dr.rounded_rectangle([in_pad, in_pad, hi - in_pad, hi - in_pad], radius=in_radius, outline=(246, 242, 235, 95), width=max(4, hi // 48))

    cx = hi // 2
    cy = hi // 2
    outer = int(hi * 0.30)
    inner = int(hi * 0.10)
    pts = [
        (cx, cy - outer),
        (cx + inner, cy - inner),
        (cx + outer, cy),
        (cx + inner, cy + inner),
        (cx, cy + outer),
        (cx - inner, cy + inner),
        (cx - outer, cy),
        (cx - inner, cy - inner),
    ]
    dr.polygon(pts, fill=(246, 242, 235, 255))
    dot_r = int(hi * 0.075)
    dr.ellipse([cx - dot_r, cy - dot_r, cx + dot_r, cy + dot_r], fill=(196, 87, 30, 255))

    out = im.resize((size, size), resample=Image.Resampling.LANCZOS)
    out.save(out_path, format="PNG", optimize=True)


def main() -> None:
    cards_dir = os.path.join(WEBAPP_DIR, "public", "cards")
    icons_dir = os.path.join(WEBAPP_DIR, "public", "icons")
    data_dir = os.path.join(WEBAPP_DIR, "src", "data")
    os.makedirs(cards_dir, exist_ok=True)
    os.makedirs(icons_dir, exist_ok=True)
    os.makedirs(data_dir, exist_ok=True)

    total_kb = 0.0
    for realm, prefix in REALM_TO_PREFIX.items():
        src = find_latest_image(prefix)
        with Image.open(src) as im:
            im = ImageOps.exif_transpose(im).convert("RGB")
            fitted = ImageOps.fit(im, RETINA_SIZE, method=Image.Resampling.LANCZOS)
            out_path = os.path.join(cards_dir, f"{realm}.webp")
            fitted.save(out_path, format="WEBP", quality=WEBP_QUALITY, method=6)
        kb = os.path.getsize(out_path) / 1024
        total_kb += kb
        print(f"  {realm:26s} -> {kb:5.1f} KB (768x512 WebP)")

    make_pwa_icon(192, os.path.join(icons_dir, "icon-192.png"))
    make_pwa_icon(512, os.path.join(icons_dir, "icon-512.png"))
    print(f"Generated PWA icons (192px & 512px) cleanly. Total WebP cards size: {total_kb:.1f} KB")

    shutil.copy2(os.path.join(SRC_OSS, "LICENSE"), os.path.join(WEBAPP_DIR, "LICENSE"))
    shutil.copy2(os.path.join(SRC_OSS, "DATA_LICENSE.md"), os.path.join(WEBAPP_DIR, "DATA_LICENSE.md"))
    shutil.copy2(os.path.join(SRC_OSS, "data", "careers_oss.json"), os.path.join(data_dir, "careers_oss.json"))
    print("Staged LICENSE, DATA_LICENSE.md, and src/data/careers_oss.json.")


if __name__ == "__main__":
    main()
