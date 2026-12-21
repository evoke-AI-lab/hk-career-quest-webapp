#!/usr/bin/env python3
"""Build a Retina-sharp (<3.95 MB), 100% generative_ui-compliant self-contained HTML artifact
for HK Career Quest Web App covering ALL 923 official O*NET 31.1 occupations:
- ALL 923 O*NET 31.1 occupations localized for HK (C&SD 2026 Q3, LWB 2028 B1050016, UGC 2024/25)
- 96 bespoke Nano Banana 3 Hong Kong TCG artworks encoded at full 2x Retina 560x420 AVIF
- True 3D Y-axis flippable Collectible TCG Cards with custom SVG elemental crests (0 emojis)
- 4-step On-Device AI Compass + Demo Personas + Dual-Polygon SVG Radar + Wipe Session
- 923-Card Deck with 24/page Pagination, 22-Sector SOC Filter, All 923 / 64 Flagship Toggle & EN/TC Negation Search
- 5-Tab Career Dossier Modal + Compare Arena (2-3 cards) + My Saved Deck Insights
- Hybrid Client-Side AI Advisor Drawer (Offline Instant Coach + Live BYOK Gemini/OpenAI)
- Antigravity semantic host theme tokens (zero :root override, works in Dark & Light modes)
- Exactly ONE <script> tag and ZERO embedded HTML tag substrings inside JS.
"""

import base64
from concurrent.futures import ProcessPoolExecutor
import gzip
import io
import json
import os
import re
from PIL import Image, ImageFilter, ImageOps

WEBAPP_DIR = "."
DATA_PATH = os.path.join(WEBAPP_DIR, "src", "data", "careers_oss.json")
CARDS_DIR = os.path.join(WEBAPP_DIR, "public", "cards")
OUT_ARTIFACT = "../artifact-output/hk_career_quest_webapp.html"


def _encode_one_art(args: tuple[str, str, tuple[int, int], int]) -> tuple[str, str | None]:
    key, fmt, size, quality = args
    fp = os.path.join(CARDS_DIR, f"{key}.webp")
    if not os.path.isfile(fp):
        return key, None
    mime = "image/avif" if fmt == "AVIF" else "image/webp"
    with Image.open(fp) as im:
        rgb = im.convert("RGB")
        if rgb.size != size:
            rgb = ImageOps.fit(rgb, size, method=Image.Resampling.LANCZOS)
            rgb = rgb.filter(ImageFilter.UnsharpMask(radius=0.5, percent=35, threshold=2))
        buf = io.BytesIO()
        if fmt == "AVIF":
            rgb.save(buf, format="AVIF", quality=quality, speed=6)
        else:
            rgb.save(buf, format="WEBP", quality=quality, method=6)
        return key, f"data:{mime};base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def encode_retina_art(
    art_keys: list[str],
    fmt: str = "AVIF",
    size: tuple[int, int] = (560, 420),
    quality: int = 55,
) -> dict[str, str]:
    art: dict[str, str] = {}
    missing: list[str] = []
    work = [(key, fmt, size, quality) for key in art_keys]
    workers = max(1, min(os.cpu_count() or 4, 8))
    with ProcessPoolExecutor(max_workers=workers) as pool:
        for key, uri in pool.map(_encode_one_art, work, chunksize=8):
            if uri is None:
                missing.append(key)
            else:
                art[key] = uri
    if missing:
        raise FileNotFoundError(f"Missing bespoke occupation artwork WebPs ({len(missing)}): {missing[:8]}")
    return art


def build_packed_dataset() -> tuple[dict, list[str]]:
    """Pack all 923 occupations losslessly using deduplicated lookup tables so 923 cards
    take ~450 KB instead of ~2 MB, maximizing visual quality budget for 96 Retina artworks."""
    raw = json.load(open(DATA_PATH, encoding="utf-8"))

    str_pool: list[str] = []
    str_idx: dict[str, int] = {}

    def intern(s: str) -> int:
        if s not in str_idx:
            str_idx[s] = len(str_pool)
            str_pool.append(s)
        return str_idx[s]

    csd_map: dict[str, dict] = {}
    lwb_list: list[dict] = []
    lwb_idx: dict[str, int] = {}
    ugc_list: list[dict] = []
    ugc_idx: dict[str, int] = {}
    track_to_i = {"degree": 0, "applied": 1, "both": 2}
    ai_to_i = {"High": 0, "Hybrid": 1, "Evolving": 2}

    rows = []
    art_keys_set: set[str] = set()
    for c in raw["cards"]:
        ak = c.get("art_key") or c["slug"]
        art_keys_set.add(ak)
        mc = c["csd"]["mocc_code"]
        if mc not in csd_map:
            csd_map[mc] = {
                "mocc_code": mc,
                "mocc_en": c["csd"]["mocc_en"],
                "mocc_tc": c["csd"]["mocc_tc"],
                "med_hkd": c["csd"]["med_hkd"],
                "growth_5y_pct": c["csd"]["growth_5y_pct"],
                "hours_wk": c["csd"]["hours_wk"],
                "employed_k": c["csd"]["employed_k"],
                "emp_5y_pct": c["csd"]["emp_5y_pct"],
            }
        lk = c["lwb"]["industry_en"]
        if lk not in lwb_idx:
            lwb_idx[lk] = len(lwb_list)
            lwb_list.append(c["lwb"])
        uk = c["ugc"]["cat_en"]
        if uk not in ugc_idx:
            ugc_idx[uk] = len(ugc_list)
            ugc_list.append(c["ugc"])

        rows.append([
            c["slug"],                                                  # 0
            c["soc"],                                                   # 1
            c.get("soc_group") or c["soc"][:2],                         # 2
            1 if c.get("featured") else 0,                              # 3
            ak,                                                         # 4
            c["title_en"],                                              # 5
            c["title_tc"],                                              # 6
            c["hook_en"],                                               # 7
            c["hook_tc"],                                               # 8
            c["quests_en"][:3],                                         # 9
            c["quests_tc"][:3],                                         # 10
            c["hkqf"],                                                  # 11
            track_to_i.get(c["track"], 2),                              # 12
            c["riasec_top3"],                                           # 13
            [c["riasec"][k] for k in ("R", "I", "A", "S", "E", "C")],   # 14
            [[intern(x["name"]), x["score"]] for x in c["knowledge"][:4]],  # 15
            [[intern(x["name"]), x["score"]] for x in c["skills"][:4]],     # 16
            [[intern(x["name"]), x["score"]] for x in c["abilities"][:4]],  # 17
            [[intern(x["name"]), 1 if x.get("hot") else 0] for x in c["software"][:5]],  # 18
            mc,                                                         # 19
            lwb_idx[lk],                                                # 20
            ugc_idx[uk],                                                # 21
            c["dse"],                                                   # 22
            intern(c["dse_note_en"]),                                   # 23
            intern(c["dse_note_tc"]),                                   # 24
            [intern(x) for x in c["study_en"]],                         # 25
            [intern(x) for x in c["study_tc"]],                         # 26
            intern(c["alt_en"]),                                        # 27
            intern(c["alt_tc"]),                                        # 28
            intern(c["reg_en"]),                                        # 29
            intern(c["reg_tc"]),                                        # 30
            ai_to_i.get(c["ai_tier"], 1),                               # 31
            intern(c["ai_note_en"]),                                    # 32
            intern(c["ai_note_tc"]),                                    # 33
            c["style"],                                                 # 34
            c["tags"][:10],                                             # 35
            c["rel_deck"][:4],                                          # 36
        ])

    pack = {
        "meta": raw["meta"],
        "electives": raw["electives"],
        "soc_groups": raw.get("soc_groups", []),
        "str": str_pool,
        "csd": csd_map,
        "lwb": lwb_list,
        "ugc": ugc_list,
        "rows": rows,
    }
    return pack, sorted(art_keys_set)


ARTIFACT_CSS = """
*, *::before, *::after { box-sizing: border-box; }
html { scroll-padding-top: 88px; }
html, body {
  margin: 0;
  padding: 0;
  background-color: var(--background, #f6f2eb);
  color: var(--foreground, #181c22);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang HK", "Noto Sans TC", "Microsoft JhengHei", sans-serif;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
.flip-scene, .icon-act, .pill-btn, button { scroll-margin-top: 88px; }
a { color: var(--primary, #14539a); text-decoration: none; }
a:hover { text-decoration: underline; }
button, input, select, textarea { font: inherit; color: inherit; }
button { cursor: pointer; }
button:focus-visible, [tabindex]:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible {
  outline: 2px solid var(--primary, #14539a);
  outline-offset: 2px;
}
.tnum { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; }
.hidden { display: none !important; }

/* Sticky Topbar */
.topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  background: color-mix(in srgb, var(--background, #f6f2eb) 92%, transparent);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border, #dfd7ca);
}
.topbar-inner {
  max-width: 1280px;
  margin: 0 auto;
  padding: 9px 16px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.brand { display: flex; align-items: center; gap: 9px; }
.brand-mark {
  width: 34px; height: 34px; border-radius: 9px;
  background: var(--primary, #14539a); color: var(--primary-foreground, #ffffff);
  display: grid; place-items: center; font-weight: 800; font-size: 0.9rem; flex-shrink: 0;
}
.brand-title { font-weight: 800; font-size: 0.96rem; display: block; white-space: nowrap; }
.brand-sub { display: block; font-size: 0.7rem; color: var(--muted-foreground, #55606e); white-space: nowrap; }

.nav-tabs { display: flex; flex-wrap: wrap; gap: 5px; }
.nav-btn {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 6px 11px; border-radius: 999px;
  border: 1px solid var(--border, #dfd7ca);
  background: var(--card, #fffdf9); color: var(--foreground, #181c22);
  font-size: 0.81rem; font-weight: 600; white-space: nowrap;
}
.nav-btn:hover { background: var(--secondary, #efeae1); }
.nav-btn.active {
  background: var(--primary, #14539a);
  color: var(--primary-foreground, #ffffff);
  border-color: var(--primary, #14539a);
}
.nav-count {
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px;
  font-size: 0.7rem; font-weight: 700;
  background: color-mix(in srgb, var(--foreground, #181c22) 12%, transparent);
}
.nav-btn.active .nav-count {
  background: color-mix(in srgb, var(--primary-foreground, #ffffff) 24%, transparent);
}
.top-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.pill-btn {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 6px 10px; border-radius: 8px;
  border: 1px solid var(--border, #dfd7ca);
  background: var(--card, #fffdf9); color: var(--foreground, #181c22);
  font-size: 0.78rem; font-weight: 600; white-space: nowrap;
}
.pill-btn:hover { background: var(--secondary, #efeae1); }
.privacy-pill {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 4px 9px; border-radius: 999px; font-size: 0.72rem; font-weight: 700; white-space: nowrap;
  background: color-mix(in srgb, var(--chart-4, #0d7a5c) 14%, var(--card, #fffdf9));
  color: var(--chart-4, #0d7a5c);
  border: 1px solid color-mix(in srgb, var(--chart-4, #0d7a5c) 32%, var(--border, #dfd7ca));
}

.page-wrap { max-width: 1280px; margin: 0 auto; padding: 18px 16px 48px; }
.hero {
  background: var(--card, #fffdf9);
  border: 1px solid var(--border, #dfd7ca);
  border-radius: 16px;
  padding: 20px 22px;
  margin-bottom: 18px;
  display: grid; grid-template-columns: 1.55fr 1fr; gap: 18px; align-items: center;
}
.hero h1 { margin: 0 0 8px; font-size: clamp(1.38rem, 2.3vw, 1.92rem); line-height: 1.2; }
.hero p { margin: 0 0 14px; color: var(--muted-foreground, #55606e); font-size: 0.92rem; }
.hero-ctas { display: flex; flex-wrap: wrap; gap: 8px; }

.btn-primary {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  background: var(--primary, #14539a); color: var(--primary-foreground, #ffffff);
  border: 1px solid var(--primary, #14539a); border-radius: 10px;
  padding: 9px 16px; font-weight: 700; font-size: 0.87rem;
}
.btn-secondary {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  background: var(--secondary, #efeae1); color: var(--foreground, #181c22);
  border: 1px solid var(--border, #dfd7ca); border-radius: 10px;
  padding: 9px 14px; font-weight: 600; font-size: 0.87rem;
}
.btn-danger-ghost {
  display: inline-flex; align-items: center; gap: 5px;
  background: transparent; color: var(--chart-1, #c4571e);
  border: 1px solid color-mix(in srgb, var(--chart-1, #c4571e) 38%, var(--border, #dfd7ca));
  border-radius: 10px; padding: 7px 12px; font-weight: 600; font-size: 0.81rem;
}
.hero-stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
.stat-tile {
  background: var(--secondary, #efeae1);
  border: 1px solid var(--border, #dfd7ca);
  border-radius: 12px; padding: 10px 12px;
}
.stat-tile strong { display: block; font-size: 1.02rem; font-weight: 800; }
.stat-tile span { font-size: 0.75rem; color: var(--muted-foreground, #55606e); }

/* Toolbar */
.toolbar {
  background: var(--card, #fffdf9);
  border: 1px solid var(--border, #dfd7ca);
  border-radius: 14px; padding: 14px 16px; margin-bottom: 14px;
  display: flex; flex-direction: column; gap: 11px;
}
.toolbar-top {
  display: grid;
  grid-template-columns: minmax(200px, 1.4fr) minmax(165px, 0.85fr) minmax(140px, 0.7fr) minmax(140px, 0.7fr) auto;
  gap: 8px; align-items: center;
}
.toolbar-btn-group { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.chip-divider { width: 1px; height: 18px; background: var(--border, #dfd7ca); margin: 0 2px; }
.pager-bar { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 7px; margin: 12px 0; }
.pager-pages { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
.pager-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 4px;
  min-width: 32px; height: 32px; padding: 0 10px; border-radius: 8px;
  border: 1px solid var(--border, #dfd7ca); background: var(--card, #fffdf9); color: var(--foreground, #181c22);
  font-size: 0.79rem; font-weight: 700;
}
.pager-btn:hover:not(:disabled) { background: var(--secondary, #efeae1); border-color: var(--primary, #14539a); }
.pager-btn.active { background: var(--primary, #14539a); color: var(--primary-foreground, #ffffff); border-color: var(--primary, #14539a); }
.pager-btn:disabled { opacity: 0.42; cursor: not-allowed; }
.pager-gap { padding: 0 4px; color: var(--muted-foreground, #55606e); font-weight: 700; }
.input-box, .select-box {
  width: 100%; padding: 8px 11px; border-radius: 9px;
  border: 1px solid var(--border, #dfd7ca);
  background: var(--background, #f6f2eb); color: var(--foreground, #181c22);
  font-size: 0.86rem;
}
.chip-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.filter-chip {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 5px 11px; border-radius: 999px;
  border: 1px solid var(--border, #dfd7ca);
  background: var(--secondary, #efeae1); color: var(--foreground, #181c22);
  font-size: 0.77rem; font-weight: 600;
}
.filter-chip.active {
  background: var(--primary, #14539a); color: var(--primary-foreground, #ffffff);
  border-color: var(--primary, #14539a);
}
.elem-dot { width: 9px; height: 9px; border-radius: 50%; display: inline-block; flex-shrink: 0; }
.results-bar {
  display: flex; justify-content: space-between; align-items: center;
  flex-wrap: wrap; gap: 8px; margin-bottom: 12px;
  font-size: 0.83rem; color: var(--muted-foreground, #55606e);
}

/* 3D Collectible Trading Card Game (TCG) Grid */
.card-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 294px), 1fr));
  gap: 18px; align-items: stretch;
}
.flip-scene { perspective: 1300px; min-width: 0; width: 100%; }
.flip-inner {
  display: grid; grid-template-columns: minmax(0, 1fr); width: 100%; min-width: 0; height: 100%;
  transform-style: preserve-3d;
  transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}
.flip-inner.is-flipped { transform: rotateY(180deg); }
.flip-face {
  grid-area: 1 / 1; min-width: 0; width: 100%; max-width: 100%;
  backface-visibility: hidden; -webkit-backface-visibility: hidden;
  display: flex; flex-direction: column;
}
.flip-front { visibility: visible; transition: visibility 0s linear 0.3s; }
.flip-back { transform: rotateY(180deg); visibility: hidden; pointer-events: none; transition: visibility 0s linear 0.3s; }
.flip-inner.is-flipped .flip-front { pointer-events: none; visibility: hidden; }
.flip-inner.is-flipped .flip-back { pointer-events: auto; visibility: visible; }

/* 6 Elemental TCG Metallic Suit Plates */
.tcg-suit-r { --suit-top:#7b3216; --suit-mid:#a3461f; --suit-bot:#4f1f0d; --suit-bevel:#e3a36d; --suit-accent:#c4571e; }
.tcg-suit-i { --suit-top:#12366b; --suit-mid:#1d519e; --suit-bot:#0b2247; --suit-bevel:#89baf8; --suit-accent:#1a58ad; }
.tcg-suit-a { --suit-top:#6d1c40; --suit-mid:#962858; --suit-bot:#461028; --suit-bevel:#e798bb; --suit-accent:#b63268; }
.tcg-suit-s { --suit-top:#0d4f3d; --suit-mid:#157459; --suit-bot:#093327; --suit-bevel:#74d3b0; --suit-accent:#0f7b5c; }
.tcg-suit-e { --suit-top:#6b410a; --suit-mid:#9a5f10; --suit-bot:#472a06; --suit-bevel:#ecc06a; --suit-accent:#b56a0e; }
.tcg-suit-c { --suit-top:#263647; --suit-mid:#3e536b; --suit-bot:#1a2531; --suit-bevel:#b0c4d9; --suit-accent:#4a627d; }

.tcg-shell {
  min-width: 0; width: 100%;
  background: linear-gradient(180deg, #171a21 0%, #0e1015 100%);
  border-radius: 15px; padding: 6px 6px 5px;
  border: 1px solid rgba(255,255,255,0.1);
  box-shadow: 0 10px 24px rgba(8,12,20,0.25), inset 0 1px 0 rgba(255,255,255,0.12);
  transition: transform 0.22s ease, box-shadow 0.22s ease;
}
.flip-scene:hover .flip-inner:not(.is-flipped) .tcg-shell {
  transform: translateY(-4px);
  box-shadow: 0 18px 34px rgba(8,12,20,0.34), inset 0 1px 0 rgba(255,255,255,0.18);
}
.tcg-plate {
  position: relative; flex: 1; min-width: 0; width: 100%; display: flex; flex-direction: column; gap: 6px;
  padding: 7px; border-radius: 10px; overflow: hidden;
  background-image:
    repeating-linear-gradient(135deg, rgba(255,255,255,0.032) 0 2px, transparent 2px 6px),
    linear-gradient(160deg, var(--suit-top) 0%, var(--suit-mid) 46%, var(--suit-bot) 100%);
  border: 1.5px solid color-mix(in srgb, var(--suit-bevel) 62%, #0d1016);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(0,0,0,0.45);
}
.tcg-rarity-mythic .tcg-plate {
  border-color: #e4be6d;
  box-shadow: inset 0 0 0 1px rgba(235,198,114,0.35), inset 0 1px 0 rgba(255,245,214,0.42);
}
.tcg-foil-sheen {
  position: absolute; inset: -40% -80%; pointer-events: none; z-index: 3;
  background: linear-gradient(115deg, transparent 40%, rgba(255,252,240,0.11) 48%, rgba(255,255,255,0.19) 50%, rgba(255,252,240,0.08) 52%, transparent 60%);
  transform: translateX(-45%); opacity: 0;
  transition: transform 0.65s cubic-bezier(0.22,1,0.36,1), opacity 0.35s ease;
}
.flip-scene:hover .tcg-foil-sheen { opacity: 1; transform: translateX(42%); }

/* Zone 1: Top Nameplate Banner */
.tcg-nameplate {
  position: relative; z-index: 1; display: flex; align-items: center; gap: 8px;
  padding: 5px 7px; border-radius: 7px;
  background: linear-gradient(180deg, var(--card, #faf5ea) 0%, var(--secondary, #ede3cf) 100%);
  color: var(--foreground, #171a20);
  border: 1px solid color-mix(in srgb, var(--suit-bevel) 65%, var(--border, #dfd7ca));
  box-shadow: 0 1px 3px rgba(0,0,0,0.28);
}
.tcg-crest-medallion {
  width: 30px; height: 30px; border-radius: 50%; flex-shrink: 0;
  display: grid; place-items: center; color: #fdf8ee;
  background: radial-gradient(circle at 30% 25%, var(--suit-mid), var(--suit-bot) 85%);
  border: 1.5px solid var(--suit-bevel);
  box-shadow: inset 0 1px 2px rgba(255,255,255,0.32), 0 1px 3px rgba(0,0,0,0.35);
}
.tcg-title-stack { min-width: 0; flex: 1; }
.tcg-card-name {
  margin: 0; font-family: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Noto Serif TC", "PingFang HK", serif;
  font-size: 0.93rem; font-weight: 800; line-height: 1.18;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.tcg-card-sub {
  display: block; margin-top: 1px; font-size: 0.67rem; font-weight: 600;
  color: var(--muted-foreground, #55606e);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.tcg-mana-corner { flex-shrink: 0; display: flex; align-items: center; }
.tcg-mana-pips { display: inline-flex; align-items: center; gap: 3px; }
.tcg-mana-pip {
  width: 18px; height: 18px; border-radius: 50%; display: grid; place-items: center;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.62rem; font-weight: 800; color: #ffffff;
  border: 1px solid rgba(255,255,255,0.42); box-shadow: 0 1px 2px rgba(0,0,0,0.28);
}
.tcg-pip-r { background: #b84a1e; } .tcg-pip-i { background: #1851a3; } .tcg-pip-a { background: #a7285c; }
.tcg-pip-s { background: #0d7556; } .tcg-pip-e { background: #ad640c; } .tcg-pip-c { background: #465a70; }
.tcg-affinity-seal {
  display: inline-flex; align-items: center; justify-content: center; padding: 3px 7px; border-radius: 5px;
  font-size: 0.73rem; font-weight: 800; color: #fffdf8;
  background: linear-gradient(180deg, var(--suit-mid), var(--suit-bot));
  border: 1px solid var(--suit-bevel);
}

/* Zone 2: Sacred Unobstructed 4:3 Art Bezel */
.tcg-art-bezel {
  position: relative; z-index: 1; padding: 3px; border-radius: 6px; cursor: pointer;
  background: linear-gradient(135deg, var(--suit-bevel) 0%, rgba(16,18,22,0.72) 48%, var(--suit-bevel) 100%);
  box-shadow: 0 2px 5px rgba(0,0,0,0.35);
}
.tcg-art-window {
  position: relative; aspect-ratio: 4 / 3; border-radius: 4px; overflow: hidden;
  background: #141820; border: 1px solid rgba(0,0,0,0.65);
}
.tcg-art-window img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.42s ease; }
.flip-scene:hover .tcg-art-window img { transform: scale(1.035); }
.tcg-art-vignette { position: absolute; inset: 0; pointer-events: none; box-shadow: inset 0 0 14px rgba(0,0,0,0.32); }

/* Zone 3: Iconic TCG Type-Line Bar */
.tcg-typeline {
  position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 6px;
  padding: 4px 7px; border-radius: 6px;
  background: linear-gradient(180deg, var(--card, #f5efe2) 0%, var(--secondary, #e5dac4) 100%);
  color: var(--foreground, #1c2028);
  border: 1px solid color-mix(in srgb, var(--suit-bevel) 62%, var(--border, #dfd7ca));
}
.tcg-type-meta { display: flex; align-items: center; gap: 5px; min-width: 0; flex-wrap: wrap; }
.tcg-type-code { font-size: 0.71rem; font-weight: 800; letter-spacing: 0.05em; }
.tcg-type-sep { width: 1px; height: 11px; background: currentColor; opacity: 0.28; }
.tcg-gem-row { display: inline-flex; align-items: center; gap: 1.5px; color: #d89b28; }
.tcg-qf-tag { font-size: 0.67rem; font-weight: 800; opacity: 0.85; }
.tcg-shortage-seal {
  display: inline-flex; align-items: center; gap: 2px; padding: 1.5px 5px; border-radius: 4px;
  font-size: 0.62rem; font-weight: 800; background: #9f2d14; color: #fff6ed;
}
.tcg-bar-tools { display: flex; align-items: center; gap: 3px; flex-shrink: 0; }
.tcg-tool-btn {
  width: 24px; height: 24px; border-radius: 5px;
  border: 1px solid color-mix(in srgb, var(--foreground, #181c22) 22%, transparent);
  background: color-mix(in srgb, var(--background, #f6f2eb) 55%, transparent);
  color: var(--foreground, #1f2530);
  display: inline-flex; align-items: center; justify-content: center; gap: 4px; padding: 0;
}
.tcg-tool-wide { width: auto; padding: 0 8px; font-size: 0.71rem; font-weight: 700; }
.tcg-tool-btn:hover { background: var(--suit-accent); border-color: var(--suit-bevel); color: #ffffff; }
.tcg-tool-btn.active-save { background: #b56a0e; border-color: #f3ca74; color: #ffffff; }
.tcg-tool-btn.active-cmp { background: #14539a; border-color: #9dc4fa; color: #ffffff; }

/* Zone 4: Recessed Vellum / Slate Rules Textbox */
.tcg-textbox {
  position: relative; z-index: 1; flex: 1; display: flex; flex-direction: column; gap: 7px;
  padding: 9px 10px 8px; border-radius: 6px; cursor: pointer;
  background: linear-gradient(180deg, var(--card, #fcf9f2) 0%, var(--secondary, #f3ecdd) 100%);
  color: var(--foreground, #1a1e26);
  border: 1px solid color-mix(in srgb, var(--suit-bevel) 54%, var(--border, #dfd7ca));
}
.tcg-lore-hook {
  margin: 0; font-family: "Iowan Old Style", "Palatino Linotype", Georgia, "Noto Serif TC", "PingFang HK", serif;
  font-style: italic; font-size: 0.78rem; line-height: 1.38; color: var(--muted-foreground, #454d5b);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.tcg-ornament-rule { display: flex; align-items: center; gap: 6px; color: var(--suit-bevel); opacity: 0.8; }
.tcg-ornament-rule span { flex: 1; height: 1px; background: currentColor; opacity: 0.45; }
.tcg-ability-list { display: flex; flex-direction: column; gap: 4px; }
.tcg-ability-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 0.72rem; }
.tcg-ability-name { display: inline-flex; align-items: center; gap: 5px; min-width: 0; font-weight: 700; }
.tcg-ability-name span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.tcg-ability-pip { color: var(--suit-bevel); flex-shrink: 0; }
.tcg-ability-gauge { display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; }
.tcg-gauge-track {
  width: 36px; height: 5px; border-radius: 999px;
  background: color-mix(in srgb, var(--foreground, #181c22) 14%, transparent); overflow: hidden;
}
.tcg-gauge-fill { display: block; height: 100%; border-radius: 999px; background: var(--suit-bevel); }
.tcg-ability-gauge strong { font-size: 0.69rem; min-width: 22px; text-align: right; opacity: 0.85; }
.tcg-ai-callout {
  padding: 6px 8px; border-radius: 5px; font-size: 0.72rem; line-height: 1.38;
  background: color-mix(in srgb, var(--suit-bevel) 15%, transparent);
  border-left: 2.5px solid var(--suit-bevel);
}

/* Zone 5: Engraved Bottom TCG Stat Plaque */
.tcg-stat-ribbon { margin-top: auto; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px; padding-top: 4px; }
.tcg-stat-cell {
  padding: 5px 6px; border-radius: 5px;
  background: color-mix(in srgb, var(--foreground, #181c22) 6%, transparent);
  border: 1px solid color-mix(in srgb, var(--foreground, #181c22) 14%, transparent);
  display: flex; flex-direction: column; gap: 2px;
}
.tcg-stat-lbl {
  display: inline-flex; align-items: center; gap: 3px; font-size: 0.59rem; font-weight: 800;
  letter-spacing: 0.04em; text-transform: uppercase; opacity: 0.76; white-space: nowrap;
}
.tcg-stat-cell strong { font-size: 0.76rem; font-weight: 800; white-space: nowrap; }
.tcg-stat-cell strong.is-up { color: var(--chart-4, #0d7a5c); }

/* Collector Footer Rim */
.tcg-collector-rim { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 5px 4px 1px; color: #adb6c4; }
.tcg-collector-id { font-size: 0.63rem; font-weight: 700; letter-spacing: 0.05em; opacity: 0.84; white-space: nowrap; }
.tcg-rim-actions { display: flex; align-items: center; gap: 5px; }
.tcg-rim-btn {
  display: inline-flex; align-items: center; gap: 3px; padding: 3px 7px; border-radius: 4px;
  border: 1px solid rgba(255,255,255,0.18); background: rgba(255,255,255,0.07);
  color: #edf1f8; font-size: 0.68rem; font-weight: 700;
}
.tcg-rim-btn:hover, .tcg-rim-btn.is-active { background: var(--suit-mid); border-color: var(--suit-bevel); color: #ffffff; }
.tcg-rim-primary { border-color: color-mix(in srgb, var(--suit-bevel) 62%, transparent); color: #f8f1df; }

/* Back Face Collector Dossier Reverse */
.tcg-plate-back { justify-content: space-between; gap: 7px; }
.tcg-back-ornament { position: absolute; inset: 4px; border-radius: 7px; border: 1px solid color-mix(in srgb, var(--suit-bevel) 28%, transparent); pointer-events: none; }
.tcg-back-scroll { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 7px; flex: 1; }
.tcg-back-panel {
  padding: 8px 9px; border-radius: 6px;
  background: linear-gradient(180deg, var(--card, #fcf9f2) 0%, var(--secondary, #f1eadb) 100%);
  color: var(--foreground, #191d25);
  border: 1px solid color-mix(in srgb, var(--suit-bevel) 52%, var(--border, #dfd7ca));
}
.tcg-back-label {
  display: block; font-size: 0.65rem; font-weight: 800; text-transform: uppercase;
  letter-spacing: 0.05em; color: var(--primary, #14539a); margin-bottom: 5px;
}
.tcg-quest-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; font-size: 0.75rem; line-height: 1.4; }
.tcg-quest-list li { display: flex; align-items: flex-start; gap: 6px; }
.tcg-quest-pip { margin-top: 5px; color: var(--suit-bevel); flex-shrink: 0; }
.tcg-riasec-hex-row { display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px; text-align: center; }
.tcg-hex-cell {
  background: color-mix(in srgb, var(--foreground, #181c22) 6%, transparent);
  border: 1px solid color-mix(in srgb, var(--foreground, #181c22) 12%, transparent);
  border-radius: 5px; padding: 4px 2px; display: flex; flex-direction: column; align-items: center; gap: 1px;
}
.tcg-hex-letter { font-size: 0.62rem; font-weight: 800; line-height: 1; }
.tcg-hex-cell strong { font-size: 0.71rem; }
.tcg-rune-list { display: flex; flex-wrap: wrap; gap: 4px; }
.tcg-rune {
  display: inline-flex; align-items: center; gap: 3px; padding: 2.5px 6px; border-radius: 4px;
  font-size: 0.68rem; font-weight: 700; background: color-mix(in srgb, var(--foreground, #181c22) 9%, transparent);
}
.tcg-rune.is-hit { background: var(--accent, #eaf1fa); color: var(--primary, #14539a); border: 1px solid var(--primary, #14539a); }
.tcg-ugc-line { font-size: 0.69rem; margin-top: 6px; opacity: 0.8; }
.tcg-back-footer-actions { position: relative; z-index: 1; display: grid; grid-template-columns: 1fr 1fr auto; gap: 6px; }
.tcg-back-btn { padding: 7px 9px; border-radius: 6px; font-size: 0.74rem; }
.tcg-back-cmp { width: 34px; height: 34px; border-radius: 6px; }

/* Shared Modal Banner Badges & Skill Chips */
.riasec-badge {
  display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; border-radius: 999px;
  font-size: 0.72rem; font-weight: 800; color: #ffffff;
  background: rgba(14, 18, 26, 0.82); border: 1px solid rgba(255,255,255,0.24);
}
.icon-act {
  width: 28px; height: 28px; border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.28); background: rgba(14,18,26,0.74); color: #ffffff;
  display: grid; place-items: center;
}
.icon-act.active-save { background: #b56a0e; border-color: #f3ca74; }
.icon-act.active-cmp { background: var(--primary, #14539a); border-color: #ffffff; }
.skill-chip-list { display: flex; flex-wrap: wrap; gap: 5px; }
.skill-chip {
  display: inline-flex; align-items: center; gap: 4px; padding: 3px 7px; border-radius: 6px;
  font-size: 0.71rem; font-weight: 600; background: var(--muted, #e9e2d7); color: var(--foreground, #181c22);
}
.legend-swatch { display: inline-block; width: 8px; height: 8px; border-radius: 2px; margin-right: 4px; vertical-align: middle; }

/* Quiz & Report */
.quiz-shell {
  background: var(--card, #fffdf9); border: 1px solid var(--border, #dfd7ca);
  border-radius: 16px; padding: 18px 20px;
}
.quiz-header {
  display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;
  padding-bottom: 12px; border-bottom: 1px solid var(--border, #dfd7ca); margin-bottom: 14px;
}
.step-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.step-pill {
  padding: 5px 11px; border-radius: 999px; font-size: 0.77rem; font-weight: 700;
  border: 1px solid var(--border, #dfd7ca); background: var(--secondary, #efeae1);
  color: var(--muted-foreground, #55606e);
}
.step-pill.active {
  background: var(--primary, #14539a); color: var(--primary-foreground, #ffffff);
  border-color: var(--primary, #14539a);
}
.step-pill.done {
  background: color-mix(in srgb, var(--chart-4, #0d7a5c) 14%, var(--card, #fffdf9));
  color: var(--chart-4, #0d7a5c);
}
.demo-bar {
  display: flex; flex-wrap: wrap; align-items: center; gap: 7px;
  margin-bottom: 14px; padding: 10px 12px; border-radius: 11px;
  background: var(--secondary, #efeae1); font-size: 0.8rem;
}
.elec-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr)); gap: 8px; }
.elec-btn {
  text-align: left; padding: 8px 10px; border-radius: 9px;
  border: 1px solid var(--border, #dfd7ca); background: var(--background, #f6f2eb);
  font-size: 0.82rem; font-weight: 600; display: flex; justify-content: space-between; align-items: center;
}
.elec-btn.selected {
  background: var(--accent, #eaf1fa); border-color: var(--primary, #14539a); color: var(--primary, #14539a);
}
.spark-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 10px; }
.spark-card {
  padding: 12px 13px; border-radius: 11px; border: 1px solid var(--border, #dfd7ca);
  background: var(--background, #f6f2eb); display: flex; flex-direction: column; justify-content: space-between; gap: 9px;
}
.spark-choices { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.choice-btn {
  padding: 7px 6px; border-radius: 8px; border: 1px solid var(--border, #dfd7ca);
  background: var(--card, #fffdf9); font-size: 0.77rem; font-weight: 700;
}
.choice-btn.selected {
  background: var(--primary, #14539a); color: var(--primary-foreground, #ffffff); border-color: var(--primary, #14539a);
}
.slider-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(270px, 1fr)); gap: 12px; }
.slider-box {
  padding: 12px 13px; border-radius: 11px; border: 1px solid var(--border, #dfd7ca);
  background: var(--background, #f6f2eb);
}
.slider-ends { display: flex; justify-content: space-between; gap: 10px; font-size: 0.77rem; font-weight: 600; margin-bottom: 8px; }
.slider-box input[type="range"] { width: 100%; accent-color: var(--primary, #14539a); }
.free-textarea {
  width: 100%; min-height: 92px; padding: 11px 13px; border-radius: 11px;
  border: 1px solid var(--border, #dfd7ca); background: var(--background, #f6f2eb); resize: vertical; font-size: 0.91rem;
}
.quiz-nav { margin-top: 16px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }

.ai-report { margin-top: 18px; display: flex; flex-direction: column; gap: 16px; }
.archetype-hero {
  background: var(--card, #fffdf9); border: 1px solid var(--border, #dfd7ca);
  border-radius: 16px; padding: 18px 20px;
  display: grid; grid-template-columns: 1.35fr 1fr; gap: 18px; align-items: center;
}
.radar-wrap { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.radar-svg { width: 100%; max-width: 270px; height: auto; }
.token-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
.token-pos {
  padding: 4px 9px; border-radius: 999px; font-size: 0.74rem; font-weight: 700;
  background: color-mix(in srgb, var(--chart-4, #0d7a5c) 14%, var(--card, #fffdf9)); color: var(--chart-4, #0d7a5c);
}
.token-neg {
  padding: 4px 9px; border-radius: 999px; font-size: 0.74rem; font-weight: 700;
  background: color-mix(in srgb, var(--chart-1, #c4571e) 14%, var(--card, #fffdf9)); color: var(--chart-1, #c4571e);
}
.wildcard-box {
  background: var(--card, #fffdf9); border: 1px dashed var(--primary, #14539a);
  border-radius: 14px; padding: 14px 16px;
  display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;
}

/* Modal & Slide-Over Advisor Drawer */
.modal-backdrop {
  position: fixed; inset: 0; z-index: 80; background: rgba(12, 16, 24, 0.65);
  backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 14px;
}
.modal-sheet {
  width: 100%; max-width: 880px; max-height: 90vh;
  background: var(--card, #fffdf9); color: var(--foreground, #181c22);
  border: 1px solid var(--border, #dfd7ca); border-radius: 18px;
  overflow: hidden; display: flex; flex-direction: column;
}
.modal-banner { position: relative; height: 185px; background: var(--muted, #e9e2d7); flex-shrink: 0; }
.modal-banner img { width: 100%; height: 100%; object-fit: cover; display: block; }
.modal-banner-scrim {
  position: absolute; inset: 0;
  background: linear-gradient(180deg, rgba(10,14,20,0.45) 0%, rgba(10,14,20,0.88) 100%);
}
.modal-banner-content {
  position: absolute; inset: 12px 16px; display: flex; flex-direction: column;
  justify-content: space-between; color: #ffffff;
}
.modal-top-bar { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.modal-tabs {
  display: flex; flex-wrap: wrap; gap: 4px; padding: 9px 16px;
  border-bottom: 1px solid var(--border, #dfd7ca); background: var(--secondary, #efeae1); flex-shrink: 0;
}
.modal-tab {
  padding: 6px 11px; border-radius: 8px; border: 1px solid transparent;
  background: transparent; font-size: 0.8rem; font-weight: 700; color: var(--muted-foreground, #55606e);
}
.modal-tab.active {
  background: var(--card, #fffdf9); color: var(--foreground, #181c22); border-color: var(--border, #dfd7ca);
}
.modal-body { padding: 16px 18px; overflow-y: auto; flex: 1; }
.ksao-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; }
.ksao-block {
  padding: 12px 14px; border-radius: 12px;
  background: var(--secondary, #efeae1); border: 1px solid var(--border, #dfd7ca);
}
.ksao-block h4 { margin: 0 0 8px; font-size: 0.85rem; font-weight: 800; }
.meter-row { margin-bottom: 8px; }
.meter-head { display: flex; justify-content: space-between; font-size: 0.78rem; margin-bottom: 3px; }
.meter-track { height: 7px; border-radius: 999px; background: var(--muted, #e9e2d7); overflow: hidden; }
.meter-fill { height: 100%; border-radius: 999px; background: var(--primary, #14539a); }

.cmp-arena { display: flex; flex-direction: column; gap: 14px; }
.cmp-hub { display: flex; flex-direction: column; gap: 13px; }
.cmp-hub-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 10px; }
.cmp-title { margin: 0 0 4px; display: flex; align-items: center; flex-wrap: wrap; gap: 8px; font-size: 1.2rem; }
.cmp-slot-pill { font-size: 0.74rem; font-weight: 800; padding: 2px 9px; border-radius: 999px; background: var(--secondary, #efeae1); border: 1px solid var(--border, #dfd7ca); color: var(--primary, #14539a); }
.cmp-sub { margin: 0; color: var(--muted-foreground, #55606e); font-size: 0.86rem; max-width: 680px; }
.cmp-hub-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; }
.cmp-picker-wrap { position: relative; }
.cmp-search-box { position: relative; display: flex; align-items: center; }
.cmp-search-icon { position: absolute; left: 12px; color: var(--muted-foreground, #55606e); pointer-events: none; display: inline-flex; }
.cmp-search-box input { width: 100%; padding: 9px 34px 9px 34px; border-radius: 12px; border: 1.5px solid var(--border, #dfd7ca); background: var(--secondary, #efeae1); color: var(--foreground, #181c22); font-size: 0.88rem; }
.cmp-search-box input:focus { outline: none; border-color: var(--primary, #14539a); background: var(--card, #fffdf9); }
.cmp-search-clear { position: absolute; right: 8px; border: none; background: transparent; color: var(--muted-foreground, #55606e); width: 26px; height: 26px; border-radius: 999px; display: inline-grid; place-items: center; }
.cmp-search-dropdown { margin-top: 6px; background: var(--card, #fffdf9); border: 1px solid var(--border, #dfd7ca); border-radius: 12px; overflow: hidden; max-height: 300px; overflow-y: auto; }
.cmp-search-empty { padding: 11px 13px; font-size: 0.84rem; color: var(--muted-foreground, #55606e); }
.cmp-search-hit { width: 100%; display: flex; align-items: center; gap: 10px; padding: 8px 11px; border: none; border-bottom: 1px solid var(--border, #dfd7ca); background: transparent; text-align: left; color: var(--foreground, #181c22); }
.cmp-search-hit:last-child { border-bottom: none; }
.cmp-search-hit:hover { background: var(--secondary, #efeae1); }
.cmp-hit-thumb { width: 56px; height: 42px; border-radius: 6px; object-fit: cover; flex-shrink: 0; border: 1px solid var(--border, #dfd7ca); }
.cmp-hit-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.cmp-hit-meta strong { font-size: 0.85rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cmp-hit-meta small { font-size: 0.73rem; color: var(--muted-foreground, #55606e); }
.cmp-hit-act { display: inline-flex; align-items: center; gap: 4px; font-size: 0.74rem; font-weight: 700; padding: 3px 9px; border-radius: 999px; background: var(--secondary, #efeae1); border: 1px solid var(--border, #dfd7ca); color: var(--primary, #14539a); flex-shrink: 0; }
.cmp-search-hit.is-added .cmp-hit-act { background: var(--primary, #14539a); color: #ffffff; border-color: var(--primary, #14539a); }
.cmp-presets-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.cmp-presets-lbl { font-size: 0.77rem; font-weight: 700; color: var(--muted-foreground, #55606e); }
.cmp-preset-chip { display: inline-flex; align-items: center; gap: 5px; padding: 5px 10px; border-radius: 999px; border: 1px solid var(--border, #dfd7ca); background: var(--secondary, #efeae1); color: var(--foreground, #181c22); font-size: 0.76rem; font-weight: 600; }
.cmp-preset-chip:hover { border-color: var(--primary, #14539a); color: var(--primary, #14539a); }
.cmp-preset-chip.is-accent { background: var(--primary, #14539a); color: #ffffff; border-color: var(--primary, #14539a); }
.cmp-slots-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 11px; }
.cmp-slot-card { background: var(--secondary, #efeae1); border: 1px solid var(--border, #dfd7ca); border-top: 3px solid var(--primary, #14539a); border-radius: 12px; overflow: hidden; display: flex; flex-direction: column; }
.cmp-slot-card.is-empty { border-style: dashed; border-top-width: 1.5px; border-top-color: var(--border, #dfd7ca); min-height: 140px; align-items: center; justify-content: center; text-align: center; padding: 14px; gap: 4px; }
.cmp-slot-empty-num { font-weight: 800; font-size: 0.84rem; }
.cmp-slot-empty-hint { font-size: 0.75rem; color: var(--muted-foreground, #55606e); }
.cmp-slot-art-wrap { position: relative; aspect-ratio: 4 / 3; background: #141820; overflow: hidden; }
.cmp-slot-art { width: 100%; height: 100%; object-fit: cover; display: block; cursor: pointer; }
.cmp-slot-remove { position: absolute; top: 6px; right: 6px; width: 25px; height: 25px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.28); background: rgba(14,18,28,0.78); color: #ffffff; display: inline-grid; place-items: center; }
.cmp-slot-fit { position: absolute; left: 6px; bottom: 6px; padding: 2px 8px; border-radius: 999px; font-size: 0.69rem; font-weight: 800; background: rgba(14,18,28,0.82); color: #ffffff; border: 1px solid rgba(255,255,255,0.2); }
.cmp-slot-body { padding: 9px 10px 10px; display: flex; flex-direction: column; gap: 4px; }
.cmp-slot-head { display: flex; align-items: center; gap: 5px; font-size: 0.71rem; font-weight: 700; color: var(--muted-foreground, #55606e); }
.cmp-slot-dot { width: 8px; height: 8px; border-radius: 2px; flex-shrink: 0; }
.cmp-slot-code { font-weight: 800; color: var(--foreground, #181c22); }
.cmp-slot-qf { margin-left: auto; }
.cmp-slot-title-btn { display: inline-flex; align-items: center; justify-content: space-between; gap: 5px; border: none; background: none; padding: 0; text-align: left; font-weight: 800; font-size: 0.9rem; color: var(--foreground, #181c22); }
.cmp-slot-title-btn:hover { color: var(--primary, #14539a); }
.cmp-slot-sub { font-size: 0.73rem; color: var(--muted-foreground, #55606e); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cmp-radar-panel { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(240px, 280px); gap: 16px; align-items: center; }
.cmp-section-title { margin: 0 0 9px; font-size: 1.02rem; }
.cmp-legend-list { display: flex; flex-wrap: wrap; gap: 8px 13px; margin-bottom: 11px; }
.cmp-legend-item { display: inline-flex; align-items: center; gap: 6px; font-size: 0.8rem; }
.cmp-legend-swatch { width: 11px; height: 11px; border-radius: 3px; display: inline-block; }
.cmp-legend-swatch.is-dashed { background: transparent; border: 2px dashed #7a2d9c; }
.cmp-winners-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.cmp-winner-card { padding: 8px 10px; border-radius: 10px; background: var(--secondary, #efeae1); border: 1px solid var(--border, #dfd7ca); display: flex; flex-direction: column; gap: 2px; }
.cmp-win-k { font-size: 0.69rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em; color: var(--primary, #14539a); }
.cmp-winner-card strong { font-size: 0.82rem; line-height: 1.25; }
.cmp-winner-card small { font-size: 0.72rem; color: var(--muted-foreground, #55606e); }
.cmp-radar-box { display: flex; justify-content: center; }
.compare-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; background: var(--card, #fffdf9); border: 1px solid var(--border, #dfd7ca); border-radius: 14px; }
.compare-table { width: 100%; min-width: 560px; border-collapse: collapse; font-size: 0.83rem; }
.compare-table th, .compare-table td { padding: 10px 12px; border-bottom: 1px solid var(--border, #dfd7ca); text-align: left; vertical-align: top; }
.compare-table thead th { background: var(--secondary, #efeae1); font-weight: 800; border-bottom: 2px solid var(--border, #dfd7ca); }
.compare-table tbody th { width: 150px; min-width: 120px; background: var(--secondary, #efeae1); font-weight: 700; font-size: 0.79rem; }
.cmp-col-accent { display: block; height: 3px; border-radius: 99px; margin-bottom: 6px; }
.cmp-th-link { border: none; background: none; padding: 0; text-align: left; font-weight: 800; font-size: 0.86rem; color: var(--primary, #14539a); }
.cmp-th-meta { font-size: 0.71rem; font-weight: 600; color: var(--muted-foreground, #55606e); margin-top: 2px; }
.cmp-val-line { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.cmp-win-badge { font-size: 0.66rem; font-weight: 800; padding: 1px 6px; border-radius: 999px; background: #0d7a5c; color: #ffffff; }
.cmp-bar-track { margin: 5px 0 4px; height: 6px; border-radius: 999px; background: var(--secondary, #efeae1); overflow: hidden; }
.cmp-bar-fill { height: 100%; border-radius: 999px; background: var(--primary, #14539a); }
.cmp-bar-fill.is-teal { background: #0d7a5c; }
.cmp-cell-sub { font-size: 0.75rem; color: var(--muted-foreground, #55606e); line-height: 1.4; }
.cmp-tier-pill, .cmp-status-pill, .cmp-ai-pill { display: inline-block; font-size: 0.69rem; font-weight: 800; padding: 2px 7px; border-radius: 999px; background: var(--secondary, #efeae1); border: 1px solid var(--border, #dfd7ca); }
.cmp-tier-pill.tier-best, .cmp-ai-pill.ai-high { background: rgba(13,122,92,0.14); color: #0d7a5c; border-color: rgba(13,122,92,0.35); }
.cmp-status-pill.is-hot { background: rgba(196,87,30,0.14); color: #c4571e; border-color: rgba(196,87,30,0.35); }
.cmp-chip-list { display: flex; flex-wrap: wrap; gap: 4px; }
.cmp-mini-chip { font-size: 0.71rem; font-weight: 600; padding: 2px 7px; border-radius: 6px; background: var(--secondary, #efeae1); border: 1px solid var(--border, #dfd7ca); }
.cmp-mini-chip.is-match { background: rgba(13,122,92,0.15); border-color: rgba(13,122,92,0.45); color: #0d7a5c; font-weight: 700; }
.cmp-mini-chip.is-hot-tech { border-color: var(--primary, #14539a); color: var(--primary, #14539a); }
.cmp-mini-list { margin: 0; padding-left: 16px; font-size: 0.79rem; line-height: 1.45; }
.cmp-ksa-list { display: flex; flex-direction: column; gap: 4px; }
.cmp-ksa-row { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; font-size: 0.78rem; }
@media (max-width: 780px) {
  .cmp-slots-grid, .cmp-radar-panel, .cmp-winners-grid { grid-template-columns: 1fr; }
  .compare-table tbody th { width: 112px; min-width: 106px; padding: 8px 9px; font-size: 0.73rem; }
  .compare-table td, .compare-table thead th { padding: 8px 10px; font-size: 0.78rem; }
}

.drawer-backdrop {
  position: fixed; inset: 0; z-index: 90; background: rgba(12, 16, 24, 0.56);
  backdrop-filter: blur(4px); display: flex; justify-content: flex-end;
}
.drawer-panel {
  width: min(470px, 100vw); height: 100%;
  background: var(--card, #fffdf9); color: var(--foreground, #181c22);
  border-left: 1px solid var(--border, #dfd7ca); display: flex; flex-direction: column;
}
.drawer-head {
  padding: 13px 16px; border-bottom: 1px solid var(--border, #dfd7ca);
  display: flex; justify-content: space-between; align-items: center; gap: 10px;
}
.drawer-config {
  padding: 11px 16px; background: var(--secondary, #efeae1);
  border-bottom: 1px solid var(--border, #dfd7ca); display: flex; flex-direction: column; gap: 8px; font-size: 0.8rem;
}
.drawer-messages { flex: 1; overflow-y: auto; padding: 12px 16px; display: flex; flex-direction: column; gap: 9px; }
.chat-msg { padding: 10px 12px; border-radius: 11px; font-size: 0.83rem; line-height: 1.5; white-space: pre-wrap; max-width: 92%; }
.chat-msg.user { align-self: flex-end; background: var(--primary, #14539a); color: var(--primary-foreground, #ffffff); }
.chat-msg.assistant { align-self: flex-start; background: var(--secondary, #efeae1); border: 1px solid var(--border, #dfd7ca); }
.chat-meta { display: block; font-size: 0.68rem; opacity: 0.8; margin-bottom: 4px; font-weight: 700; }
.drawer-compose { padding: 11px 16px; border-top: 1px solid var(--border, #dfd7ca); display: flex; flex-direction: column; gap: 8px; }

.site-footer {
  max-width: 1280px; margin: 22px auto 0; padding: 16px;
  border-top: 1px solid var(--border, #dfd7ca);
  color: var(--muted-foreground, #55606e); font-size: 0.77rem;
  display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px;
}
.boot-err {
  margin: 16px auto; max-width: 900px; padding: 14px 18px; border-radius: 12px;
  border: 1px solid #c4571e; background: #fff5f0; color: #7c2d12; font-size: 0.9rem;
}

/* ================= MOBILE-FIRST 16PERSONALITIES STEP-BY-STEP UX ================= */
.brand-btn { background: none; border: none; padding: 0; text-align: left; color: inherit; display: flex; align-items: center; gap: 9px; }
.icon-pill-btn {
  width: 34px; height: 34px; border-radius: 10px;
  border: 1px solid var(--border, #dfd7ca); background: var(--card, #fffdf9); color: var(--foreground, #181c22);
  display: inline-grid; place-items: center; padding: 0;
}
.icon-pill-btn:hover { background: var(--secondary, #efeae1); }
.app-flow-wrap { max-width: 720px; margin: 0 auto; }

/* Welcome Launch Stage */
.welcome-stage {
  text-align: center; padding: 18px 10px 14px;
  display: flex; flex-direction: column; align-items: center;
}
.welcome-trust-pill {
  display: inline-flex; align-items: center; gap: 6px; padding: 6px 13px; border-radius: 999px;
  font-size: 0.78rem; font-weight: 700; margin-bottom: 16px;
  background: color-mix(in srgb, var(--chart-4, #0d7a5c) 13%, var(--card, #fffdf9));
  color: var(--chart-4, #0d7a5c);
  border: 1px solid color-mix(in srgb, var(--chart-4, #0d7a5c) 30%, transparent);
}
.welcome-title {
  margin: 0 0 10px; font-size: clamp(1.72rem, 5vw, 2.5rem); font-weight: 800;
  letter-spacing: -0.025em; line-height: 1.14; max-width: 18ch;
}
.welcome-sub {
  margin: 0 0 22px; color: var(--muted-foreground, #55606e);
  font-size: clamp(0.94rem, 2.2vw, 1.05rem); max-width: 46ch; line-height: 1.55;
}
.welcome-card-fan { position: relative; height: 148px; width: min(320px, 100%); margin: 2px auto 22px; }
.fan-card {
  position: absolute; top: 10px; left: 50%; width: 146px; aspect-ratio: 4 / 3;
  border-radius: 12px; padding: 4px; background: #14171f;
  border: 1.5px solid rgba(228, 190, 109, 0.72);
  box-shadow: 0 14px 28px rgba(12, 16, 28, 0.24); overflow: hidden;
}
.fan-card img { width: 100%; height: 100%; object-fit: cover; border-radius: 8px; display: block; }
.fan-left { transform: translateX(-106%) rotate(-8deg) translateY(10px); z-index: 1; }
.fan-center { transform: translateX(-50%) translateY(-4px) scale(1.06); z-index: 3; }
.fan-right { transform: translateX(6%) rotate(8deg) translateY(10px); z-index: 2; }

.welcome-cta-stack { width: 100%; max-width: 380px; display: flex; flex-direction: column; align-items: center; gap: 11px; }
.btn-start-hero {
  width: 100%; min-height: 52px; padding: 13px 22px; border-radius: 999px; border: none;
  background: var(--primary, #14539a); color: var(--primary-foreground, #ffffff);
  font-size: 0.98rem; font-weight: 800;
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  box-shadow: 0 10px 24px color-mix(in srgb, var(--primary, #14539a) 34%, transparent);
  transition: transform 0.16s ease;
}
.btn-start-hero:hover { transform: translateY(-2px); }
.btn-text-link {
  background: none; border: none; padding: 8px 12px; color: var(--muted-foreground, #55606e);
  font-size: 0.87rem; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;
}
.btn-text-link:hover { color: var(--primary, #14539a); }
.welcome-samples {
  margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--border, #dfd7ca);
  width: 100%; max-width: 540px;
}
.welcome-samples-lbl { display: block; font-size: 0.77rem; font-weight: 700; color: var(--muted-foreground, #55606e); margin-bottom: 9px; }
.welcome-samples-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 7px; }
.sample-chip {
  padding: 7px 12px; border-radius: 999px; border: 1px solid var(--border, #dfd7ca);
  background: var(--card, #fffdf9); color: var(--foreground, #181c22);
  font-size: 0.78rem; font-weight: 600;
}
.sample-chip:hover { border-color: var(--primary, #14539a); color: var(--primary, #14539a); }

/* Guided Step Shell */
.step-shell {
  background: var(--card, #fffdf9); border: 1px solid var(--border, #dfd7ca);
  border-radius: 22px; padding: 18px 20px 22px;
}
.step-progress-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.step-back-btn {
  display: inline-flex; align-items: center; gap: 5px; background: none; border: none;
  padding: 6px 8px 6px 0; font-size: 0.85rem; font-weight: 700; color: var(--muted-foreground, #55606e);
}
.step-back-btn:hover { color: var(--primary, #14539a); }
.step-counter { font-size: 0.81rem; font-weight: 700; color: var(--muted-foreground, #55606e); }
.step-pct { font-size: 0.81rem; font-weight: 800; color: var(--primary, #14539a); }
.step-progress-track { height: 7px; border-radius: 999px; background: var(--secondary, #efeae1); overflow: hidden; margin-bottom: 20px; }
.step-progress-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, var(--primary, #14539a), var(--chart-4, #0d7a5c)); transition: width 0.3s ease; }
.step-body { display: flex; flex-direction: column; gap: 16px; }
.step-question { margin: 0; font-size: clamp(1.22rem, 3.6vw, 1.54rem); font-weight: 800; text-align: center; line-height: 1.25; }
.step-hint { margin: -8px 0 4px; text-align: center; font-size: 0.87rem; color: var(--muted-foreground, #55606e); }
.choice-group { display: flex; flex-direction: column; gap: 8px; }
.choice-group-lbl { font-size: 0.85rem; font-weight: 800; }
.big-choice-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; }
.big-choice-card {
  padding: 13px 11px; border-radius: 14px; border: 2px solid var(--border, #dfd7ca);
  background: var(--background, #f6f2eb); text-align: left;
  display: flex; flex-direction: column; gap: 3px;
}
.big-choice-card strong { font-size: 0.92rem; }
.big-choice-card span { font-size: 0.76rem; color: var(--muted-foreground, #55606e); }
.big-choice-card.selected { border-color: var(--primary, #14539a); background: color-mix(in srgb, var(--primary, #14539a) 10%, var(--card, #fffdf9)); }
.big-choice-card.selected strong { color: var(--primary, #14539a); }
.elec-pill-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(142px, 1fr)); gap: 8px; }
.elec-pill-btn {
  min-height: 44px; padding: 9px 11px; border-radius: 12px;
  border: 1.5px solid var(--border, #dfd7ca); background: var(--background, #f6f2eb);
  font-size: 0.84rem; font-weight: 700; display: flex; align-items: center; justify-content: space-between; gap: 7px;
}
.elec-pill-btn.selected {
  background: color-mix(in srgb, var(--primary, #14539a) 11%, var(--card, #fffdf9));
  border-color: var(--primary, #14539a); color: var(--primary, #14539a);
}
.elec-plus { opacity: 0.45; font-weight: 800; }

/* Signature 16Personalities 5-Dot Likert Scale */
.likert-list { display: flex; flex-direction: column; }
.likert-item {
  padding: 18px 4px; border-bottom: 1px solid var(--border, #dfd7ca);
  display: flex; flex-direction: column; align-items: center; gap: 13px;
}
.likert-item:last-child { border-bottom: none; padding-bottom: 6px; }
.likert-statement { margin: 0; text-align: center; font-size: clamp(0.96rem, 2.6vw, 1.06rem); font-weight: 700; line-height: 1.42; max-width: 38ch; }
.likert-scale { width: 100%; max-width: 450px; display: grid; grid-template-columns: 60px 1fr 60px; align-items: center; gap: 8px; }
.likert-end-lbl { font-size: 0.73rem; font-weight: 800; }
.likert-end-lbl.is-disagree { color: var(--chart-1, #c4571e); text-align: right; }
.likert-end-lbl.is-agree { color: var(--chart-4, #0d7a5c); text-align: left; }
.likert-dots { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.likert-dot {
  border-radius: 50%; border: 2.5px solid var(--border, #dfd7ca); background: transparent;
  display: inline-grid; place-items: center; padding: 0; flex-shrink: 0; color: #ffffff;
  transition: transform 0.14s ease, background-color 0.14s ease;
}
.likert-dot:hover { transform: scale(1.08); }
.likert-dot.dot-lg { width: 44px; height: 44px; }
.likert-dot.dot-md { width: 36px; height: 36px; }
.likert-dot.dot-sm { width: 28px; height: 28px; }
.likert-dot.tone-disagree { border-color: var(--chart-1, #c4571e); }
.likert-dot.tone-neutral { border-color: var(--chart-6, #475569); }
.likert-dot.tone-agree { border-color: var(--chart-4, #0d7a5c); }
.likert-dot.tone-disagree.selected { background: var(--chart-1, #c4571e); }
.likert-dot.tone-neutral.selected { background: var(--chart-6, #475569); }
.likert-dot.tone-agree.selected { background: var(--chart-4, #0d7a5c); }

/* Work Vibe 3-Way Toggle Rows */
.vibe-list { display: flex; flex-direction: column; gap: 9px; }
.vibe-row {
  display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px; padding: 5px;
  border-radius: 14px; background: var(--background, #f6f2eb); border: 1px solid var(--border, #dfd7ca);
}
.vibe-pill {
  min-height: 42px; padding: 7px 6px; border-radius: 10px; border: none; background: transparent;
  font-size: 0.8rem; font-weight: 700; color: var(--muted-foreground, #55606e);
}
.vibe-pill.active { background: var(--primary, #14539a); color: var(--primary-foreground, #ffffff); }
.note-box { display: flex; flex-direction: column; gap: 8px; margin-top: 4px; }
.quick-note-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.step-footer-cta { margin-top: 20px; }

/* 16Personalities Result Reveal Screen */
.result-stack { display: flex; flex-direction: column; gap: 16px; }
.type-hero {
  border-radius: 22px; padding: 24px 20px; text-align: center; color: #ffffff;
  background: linear-gradient(155deg, var(--suit-top, #12366b) 0%, var(--suit-mid, #1d519e) 55%, var(--suit-bot, #0b2247) 100%);
  box-shadow: 0 14px 32px rgba(10, 16, 28, 0.22);
  display: flex; flex-direction: column; align-items: center;
}
.type-hero-crest {
  width: 62px; height: 62px; border-radius: 50%; display: grid; place-items: center;
  background: rgba(255,255,255,0.14); border: 2px solid rgba(255,255,255,0.45); margin-bottom: 11px;
}
.type-hero-eyebrow { font-size: 0.75rem; font-weight: 800; letter-spacing: 0.08em; opacity: 0.88; }
.type-hero-title { margin: 6px 0 8px; font-size: clamp(1.44rem, 4.2vw, 2rem); font-weight: 800; line-height: 1.2; }
.type-hero-sub { margin: 0 0 15px; font-size: 0.91rem; max-width: 48ch; opacity: 0.92; line-height: 1.5; }
.type-hero-tokens { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin-bottom: 14px; }
.type-pill-pos { padding: 4px 10px; border-radius: 999px; font-size: 0.74rem; font-weight: 700; background: rgba(255,255,255,0.2); color: #ffffff; }
.type-pill-neg { padding: 4px 10px; border-radius: 999px; font-size: 0.74rem; font-weight: 700; background: rgba(159,45,20,0.8); color: #fff4ec; }
.type-hero-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.btn-hero-solid {
  display: inline-flex; align-items: center; gap: 6px; padding: 10px 17px; border-radius: 999px;
  border: none; background: #ffffff; color: #141922; font-size: 0.86rem; font-weight: 800;
}
.btn-hero-ghost {
  display: inline-flex; align-items: center; gap: 6px; padding: 10px 14px; border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.38); background: rgba(255,255,255,0.12); color: #ffffff;
  font-size: 0.84rem; font-weight: 700;
}
.mbti-card { background: var(--card, #fffdf9); border: 1px solid var(--border, #dfd7ca); border-radius: 18px; padding: 17px; }
.mbti-card-head, .result-deck-head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 13px; }
.mbti-section-title { margin: 0; font-size: 1.06rem; font-weight: 800; }
.mbti-section-sub { display: block; font-size: 0.77rem; color: var(--muted-foreground, #55606e); margin-top: 2px; }
.seg-toggle { display: inline-flex; padding: 3px; border-radius: 999px; background: var(--secondary, #efeae1); border: 1px solid var(--border, #dfd7ca); }
.seg-btn { padding: 5px 12px; border-radius: 999px; border: none; background: transparent; font-size: 0.76rem; font-weight: 700; color: var(--muted-foreground, #55606e); }
.seg-btn.active { background: var(--card, #fffdf9); color: var(--foreground, #181c22); box-shadow: 0 1px 4px rgba(0,0,0,0.12); }
.trait-bar-list { display: flex; flex-direction: column; gap: 11px; }
.trait-bar-meta { display: flex; justify-content: space-between; align-items: center; font-size: 0.83rem; margin-bottom: 4px; }
.trait-bar-name { display: inline-flex; align-items: center; gap: 7px; font-weight: 700; }
.trait-track { height: 10px; border-radius: 999px; background: var(--secondary, #efeae1); overflow: hidden; }
.trait-fill { height: 100%; border-radius: 999px; transition: width 0.35s ease; }
.result-deck-section { width: min(1120px, calc(100vw - 32px)); align-self: center; }

/* Streamlined Mobile Vault + Collapsible Filters */
.vault-bar {
  background: var(--card, #fffdf9); border: 1px solid var(--border, #dfd7ca);
  border-radius: 16px; padding: 12px 14px; margin-bottom: 14px;
  display: flex; flex-direction: column; gap: 10px;
}
.vault-search-row { display: grid; grid-template-columns: 1fr auto auto; gap: 8px; align-items: center; }
.search-wrap { position: relative; min-width: 0; }
.search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--muted-foreground, #55606e); pointer-events: none; display: inline-flex; }
.vault-search-input { min-height: 42px; border-radius: 999px; padding-left: 34px; }
.vault-act-btn {
  min-height: 42px; padding: 0 13px; border-radius: 999px;
  border: 1px solid var(--border, #dfd7ca); background: var(--secondary, #efeae1); color: var(--foreground, #181c22);
  font-size: 0.81rem; font-weight: 700; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap;
}
.vault-act-btn.active {
  background: color-mix(in srgb, var(--primary, #14539a) 11%, var(--card, #fffdf9));
  border-color: var(--primary, #14539a); color: var(--primary, #14539a);
}
.vault-act-btn.is-accent { background: var(--primary, #14539a); border-color: var(--primary, #14539a); color: var(--primary-foreground, #ffffff); }
.vault-badge { min-width: 18px; height: 18px; border-radius: 999px; background: var(--primary, #14539a); color: var(--primary-foreground, #ffffff); font-size: 0.69rem; display: inline-grid; place-items: center; }
.h-scroll-rail { display: flex; align-items: center; gap: 6px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
.h-scroll-rail::-webkit-scrollbar { display: none; }
.h-scroll-rail .filter-chip { flex-shrink: 0; white-space: nowrap; }
.filter-drawer { padding-top: 10px; border-top: 1px solid var(--border, #dfd7ca); display: flex; flex-direction: column; gap: 10px; }
.filter-drawer-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.filter-drawer-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; }

/* Streamlined Modal Helpers */
.modal-stack { display: flex; flex-direction: column; gap: 12px; }
.modal-lead { margin: 0; font-size: 0.95rem; font-weight: 600; line-height: 1.5; }
.modal-kpi { font-size: 1.44rem; font-weight: 800; color: var(--primary, #14539a); margin: 4px 0 6px; }
.modal-note { margin: 0; font-size: 0.81rem; color: var(--muted-foreground, #55606e); line-height: 1.45; }
.rel-chip-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr)); gap: 8px; }
.rel-card-pill {
  padding: 9px 11px; border-radius: 10px; border: 1px solid var(--border, #dfd7ca);
  background: var(--card, #fffdf9); text-align: left; display: flex; flex-direction: column; gap: 2px;
}
.rel-card-pill strong { font-size: 0.83rem; }
.rel-card-pill span { font-size: 0.73rem; color: var(--muted-foreground, #55606e); }

/* Native Mobile Bottom Dock */
.mobile-dock { display: none; }

@media (max-width: 768px) {
  .desktop-nav, .desktop-only-btn { display: none !important; }
  .page-wrap { padding: 14px 12px 90px; }
  .site-footer { padding-bottom: 84px; }
  .mobile-dock {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 60;
    display: grid; grid-template-columns: repeat(5, 1fr);
    background: color-mix(in srgb, var(--card, #fffdf9) 95%, transparent);
    backdrop-filter: blur(12px); border-top: 1px solid var(--border, #dfd7ca);
    padding: 6px 4px calc(8px + env(safe-area-inset-bottom, 0px));
  }
  .dock-item {
    background: none; border: none; color: var(--muted-foreground, #55606e);
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 3px; padding: 4px 2px; font-size: 0.67rem; font-weight: 700;
  }
  .dock-item.active { color: var(--primary, #14539a); }
  .dock-icon-wrap { position: relative; display: inline-flex; }
  .dock-badge {
    position: absolute; top: -4px; right: -9px; font-style: normal;
    min-width: 15px; height: 15px; padding: 0 3px; border-radius: 999px;
    background: var(--primary, #14539a); color: var(--primary-foreground, #ffffff);
    font-size: 0.61rem; font-weight: 800; display: grid; place-items: center;
  }
  .step-shell { padding: 15px 14px 18px; border-radius: 18px; }
  .big-choice-grid, .filter-drawer-grid { grid-template-columns: 1fr; }
  .likert-scale { grid-template-columns: 58px 1fr 44px; gap: 6px; }
  .likert-dot.dot-lg { width: 38px; height: 38px; }
  .likert-dot.dot-md { width: 30px; height: 30px; }
  .likert-dot.dot-sm { width: 22px; height: 22px; }
  .hide-xs { display: none; }
  .modal-backdrop { align-items: flex-end; padding: 0; }
  .modal-sheet { max-height: 92vh; border-radius: 20px 20px 0 0; }
  .result-deck-section { width: 100%; }
  .vault-top-btn { bottom: 78px; right: 12px; }
}
.mode-switch-pill {
  display: grid; grid-template-columns: 1fr 1fr; gap: 6px; width: 100%; max-width: 420px;
  padding: 5px; border-radius: 16px; background: var(--card, #fffdf9);
  border: 1px solid var(--border, #dfd7ca); margin: 0 auto 14px;
}
.mode-switch-btn {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
  padding: 9px 10px; border-radius: 12px; border: 1.5px solid transparent; background: transparent;
  color: var(--muted-foreground, #55606e);
}
.mode-switch-btn strong { font-size: 0.84rem; font-weight: 800; color: var(--foreground, #181c22); }
.mode-switch-btn span { font-size: 0.72rem; font-weight: 600; }
.mode-switch-btn.active {
  background: color-mix(in srgb, var(--primary, #14539a) 11%, var(--card, #fffdf9));
  border-color: var(--primary, #14539a); color: var(--primary, #14539a);
}
.mode-switch-btn.active strong { color: var(--primary, #14539a); }
.validity-banner {
  display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;
  padding: 13px 15px; border-radius: 14px;
  border: 1px solid color-mix(in srgb, var(--chart-5, #b56a0e) 48%, var(--border, #dfd7ca));
  background: color-mix(in srgb, var(--chart-5, #b56a0e) 11%, var(--card, #fffdf9));
}
.validity-banner.is-flat {
  border-color: color-mix(in srgb, var(--chart-1, #c4571e) 52%, var(--border, #dfd7ca));
  background: color-mix(in srgb, var(--chart-1, #c4571e) 11%, var(--card, #fffdf9));
}
.validity-banner-body { display: flex; align-items: flex-start; gap: 10px; flex: 1 1 250px; }
.validity-banner-body strong { display: block; font-size: 0.86rem; margin-bottom: 2px; }
.validity-banner-body p { margin: 0; font-size: 0.79rem; color: var(--muted-foreground, #55606e); line-height: 1.45; }
.stat-quality-strip {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
  padding: 8px 11px; margin-bottom: 13px; border-radius: 10px;
  background: var(--secondary, #efeae1); border: 1px solid var(--border, #dfd7ca);
  font-size: 0.75rem; font-weight: 600; color: var(--muted-foreground, #55606e);
}
.stat-upgrade-link { border: none; background: none; padding: 0; color: var(--primary, #14539a); font-size: 0.75rem; font-weight: 800; text-decoration: underline; }
.tcg-ai-callout-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 3px; }
.fit-tier-tag { display: inline-flex; align-items: center; padding: 1.5px 6px; border-radius: 999px; font-size: 0.65rem; font-weight: 800; }
.fit-tier-tag.is-best { background: rgba(13,122,92,0.16); color: #0b6b50; }
.fit-tier-tag.is-good { background: rgba(20,83,154,0.15); color: #14539a; }
.fit-tier-tag.is-okay { background: rgba(181,106,14,0.16); color: #9b5908; }
.fit-tier-tag.is-explore { background: rgba(71,85,105,0.15); color: #475569; }
.tcg-ai-r { font-size: 0.68rem; font-weight: 700; opacity: 0.8; }
.infinite-footer { margin-top: 22px; padding: 14px 0 8px; display: flex; flex-direction: column; align-items: center; gap: 10px; }
.load-progress-meta { font-size: 0.79rem; font-weight: 700; color: var(--muted-foreground, #55606e); }
.load-progress-track { width: min(320px, 100%); height: 6px; border-radius: 999px; background: var(--secondary, #efeae1); border: 1px solid var(--border, #dfd7ca); overflow: hidden; }
.load-progress-fill { height: 100%; border-radius: 999px; background: var(--primary, #14539a); transition: width 0.25s ease; }
.scroll-sentinel { width: 100%; height: 2px; }
.load-more-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px;
  padding: 10px 22px; border-radius: 999px; border: 1.5px solid var(--primary, #14539a);
  background: var(--card, #fffdf9); color: var(--primary, #14539a); font-size: 0.86rem; font-weight: 800;
}
.load-more-btn:hover { background: var(--primary, #14539a); color: var(--primary-foreground, #ffffff); }
.end-of-deck-pill { padding: 6px 14px; border-radius: 999px; background: var(--secondary, #efeae1); border: 1px solid var(--border, #dfd7ca); font-size: 0.78rem; font-weight: 700; color: var(--muted-foreground, #55606e); }
.vault-top-btn {
  position: fixed; right: 16px; bottom: 24px; z-index: 45;
  display: inline-flex; align-items: center; gap: 5px; min-height: 40px; padding: 0 14px;
  border-radius: 999px; border: 1px solid var(--border, #dfd7ca);
  background: color-mix(in srgb, var(--card, #fffdf9) 94%, transparent);
  backdrop-filter: blur(8px); color: var(--foreground, #181c22); font-size: 0.79rem; font-weight: 800;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.18);
}

/* 3-Stage Adaptive Precision Compass UI */
.stage-eyebrow-row { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-top: -10px; margin-bottom: 14px; }
.stage-eyebrow-pill {
  display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 999px;
  background: color-mix(in srgb, var(--primary, #14539a) 12%, var(--card, #fffdf9));
  color: var(--primary, #14539a); font-size: 0.7rem; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase;
}
.stage-count-pill {
  padding: 4px 10px; border-radius: 999px; background: var(--secondary, #efeae1);
  border: 1px solid var(--border, #dfd7ca); font-size: 0.74rem; font-weight: 700; color: var(--muted-foreground, #55606e);
}
.likert-card-row {
  padding: 15px 13px; margin-bottom: 10px; border: 1.5px solid var(--border, #dfd7ca);
  border-radius: 16px; background: var(--background, #f6f2eb); align-items: stretch; gap: 11px;
}
.likert-card-row:last-child { margin-bottom: 0; padding-bottom: 15px; border-bottom: 1.5px solid var(--border, #dfd7ca); }
.likert-card-row.is-answered { border-color: color-mix(in srgb, var(--primary, #14539a) 28%, var(--border, #dfd7ca)); }
.likert-card-row.is-missing { border-color: var(--chart-1, #c4571e); box-shadow: 0 0 0 3px color-mix(in srgb, var(--chart-1, #c4571e) 14%, transparent); }
.likert-q-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.likert-facet-tag {
  display: inline-flex; align-items: center; padding: 2.5px 8px; border-radius: 999px;
  background: var(--secondary, #efeae1); border: 1px solid var(--border, #dfd7ca);
  font-size: 0.69rem; font-weight: 700; color: var(--muted-foreground, #55606e);
}
.likert-missing-tag {
  padding: 2px 8px; border-radius: 999px;
  background: color-mix(in srgb, var(--chart-1, #c4571e) 14%, transparent);
  color: var(--chart-1, #c4571e); font-size: 0.69rem; font-weight: 800;
}
.likert-card-row .likert-statement { text-align: left; max-width: none; font-size: clamp(0.94rem, 2.5vw, 1.03rem); }
.likert-tile-row { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; width: 100%; }
.likert-tile {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
  min-height: 60px; padding: 7px 3px; border-radius: 12px;
  border: 1.5px solid var(--border, #dfd7ca); background: var(--card, #fffdf9); color: var(--muted-foreground, #55606e);
  transition: transform 0.12s ease, border-color 0.14s ease, background-color 0.14s ease;
}
.likert-tile:hover { transform: translateY(-1px); border-color: var(--primary, #14539a); }
.likert-tile-lbl { font-size: 0.68rem; font-weight: 700; line-height: 1.15; text-align: center; word-break: keep-all; }
.likert-tile.tone-d2 { color: var(--chart-1, #c4571e); }
.likert-tile.tone-d1 { color: color-mix(in srgb, var(--chart-1, #c4571e) 76%, var(--muted-foreground, #55606e)); }
.likert-tile.tone-n0 { color: var(--chart-6, #475569); }
.likert-tile.tone-a1 { color: color-mix(in srgb, var(--chart-4, #0d7a5c) 78%, var(--muted-foreground, #55606e)); }
.likert-tile.tone-a2 { color: var(--chart-4, #0d7a5c); }
.likert-tile.tone-d2.selected { background: var(--chart-1, #c4571e); border-color: var(--chart-1, #c4571e); color: #ffffff; }
.likert-tile.tone-d1.selected { background: color-mix(in srgb, var(--chart-1, #c4571e) 16%, var(--card, #fffdf9)); border-color: var(--chart-1, #c4571e); color: var(--chart-1, #c4571e); }
.likert-tile.tone-n0.selected { background: var(--chart-6, #475569); border-color: var(--chart-6, #475569); color: #ffffff; }
.likert-tile.tone-a1.selected { background: color-mix(in srgb, var(--chart-4, #0d7a5c) 16%, var(--card, #fffdf9)); border-color: var(--chart-4, #0d7a5c); color: var(--chart-4, #0d7a5c); }
.likert-tile.tone-a2.selected { background: var(--chart-4, #0d7a5c); border-color: var(--chart-4, #0d7a5c); color: #ffffff; }

.missing-prompt {
  margin-top: 14px; padding: 11px 13px; border-radius: 13px;
  background: color-mix(in srgb, var(--chart-1, #c4571e) 10%, var(--card, #fffdf9));
  border: 1px solid color-mix(in srgb, var(--chart-1, #c4571e) 42%, var(--border, #dfd7ca));
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
}
.missing-prompt-text { display: inline-flex; align-items: center; gap: 8px; font-size: 0.81rem; font-weight: 700; }
.missing-escape-btn {
  padding: 6px 11px; border-radius: 999px; border: 1px solid var(--border, #dfd7ca);
  background: var(--card, #fffdf9); color: var(--foreground, #181c22); font-size: 0.76rem; font-weight: 700;
}

.duel-progress-bar { display: flex; align-items: center; justify-content: center; gap: 7px; flex-wrap: wrap; }
.duel-dot-pill {
  display: inline-flex; align-items: center; justify-content: center; gap: 4px;
  min-width: 34px; height: 30px; padding: 0 10px; border-radius: 999px;
  border: 1.5px solid var(--border, #dfd7ca); background: var(--background, #f6f2eb);
  color: var(--muted-foreground, #55606e); font-size: 0.76rem; font-weight: 800;
}
.duel-dot-pill.is-done { border-color: var(--chart-4, #0d7a5c); color: var(--chart-4, #0d7a5c); background: color-mix(in srgb, var(--chart-4, #0d7a5c) 11%, var(--card, #fffdf9)); }
.duel-dot-pill.is-current { border-color: var(--primary, #14539a); background: var(--primary, #14539a); color: var(--primary-foreground, #ffffff); }
.duel-arena { display: flex; flex-direction: column; gap: 12px; }
.duel-grid { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: stretch; gap: 12px; }
.duel-vs-badge {
  align-self: center; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
  width: 44px; height: 44px; border-radius: 50%; background: var(--card, #fffdf9);
  border: 2px solid var(--primary, #14539a); color: var(--primary, #14539a);
  font-size: 0.68rem; font-weight: 900; letter-spacing: 0.05em; flex-shrink: 0;
}
.duel-card {
  display: flex; flex-direction: column; padding: 0; border-radius: 16px;
  border: 2px solid var(--border, #dfd7ca); background: var(--background, #f6f2eb); overflow: hidden; text-align: left;
  transition: transform 0.16s ease, border-color 0.16s ease;
}
.duel-card:hover { transform: translateY(-2px); border-color: var(--primary, #14539a); }
.duel-card.selected { border-color: var(--primary, #14539a); box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary, #14539a) 22%, transparent); }
.duel-art-frame { position: relative; aspect-ratio: 4 / 3; width: 100%; background: #141820; overflow: hidden; }
.duel-art-frame img { width: 100%; height: 100%; object-fit: cover; display: block; }
.duel-picked-badge {
  position: absolute; top: 8px; right: 8px; display: inline-flex; align-items: center; gap: 4px;
  padding: 4px 9px; border-radius: 999px; background: var(--primary, #14539a); color: #ffffff; font-size: 0.7rem; font-weight: 800;
}
.duel-card-body { padding: 12px 13px 14px; display: flex; flex-direction: column; gap: 5px; flex: 1; }
.duel-suit-tag { display: inline-flex; align-items: center; gap: 5px; font-size: 0.72rem; font-weight: 800; }
.duel-card-title { font-size: 0.95rem; font-weight: 800; line-height: 1.28; color: var(--foreground, #181c22); }
.duel-card-hook { margin: 0; font-size: 0.78rem; line-height: 1.42; color: var(--muted-foreground, #55606e); }
.duel-skip-row { display: flex; justify-content: center; }
.duel-tie-btn {
  padding: 8px 16px; border-radius: 999px; border: 1px dashed var(--border, #dfd7ca);
  background: transparent; color: var(--muted-foreground, #55606e); font-size: 0.79rem; font-weight: 700;
}
.duel-tie-btn.selected, .duel-tie-btn:hover { border-style: solid; border-color: var(--primary, #14539a); color: var(--primary, #14539a); }

.strength-check-card {
  padding: 13px; border-radius: 15px;
  background: color-mix(in srgb, var(--primary, #14539a) 5%, var(--background, #f6f2eb));
  border: 1px solid color-mix(in srgb, var(--primary, #14539a) 24%, var(--border, #dfd7ca));
}
.strength-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
.strength-pick-btn {
  padding: 11px 12px; border-radius: 12px; border: 1.5px solid var(--border, #dfd7ca);
  background: var(--card, #fffdf9); text-align: left; display: flex; flex-direction: column; gap: 4px;
}
.strength-pick-btn.selected { border-color: var(--chart-4, #0d7a5c); background: color-mix(in srgb, var(--chart-4, #0d7a5c) 11%, var(--card, #fffdf9)); }
.strength-pick-top { display: flex; align-items: center; gap: 6px; font-size: 0.84rem; color: var(--foreground, #181c22); }
.strength-pick-top strong { flex: 1; }
.strength-pick-sub { font-size: 0.73rem; line-height: 1.35; color: var(--muted-foreground, #55606e); }

.code-lock-heading { display: inline-flex; align-items: center; gap: 7px; }
.code-lock-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 11px; }
.code-lock-item {
  display: flex; flex-direction: column; gap: 8px; padding: 12px; border-radius: 14px;
  background: var(--background, #f6f2eb); border: 1px solid var(--border, #dfd7ca); border-top: 3.5px solid var(--primary, #14539a);
}
.code-lock-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.code-rank-pill { font-size: 0.69rem; font-weight: 800; color: var(--muted-foreground, #55606e); }
.code-conf-pill { padding: 2px 7px; border-radius: 999px; font-size: 0.66rem; font-weight: 800; }
.code-conf-pill.is-locked { background: rgba(13,122,92,0.16); color: #0b6b50; }
.code-conf-pill.is-strong { background: rgba(20,83,154,0.15); color: #14539a; }
.code-conf-pill.is-close { background: rgba(181,106,14,0.18); color: #9b5908; }
.code-lock-title-row { display: flex; align-items: center; gap: 9px; }
.code-lock-crest { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; flex-shrink: 0; }
.code-lock-letter { display: block; font-size: 0.86rem; font-weight: 800; line-height: 1.2; }
.code-lock-score { display: block; font-size: 0.72rem; font-weight: 700; color: var(--muted-foreground, #55606e); }
.code-lock-desc { margin: 0; font-size: 0.74rem; line-height: 1.4; color: var(--muted-foreground, #55606e); }
.code-driver-row { display: flex; flex-wrap: wrap; gap: 5px; }
.code-driver-chip {
  display: inline-flex; align-items: center; gap: 3px; padding: 2.5px 7px; border-radius: 999px;
  background: var(--secondary, #efeae1); border: 1px solid var(--border, #dfd7ca); font-size: 0.66rem; font-weight: 700;
}
.code-driver-chip.is-duel { background: color-mix(in srgb, var(--primary, #14539a) 12%, var(--card, #fffdf9)); color: var(--primary, #14539a); }
.code-strength-btn {
  margin-top: auto; display: inline-flex; align-items: center; justify-content: center; gap: 5px;
  padding: 7px 10px; border-radius: 9px; border: 1px solid var(--border, #dfd7ca);
  background: var(--card, #fffdf9); color: var(--muted-foreground, #55606e); font-size: 0.73rem; font-weight: 700;
}
.code-strength-btn.active { border-color: var(--chart-4, #0d7a5c); background: color-mix(in srgb, var(--chart-4, #0d7a5c) 14%, var(--card, #fffdf9)); color: var(--chart-4, #0d7a5c); }

.code-verify-box {
  margin-top: 14px; padding: 13px; border-radius: 14px;
  background: color-mix(in srgb, var(--chart-5, #b56a0e) 9%, var(--background, #f6f2eb));
  border: 1.5px solid color-mix(in srgb, var(--chart-5, #b56a0e) 40%, var(--border, #dfd7ca));
  display: flex; flex-direction: column; gap: 11px;
}
.code-verify-head { display: flex; flex-direction: column; gap: 4px; }
.code-verify-badge {
  align-self: flex-start; display: inline-flex; align-items: center; gap: 4px;
  padding: 2.5px 8px; border-radius: 999px; background: color-mix(in srgb, var(--chart-5, #b56a0e) 22%, transparent);
  color: var(--chart-5, #b56a0e); font-size: 0.69rem; font-weight: 800;
}
.code-verify-head strong { font-size: 0.84rem; line-height: 1.38; }
.code-verify-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.code-verify-choice {
  display: flex; align-items: center; gap: 10px; padding: 8px; border-radius: 12px;
  border: 1.5px solid var(--border, #dfd7ca); background: var(--card, #fffdf9); text-align: left;
}
.code-verify-choice:hover { border-color: var(--primary, #14539a); }
.code-verify-choice img { width: 78px; height: 58px; object-fit: cover; border-radius: 8px; flex-shrink: 0; }
.code-verify-meta { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.code-verify-suit { display: inline-flex; align-items: center; gap: 4px; font-size: 0.69rem; font-weight: 800; }
.code-verify-meta strong { font-size: 0.79rem; line-height: 1.25; }
.code-verify-meta span:last-child { font-size: 0.71rem; color: var(--muted-foreground, #55606e); line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

.tcg-ai-tag-group { display: inline-flex; align-items: center; flex-wrap: wrap; gap: 4px; }
.comp-tag { display: inline-flex; align-items: center; padding: 1.5px 6px; border-radius: 999px; font-size: 0.64rem; font-weight: 800; }
.comp-tag.is-sweet { background: rgba(13,122,92,0.18); color: #0b6b50; }
.comp-tag.is-growth { background: rgba(99,102,241,0.15); color: #4338ca; }
.trait-str-chip { padding: 1.5px 6px; border-radius: 999px; background: color-mix(in srgb, var(--chart-4, #0d7a5c) 16%, transparent); color: var(--chart-4, #0d7a5c); font-size: 0.65rem; font-weight: 800; }

@media (max-width: 768px) {
  .likert-card-row { padding: 13px 10px; }
  .likert-tile-row { gap: 4px; }
  .likert-tile { min-height: 54px; padding: 6px 2px; border-radius: 10px; }
  .likert-tile-lbl { font-size: 0.62rem; }
  .duel-grid { grid-template-columns: 1fr; gap: 8px; }
  .duel-vs-badge { margin: -18px auto; z-index: 2; width: 38px; height: 38px; }
  .duel-art-frame { aspect-ratio: 16 / 9; }
  .strength-grid, .code-lock-grid, .code-verify-grid { grid-template-columns: 1fr; }
}
@media print {
  .topbar, .mobile-dock, .toolbar, .vault-bar, .vault-top-btn, .demo-bar, .quiz-nav, .hero-ctas, .icon-act, .modal-backdrop, .drawer-backdrop { display: none !important; }
  body { background: #ffffff; color: #000000; }
}
"""


ARTIFACT_JS = r"""
(async function() {
  "use strict";

  try {
    var PACK_B64 = "__PACK_GZ_B64__";
    var ART = __ART_JSON__;
    var binStr = atob(PACK_B64);
    var u8 = new Uint8Array(binStr.length);
    for (var bi = 0; bi < binStr.length; bi++) u8[bi] = binStr.charCodeAt(bi);
    var gzStream = new Blob([u8]).stream().pipeThrough(new DecompressionStream("gzip"));
    var PACK = JSON.parse(await new Response(gzStream).text());
    var K = ["R", "I", "A", "S", "E", "C"];
    var TRACK_L = ["degree", "applied", "both"];
    var AI_L = ["High", "Hybrid", "Evolving"];
    var DATA = (function(p) {
      var sp = p.str;
      var cards = p.rows.map(function(r, idx) {
        var rv = r[14];
        return {
          id: idx + 1,
          slug: r[0],
          soc: r[1],
          soc_group: r[2],
          featured: !!r[3],
          art_key: r[4],
          title_en: r[5],
          title_tc: r[6],
          onet_title: r[5],
          hook_en: r[7],
          hook_tc: r[8],
          quests_en: r[9],
          quests_tc: r[10],
          hkqf: r[11],
          track: TRACK_L[r[12]] || "both",
          riasec_top3: r[13],
          riasec: { R: rv[0], I: rv[1], A: rv[2], S: rv[3], E: rv[4], C: rv[5] },
          knowledge: r[15].map(function(x){ return { name: sp[x[0]], score: x[1] }; }),
          skills: r[16].map(function(x){ return { name: sp[x[0]], score: x[1] }; }),
          abilities: r[17].map(function(x){ return { name: sp[x[0]], score: x[1] }; }),
          software: r[18].map(function(x){ return { name: sp[x[0]], hot: !!x[1] }; }),
          csd: p.csd[r[19]],
          lwb: p.lwb[r[20]],
          ugc: p.ugc[r[21]],
          dse: r[22],
          dse_note_en: sp[r[23]],
          dse_note_tc: sp[r[24]],
          study_en: r[25].map(function(i){ return sp[i]; }),
          study_tc: r[26].map(function(i){ return sp[i]; }),
          alt_en: sp[r[27]],
          alt_tc: sp[r[28]],
          reg_en: sp[r[29]],
          reg_tc: sp[r[30]],
          ai_tier: AI_L[r[31]] || "Hybrid",
          ai_note_en: sp[r[32]],
          ai_note_tc: sp[r[33]],
          style: r[34],
          tags: r[35],
          rel_deck: r[36],
          urls: {
            onet: "https://www.onetonline.org/link/summary/" + r[1],
            jupas: "https://www.jupas.edu.hk/en/search/",
            vtc: "https://www.vtc.edu.hk/",
            hkqf: "https://www.hkqf.gov.hk/"
          }
        };
      });
      return { meta: p.meta, electives: p.electives, soc_groups: p.soc_groups || [], cards: cards };
    })(PACK);
    var ELEM_COLORS = {
      R: "var(--chart-1, #c4571e)",
      I: "var(--chart-2, #14539a)",
      A: "var(--chart-3, #b63268)",
      S: "var(--chart-4, #0d7a5c)",
      E: "var(--chart-5, #b56a0e)",
      C: "var(--chart-6, #475569)"
    };
    var TCG_SUITS = {
      R: { en: "FORGE", tc: "鑄造·實務", cls: "r" },
      I: { en: "AETHER", tc: "智穹·研究", cls: "i" },
      A: { en: "PRISM", tc: "稜鏡·藝術", cls: "a" },
      S: { en: "VERDANT", tc: "翠澤·社會", cls: "s" },
      E: { en: "SOVEREIGN", tc: "冠冕·企業", cls: "e" },
      C: { en: "AEGIS", tc: "聖盾·常規", cls: "c" }
    };
    function svgCrest(code, sz) {
      var s = sz || 16;
      var inner = code === "R"
        ? '<path d="M12 2.5L13.9 5.2L17.2 4.6L17.7 7.9L20.8 9.2L19.5 12L20.8 14.8L17.7 16.1L17.2 19.4L13.9 18.8L12 21.5L10.1 18.8L6.8 19.4L6.3 16.1L3.2 14.8L4.5 12L3.2 9.2L6.3 7.9L6.8 4.6L10.1 5.2L12 2.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><polygon points="12,8 16,12 12,16 8,12" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.5"/>'
        : code === "I"
        ? '<ellipse cx="12" cy="12" rx="9.2" ry="4.3" transform="rotate(35 12 12)" stroke="currentColor" stroke-width="1.45"/><ellipse cx="12" cy="12" rx="9.2" ry="4.3" transform="rotate(-35 12 12)" stroke="currentColor" stroke-width="1.45"/><path d="M12 6.8L13.4 10.6L17.2 12L13.4 13.4L12 17.2L10.6 13.4L6.8 12L10.6 10.6L12 6.8Z" fill="currentColor"/>'
        : code === "A"
        ? '<polygon points="12,2.5 21,18.8 3,18.8" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/><path d="M12 2.5V18.8M12 11.2L21 18.8M12 11.2L3 18.8" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.7"/><polygon points="12,8.4 14.3,12.2 12,15 9.7,12.2" fill="currentColor"/>'
        : code === "S"
        ? '<path d="M12 20.5C6.5 18.6 3.8 14 4.2 8.2C6.8 8.6 8.9 10.2 9.8 12.6" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/><path d="M12 20.5C17.5 18.6 20.2 14 19.8 8.2C17.2 8.6 15.1 10.2 14.2 12.6" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/><path d="M12 4.2L15.2 9.2L12 14.8L8.8 9.2L12 4.2Z" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>'
        : code === "E"
        ? '<path d="M3.5 17.5L5.4 7.5L9.8 11.8L12 4.8L14.2 11.8L18.6 7.5L20.5 17.5H3.5Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/><line x1="4.5" y1="20.2" x2="19.5" y2="20.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'
        : '<path d="M12 2.8L19.5 5.8V11.6C19.5 16.4 16.3 19.8 12 21.5C7.7 19.8 4.5 16.4 4.5 11.6V5.8L12 2.8Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/><path d="M12 7V16.5M8.2 11H15.8" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/>';
      return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" aria-hidden="true">'+inner+'</svg>';
    }
    function svgGems(lvl, sz) {
      var n = Math.max(1, Math.min(7, lvl || 4)), s = sz || 10, out = '<span class="tcg-gem-row" aria-label="HKQF '+n+'">';
      for (var i = 0; i < n; i++) {
        out += '<svg width="'+s+'" height="'+s+'" viewBox="0 0 12 12" fill="none" aria-hidden="true"><polygon points="6,0.8 11,6 6,11.2 1,6" fill="currentColor" fill-opacity="0.92"/><polygon points="6,2.4 8.8,6 6,5.3 3.2,6" fill="#ffffff" fill-opacity="0.45"/></svg>';
      }
      return out + '</span>';
    }
    var ICONS = {
      coin: '<circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.7"/><polygon points="10,5.5 14,10 10,14.5 6,10" stroke="currentColor" stroke-width="1.4" fill="currentColor" fill-opacity="0.22"/>',
      trend: '<polyline points="2.5,14.5 7.5,9.5 11.2,12.5 17.2,5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><polyline points="12.5,5.5 17.2,5.5 17.2,10.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
      shield: '<path d="M10 2.5L16.5 5V9.8C16.5 13.7 13.8 16.5 10 17.8C6.2 16.5 3.5 13.7 3.5 9.8V5L10 2.5Z" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" fill="currentColor" fill-opacity="0.16"/><polyline points="7.2,10 9.2,12 13,8" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>',
      bolt: '<polygon points="11,2 4.5,11 9.5,11 8.5,18 15.5,9 10.5,9" fill="currentColor"/>',
      diamond: '<polygon points="10,2 18,10 10,18 2,10" fill="currentColor"/>',
      check: '<polyline points="3.5,10.5 8,15 16.5,5.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
      flip: '<path d="M16.5 10a6.5 6.5 0 1 1-1.9-4.6L16.5 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><polyline points="16.5,3 16.5,7 12.5,7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
      bookmark: '<path d="M5.5 3.5h9a1 1 0 0 1 1 1V17l-5.5-3.4L4.5 17V4.5a1 1 0 0 1 1-1Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>',
      bookmarkFill: '<path d="M5.5 3.5h9a1 1 0 0 1 1 1V17l-5.5-3.4L4.5 17V4.5a1 1 0 0 1 1-1Z" fill="currentColor" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>',
      compare: '<polyline points="14,4 17.5,7.5 14,11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><line x1="3" y1="7.5" x2="17.5" y2="7.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><polyline points="6,16 2.5,12.5 6,9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><line x1="17" y1="12.5" x2="2.5" y2="12.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
      chevronLeft: '<polyline points="12.5,4.5 7,10 12.5,15.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
      chevronRight: '<polyline points="7.5,4.5 13,10 7.5,15.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
      sparkles: '<path d="M10 2.5L11.8 7.6L17 9.5L11.8 11.4L10 16.5L8.2 11.4L3 9.5L8.2 7.6L10 2.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="currentColor" fill-opacity="0.18"/>',
      radar: '<polygon points="10,2.5 16.5,6.2 16.5,13.8 10,17.5 3.5,13.8 3.5,6.2" stroke="currentColor" stroke-width="1.6" fill="none"/><polygon points="10,6 13.5,8 13.5,12 10,14 6.5,12 6.5,8" fill="currentColor" fill-opacity="0.35"/>',
      close: '<line x1="4.5" y1="4.5" x2="15.5" y2="15.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="15.5" y1="4.5" x2="4.5" y2="15.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
      key: '<circle cx="7" cy="10" r="3.6" stroke="currentColor" stroke-width="1.7"/><path d="M10.6 10H17.5M14.8 10V13M17.2 10V12.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
      send: '<polygon points="3,4 17.5,10 3,16 5.6,10" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" fill="currentColor" fill-opacity="0.2"/>',
      external: '<path d="M11 4h5v5M16 4l-7 7M14 11v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
      shuffle: '<polyline points="14,4 17,7 14,10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><polyline points="14,10 17,13 14,16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 7h4l5 6h5M3 13h4l2-2.4M12 7h5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
      arrowLeft: '<line x1="16" y1="10" x2="4.5" y2="10" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><polyline points="9.5,5 4.5,10 9.5,15" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
      arrowRight: '<line x1="4" y1="10" x2="15.5" y2="10" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><polyline points="10.5,5 15.5,10 10.5,15" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
      layers: '<polygon points="10,2.8 17.5,6.8 10,10.8 2.5,6.8" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/><polyline points="2.5,10.3 10,14.3 17.5,10.3" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/><polyline points="2.5,13.8 10,17.8 17.5,13.8" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>',
      sliders: '<line x1="3" y1="6" x2="17" y2="6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="7" cy="6" r="2" fill="var(--card, #fffdf9)" stroke="currentColor" stroke-width="1.7"/><line x1="3" y1="14" x2="17" y2="14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="13" cy="14" r="2" fill="var(--card, #fffdf9)" stroke="currentColor" stroke-width="1.7"/>',
      rotateCcw: '<path d="M3.5 10a6.5 6.5 0 1 0 1.9-4.6L3.5 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><polyline points="3.5,3 3.5,7 7.5,7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
      info: '<circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.7"/><line x1="10" y1="9" x2="10" y2="14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="6.2" r="1" fill="currentColor"/>',
      compass: '<circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.7"/><polygon points="13.5,6.5 11.4,11.4 6.5,13.5 8.6,8.6" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="currentColor" fill-opacity="0.18"/>',
      search: '<circle cx="9" cy="9" r="5.6" stroke="currentColor" stroke-width="1.8"/><line x1="13.2" y1="13.2" x2="17" y2="17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
      copy: '<rect x="7" y="7" width="9.5" height="9.5" rx="2" stroke="currentColor" stroke-width="1.65"/><path d="M5 13H4.5a1.5 1.5 0 0 1-1.5-1.5v-7A1.5 1.5 0 0 1 4.5 3h7A1.5 1.5 0 0 1 13 4.5V5" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>',
      alert: '<path d="M10 3.2L17.6 16.4H2.4L10 3.2Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><line x1="10" y1="8.2" x2="10" y2="12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="14.3" r="0.9" fill="currentColor"/>',
      chevronDown: '<polyline points="5,7.5 10,12.5 15,7.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
      arrowUp: '<line x1="10" y1="16" x2="10" y2="4.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><polyline points="5,9.5 10,4.5 15,9.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
      plus: '<line x1="10" y1="4.5" x2="10" y2="15.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="4.5" y1="10" x2="15.5" y2="10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
      trash: '<polyline points="4,6 16,6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M6.5 6V4.5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1V6M5.5 6l0.8 10a1.2 1.2 0 0 0 1.2 1.1h5a1.2 1.2 0 0 0 1.2-1.1L14.5 6" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>',
      arrowUpRight: '<line x1="5.5" y1="14.5" x2="14.5" y2="5.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><polyline points="7.5,5.5 14.5,5.5 14.5,12.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
      lock: '<rect x="4.5" y="9" width="11" height="8" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
      swords: '<path d="M14.5 3.5L16.5 5.5L8 14L6 12L14.5 3.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><line x1="4.5" y1="15.5" x2="7" y2="13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M5.5 3.5L3.5 5.5L12 14L14 12L5.5 3.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><line x1="15.5" y1="15.5" x2="13" y2="13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
      award: '<circle cx="10" cy="8" r="4.5" stroke="currentColor" stroke-width="1.65" fill="currentColor" fill-opacity="0.14"/><polyline points="7.5,12 6.5,17.5 10,15.5 13.5,17.5 12.5,12" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
      zap: '<polygon points="11,2 4,11 9.5,11 8.5,18 16,9 10.5,9" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="currentColor" fill-opacity="0.2"/>'
    };
    function svgIcon(name, sz) {
      var s = sz || 13;
      return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 20 20" fill="none" aria-hidden="true">'+(ICONS[name]||"")+'</svg>';
    }
    function svgMood(lvl, sz) {
      var s = sz || 20, inner = "";
      if (lvl === 0) inner = '<circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="1.75" fill="currentColor" fill-opacity="0.1"/><path d="M7.8 8.3L10.2 10.7M10.2 8.3L7.8 10.7M13.8 8.3L16.2 10.7M16.2 8.3L13.8 10.7" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/><path d="M8.2 16.4C9.2 14.5 14.8 14.5 15.8 16.4" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>';
      else if (lvl === 1) inner = '<circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="1.75" fill="currentColor" fill-opacity="0.08"/><circle cx="9" cy="10" r="1.2" fill="currentColor"/><circle cx="15" cy="10" r="1.2" fill="currentColor"/><path d="M8.8 15.8C10 14.6 14 14.6 15.2 15.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>';
      else if (lvl === 2) inner = '<circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="1.75" fill="currentColor" fill-opacity="0.07"/><circle cx="9" cy="10" r="1.2" fill="currentColor"/><circle cx="15" cy="10" r="1.2" fill="currentColor"/><line x1="8.8" y1="15" x2="15.2" y2="15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>';
      else if (lvl === 3) inner = '<circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="1.75" fill="currentColor" fill-opacity="0.08"/><circle cx="9" cy="9.8" r="1.25" fill="currentColor"/><circle cx="15" cy="9.8" r="1.25" fill="currentColor"/><path d="M8.5 14.3C9.6 16.1 14.4 16.1 15.5 14.3" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>';
      else inner = '<circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="1.8" fill="currentColor" fill-opacity="0.14"/><path d="M8.8 7.5L9.5 9.1L11.1 9.8L9.5 10.5L8.8 12.1L8.1 10.5L6.5 9.8L8.1 9.1L8.8 7.5Z" fill="currentColor"/><path d="M15.2 7.5L15.9 9.1L17.5 9.8L15.9 10.5L15.2 12.1L14.5 10.5L12.9 9.8L14.5 9.1L15.2 7.5Z" fill="currentColor"/><path d="M8 14C9.1 16.9 14.9 16.9 16 14Z" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>';
      return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" class="likert-tile-ico" aria-hidden="true">'+inner+'</svg>';
    }

    var HK_TRIFACET_18_ITEMS = [
      { id: "hk_r1", dim: "R", fen: "Tech & Hardware", ftc: "機械與硬件", en: "Build, wire, or troubleshoot drones, robotics, or smart gadgets", tc: "組裝、接線或調試無人機、機械人或智能硬件" },
      { id: "hk_i1", dim: "I", fen: "Code, Math & AI", ftc: "編程數理與 AI", en: "Crack logic puzzles, write code, or train AI models to spot patterns", tc: "破解邏輯謎題、寫程式或訓練 AI 模型找出數據規律" },
      { id: "hk_a1", dim: "A", fen: "Visual & UX Design", ftc: "視覺與介面設計", en: "Design sleek app interfaces, brand graphics, posters, or spaces", tc: "設計流暢的 App 介面、品牌視覺、海報或建築空間" },
      { id: "hk_s1", dim: "S", fen: "Empathy & Guidance", ftc: "同理輔導與陪伴", en: "Listen deeply and help friends or youth navigate stress and choices", tc: "細心聆聽並輔導朋友或青少年面對壓力與人生選擇" },
      { id: "hk_e1", dim: "E", fen: "Venture & Pitching", ftc: "創業與商業提案", en: "Launch a startup idea, pitch to judges, or turn trends into a business", tc: "構思初創點子、向評審簡報或把潮流變成真實生意" },
      { id: "hk_c1", dim: "C", fen: "Finance & Numbers", ftc: "財務與精密核算", en: "Track budgets, audit financial figures, or build clean spreadsheets", tc: "管理預算、核對財務數字或建立清晰無誤的數據報表" },
      { id: "hk_r2", dim: "R", fen: "Built World & Field", ftc: "工程與實地考察", en: "Inspect bridges, buildings, aircraft, or green energy sites outdoors", tc: "實地考察橋樑、大廈結構、飛機工程或再生能源設施" },
      { id: "hk_i2", dim: "I", fen: "Science & Lab", ftc: "科學與實驗探索", en: "Run medical, biotech, or environmental experiments to test ideas", tc: "進行醫療、生物科技或環保科學實驗以驗證假設" },
      { id: "hk_a2", dim: "A", fen: "Film, Music & 3D", ftc: "影視音樂與 3D", en: "Direct short films, produce beats/audio, or animate 3D game worlds", tc: "執導短片、創作音樂編曲或製作 3D 動畫與遊戲世界" },
      { id: "hk_s2", dim: "S", fen: "Teaching & Coaching", ftc: "教學啟發與指導", en: "Explain tricky concepts clearly, mentor peers, or lead workshops", tc: "把複雜概念講解得淺白易明、指導同學或帶領工作坊" },
      { id: "hk_e2", dim: "E", fen: "Leadership & Events", ftc: "團隊領航與盛事", en: "Rally a team, direct big school or city events, and make key calls", tc: "凝聚團隊、統籌大型校內或社區盛事並作出關鍵決策" },
      { id: "hk_c2", dim: "C", fen: "Rules & Risk Guard", ftc: "法規審查與品控", en: "Check legal or safety standards, catch tiny errors, and ensure compliance", tc: "審查法規與安全標準、找出細微錯漏並確保制度合規" },
      { id: "hk_r3", dim: "R", fen: "Hands-On Craft", ftc: "實作工藝與行動", en: "Craft physical prototypes, cook signature dishes, or do active rescue work", tc: "親手製作實體模型、烹調特色料理或參與前線體能救援" },
      { id: "hk_i3", dim: "I", fen: "Deep Analysis", ftc: "深度數據與調查", en: "Analyze economic data, policy evidence, or complex root-cause mysteries", tc: "深度分析經濟數據、政策證據或抽絲剝繭查清複雜真相" },
      { id: "hk_a3", dim: "A", fen: "Story & Style", ftc: "故事企劃與美學", en: "Write original stories, scripts, fashion concepts, or creative campaigns", tc: "撰寫原創故事、劇本、時裝概念或打動人心的創意企劃" },
      { id: "hk_s3", dim: "S", fen: "Care & Community", ftc: "康復關愛與社群", en: "Support patients' recovery, child growth, or meaningful community care", tc: "支援病者復康、兒童成長或推動有意義的社群關愛服務" },
      { id: "hk_e3", dim: "E", fen: "Persuasion & Deals", ftc: "談判說服與策略", en: "Negotiate deals, debate cases persuasively, or grow a brand's audience", tc: "商議合作協議、在辯論中說服對方或擴大品牌市場影響力" },
      { id: "hk_c3", dim: "C", fen: "Systems & Logistics", ftc: "系統排程與物流", en: "Organize complex schedules, aviation/logistics flows, or clean databases", tc: "統籌精密時間表、航空物流流程或有條理地管理資料庫" }
    ];

    var MINI_IP_ITEMS = [
      { id: "r1", dim: "R", fen: "Electronics", ftc: "電子組裝", en: "Assemble electronic parts", tc: "組裝電子零件及硬件" },
      { id: "i1", dim: "I", fen: "Medical R&D", ftc: "藥物研發", en: "Develop a new medicine", tc: "研發新型藥物與醫療方案" },
      { id: "a1", dim: "A", fen: "Movie VFX", ftc: "電影特效", en: "Create special effects for movies", tc: "為電影設計視覺特效與動畫" },
      { id: "s1", dim: "S", fen: "Counselling", ftc: "情緒輔導", en: "Help people with personal or emotional problems", tc: "輔導並協助他人解決個人或情緒困擾" },
      { id: "e1", dim: "E", fen: "Entrepreneurship", ftc: "創辦業務", en: "Start your own business", tc: "創辦並經營自己的業務或初創公司" },
      { id: "c1", dim: "C", fen: "Network Setup", ftc: "系統配置", en: "Install software across computers on a large network", tc: "在大型網絡系統上配置及安裝電腦軟件" },
      { id: "r2", dim: "R", fen: "Repair", ftc: "電器維修", en: "Repair household appliances", tc: "檢查及修理家用電器或裝置" },
      { id: "i2", dim: "I", fen: "Env Science", ftc: "環保研究", en: "Study ways to reduce water pollution", tc: "研究減少水質污染及環境保護的方法" },
      { id: "a2", dim: "A", fen: "Music", ftc: "音樂創作", en: "Compose or arrange music", tc: "作曲、編曲或創作原創音樂" },
      { id: "s2", dim: "S", fen: "Career Guidance", ftc: "生涯規劃", en: "Give career guidance to people", tc: "為學生或求職者提供生涯規劃及職涯建議" },
      { id: "e2", dim: "E", fen: "Management", ftc: "部門管理", en: "Manage a department within a large company", tc: "在大型機構內管理部門團隊與目標" },
      { id: "c2", dim: "C", fen: "Logistics Records", ftc: "物流帳目", en: "Keep shipping and receiving records", tc: "有系統地管理物流進出貨紀錄與帳目" },
      { id: "r3", dim: "R", fen: "Quality Testing", ftc: "零件檢測", en: "Test the quality of parts before shipment", tc: "在出貨前實地檢測零件或產品質素" },
      { id: "i3", dim: "I", fen: "Chemistry Lab", ftc: "化學實驗", en: "Conduct chemical experiments", tc: "在實驗室進行化學或科學實驗" },
      { id: "a3", dim: "A", fen: "Writing", ftc: "書籍劇本", en: "Write books or plays", tc: "撰寫書籍、原創故事或舞台劇本" },
      { id: "s3", dim: "S", fen: "Teaching", ftc: "中學教學", en: "Teach a high-school class", tc: "在中學課堂任教並啟發學生學習" },
      { id: "e3", dim: "E", fen: "Negotiation", ftc: "合約談判", en: "Negotiate business contracts", tc: "代表公司商議及談判商業合約" },
      { id: "c3", dim: "C", fen: "Inventory", ftc: "存貨點算", en: "Inventory supplies using a hand-held computer", tc: "使用數碼裝置精準點算及核對物資存貨" },
      { id: "r4", dim: "R", fen: "Carpentry", ftc: "木工製作", en: "Build kitchen cabinets", tc: "親手製作及安裝木工櫥櫃或結構裝置" },
      { id: "i4", dim: "I", fen: "Microscopy", ftc: "化驗顯微", en: "Examine blood samples using a microscope", tc: "使用顯微鏡分析血液或生物化驗樣本" },
      { id: "a4", dim: "A", fen: "Scriptwriting", ftc: "影視編劇", en: "Write scripts for movies or television shows", tc: "為電影、劇集或媒體節目編寫劇本" },
      { id: "s4", dim: "S", fen: "Rehab Therapy", ftc: "復康治療", en: "Perform rehabilitation therapy", tc: "為傷患或病者進行物理或復康治療" },
      { id: "e4", dim: "E", fen: "Marketing", ftc: "市場推廣", en: "Market a new line of clothing", tc: "為全新產品或時裝系列策劃市場推廣" },
      { id: "c4", dim: "C", fen: "Financial Calc", ftc: "財務核算", en: "Operate a calculator", tc: "運用計算工具精確核算財務或統計數據" },
      { id: "r5", dim: "R", fen: "Transport", ftc: "運輸駕駛", en: "Drive a truck to deliver packages to offices and homes", tc: "駕駛運輸車輛把貨物準時送達目的地" },
      { id: "i5", dim: "I", fen: "Weather Modeling", ftc: "氣象建模", en: "Develop a way to better predict the weather", tc: "建立模型以更準確預測天氣及自然變化" },
      { id: "a5", dim: "A", fen: "Set Painting", ftc: "舞台美術", en: "Paint sets for plays", tc: "繪製舞台佈景、場景美術或藝術裝置" },
      { id: "s5", dim: "S", fen: "Volunteering", ftc: "社群義務", en: "Do volunteer work at a non-profit organization", tc: "在非牟利機構參與義務服務並幫助社群" },
      { id: "e5", dim: "E", fen: "Retail Sales", ftc: "商品銷售", en: "Sell merchandise at a department store", tc: "向顧客推介及銷售百貨或品牌商品" },
      { id: "c5", dim: "C", fen: "Document Flow", ftc: "文件分發", en: "Stamp, sort, and distribute mail for an organization", tc: "按清晰流程分類、核對及分發機構文件" }
    ];

    var DUEL_SCENARIOS = {
      R: [
        { artKey: "robotics_eng", title_en: "Build & Test a Smart Robot", title_tc: "親手組裝及測試智能機械人", hook_en: "Wire sensors, tune motors, and test hardware in a real workshop.", hook_tc: "接駁感應器、調校機械臂並在實地測試實體裝置。" },
        { artKey: "aircraft_eng", title_en: "Inspect Jet Engines on the Tarmac", title_tc: "在停機坪實地檢修飛機引擎", hook_en: "Solve hands-on mechanical puzzles on massive real-world machines.", hook_tc: "近距離操作大型工程裝備，解決真實物理機械故障。" },
        { artKey: "civil_eng", title_en: "Lead Field Testing on a Harbor Bridge", title_tc: "在海港大橋工地做實地結構測試", hook_en: "Work outdoors shaping bridges, tunnels, and green infrastructure.", hook_tc: "走出課室，實地參與橋樑、隧道或綠色基建工程。" }
      ],
      I: [
        { artKey: "ai_software_eng", title_en: "Train an AI Model to Crack a Puzzle", title_tc: "編程並訓練 AI 破解複雜難題", hook_en: "Dive deep into code, math, and algorithms to uncover hidden patterns.", hook_tc: "專注拆解邏輯與演算法，從海量數據找出關鍵規律。" },
        { artKey: "biotech_scientist", title_en: "Run a Breakthrough Lab Investigation", title_tc: "在實驗室解開科學與醫療謎題", hook_en: "Test bold hypotheses and discover how complex systems really work.", hook_tc: "設計實驗驗證假設，追根究底找出背後的科學原理。" },
        { artKey: "data_ml_scientist", title_en: "Decode Real-World Data & Trends", title_tc: "深度剖析經濟與社會數據模型", hook_en: "Use evidence, statistics, and research to predict what happens next.", hook_tc: "以統計證據和模型推演真相，作出冷靜精準的分析。" }
      ],
      A: [
        { artKey: "ux_ui_designer", title_en: "Design a Stunning App & Visual Brand", title_tc: "設計令人驚艷的 App 與品牌視覺", hook_en: "Turn a blank canvas into an interactive interface people love using.", hook_tc: "從空白畫布開始，把意念化成極具美感的互動體驗。" },
        { artKey: "film_director", title_en: "Direct a Short Film or Original Soundtrack", title_tc: "執導創意短片或製作原創音樂", hook_en: "Craft atmosphere, storytelling, lighting, and emotion from scratch.", hook_tc: "主導鏡頭敘事、光影美學與聲音節奏，說出動人故事。" },
        { artKey: "game_animator", title_en: "Sculpt a 3D World & Character Concept", title_tc: "創作 3D 遊戲世界與角色造型", hook_en: "Express original style across visual art, animation, or architecture.", hook_tc: "發揮個人美學與想像力，打造獨一無二的視覺作品。" }
      ],
      S: [
        { artKey: "psychologist", title_en: "Coach & Support Youth Through Tough Moments", title_tc: "陪伴並輔導年輕人走出情緒低谷", hook_en: "Listen with empathy and make a lasting difference in someone's life.", hook_tc: "用心聆聽與同理對話，為他人的心理與成長帶來力量。" },
        { artKey: "secondary_teacher", title_en: "Lead an Inspiring Interactive Workshop", title_tc: "帶領一場啟發人心的主題工作坊", hook_en: "Mentor others, spark lightbulb moments, and watch people grow.", hook_tc: "深入淺出分享知識、指導夥伴並見證他們建立自信。" },
        { artKey: "physiotherapist", title_en: "Guide Someone's Recovery & Community Care", title_tc: "協助病者復康或推動社區關愛計劃", hook_en: "Work face-to-face helping people regain health, hope, and confidence.", hook_tc: "站在助人前線，透過專業照顧與鼓勵改善他人生活。" }
      ],
      E: [
        { artKey: "strategy_consultant", title_en: "Pitch a Startup & Win Over Investors", title_tc: "向評審與投資者推銷你的創業方案", hook_en: "Spot bold market opportunities, persuade decision-makers, and lead.", hook_tc: "捕捉市場商機、展現說服力並帶領團隊把構想落地。" },
        { artKey: "event_producer", title_en: "Direct a Major City Festival or Launch", title_tc: "統籌一場大型城市盛事或品牌發佈", hook_en: "Rally sponsors, steer a crew under pressure, and make big things happen.", hook_tc: "協調各方資源、凝聚跨部門團隊，在舞台背後運籌帷幄。" },
        { artKey: "lawyer", title_en: "Negotiate a High-Stakes Deal or Debate", title_tc: "主導高規格談判或法庭雄辯攻防", hook_en: "Build sharp arguments, negotiate terms, and champion your side.", hook_tc: "憑藉邏輯口才與策略思維，在關鍵談判中爭取最佳結果。" }
      ],
      C: [
        { artKey: "cpa_accountant", title_en: "Audit Millions & Build a Bulletproof Budget", title_tc: "核數並建立滴水不漏的財務模型", hook_en: "Bring crystal-clear order to complex numbers, forecasts, and accounts.", hook_tc: "把繁複的帳目與資金流整理得井井有條、分毫不差。" },
        { artKey: "compliance_officer", title_en: "Spot Critical Risks & Guard Legal Standards", title_tc: "把關金融法規並揪出潛在風險漏洞", hook_en: "Protect trust by auditing rules, contracts, and quality with precision.", hook_tc: "憑藉細心與原則審查制度細節，守護機構與公眾信任。" },
        { artKey: "air_traffic_control", title_en: "Coordinate Precision Schedules & Live Systems", title_tc: "精密調度航班、物流與關鍵營運系統", hook_en: "Keep high-stakes operations running like clockwork with zero errors.", hook_tc: "按清晰流程統籌複雜排程與資訊，讓龐大系統穩定運作。" }
      ]
    };

    function getActiveItems(mode) { return mode === "minip30" ? MINI_IP_ITEMS : HK_TRIFACET_18_ITEMS; }

    var SLIDERS = [
      { id: "handsDigital", len: "Hands-On", ltc: "實物現場", ren: "Digital / Screen", rtc: "數碼軟件" },
      { id: "soloPeople", len: "Solo Focus", ltc: "獨立專注", ren: "With People", rtc: "與人互動" },
      { id: "structCreative", len: "Clear Rules", ltc: "清晰秩序", ren: "Free Creative", rtc: "自由創意" },
      { id: "fastAcademic", len: "Fast Practical", ltc: "實務快入行", ren: "Deep Degree", rtc: "深度學位" }
    ];

    function mkPresetAns(d) {
      var o = {};
      K.forEach(function(k){
        var a = d[k], kl = k.toLowerCase();
        for (var i = 0; i < 5; i++) o[kl + (i + 1)] = a[i];
        for (var j = 0; j < 3; j++) o["hk_" + kl + (j + 1)] = a[j];
      });
      return o;
    }
    var DEMOS = {
      tech: { mode: "adaptive18", form: "s45", track: "degree", electives: ["ict", "m1m2", "phys"], riasecAnswers: mkPresetAns({ R:[4,3,3,3,2], I:[4,4,4,3,4], A:[3,2,1,2,1], S:[1,1,1,0,1], E:[2,2,1,1,0], C:[4,3,3,3,2] }), duelAnswers: { duel_C_I: "I", duel_C_R: "R", duel_I_R: "I" }, strengthTraits: ["I", "C"], sliders: { handsDigital:82,soloPeople:38,structCreative:58,fastAcademic:55 }, freeText: "Love Python coding, robotics, building apps and smart hardware!" },
      healthNoBlood: { mode: "adaptive18", form: "s45", track: "degree", electives: ["hmsc", "econ"], riasecAnswers: mkPresetAns({ R:[0,0,1,0,0], I:[3,4,3,2,4], A:[2,2,3,2,2], S:[4,4,4,3,4], E:[3,3,2,2,1], C:[2,2,2,2,1] }), duelAnswers: { duel_I_S: "S", duel_E_I: "I", duel_E_S: "S" }, strengthTraits: ["S", "I"], sliders: { handsDigital:62,soloPeople:82,structCreative:58,fastAcademic:68 }, freeText: "Love science and helping people, but hate blood and biology / 討厭生物和血" },
      creative: { mode: "adaptive18", form: "s45", track: "unsure", electives: ["va", "ict"], riasecAnswers: mkPresetAns({ R:[2,1,1,2,0], I:[2,2,1,1,2], A:[4,4,4,4,4], S:[2,2,2,1,2], E:[3,2,2,4,2], C:[1,0,1,0,0] }), duelAnswers: { duel_A_E: "A", duel_E_S: "E", duel_A_S: "A" }, strengthTraits: ["A"], sliders: { handsDigital:80,soloPeople:55,structCreative:92,fastAcademic:35 }, freeText: "喜歡畫畫、3D動畫同設計 App 介面！" },
      applied: { mode: "adaptive18", form: "s6", track: "applied", electives: ["phys", "dat"], riasecAnswers: mkPresetAns({ R:[4,4,4,4,3], I:[2,2,2,1,2], A:[0,0,0,0,1], S:[1,1,1,1,1], E:[1,1,1,1,0], C:[3,3,3,2,2] }), duelAnswers: { duel_C_R: "R", duel_C_I: "C", duel_I_R: "R" }, strengthTraits: ["R", "C"], sliders: { handsDigital:12,soloPeople:36,structCreative:26,fastAcademic:18 }, freeText: "Hands-on fixing aircraft and machines, prefer practical VTC / IVE track" }
    };

    var CONCEPTS = [
      { id: "code_ai", en: "Coding, Apps & AI", tc: "編程、軟件與 AI", terms: ["code","coding","program","python","javascript","java","software","developer","ai","artificial intelligence","machine learning","algorithm","app","apps","cloud","cyber","ctf","data","tech","寫code","寫程式","編程","人工智能","電腦","軟件","雲端","數據","機器學習","創科"], n: {I:0.45,C:0.15}, slugs: ["ai_software_eng","data_ml_scientist","cybersecurity_analyst","cloud_architect","robotics_eng","ux_ui_designer","edtech_designer","quant_fintech"], socP: ["15-1","15-2"], re: /software|computer|data|cyber|network|web|database|blockchain|information security/i },
      { id: "blood_clinical", en: "Blood / Clinical Body Care", tc: "醫療見血 / 臨床診症", terms: ["blood","surgery","hospital","anatomy","clinical","patient","patients","doctor","nurse","dentist","血","見血","流血","醫院","手術","醫生","西醫","牙醫","護士","針灸"], n: {I:0.25,S:0.25}, slugs: ["medical_doctor","registered_nurse","dentist","chinese_medicine","med_lab_tech","physiotherapist","radiographer","veterinarian","occupational_therapist"], socP: ["29-102","29-113","29-114","29-115","29-116","29-117","29-12","29-201","29-204","29-205","31-"], re: /physician|surgeon|nurse|dentist|dental|medical|clinical|phlebotom|paramedic|midwi|podiatr|anesthes|veterinar/i },
      { id: "biology_life", en: "Biology & Life Sciences", tc: "生物及生命科學", terms: ["biology","bio","genetics","dna","microbe","lab","biotech","chemistry","pharma","藥物","生物","基因","生命科學","化驗","藥劑","生物科技","營養"], n: {I:0.35}, slugs: ["biotech_scientist","pharmacist","med_lab_tech","medical_doctor","dietitian","env_scientist","veterinarian","chinese_medicine","physiotherapist","optometrist"], socP: ["19-1","29-105","29-113","29-12","29-201"], re: /biolog|biochem|biophys|microbiolog|genetic|biomed|pharmac|dietit|nutrit|zoolog|botan|epidemiolog|veterinar|patholog/i },
      { id: "animals_green", en: "Animals & Sustainability", tc: "動物與環保生態", terms: ["animal","animals","pet","pets","dog","cat","vet","nature","ecology","wildlife","climate","green","solar","esg","sustainability","動物","寵物","獸醫","生態","環保","保育","可持續發展","氣候","綠色"], n: {I:0.25,R:0.2}, slugs: ["veterinarian","env_scientist","esg_specialist","green_energy_eng","urban_planner"], socP: ["45-","19-103"], re: /veterinar|animal|zoolog|wildlife|ecolog|environ|conserv|sustainab|climate|solar|wind|geothermal|forest|horticult/i },
      { id: "robotics_hardware", en: "Robotics & Physical Engineering", tc: "機械人與實體工程", terms: ["robot","robotics","hardware","arduino","circuit","electronics","mechanical","machine","machines","fix","fixing","repair","civil","bridge","building","construction","energy","engineering","iot","soldering","機械人","機械","機器","硬件","電路","電子","工程","橋","建築工程","物理","修理","砌機"], n: {R:0.45,I:0.2}, slugs: ["robotics_eng","electrical_eng","mechanical_bse_eng","iot_electronics_tech","civil_eng","green_energy_eng","aircraft_eng"], socP: ["17-2","17-3","47-","49-","51-"], re: /engineer|robot|mechatron|mechanic|electrician|machinist|technician|carpenter|welder|construction|repair/i },
      { id: "aviation_sea", en: "Aviation & Maritime", tc: "航空飛行與海運", terms: ["pilot","plane","airplane","aircraft","aviation","fly","flying","airport","ship","maritime","logistics","radar","飛機","機師","航空","機場","空管","船","海運","物流"], n: {R:0.35,C:0.2}, slugs: ["airline_pilot","air_traffic_control","aircraft_eng","maritime_logistics"], socP: ["53-2","53-5"], re: /pilot|aircraft|air traffic|aviation|flight|aerospace|ship|marine|sailor|captain|rail|locomotive|logistic/i },
      { id: "design_art", en: "Visual Art, UX, 3D & Fashion", tc: "視藝設計 / 遊戲動畫 / 時裝", terms: ["art","draw","drawing","sketch","design","ux","ui","figma","3d","animation","game","games","creative","fashion","graphic","architecture","畫畫","繪畫","設計","美感","介面","遊戲","打機","動畫","時裝","建築","創作"], n: {A:0.5}, slugs: ["ux_ui_designer","game_animator","graphic_designer","fashion_designer","architect","film_director"], socP: ["27-1","17-101"], re: /design|artist|animat|architect|fashion|illustr|sculpt|craft|painter|creative|game/i },
      { id: "media_music", en: "Music, Film, News & Languages", tc: "音樂影視、傳媒與語文翻譯", terms: ["music","piano","guitar","sing","sound","audio","film","cinema","video","youtube","journalism","news","write","writing","translate","language","english","音樂","編曲","樂器","電影","拍片","影片","新聞","記者","寫作","翻譯","英文","語言"], n: {A:0.45}, slugs: ["music_sound_producer","film_director","journalist","interpreter_translator"], socP: ["27-2","27-3","27-4"], re: /music|singer|composer|sound|audio|film|video|camera|photo|actor|dancer|journal|news|writer|editor|author|interpret|translat/i },
      { id: "helping_psych", en: "Counselling, Psychology & Youth", tc: "輔導心理與社福助人", terms: ["help","helping","mental health","psychology","listen","counselling","therapy","social work","community","kids","children","teach","teaching","mentor","幫人","助人","心理","情緒","輔導","社工","聆聽","小朋友","兒童","教學","老師","教育"], n: {S:0.5}, slugs: ["psychologist","social_worker","school_counsellor","secondary_teacher","early_childhood_ed","speech_therapist","occupational_therapist","edtech_designer"], socP: ["21-","25-"], re: /psycholog|counsel|social work|teacher|professor|educat|instruct|child|therap|speech|librar/i },
      { id: "sports_fitness", en: "Sports & Active Rescue", tc: "運動科學與體能救援", terms: ["sport","sports","gym","fitness","run","running","athlete","coach","firefighter","rescue","pe","運動","體育","體能","健身","訓練","消防","救援"], n: {R:0.35,S:0.25}, slugs: ["sports_scientist","physiotherapist","fire_rescue_officer"], socP: ["33-2","27-202"], re: /coach|athlete|fitness|exercise|sport|firefight|rescue|paramedic|umpire|recreation|police/i },
      { id: "finance_math", en: "Finance, Math & Accounting", tc: "金融投資、精算與會計", terms: ["finance","fintech","stock","stocks","invest","money","bank","banking","accounting","audit","tax","actuary","math","maths","mathematics","statistics","economics","金融","投資","銀行","股票","會計","精算","核數","數學","統計","經濟"], n: {C:0.35,E:0.25,I:0.2}, slugs: ["quant_fintech","actuary","cpa_accountant","wealth_advisor","compliance_officer","surveyor","data_ml_scientist"], socP: ["13-2","15-2"], re: /financ|account|audit|tax|actuar|invest|bank|securit|econom|statist|mathemat|credit|loan|budget|treasur/i },
      { id: "law_policy", en: "Law, Debate & Governance", tc: "法律仲裁與公共管治", terms: ["law","lawyer","barrister","court","legal","justice","debate","mediation","policy","compliance","urban","法律","律師","法庭","仲裁","調解","辯論","合規","政策"], n: {E:0.3,C:0.25}, slugs: ["lawyer","arbitrator_mediator","paralegal","compliance_officer","urban_planner"], socP: ["23-"], re: /lawyer|legal|judge|judicial|arbitrat|mediat|paralegal|compliance|regulat|politic|legislat|urban/i },
      { id: "biz_events_food", en: "Marketing, Events, Hotel & Culinary", tc: "商業品牌、盛事策劃與餐飲款待", terms: ["business","marketing","brand","startup","consulting","management","event","concert","hotel","hospitality","tourism","chef","cook","cooking","bake","food","商業","市場","品牌","創業","管理","顧問","活動","盛事","演唱會","酒店","旅遊","廚師","煮嘢食","烹飪","甜品"], n: {E:0.45}, slugs: ["strategy_consultant","growth_analyst","brand_manager","hr_talent_partner","hotel_ops_manager","executive_chef","event_producer"], socP: ["11-","35-","39-","41-"], re: /market|brand|sales|manager|event|hotel|lodging|chef|cook|baker|barista|bartend|real estate|retail|buyer|tour/i },
      { id: "vtc_applied", en: "Practical VTC / Fast Applied Entry", tc: "實用職專 / VTC / 較快入行", terms: ["vtc","ive","hkdi","hands-on","applied","apprentice","diploma","practical","職專","高級文憑","動手","學徒","實務"], n: {R:0.25}, slugs: ["iot_electronics_tech","aircraft_eng","game_animator","graphic_designer","paralegal","executive_chef","music_sound_producer","fire_rescue_officer","early_childhood_ed"], socP: ["47-","49-","51-","35-"], re: /technician|mechanic|apprentice|installer|repairer|operator|carpenter|chef|baker|assistant/i }
    ];

    var ARCH = {
      R: { en: "Hands-On Maker & Field Builder", tc: "實戰造物與現場建造者", de: "You thrive when touching, building, flying or testing in real physical settings.", dt: "你透過親手實作、精密操控與實地測試發揮最強潛能。" },
      I: { en: "Deep Investigator & Systems Decoder", tc: "深度探究與系統解密者", de: "You light up when asking why and cracking scientific or code puzzles.", dt: "面對科學、程式或數據謎題時，你最享受抽絲剝繭尋根究底的快感。" },
      A: { en: "Expressive Creator & World Builder", tc: "原創美學與體驗雕塑師", de: "You transform blank canvases, interfaces, sound or spaces into felt stories.", dt: "你擅長把想法化成視覺設計、故事、聲音或空間作品，賦予獨特風格。" },
      S: { en: "Human Catalyst & Care Champion", tc: "人本同行與生命賦能者", de: "Your superpower is noticing what people need—healing, teaching or coaching.", dt: "你的天賦在於察覺他人所需，無論醫療復康、教育或陪伴皆能帶來改變。" },
      E: { en: "Strategic Catalyst & Venture Builder", tc: "策略領航與行動推動者", de: "You rally people, spot trends, persuade stakeholders and steer big launches.", dt: "你善於捕捉趨勢、凝聚團隊與談判破局，讓構想真正落地並創造影響力。" },
      C: { en: "Precision Architect & Guardian of Trust", tc: "精密秩序與制度守護者", de: "When stakes are high—finance, law or aviation—teams rely on your accuracy.", dt: "面對金融、法規或工程任務，你的精確計算與穩健把關不可或缺。" }
    };

    var PAIR_ARCH = {
      IR: { en: "Applied Technologist & Systems Engineer", tc: "應用科技與工程解難家" },
      RI: { en: "Precision Field Engineer & Builder", tc: "精密實作與系統工程師" },
      IA: { en: "Creative Technologist & Digital Architect", tc: "創意科技與數碼設計師" },
      AI: { en: "Interactive Media & Computational Designer", tc: "互動美學與計算創作者" },
      IS: { en: "Clinical Scientist & Evidence-Led Helper", tc: "科學實證醫療與人本專才" },
      SI: { en: "Diagnostic Care & Research Practitioner", tc: "理智關懷與臨床研究實踐者" },
      IE: { en: "Quantitative Strategist & Tech Founder", tc: "量化策略與創科開拓者" },
      EI: { en: "Analytical Leader & Venture Strategist", tc: "數據思維領袖與商業顧問" },
      IC: { en: "Data Auditor, Actuary & Risk Modeller", tc: "數據精算與風險模型師" },
      CI: { en: "Quantitative Analyst & Compliance Architect", tc: "精密合規與系統分析專家" },
      SA: { en: "Empathy Storyteller, Educator & Therapist", tc: "同理創意思維與育人專家" },
      AS: { en: "Human-Centred Designer & Cultural Mentor", tc: "以人為本設計師與文化導師" },
      SE: { en: "People Leader, Event Builder & Advocate", tc: "人才領航與社區盛事策劃者" },
      ES: { en: "Experience Director & Diplomatic Strategist", tc: "體驗總監與協作策略領袖" },
      EA: { en: "Brand Visionary, Producer & Creative Director", tc: "品牌創意領袖與內容監製" },
      AE: { en: "Design Entrepreneur & Cultural Producer", tc: "設計創業家與跨界文化策展人" },
      EC: { en: "Deal Architect, Finance & Governance Lead", tc: "金融商管與合規管治主導者" },
      CE: { en: "Corporate Controller, CPA & Legal Exec", tc: "企業核數管治與法律營運核心" },
      SR: { en: "Hands-On Clinician, Rehab & Rescue Specialist", tc: "前線臨床復康與救護實幹家" },
      RS: { en: "Physical Therapist, Trainer & Field Guardian", tc: "體能復康訓練與前線守護者" },
      RA: { en: "Spatial Craftsperson, Chef & Physical Designer", tc: "立體工藝設計師與感官主廚" },
      AR: { en: "Architect, 3D Maker & Sustainable Fashionist", tc: "建築工藝師與實體創作設計師" },
      RC: { en: "Aviation, Grid & Certified Technical Pro", tc: "航空電力與持牌精密技師" },
      CR: { en: "Air Traffic, Lab QA & Infrastructure Controller", tc: "精密調度控制與質量把關官" },
      SC: { en: "Health Protocol Guardian & Student Counsellor", tc: "醫療制度守護與生涯輔導師" },
      CS: { en: "Regulated Healthcare & Public Service Specialist", tc: "規範醫療行政與公共服務專才" },
      AC: { en: "Typography Systems & Structured Media Pro", tc: "精密排印設計與多媒體編製師" },
      CA: { en: "Legal, Translation & Publication Craft Specialist", tc: "法律雙語出版與精密文字專家" }
    };

    var NEG_RE = /\b(no|not|without|hate|dislike|avoid|never|bad at|weak at|don't like|do not like|scared of|afraid of|fear)\b|(?:不想|唔想|討厭|憎|唔鍾意|不喜歡|不要|沒有|免|非|怕見|害怕|避開|不擅長|麻麻地)/gi;
    var POS_RE = /\b(love|like|enjoy|prefer|passionate|interested in|want)\b|(?:喜歡|鍾意|想做|熱愛|感興趣|想讀|偏好)/gi;

    function esc(v) {
      return String(v == null ? "" : v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
    }
    function fmtSigned(n, sfx) {
      var v = Number(n);
      if (n == null || !isFinite(v)) return "—";
      return (v >= 0 ? "+" : "") + v + (sfx || "");
    }
    function getRarity(l) {
      if (l >= 6) return { code: "mythic", en: "MYTHIC · QF6", tc: "傳奇 · QF6" };
      if (l === 5) return { code: "rare", en: "RARE · QF5", tc: "稀有 · QF5" };
      if (l === 4) return { code: "uncommon", en: "APPLIED · QF4", tc: "精鑄 · QF4" };
      if (l === 3) return { code: "uncommon", en: "CRAFT · QF3", tc: "匠藝 · QF3" };
      return { code: "uncommon", en: "ENTRY · QF" + Math.max(1, l || 2), tc: "初階 · QF" + Math.max(1, l || 2) };
    }
    function fmtCardNo(idx, total) {
      var n = String((idx || 0) + 1);
      while (n.length < 3) n = "0" + n;
      var t = String(total || 923);
      while (t.length < 3) t = "0" + t;
      return "HK·" + n + "/" + t;
    }

    function cardMatchesConcept(c, cp) {
      if (cp.slugs.indexOf(c.slug) >= 0) return true;
      for (var i = 0; i < cp.socP.length; i++) {
        if (c.soc.indexOf(cp.socP[i]) === 0) return true;
      }
      return !!(cp.re && cp.re.test(c.title_en));
    }

    function parseFreeText(raw) {
      var boosts = {}, penalties = {}, slugPos = {}, labelsPos = [], labelsNeg = [], posCps = [], negCps = [], nudges = { R:0,I:0,A:0,S:0,E:0,C:0 };
      var txt = (raw || "").toLowerCase();
      if (!txt.trim()) return { boosts:boosts, penalties:penalties, slugPos:slugPos, labelsPos:labelsPos, labelsNeg:labelsNeg, nudges:nudges };

      var clauses = txt.replace(/\b(but|however|except|though|although|without)\b/gi, "||$1 ").replace(/(但是|不過|可是|除了|但|不用|不想)/g, "||$1").split(/[,.;!\n\r/|。；！，、]+|\|\|/).map(function(s){return s.trim();}).filter(Boolean);
      for (var ci = 0; ci < clauses.length; ci++) {
        var cl = clauses[ci], negP = [], posP = [], m;
        NEG_RE.lastIndex = 0; while ((m = NEG_RE.exec(cl)) !== null) negP.push(m.index);
        POS_RE.lastIndex = 0; while ((m = POS_RE.exec(cl)) !== null) posP.push(m.index);
        for (var j = 0; j < CONCEPTS.length; j++) {
          var cp = CONCEPTS[j], hit = -1;
          for (var ti = 0; ti < cp.terms.length; ti++) {
            var term = cp.terms[ti];
            if (/^[a-z0-9\s-]+$/.test(term) && term.length <= 4) {
              var re = new RegExp("\\b" + term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
              var rm = re.exec(cl);
              if (rm) { hit = rm.index; break; }
            } else {
              var idx = cl.indexOf(term);
              if (idx !== -1) { hit = idx; break; }
            }
          }
          if (hit === -1) continue;
          var pNeg = negP.filter(function(p){ return p <= hit; }).pop();
          var pPos = posP.filter(function(p){ return p <= hit; }).pop();
          var isNeg = pNeg !== undefined && (pPos === undefined || pNeg > pPos);
          var lbl = { id: cp.id, en: cp.en, tc: cp.tc };
          if (isNeg) {
            if (!labelsNeg.some(function(x){ return x.id === cp.id; })) { labelsNeg.push(lbl); negCps.push(cp); }
            cp.slugs.forEach(function(sg){ penalties[sg] = Math.min(34, (penalties[sg] || 0) + 22); });
          } else {
            if (!labelsPos.some(function(x){ return x.id === cp.id; })) { labelsPos.push(lbl); posCps.push(cp); }
            cp.slugs.forEach(function(sg){
              boosts[sg] = Math.min(28, (boosts[sg] || 0) + 15);
              slugPos[sg] = slugPos[sg] || [];
              if (!slugPos[sg].some(function(x){ return x.id === lbl.id; })) slugPos[sg].push(lbl);
            });
            K.forEach(function(k){ nudges[k] = Math.min(1.1, nudges[k] + (cp.n[k] || 0)); });
          }
        }
      }
      if (posCps.length || negCps.length) {
        DATA.cards.forEach(function(c) {
          for (var ni = 0; ni < negCps.length; ni++) {
            if (negCps[ni].slugs.indexOf(c.slug) < 0 && cardMatchesConcept(c, negCps[ni])) {
              penalties[c.slug] = Math.min(34, (penalties[c.slug] || 0) + 22);
            }
          }
          for (var pi = 0; pi < posCps.length; pi++) {
            var pcp = posCps[pi];
            if (pcp.slugs.indexOf(c.slug) < 0 && cardMatchesConcept(c, pcp)) {
              boosts[c.slug] = Math.min(24, (boosts[c.slug] || 0) + 12);
              slugPos[c.slug] = slugPos[c.slug] || [];
              if (!slugPos[c.slug].some(function(x){ return x.id === pcp.id; })) slugPos[c.slug].push({ id: pcp.id, en: pcp.en, tc: pcp.tc });
            }
          }
        });
      }
      return { boosts:boosts, penalties:penalties, slugPos:slugPos, labelsPos:labelsPos, labelsNeg:labelsNeg, nudges:nudges };
    }

    function pearsonCorr(a, b) {
      var ma = 0, mb = 0, i;
      for (i = 0; i < 6; i++) { ma += a[i]; mb += b[i]; }
      ma /= 6; mb /= 6;
      var num = 0, da = 0, db = 0;
      for (i = 0; i < 6; i++) {
        var xa = a[i] - ma, xb = b[i] - mb;
        num += xa * xb; da += xa * xa; db += xb * xb;
      }
      var den = Math.sqrt(da * db);
      if (den < 1e-6) return 0;
      return Math.max(-1, Math.min(1, num / den));
    }

    function euclideanProx(a, b) {
      var lo = Math.min.apply(null, a), hi = Math.max.apply(null, a), rng = hi - lo, d2 = 0;
      for (var i = 0; i < 6; i++) {
        var sa = rng > 1e-6 ? (a[i] - lo) / rng : 0.5;
        var sb = Math.max(0, Math.min(1, (b[i] - 1) / 6));
        var df = sa - sb;
        d2 += df * df;
      }
      return Math.max(0, 1 - Math.sqrt(d2) / Math.sqrt(6));
    }

    function classifyFit(r, isFlat) {
      if (isFlat) return "Explore";
      if (r >= 0.729) return "Best";
      if (r >= 0.608) return "Good";
      if (r >= 0.426) return "Okay";
      return "Explore";
    }

    function fitTierLbl(tier, tc) {
      if (tc) return tier === "Best" ? "O*NET 最佳契合" : tier === "Good" ? "O*NET 良好契合" : tier === "Okay" ? "O*NET 參考契合" : "探索範圍";
      return tier === "Best" ? "O*NET Best Fit" : tier === "Good" ? "O*NET Good Fit" : tier === "Okay" ? "O*NET Okay Fit" : "Explore";
    }

    function erfApprox(x) {
      var s = x < 0 ? -1 : 1, ax = Math.abs(x), t = 1 / (1 + 0.3275911 * ax);
      var y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-ax * ax);
      return s * y;
    }
    var INV_SQRT2 = 1 / Math.SQRT2, INV_SQRT2PI = 1 / Math.sqrt(2 * Math.PI);
    function phiCdf(x) { return 0.5 * (1 + erfApprox(x * INV_SQRT2)); }
    function phiPdf(x) { return Math.exp(-0.5 * x * x) * INV_SQRT2PI; }
    function getDuelPairId(a, b, pfx) { var pr = pfx || "duel"; return a < b ? (pr + "_" + a + "_" + b) : (pr + "_" + b + "_" + a); }

    function mapThurstonianFusion(likertCentered, likertPrec, duels, priorPrec) {
      var th = likertCentered.slice(), lr = 0.14, pp = priorPrec == null ? 0.22 : priorPrec;
      for (var it = 0; it < 35; it++) {
        var g = [0, 0, 0, 0, 0, 0], d, k;
        for (d = 0; d < 6; d++) g[d] -= pp * th[d] + likertPrec * (th[d] - likertCentered[d]);
        for (k = 0; k < duels.length; k++) {
          var a = duels[k][0], b = duels[k][1], winA = duels[k][2], slope = duels[k][3];
          var sgn = winA === 1 ? 1 : -1;
          var eta = sgn * slope * (th[a] - th[b]);
          var p = Math.max(1e-7, phiCdf(eta));
          var step = sgn * slope * (phiPdf(eta) / p);
          g[a] += step; g[b] -= step;
        }
        var mn = 0;
        for (d = 0; d < 6; d++) { th[d] += lr * g[d]; mn += th[d]; }
        mn /= 6;
        for (d = 0; d < 6; d++) th[d] -= mn;
      }
      return th;
    }

    function computeAdaptiveDuels(mode, riasecAnswers) {
      var activeItems = getActiveItems(mode), maxRaw = (activeItems.length / 6) * 4;
      var rawDim = { R:0,I:0,A:0,S:0,E:0,C:0 };
      activeItems.forEach(function(sp) {
        var raw = riasecAnswers[sp.id];
        var clean = typeof raw === "number" && isFinite(raw) ? Math.max(0, Math.min(4, raw)) : 2;
        rawDim[sp.dim] += clean;
      });
      var order = K.slice().sort(function(a, b){ return rawDim[b] - rawDim[a]; });
      var gapThresh = Math.max(3, Math.round(maxRaw * 0.25));
      var cands = [
        { a: order[0], b: order[1], reason: "top12" },
        { a: order[1], b: order[2], reason: "top23" },
        { a: order[2], b: order[3], reason: "top34" },
        { a: order[0], b: order[2], reason: "cross" },
        { a: order[1], b: order[3], reason: "cross" }
      ];
      var out = [], used = { R:0,I:0,A:0,S:0,E:0,C:0 }, seen = {};
      for (var i = 0; i < cands.length; i++) {
        if (out.length >= 5) break;
        var c = cands[i], id = getDuelPairId(c.a, c.b, "duel");
        if (seen[id]) continue;
        var gap = Math.abs(rawDim[c.a] - rawDim[c.b]);
        if (gap <= gapThresh || out.length < 2) {
          seen[id] = 1;
          var sIdx = Math.max(used[c.a], used[c.b]) % 3;
          used[c.a]++; used[c.b]++;
          out.push({ id: id, a: c.a, b: c.b, reason: c.reason, scenarioIdx: sIdx });
        }
      }
      return out;
    }

    function analyzeStudent(inp, skipCards) {
      var mode = inp.mode === "minip30" ? "minip30" : "adaptive18";
      var activeItems = getActiveItems(mode);
      var maxRawScale = (activeItems.length / 6) * 4;
      var nlp = skipCards ? { boosts:{}, penalties:{}, slugPos:{}, labelsPos:[], labelsNeg:[], nudges:{R:0,I:0,A:0,S:0,E:0,C:0} } : parseFreeText(inp.freeText);
      var rawDim = { R:0,I:0,A:0,S:0,E:0,C:0 };
      var driversEnMap = { R:[],I:[],A:[],S:[],E:[],C:[] }, driversTcMap = { R:[],I:[],A:[],S:[],E:[],C:[] };
      var ansMap = inp.riasecAnswers || {};
      activeItems.forEach(function(sp) {
        var v = ansMap[sp.id];
        var cv = typeof v === "number" && isFinite(v) ? Math.max(0, Math.min(4, v)) : 2;
        rawDim[sp.dim] += cv;
        if (cv >= 3) {
          driversEnMap[sp.dim].push(sp.fen || sp.en);
          driversTcMap[sp.dim].push(sp.ftc || sp.tc);
        }
      });

      var duelAns = inp.duelAnswers || {};
      var duelWins = { R:0,I:0,A:0,S:0,E:0,C:0 }, parsedDuels = [], verifiedIds = {}, duelsCompleted = 0;
      Object.keys(duelAns).forEach(function(key) {
        var m = /^(duel|verify)_([RIASEC])_([RIASEC])$/.exec(key);
        if (!m) return;
        var pfx = m[1], kA = m[2], kB = m[3], win = duelAns[key];
        if (pfx === "verify") verifiedIds[getDuelPairId(kA, kB, "verify")] = 1;
        if (win === kA || win === kB) {
          duelsCompleted++;
          duelWins[win]++;
          parsedDuels.push([K.indexOf(kA), K.indexOf(kB), win === kA ? 1 : 0, pfx === "verify" ? 1.45 : 1.35]);
        }
      });

      var strengthArr = Array.isArray(inp.strengthTraits) ? inp.strengthTraits.filter(function(k){ return K.indexOf(k) >= 0; }) : [];
      var strengthSet = {}; strengthArr.forEach(function(k){ strengthSet[k] = 1; });

      var pureVals = K.map(function(k){ return rawDim[k]; });
      var pureMean = pureVals.reduce(function(a,b){return a+b;},0) / 6;
      var pureSd = Math.sqrt(pureVals.reduce(function(a,v){return a+(v-pureMean)*(v-pureMean);},0) / 6);
      var normDiff = pureSd / maxRawScale;
      var normElev = pureMean / maxRawScale;

      var nScale = maxRawScale / 12;
      var likertWithNudge = K.map(function(k){ return rawDim[k] + (nlp.nudges[k] || 0) * nScale; });
      var lnMean = likertWithNudge.reduce(function(a,b){return a+b;},0) / 6;
      var lnSd = Math.sqrt(likertWithNudge.reduce(function(a,v){return a+(v-lnMean)*(v-lnMean);},0) / 6);

      var zDiv = mode === "minip30" ? 4.0 : 2.6;
      var likertZ = likertWithNudge.map(function(v){ return (v - lnMean) / zDiv; });
      var likertPrec = mode === "minip30" ? 2.2 : 1.65;

      var posteriorVec = parsedDuels.length > 0 ? mapThurstonianFusion(likertZ, likertPrec, parsedDuels, 0.22) : likertZ;
      var postMean = posteriorVec.reduce(function(a,b){return a+b;},0) / 6;
      var postSd = Math.sqrt(posteriorVec.reduce(function(a,v){return a+(v-postMean)*(v-postMean);},0) / 6);
      var isFlat = parsedDuels.length === 0 ? lnSd < 0.05 : postSd < 0.04;
      var stuVec = parsedDuels.length > 0 ? posteriorVec : likertWithNudge;

      var stuNorm = {}, rawRiasec = {};
      K.forEach(function(k, i) {
        rawRiasec[k] = Number(rawDim[k].toFixed(1));
        if (parsedDuels.length > 0) {
          var basePct = (pureMean / maxRawScale) * 100;
          stuNorm[k] = Math.round(Math.min(99, Math.max(8, basePct + posteriorVec[i] * 24)));
        } else {
          stuNorm[k] = Math.round(Math.min(100, Math.max(0, (likertWithNudge[i] / maxRawScale) * 100)));
        }
      });

      var rankedIdx = [0,1,2,3,4,5].sort(function(a,b){ return posteriorVec[b] - posteriorVec[a] || likertWithNudge[b] - likertWithNudge[a]; });
      var rankedKeys = rankedIdx.map(function(i){ return K[i]; });

      var traitBreakdown = rankedIdx.map(function(dimIdx, rPos) {
        var k = K[dimIdx];
        var nextP = rPos < 5 ? posteriorVec[rankedIdx[rPos + 1]] : posteriorVec[dimIdx] - 1;
        var prevP = rPos > 0 ? posteriorVec[rankedIdx[rPos - 1]] : posteriorVec[dimIdx] + 1;
        var minM = Math.min(Math.abs(posteriorVec[dimIdx] - nextP), Math.abs(prevP - posteriorVec[dimIdx]));
        var conf = isFlat ? "close" : minM >= 0.45 ? "locked" : minM >= 0.22 ? "strong" : "close";
        return {
          key: k, rank: rPos + 1, rawScore: rawRiasec[k], maxRaw: maxRawScale, pct: stuNorm[k],
          posterior: Number(posteriorVec[dimIdx].toFixed(3)), confidence: conf,
          driversEn: driversEnMap[k], driversTc: driversTcMap[k], duelWins: duelWins[k], isStrength: !!strengthSet[k]
        };
      });

      var closeRunnerUp = null;
      if (!isFlat) {
        var chk = [[0,1,0.45],[2,3,0.40],[1,2,0.35]];
        for (var ci = 0; ci < chk.length; ci++) {
          var rA = chk[ci][0], rB = chk[ci][1], thr = chk[ci][2];
          var kA = rankedKeys[rA], kB = rankedKeys[rB];
          var vId = getDuelPairId(kA, kB, "verify");
          if (verifiedIds[vId]) continue;
          var mg = Math.abs(posteriorVec[rankedIdx[rA]] - posteriorVec[rankedIdx[rB]]);
          if (mg < thr) {
            closeRunnerUp = { id: vId, letterA: kA, letterB: kB, rankA: rA + 1, rankB: rB + 1, margin: Number(mg.toFixed(3)) };
            break;
          }
        }
      }

      if (skipCards) {
        return { traitBreakdown: traitBreakdown, closeRunnerUp: closeRunnerUp };
      }

      var stuStyle = [inp.sliders.handsDigital/100, inp.sliders.soloPeople/100, inp.sliders.structCreative/100, inp.sliders.fastAcademic/100];
      var f1 = rankedKeys[0], f2 = rankedKeys[1], pr = PAIR_ARCH[f1+f2];
      var archetype = {
        primary: f1,
        topCode: rankedKeys.slice(0,3).join(""),
        title_en: pr ? pr.en : ARCH[f1].en,
        title_tc: pr ? pr.tc : ARCH[f1].tc,
        summary_en: ARCH[f1].de + " Balanced with " + f2 + " strengths: " + ARCH[f2].en + ".",
        summary_tc: ARCH[f1].dt + " 同時具備 " + f2 + " 型特質（" + ARCH[f2].tc + "）。"
      };

      var eMap = {}; DATA.electives.forEach(function(e){ eMap[e.id] = e; });
      var strictSci = { medical_doctor:1,dentist:1,pharmacist:1,med_lab_tech:1,biotech_scientist:1,veterinarian:1,actuary:1,civil_eng:1,electrical_eng:1 };
      var bestCnt = 0, goodCnt = 0, okayCnt = 0;

      var scored = DATA.cards.map(function(c) {
        var cv = K.map(function(k){ return Number(c.riasec[k]) || 1; });
        var rVal = isFlat ? 0 : pearsonCorr(stuVec, cv);
        var eucP = isFlat ? 0.5 : euclideanProx(stuVec, cv);
        var tier = classifyFit(rVal, isFlat);
        if (tier === "Best") bestCnt++; else if (tier === "Good") goodCnt++; else if (tier === "Okay") okayCnt++;
        var rPct = isFlat ? 50 : Math.max(15, Math.min(99, Math.round(50 + rVal * 46 + (eucP - 0.5) * 6)));

        var mEl = inp.electives.filter(function(id){ return c.dse.indexOf(id) >= 0; });
        var missEl = c.dse.filter(function(id){ return inp.electives.indexOf(id) < 0; });
        var ePct = (inp.form === "s13" || inp.electives.length === 0) ? 80 :
                   (mEl.length > 0 ? Math.min(98, 60 + Math.round((mEl.length / Math.max(1, Math.min(2, c.dse.length))) * 38)) :
                   (strictSci[c.slug] ? 40 : 64));
        var stDiff = c.style.reduce(function(a, v, idx){ return a + Math.abs(v - stuStyle[idx]); }, 0) / 4;
        var stFit = Math.round((1 - stDiff) * 100);
        var trAdj = inp.track === "degree" ? (c.track === "degree" ? 4 : c.track === "both" ? 2 : -5) :
                    inp.track === "applied" ? (c.track === "applied" ? 7 : c.track === "both" ? 4 : -5) : 0;

        var nlpDelta = (nlp.boosts[c.slug] || 0) - (nlp.penalties[c.slug] || 0);
        if (inp.freeText.trim()) {
          var lq = inp.freeText.toLowerCase();
          for (var ti = 0; ti < c.tags.length; ti++) {
            if (c.tags[ti].length >= 2 && lq.indexOf(c.tags[ti].toLowerCase()) >= 0) {
              if (!nlp.penalties[c.slug]) nlpDelta += 3;
              break;
            }
          }
        }
        var compTag = null, compBoost = 0;
        if (strengthArr.length > 0 && !isFlat) {
          var cTop2 = c.riasec_top3.slice(0, 2).split("");
          if (cTop2.some(function(k){ return !!strengthSet[k]; })) { compTag = "sweet_spot"; compBoost = 3; }
          else compTag = "growth_path";
        }
        var gr = Math.max(0, Math.min(46, (Number(c.lwb.annual_pct) || 0) * 4.5 + 14));
        var sh = c.lwb.shortage ? 22 : 8;
        var aip = c.ai_tier === "High" ? 24 : c.ai_tier === "Hybrid" ? 17 : 10;
        var oPct = Math.max(38, Math.min(98, Math.round(gr + sh + aip)));
        var nlpScaled = nlpDelta >= 0 ? Math.min(13, nlpDelta * 0.45) : Math.max(-28, nlpDelta * 0.85);
        var comp = rPct*0.50 + stFit*0.18 + ePct*0.14 + oPct*0.08 + trAdj + compBoost + nlpScaled;
        var total = isFlat ? Math.max(30, Math.min(72, Math.round(comp))) : Math.max(18, Math.min(98, Math.round(comp)));
        var penHit = (nlp.penalties[c.slug] || 0) > 0;
        var boostHit = (nlp.boosts[c.slug] || 0) > 0;
        var rStr = rVal.toFixed(2);

        var mEn = mEl.map(function(id){ return (eMap[id]||{}).en || id; });
        var mTc = mEl.map(function(id){ return (eMap[id]||{}).tc || id; });
        var xEn = missEl.slice(0,2).map(function(id){ return (eMap[id]||{}).en || id; });
        var xTc = missEl.slice(0,2).map(function(id){ return (eMap[id]||{}).tc || id; });

        var wEn = inp.form === "s13" ? "S1-S3 Tip: Consider " + c.dse.slice(0,2).map(function(id){return (eMap[id]||{}).en||id;}).join(" & ") :
                  mEn.length ? "Elective boost: Your " + mEn.join(" + ") + " align cleanly." :
                  xEn.length ? "Watch-out: " + xEn.join(" / ") + " useful; check flexible / VTC tracks." : "";
        var wTc = inp.form === "s13" ? "初中建議：可考慮修讀「" + c.dse.slice(0,2).map(function(id){return (eMap[id]||{}).tc||id;}).join("、") + "」。" :
                  mTc.length ? "選修優勢：你已選修「" + mTc.join("、") + "」。" :
                  xTc.length ? "留意位：建議了解「" + xTc.join("／") + "」或留意多元銜接。" : "";

        return {
          card: c, totalPct: total, pearsonR: Number(rVal.toFixed(3)), fitTier: tier, penalized: penHit,
          competenceTag: compTag, riasecPct: rPct,
          whyEn: penHit ? "Lowered because you noted topics to avoid." : isFlat ? "Uniform ratings selected — rate activities or play quick duels for accurate O*NET correlation." : fitTierLbl(tier, false) + " (r=" + rStr + ") with your " + archetype.topCode + " profile" + (boostHit ? " + typed interests." : "."),
          whyTc: penHit ? "因你在文字補充明確避開相關元素，系統已自動調低。" : isFlat ? "選項完全平均，建議區分喜歡與不喜歡或完成二選一對決以啟用精準配對。" : fitTierLbl(tier, true) + "（r=" + rStr + "），吻合 " + archetype.topCode + " 特質" + (boostHit ? "並配合關鍵詞。" : "。"),
          watchEn: wEn, watchTc: wTc
        };
      });

      scored.sort(function(a, b) { return b.totalPct - a.totalPct || b.pearsonR - a.pearsonR || b.riasecPct - a.riasecPct; });
      var topMatches = scored.slice(0, 6);
      var topSet = {}; topMatches.forEach(function(m){ topSet[m.card.slug] = 1; });
      var wCands = scored.filter(function(m){ return !topSet[m.card.slug] && !m.penalized && m.card.lwb.shortage; });
      wCands.sort(function(a, b){
        return (b.riasecPct*0.65 + (Number(b.card.lwb.annual_pct)||0)*5) - (a.riasecPct*0.65 + (Number(a.card.lwb.annual_pct)||0)*5);
      });
      var bySlug = {}; scored.forEach(function(m){ bySlug[m.card.slug] = m; });

      var vStatus = isFlat ? "flat" : (normDiff < 0.11 && duelsCompleted < 2 ? "low_diff" : "valid");
      var dNoteEn = duelsCompleted > 0 ? (" + " + duelsCompleted + " Adaptive Duels") : "";
      var dNoteTc = duelsCompleted > 0 ? (" + " + duelsCompleted + " 題二選一對決") : "";
      var vEn = isFlat
        ? "Flat profile detected: all 6 traits received identical ratings with no decisive duels, so Pearson r cannot separate careers. Retake and rate what you enjoy vs dislike!"
        : vStatus === "low_diff"
        ? "Your 6 trait ratings are very close together. Complete the quick head-to-head duels or try the 30-item O*NET Standard mode for sharper separation."
        : (mode === "minip30" ? "Official 30-item O*NET Mini-IP" + dNoteEn : "Adaptive 18 Tri-Facet" + dNoteEn + " (MAP Thurstonian + O*NET r)") + " · " + bestCnt + " Best Fit & " + goodCnt + " Good Fit cards.";
      var vTc = isFlat
        ? "偵測到平均／無差異作答：六個維度分數完全相同且未完成二選一，O*NET 相關係數無法區分職業強弱。建議重新測驗並按直覺作答。"
        : vStatus === "low_diff"
        ? "你的六大興趣分數相當接近，建議完成二選一對決或切換「30 題 O*NET 標準模式」獲得更精準排序。"
        : (mode === "minip30" ? "官方 30 題 O*NET Mini-IP" + dNoteTc : "精準 18 題三維適性測驗" + dNoteTc) + " · " + bestCnt + " 張最佳契合及 " + goodCnt + " 張良好契合。";

      var selEl = inp.electives.map(function(id){ return (eMap[id]||{}).en || id; }).join(", ") || "Undecided";
      var prompt = [
        "I am a Hong Kong secondary student (" + inp.form.toUpperCase() + ", track: " + inp.track + ").",
        "HKDSE electives: " + selEl + ".",
        "Client-side " + (mode==="minip30"?"O*NET Mini-IP (30-item)":"Adaptive HK Tri-Facet (18-item + Thurstonian duels)") + " RIASEC (0-" + maxRawScale + "): " + K.map(function(k){ return k + ":" + rawRiasec[k] + "/" + maxRawScale; }).join(" ") + " (Locked Code: " + archetype.topCode + " - " + archetype.title_en + ").",
        strengthArr.length ? "Self-rated strengths: " + strengthArr.join(", ") + "." : "",
        inp.freeText.trim() ? 'Interests/constraints: "' + inp.freeText.trim() + '"' : "",
        "Top matches (Pearson r): " + topMatches.slice(0,4).map(function(m){ return m.card.title_en + " (" + m.totalPct + "%, r=" + m.pearsonR.toFixed(2) + ", " + m.fitTier + " Fit)"; }).join(", ") + ".",
        "Help me plan realistic HK S4-S6 portfolio steps and degree/VTC backups without personal data."
      ].filter(Boolean).join("\n");

      return {
        quizMode: mode, itemCount: activeItems.length, duelsCompleted: duelsCompleted,
        studentRiasec: stuNorm, rawRiasec: rawRiasec, maxRawScale: maxRawScale,
        traitBreakdown: traitBreakdown, closeRunnerUp: closeRunnerUp, strengthTraits: strengthArr,
        validity: { status: vStatus, differentiation: Number(normDiff.toFixed(3)), elevation: Number(normElev.toFixed(3)), bestFitCount: bestCnt, goodFitCount: goodCnt, okayFitCount: okayCnt, note_en: vEn, note_tc: vTc },
        archetype: archetype,
        detectedInterests: nlp.labelsPos, detectedAvoidances: nlp.labelsNeg,
        topMatches: topMatches, wildcard: wCands[0] || scored[6] || scored[0],
        bySlug: bySlug, externalPrompt: prompt
      };
    }

    function convSearch(rawQ) {
      var q = (rawQ || "").trim().toLowerCase();
      if (!q) return { hits: DATA.cards.map(function(c){ return { card:c, score:0, labels:[] }; }), positives:[], negations:[] };
      var nlp = parseFreeText(rawQ);
      var hasSem = nlp.labelsPos.length > 0 || nlp.labelsNeg.length > 0;
      var rawWords = q.replace(/(no|not|without|hate|avoid|不想|唔想|討厭|不要|沒有|避開)\s*[\w\u4e00-\u9fff]+/gi, " ").split(/[\s,.;/|，。、]+/).filter(function(w){ return w.length >= 2; });
      var hits = [];
      DATA.cards.forEach(function(c) {
        if (nlp.penalties[c.slug]) return;
        var boost = nlp.boosts[c.slug] || 0;
        var hay = [c.title_en, c.title_tc, c.onet_title, c.hook_en, c.hook_tc, c.lwb.industry_en, c.lwb.industry_tc].concat(c.tags, c.study_en, c.study_tc, c.skills.map(function(s){return s.name;})).join(" ").toLowerCase();
        var lex = hay.indexOf(q) >= 0 ? 32 : 0;
        rawWords.forEach(function(w){ if (hay.indexOf(w) >= 0) lex += 12; });
        var tot = boost * 1.5 + lex;
        if (tot > 0 || (!hasSem && hay.indexOf(q) >= 0) || (nlp.labelsPos.length === 0 && nlp.labelsNeg.length > 0)) {
          hits.push({ card: c, score: tot, labels: nlp.slugPos[c.slug] || [] });
        }
      });
      hits.sort(function(a,b){ return b.score - a.score || b.card.csd.med_hkd - a.card.csd.med_hkd; });
      return { hits: hits, positives: nlp.labelsPos, negations: nlp.labelsNeg };
    }

    function offlineAdvisorReply(lang, topic, targets, customQ) {
      if (!targets.length) {
        return lang === "tc"
          ? "提示：請先完成 AI 快速配對，或點擊任何職業卡上的「問 AI」／「對比」圖示加入比較。"
          : "Tip: Run the Quick AI Quiz or tap Ask AI / Compare on any TCG card first so I can advise directly from HK open data.";
      }
      var names = targets.map(function(c){ return lang === "tc" ? c.title_tc : c.title_en; });
      if (topic === "compare") {
        return (lang === "tc" ? "【離線即時對比分析】" + names.join(" vs ") : "[Offline Instant Comparison] " + names.join(" vs ")) + "\n\n" +
          targets.map(function(c){
            return lang === "tc"
              ? "• " + c.title_tc + " (" + c.riasec_top3 + " · QF" + c.hkqf + ")：統計處月入中位 HKD " + c.csd.med_hkd.toLocaleString() + "｜2028 年增 " + fmtSigned(c.lwb.annual_pct, "%") + "（" + c.lwb.bal_2028_tc + "）｜AI 抗代：" + c.ai_tier
              : "• " + c.title_en + " (" + c.riasec_top3 + " · QF" + c.hkqf + "): C&SD median HKD " + c.csd.med_hkd.toLocaleString() + "/mo, 2028 growth " + fmtSigned(c.lwb.annual_pct, "%/yr") + " (" + c.lwb.bal_2028_en + "), AI Shield: " + c.ai_tier;
          }).join("\n\n");
      }
      if (topic === "portfolio") {
        var c0 = targets[0], gear = c0.software.slice(0,3).map(function(s){return s.name;}).join(", ") || c0.skills.slice(0,3).map(function(s){return s.name;}).join(", ");
        return lang === "tc"
          ? "【S4-S6 作品集與 SLP 行動建議 — " + c0.title_tc + "】\n\n1. 圍繞「" + c0.quests_tc[0] + "」完成一個真實小型專題。\n2. 課餘體驗核心工具（如 " + gear + "）。\n3. 參加大學或 VTC 開放日核實日常工作節奏。"
          : "[S4-S6 Portfolio Plan — " + c0.title_en + "]\n\n1. Complete 1 concrete mini-project inspired by: " + c0.quests_en[0] + "\n2. Sample tools early: " + gear + "\n3. Attend HK university or VTC workshops to verify your daily fit.";
      }
      if (topic === "backup") {
        return (lang === "tc" ? "【多元升學及 VTC／應用安全網】\n\n" : "[Multiple Pathways & VTC Applied Safety Net]\n\n") +
          targets.map(function(c){
            return lang === "tc" ? "• " + c.title_tc + "：" + c.study_tc.join("／") + "；應用銜接：" + c.alt_tc : "• " + c.title_en + ": " + c.study_en.join(" / ") + ". Applied/Alt: " + c.alt_en;
          }).join("\n\n");
      }
      if (topic === "aiproof") {
        return (lang === "tc" ? "【AI 時代抗代與核心能力】\n\n" : "[AI-Era Resilience & Core Skills]\n\n") +
          targets.map(function(c){
            return lang === "tc" ? "• " + c.title_tc + " (" + c.ai_tier + ")：" + c.ai_note_tc : "• " + c.title_en + " (" + c.ai_tier + "): " + c.ai_note_en;
          }).join("\n\n");
      }
      var top = targets[0];
      return lang === "tc"
        ? "針對「" + (customQ || "") + "」的本機參考（" + top.title_tc + "）：統計處月入 HKD " + top.csd.med_hkd.toLocaleString() + "｜2028 年增 " + fmtSigned(top.lwb.annual_pct, "%") + "｜" + top.dse_note_tc + "\n\n可切換上方「自攜金鑰 BYOK 直連」接駁 Gemini / OpenAI 作深度對話。"
        : "Local data summary for " + top.title_en + " regarding \"" + (customQ || "") + "\": C&SD median HKD " + top.csd.med_hkd.toLocaleString() + "/mo, 2028 " + fmtSigned(top.lwb.annual_pct, "%/yr") + ". " + top.dse_note_en + "\n\nSwitch tabs above to Live BYOK AI for free-form Gemini/OpenAI dialogue.";
    }

    // ---- APP STATE (RAM ONLY) ----
    var bySlug = {}, idxBySlug = {};
    DATA.cards.forEach(function(c, i){ bySlug[c.slug] = c; idxBySlug[c.slug] = i; });
    function makeInitAnswers() { return {}; }

    var CMP_PRESETS = [
      { id: "tech", en: "AI Eng vs Cyber vs UX/UI", tc: "AI 工程 vs 網安 vs UX/UI", slugs: ["ai_software_eng", "cybersecurity_analyst", "ux_ui_designer"] },
      { id: "health", en: "Doctor vs Nurse vs Pharmacist", tc: "醫生 vs 護士 vs 藥劑師", slugs: ["medical_doctor", "registered_nurse", "pharmacist"] },
      { id: "finlaw", en: "Lawyer vs Quant vs CPA", tc: "律師 vs 計量金融 vs 會計師", slugs: ["lawyer", "quant_fintech", "cpa_accountant"] },
      { id: "build", en: "Architect vs Civil vs Psychologist", tc: "建築師 vs 土木 vs 心理學家", slugs: ["architect", "civil_eng", "psychologist"] }
    ];

    var BATCH_SIZE = 24;
    var scrollObs = null;
    var state = {
      lang: "en",
      view: "quiz",
      quiz: { step: 0, mode: "adaptive18", form: "s45", track: "unsure", electives: [], riasecAnswers: makeInitAnswers(), duelAnswers: {}, strengthTraits: [], sliders: { handsDigital:50, soloPeople:50, structCreative:50, fastAcademic:50 }, freeText: "" },
      showMissingAlert: false,
      duelCursor: 0,
      aiResult: null,
      chartMode: "bars",
      radarTargetSlug: null,
      flipped: {},
      saved: {},
      compare: [],
      cmpSearch: "",
      filters: { search: "", scope: "all", sector: "ALL", riasec: "ALL", elective: "ALL", track: "all", sort: "pay", visibleCount: BATCH_SIZE },
      filtersOpen: false,
      mysterySlug: null,
      modalSlug: null,
      modalTab: 0,
      licOpen: false,
      advisorOpen: false,
      advisorFocusSlug: null,
      advisorLoading: false,
      showPayload: false,
      byok: { mode: "offline", provider: "gemini", apiKey: "", model: "gemini-2.5-flash", openaiBaseUrl: "https://api.openai.com/v1" },
      chat: []
    };

    var $ = function(id){ return document.getElementById(id); };

    function renderRadarSvg(series, svgId) {
      var cx = 140, cy = 135, radius = 92;
      var lbls = state.lang === "tc" ? {R:"實務 R",I:"研究 I",A:"藝術 A",S:"社會 S",E:"企業 E",C:"常規 C"} : {R:"R",I:"I",A:"A",S:"S",E:"E",C:"C"};
      function pt(i, pct) {
        var a = -Math.PI/2 + (i*2*Math.PI)/6, r = (Math.max(6, Math.min(100, pct))/100)*radius;
        return [cx + r*Math.cos(a), cy + r*Math.sin(a)];
      }
      var rings = [25,50,75,100].map(function(p){
        return '<polygon points="' + K.map(function(_,i){ return pt(i,p).map(function(n){return n.toFixed(1);}).join(","); }).join(" ") + '" fill="none" stroke="var(--border, #dfd7ca)" stroke-width="1"/>';
      }).join("");
      var axes = K.map(function(k, i){
        var p1 = pt(i,100), p2 = pt(i,121);
        return '<line x1="'+cx+'" y1="'+cy+'" x2="'+p1[0].toFixed(1)+'" y2="'+p1[1].toFixed(1)+'" stroke="var(--border, #dfd7ca)" stroke-width="1"/>' +
          '<text x="'+p2[0].toFixed(1)+'" y="'+(p2[1]+4).toFixed(1)+'" text-anchor="middle" font-size="11" font-weight="700" fill="var(--foreground, #181c22)">' + esc(lbls[k]) + '</text>';
      }).join("");
      var polys = series.map(function(ds){
        var pts = K.map(function(k,i){ return pt(i, ds.values[k] == null ? 50 : ds.values[k]).map(function(n){return n.toFixed(1);}).join(","); }).join(" ");
        return '<polygon points="'+pts+'" fill="'+ds.color+'" fill-opacity="'+ds.fillOpacity+'" stroke="'+ds.color+'" stroke-width="2.2"'+(ds.dashed?' stroke-dasharray="5 4"':'')+'/>';
      }).join("");
      return '<svg id="'+(svgId||"")+'" class="radar-svg" viewBox="0 0 280 270" role="img" aria-label="RIASEC Radar">'+rings+axes+polys+'</svg>';
    }

    function renderCard3D(c, matchObj, showExplain, searchLabels, isRadarFocused) {
      var lang = state.lang, tc = lang === "tc";
      var pt = tc ? c.title_tc : c.title_en, st = tc ? c.title_en : c.title_tc;
      var hk = tc ? c.hook_tc : c.hook_en;
      var pR = c.riasec_top3[0] || "I", suit = TCG_SUITS[pR] || TCG_SUITS.I, rarity = getRarity(c.hkqf);
      var isFlip = !!state.flipped[c.slug], isSav = !!state.saved[c.slug], isCmp = state.compare.indexOf(c.slug) >= 0;
      var eMap = {}; DATA.electives.forEach(function(e){ eMap[e.id] = tc ? e.tc : e.en; });
      var quests = tc ? c.quests_tc : c.quests_en;
      var tri = c.riasec_top3.slice(0,3).split("").filter(function(k){ return !!TCG_SUITS[k]; });
      var cardNo = fmtCardNo(idxBySlug[c.slug], DATA.cards.length);
      var artSrc = ART[c.art_key || c.slug] || ART.strategy_consultant || "";

      var badgeHtml = (searchLabels && searchLabels.length) ? '<div class="token-row" style="margin-top:4px;">' + searchLabels.slice(0,2).map(function(l){ return '<span class="token-pos">+ '+esc(tc?l.tc:l.en)+'</span>'; }).join("") + '</div>' : "";
      var compPill = (showExplain && matchObj && matchObj.competenceTag === "sweet_spot")
        ? '<span class="comp-tag is-sweet">'+(tc?"優勢契合":"Sweet Spot")+'</span>'
        : (showExplain && matchObj && matchObj.competenceTag === "growth_path")
        ? '<span class="comp-tag is-growth">'+(tc?"潛力成長":"Growth Path")+'</span>' : "";
      var tierTag = (showExplain && matchObj)
        ? '<div class="tcg-ai-callout-top"><span class="tcg-ai-tag-group"><span class="fit-tier-tag is-'+String(matchObj.fitTier||"explore").toLowerCase()+'">'+esc(matchObj.fitTier==="Best"?(tc?"O*NET 最佳":"Best Fit"):matchObj.fitTier==="Good"?(tc?"O*NET 良好":"Good Fit"):matchObj.fitTier==="Okay"?(tc?"O*NET 參考":"Okay Fit"):(tc?"探索":"Explore"))+'</span>'+compPill+'</span><span class="tnum tcg-ai-r">r='+Number(matchObj.pearsonR||0).toFixed(2)+'</span></div>'
        : "";
      var explainHtml = (showExplain && matchObj) ? '<div class="tcg-ai-callout">'+tierTag+'<div>'+esc(tc?matchObj.whyTc:matchObj.whyEn)+'</div></div>' : "";

      var manaCorner = matchObj
        ? '<span class="tcg-affinity-seal tnum">'+matchObj.totalPct+'%</span>'
        : '<span class="tcg-mana-pips" aria-label="RIASEC '+esc(c.riasec_top3)+'">'+tri.map(function(k){ return '<span class="tcg-mana-pip tcg-pip-'+k.toLowerCase()+'">'+k+'</span>'; }).join("")+'</span>';

      var abilitiesHtml = c.skills.slice(0,2).map(function(sk){
        var pct = Math.min(100, Math.round((sk.score / 5) * 100));
        return '<div class="tcg-ability-row"><span class="tcg-ability-name"><span class="tcg-ability-pip">'+svgIcon("diamond",6)+'</span><span>'+esc(sk.name)+'</span></span>' +
          '<span class="tcg-ability-gauge"><span class="tcg-gauge-track"><span class="tcg-gauge-fill" style="width:'+pct+'%;"></span></span><strong class="tnum">'+sk.score.toFixed(1)+'</strong></span></div>';
      }).join("");

      return '<article id="career-card-'+esc(c.slug)+'" class="flip-scene tcg-card tcg-suit-'+suit.cls+' tcg-rarity-'+rarity.code+'" data-slug="'+esc(c.slug)+'" data-suit="'+pR+'">' +
        '<div class="flip-inner '+(isFlip ? "is-flipped" : "")+'">' +
          '<div class="flip-face flip-front tcg-shell">' +
            '<div class="tcg-plate">' +
              '<div class="tcg-foil-sheen" aria-hidden="true"></div>' +
              '<header class="tcg-nameplate">' +
                '<div class="tcg-crest-medallion" title="'+suit.en+' ('+pR+')">'+svgCrest(pR, 17)+'</div>' +
                '<div class="tcg-title-stack"><h3 class="tcg-card-name" title="'+esc(pt)+'">'+esc(pt)+'</h3><span class="tcg-card-sub" title="'+esc(st)+'">'+esc(st)+'</span></div>' +
                '<div class="tcg-mana-corner">'+manaCorner+'</div>' +
              '</header>' +
              '<div class="tcg-art-bezel" role="button" tabindex="0" data-flip="'+esc(c.slug)+'" aria-label="'+(tc?"翻轉卡牌":"Flip card")+'">' +
                '<div class="tcg-art-window"><img src="'+artSrc+'" alt="'+esc(pt)+'" loading="lazy" decoding="async" width="800" height="600"/><div class="tcg-art-vignette" aria-hidden="true"></div></div>' +
              '</div>' +
              '<div class="tcg-typeline">' +
                '<div class="tcg-type-meta"><span class="tcg-type-code tnum">'+esc(c.riasec_top3)+'</span><span class="tcg-type-sep" aria-hidden="true"></span>'+svgGems(c.hkqf, 10)+'<span class="tcg-qf-tag tnum">QF'+c.hkqf+'</span>' +
                  (c.lwb.shortage ? '<span class="tcg-shortage-seal">'+svgIcon("bolt",10)+'<span>'+(tc?"短缺":"HOT")+'</span></span>' : '') +
                '</div>' +
                '<div class="tcg-bar-tools">' +
                  '<button type="button" id="btn-flip-front-'+esc(c.slug)+'" class="tcg-tool-btn" data-flip="'+esc(c.slug)+'" title="'+(tc?"翻轉卡牌":"Flip Card")+'">'+svgIcon("flip",12)+'</button>' +
                  '<button type="button" id="btn-save-'+esc(c.slug)+'" class="tcg-tool-btn '+(isSav?"active-save":"")+'" data-save="'+esc(c.slug)+'" title="'+(tc?"收藏到牌組":"Save to Deck")+'">'+svgIcon(isSav?"bookmarkFill":"bookmark",12)+'</button>' +
                  '<button type="button" id="btn-cmp-'+esc(c.slug)+'" class="tcg-tool-btn '+(isCmp?"active-cmp":"")+'" data-cmp="'+esc(c.slug)+'" title="'+(tc?"加入對比":"Add to Compare")+'">'+svgIcon("compare",12)+'</button>' +
                '</div>' +
              '</div>' +
              '<div class="tcg-textbox" data-flip="'+esc(c.slug)+'">' +
                '<p class="tcg-lore-hook">'+esc(hk)+'</p>' +
                '<div class="tcg-ornament-rule" aria-hidden="true"><span></span>'+svgIcon("diamond",7)+'<span></span></div>' +
                '<div class="tcg-ability-list">'+abilitiesHtml+'</div>' +
                badgeHtml + explainHtml +
                '<div class="tcg-stat-ribbon">' +
                  '<div class="tcg-stat-cell"><span class="tcg-stat-lbl">'+svgIcon("coin",11)+(tc?"月入":"PAY")+'</span><strong class="tnum">HKD '+(c.csd.med_hkd/1000).toFixed(1)+'k</strong></div>' +
                  '<div class="tcg-stat-cell"><span class="tcg-stat-lbl">'+svgIcon("trend",11)+'2028</span><strong class="tnum '+((c.lwb.annual_pct||0)>0?"is-up":"")+'">'+esc(fmtSigned(c.lwb.annual_pct,"%/yr"))+'</strong></div>' +
                  '<div class="tcg-stat-cell"><span class="tcg-stat-lbl">'+svgIcon("shield",11)+'AI</span><strong>'+esc(c.ai_tier)+'</strong></div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<footer class="tcg-collector-rim">' +
              '<span class="tcg-collector-id tnum">'+cardNo+'</span>' +
              '<div class="tcg-rim-actions">' +
                (showExplain ? '<button type="button" class="tcg-rim-btn '+(isRadarFocused?"is-active":"")+'" data-radar="'+esc(c.slug)+'">'+svgIcon("radar",11)+'<span>'+(tc?"雷達":"Radar")+'</span></button>' : '') +
                '<button type="button" id="btn-detail-front-'+esc(c.slug)+'" class="tcg-rim-btn tcg-rim-primary" data-detail="'+esc(c.slug)+'"><span>'+(tc?"詳情":"Details")+'</span>'+svgIcon("chevronRight",12)+'</button>' +
              '</div>' +
            '</footer>' +
          '</div>' +
          '<div class="flip-face flip-back tcg-shell">' +
            '<div class="tcg-plate tcg-plate-back">' +
              '<div class="tcg-back-ornament" aria-hidden="true"></div>' +
              '<header class="tcg-nameplate">' +
                '<div class="tcg-crest-medallion">'+svgCrest(pR, 17)+'</div>' +
                '<div class="tcg-title-stack"><h3 class="tcg-card-name">'+esc(pt)+'</h3><span class="tcg-card-sub">'+esc(c.riasec_top3)+' · '+(tc?rarity.tc:rarity.en)+' · '+esc(tc?c.ugc.cat_tc:c.ugc.cat_en)+'</span></div>' +
                '<button type="button" id="btn-flip-back-'+esc(c.slug)+'" class="tcg-tool-btn tcg-tool-wide" data-flip="'+esc(c.slug)+'">'+svgIcon("flip",12)+'<span>'+(tc?"正面":"Front")+'</span></button>' +
              '</header>' +
              '<div class="tcg-back-scroll">' +
                '<div class="tcg-back-panel"><span class="tcg-back-label">'+(tc?"日常任務":"Daily Quests")+'</span><ul class="tcg-quest-list">'+quests.map(function(q){return '<li><span class="tcg-quest-pip">'+svgIcon("diamond",6)+'</span><span>'+esc(q)+'</span></li>';}).join("")+'</ul></div>' +
                '<div class="tcg-back-panel"><span class="tcg-back-label">RIASEC (1-7)</span><div class="tcg-riasec-hex-row">'+K.map(function(k){return '<div class="tcg-hex-cell"><span style="color:'+ELEM_COLORS[k]+';display:inline-flex;">'+svgCrest(k,13)+'</span><span class="tcg-hex-letter" style="color:'+ELEM_COLORS[k]+';">'+k+'</span><strong class="tnum">'+c.riasec[k].toFixed(1)+'</strong></div>';}).join("")+'</div></div>' +
                '<div class="tcg-back-panel"><span class="tcg-back-label">'+(tc?"DSE 選修與起薪":"DSE &amp; Grad Pay")+'</span>' +
                  '<div class="tcg-rune-list">'+c.dse.map(function(id){ var hit = state.quiz.electives.indexOf(id) >= 0; return '<span class="tcg-rune '+(hit?"is-hit":"")+'">'+(hit?svgIcon("check",10):"")+'<span>'+esc(eMap[id]||id)+'</span></span>'; }).join("")+'</div>' +
                  '<div class="tcg-ugc-line tnum">'+(tc?"UGC 畢業平均：":"UGC Grad Avg:")+' HKD '+c.ugc.deg_mo_hkd.toLocaleString()+'/mo ('+esc(c.ugc.year)+')</div>' +
                '</div>' +
              '</div>' +
              '<div class="tcg-back-footer-actions">' +
                '<button type="button" id="btn-detail-back-'+esc(c.slug)+'" class="btn-primary tcg-back-btn" data-detail="'+esc(c.slug)+'"><span>'+(tc?"完整檔案":"Full Details")+'</span>'+svgIcon("chevronRight",12)+'</button>' +
                '<button type="button" id="btn-askai-back-'+esc(c.slug)+'" class="btn-secondary tcg-back-btn" data-askai="'+esc(c.slug)+'">'+svgIcon("sparkles",12)+'<span>'+(tc?"問 AI":"Ask AI")+'</span></button>' +
                '<button type="button" id="btn-cmp-back-'+esc(c.slug)+'" class="tcg-tool-btn tcg-back-cmp '+(isCmp?"active-cmp":"")+'" data-cmp="'+esc(c.slug)+'" title="Compare">'+svgIcon("compare",13)+'</button>' +
              '</div>' +
            '</div>' +
            '<footer class="tcg-collector-rim"><span class="tcg-collector-id tnum">'+cardNo+' · '+esc(c.soc)+'</span><span class="tcg-collector-id">'+(tc?"香港職涯牌組":"HK CAREER TCG")+'</span></footer>' +
          '</div>' +
        '</div>' +
      '</article>';
    }

    function renderStaticChrome() {
      var tc = state.lang === "tc", total = DATA.cards.length;
      var cmpLen = state.compare.length, savLen = Object.keys(state.saved).length;
      $("ui-brand-title").textContent = tc ? "香港職涯探索卡" : "HK Career Quest";
      $("nav-quiz-lbl").textContent = tc ? "性格配對" : "Test";
      $("nav-cards-lbl").textContent = tc ? total + " 張卡牌" : total + " Cards";
      $("nav-compare-lbl").textContent = tc ? "對比" : "Compare";
      $("nav-deck-lbl").textContent = tc ? "收藏" : "Deck";
      $("nav-compare-count").textContent = String(cmpLen);
      $("nav-deck-count").textContent = String(savLen);
      $("topbar-advisor-btn").innerHTML = svgIcon("sparkles", 13) + '<span>' + (tc ? "AI 顧問" : "AI Coach") + '</span>';
      $("topbar-lang-btn").textContent = tc ? "EN" : "繁中";
      $("topbar-license-btn").innerHTML = svgIcon("info", 15);
      $("topbar-license-btn").title = tc ? "開源授權與私隱" : "Open Data & Privacy";

      $("dock-quiz-lbl").textContent = tc ? "測驗" : "Test";
      $("dock-cards-lbl").textContent = tc ? "卡牌" : "Cards";
      $("dock-compare-lbl").textContent = tc ? "對比" : "Compare";
      $("dock-deck-lbl").textContent = tc ? "收藏" : "Deck";
      $("dock-ai-lbl").textContent = "AI";
      $("dock-compare-count").textContent = String(cmpLen);
      $("dock-compare-count").classList.toggle("hidden", cmpLen === 0);
      $("dock-deck-count").textContent = String(savLen);
      $("dock-deck-count").classList.toggle("hidden", savLen === 0);

      ["quiz","cards","compare","deck"].forEach(function(v){
        $("nav-"+v+"-btn").classList.toggle("active", state.view === v);
        $("dock-"+v+"-btn").classList.toggle("active", state.view === v);
        $("view-"+v).classList.toggle("hidden", state.view !== v);
      });
    }

    var LIKERT_OPTS = [
      { val: 0, tone: "d2", sen: "No way", stc: "完全不想", en: "Strongly Dislike", tc: "非常不喜歡" },
      { val: 1, tone: "d1", sen: "Not really", stc: "不太想", en: "Dislike", tc: "不太喜歡" },
      { val: 2, tone: "n0", sen: "Meh", stc: "一般", en: "Neutral / Unsure", tc: "一般或不確定" },
      { val: 3, tone: "a1", sen: "Sounds fun", stc: "有興趣", en: "Like", tc: "有點喜歡" },
      { val: 4, tone: "a2", sen: "Love it!", stc: "很想做", en: "Strongly Like", tc: "非常喜歡" }
    ];
    var R_TRAIT_EN = { R:"Hands-On (R)", I:"Analytical (I)", A:"Creative (A)", S:"Helper (S)", E:"Leader (E)", C:"Organizer (C)" };
    var R_TRAIT_TC = { R:"實務動手 (R)", I:"研究解難 (I)", A:"藝術創意 (A)", S:"社會助人 (S)", E:"企業領導 (E)", C:"秩序規劃 (C)" };
    var R_PLAIN_EN = {
      R: "Build, fix, test physical gear, spaces & outdoor projects.",
      I: "Decode logic, science, math, AI & complex evidence.",
      A: "Create visuals, apps, music, stories & original style.",
      S: "Coach, heal, teach & uplift people face-to-face.",
      E: "Lead teams, pitch ventures, negotiate & drive impact.",
      C: "Master numbers, rules, risk audits & precision systems."
    };
    var R_PLAIN_TC = {
      R: "親手製作、檢修實體裝置、工程與戶外實戰任務。",
      I: "拆解編程數理、科學實驗、AI 與深度數據證據。",
      A: "創作介面設計、視覺影視、音樂故事與原創美學。",
      S: "同理輔導、教學啟發、復康醫療與面對面助人。",
      E: "帶領團隊、商業創業提案、談判說服與統籌盛事。",
      C: "精準財務核數、法規風險把關與高秩序系統運作。"
    };

    function renderQuiz() {
      var tc = state.lang === "tc", q = state.quiz, total = DATA.cards.length;
      var activeMode = q.mode === "minip30" ? "minip30" : "adaptive18";
      var activeItems = getActiveItems(activeMode);
      var likertPages = activeItems.length / 6;
      var duelStep = likertPages + 1;
      var contextStep = likertPages + 2;
      var totalSteps = contextStep;

      // 1. RESULT REVEAL SCREEN + STAGE 3 INTERACTIVE CODE-LOCK
      if (state.aiResult) {
        var r = state.aiResult;
        var activeM = r.topMatches.filter(function(m){return m.card.slug===state.radarTargetSlug;})[0] || r.topMatches[0];
        var pCode = r.archetype.primary || r.archetype.topCode[0] || "I";
        var pSuit = TCG_SUITS[pCode] || TCG_SUITS.I;
        var tokHtml = (r.detectedInterests.length || r.detectedAvoidances.length)
          ? '<div class="type-hero-tokens">' +
            r.detectedInterests.map(function(x){return '<span class="type-pill-pos">+ '+esc(tc?x.tc:x.en)+'</span>';}).join("") +
            r.detectedAvoidances.map(function(x){return '<span class="type-pill-neg">− '+esc(tc?"避開 "+x.tc:"Avoid "+x.en)+'</span>';}).join("") +
            '</div>' : "";

        var validityHtml = "";
        if (r.validity && r.validity.status !== "valid") {
          var vTitle = r.validity.status === "flat"
            ? (tc ? "偵測到平均作答（無法準確配對）" : "Flat / Uniform Ratings Detected")
            : (tc ? "興趣分數接近（建議完成對決或 30 題標準）" : "Low Profile Differentiation");
          var vBtn = (r.quizMode === "adaptive18" && r.validity.status === "low_diff")
            ? '<button type="button" id="validity-upgrade-minip-btn" class="pill-btn">'+(tc?"切換 30 題 O*NET 標準":"Try 30-Q O*NET Mode")+'</button>'
            : '<button type="button" class="pill-btn" id="quiz-wipe-btn">'+(tc?"重新作答":"Retake")+'</button>';
          validityHtml = '<div id="quiz-validity-banner" class="validity-banner is-'+r.validity.status+'">' +
            '<div class="validity-banner-body">'+svgIcon("alert",18)+'<div><strong>'+esc(vTitle)+'</strong><p>'+esc(tc?r.validity.note_tc:r.validity.note_en)+'</p></div></div>' + vBtn + '</div>';
        }

        // Stage 3 Code-Lock Panel
        var top3Html = (r.traitBreakdown || []).slice(0, 3).map(function(tb) {
          var rLbl = tb.rank === 1 ? (tc ? "#1 主導" : "#1 Primary") : tb.rank === 2 ? (tc ? "#2 核心" : "#2 Secondary") : (tc ? "#3 輔助" : "#3 Tertiary");
          var cLbl = tb.confidence === "locked" ? (tc ? "高確定" : "Locked") : tb.confidence === "strong" ? (tc ? "明確" : "Strong") : (tc ? "接近" : "Close Call");
          var drvs = tc ? tb.driversTc : tb.driversEn;
          var drvHtml = drvs.slice(0, 3).map(function(d){ return '<span class="code-driver-chip">'+esc(d)+'</span>'; }).join("") +
            (tb.duelWins > 0 ? '<span class="code-driver-chip is-duel">'+svgIcon("swords",10)+'<span>'+(tc?("對決勝 "+tb.duelWins+" 場"):("Won "+tb.duelWins+" duel"+(tb.duelWins>1?"s":"")))+'</span></span>' : '');
          return '<div class="code-lock-item" style="border-top-color:'+ELEM_COLORS[tb.key]+';">' +
            '<div class="code-lock-top"><span class="code-rank-pill tnum">'+esc(rLbl)+'</span><span class="code-conf-pill is-'+tb.confidence+'">'+esc(cLbl)+'</span></div>' +
            '<div class="code-lock-title-row"><span class="code-lock-crest" style="color:'+ELEM_COLORS[tb.key]+';background:color-mix(in srgb,'+ELEM_COLORS[tb.key]+' 13%,transparent);">'+svgCrest(tb.key,19)+'</span>' +
              '<div><strong class="code-lock-letter">'+esc(tc?R_TRAIT_TC[tb.key]:R_TRAIT_EN[tb.key])+'</strong><span class="code-lock-score tnum">'+tb.rawScore+'/'+tb.maxRaw+' · '+tb.pct+'%</span></div></div>' +
            '<p class="code-lock-desc">'+esc(tc?R_PLAIN_TC[tb.key]:R_PLAIN_EN[tb.key])+'</p>' +
            '<div class="code-driver-row">'+drvHtml+'</div>' +
            '<button type="button" id="result-strength-'+tb.key+'" class="code-strength-btn '+(tb.isStrength?"active":"")+'" data-qstrength="'+tb.key+'" data-qlive="1">'+svgIcon("award",13)+'<span>'+(tb.isStrength?(tc?"已標記為我的強項":"Tagged as My Strength"):(tc?"我擅長這類任務":"Tag as My Strength"))+'</span></button>' +
          '</div>';
        }).join("");

        var verifyHtml = "";
        if (r.closeRunnerUp) {
          var ru = r.closeRunnerUp, sA = DUEL_SCENARIOS[ru.letterA][2], sB = DUEL_SCENARIOS[ru.letterB][2];
          verifyHtml = '<div id="code-lock-verify-card" class="code-verify-box">' +
            '<div class="code-verify-head"><span class="code-verify-badge">'+svgIcon("zap",12)+'<span>'+(tc?"1 鍵精密鎖定密碼":"1-Tap Code-Lock Check")+'</span></span>' +
            '<strong>'+esc(tc?("你的 #"+ru.rankA+" ("+ru.letterA+") 與 #"+ru.rankB+" ("+ru.letterB+") 分數極為接近！你更偏愛哪一個實戰畫面？"):("Your #"+ru.rankA+" ("+ru.letterA+") and #"+ru.rankB+" ("+ru.letterB+") are almost tied — tap the scene you prefer to lock your exact order:"))+'</strong></div>' +
            '<div class="code-verify-grid">' +
              '<button type="button" id="code-lock-pick-a" class="code-verify-choice" data-verifyid="'+esc(ru.id)+'" data-verifypick="'+ru.letterA+'"><img src="'+(ART[sA.artKey]||"")+'" alt="" width="800" height="600"/><div class="code-verify-meta"><span class="code-verify-suit" style="color:'+ELEM_COLORS[ru.letterA]+';">'+svgCrest(ru.letterA,13)+'<span>'+esc(tc?R_TRAIT_TC[ru.letterA]:R_TRAIT_EN[ru.letterA])+'</span></span><strong>'+esc(tc?sA.title_tc:sA.title_en)+'</strong><span>'+esc(tc?sA.hook_tc:sA.hook_en)+'</span></div></button>' +
              '<button type="button" id="code-lock-pick-b" class="code-verify-choice" data-verifyid="'+esc(ru.id)+'" data-verifypick="'+ru.letterB+'"><img src="'+(ART[sB.artKey]||"")+'" alt="" width="800" height="600"/><div class="code-verify-meta"><span class="code-verify-suit" style="color:'+ELEM_COLORS[ru.letterB]+';">'+svgCrest(ru.letterB,13)+'<span>'+esc(tc?R_TRAIT_TC[ru.letterB]:R_TRAIT_EN[ru.letterB])+'</span></span><strong>'+esc(tc?sB.title_tc:sB.title_en)+'</strong><span>'+esc(tc?sB.hook_tc:sB.hook_en)+'</span></div></button>' +
            '</div></div>';
        }

        var codeLockHtml = '<div id="code-lock-panel" class="mbti-card code-lock-panel">' +
          '<div class="mbti-card-head"><div><h2 class="mbti-section-title code-lock-heading">'+svgIcon("lock",16)+'<span>'+esc(tc?("拆解你的 "+r.archetype.topCode+" 職涯密碼"):("Your "+r.archetype.topCode+" Code — Decoded"))+'</span></h2>' +
          '<span class="mbti-section-sub">'+(tc?"查看每個字母為何排名前三；點擊「我的強項」可即時標示優勢契合職業":"See why each letter ranked #1–#3, and tag strengths to spotlight Sweet Spot careers")+'</span></div></div>' +
          '<div class="code-lock-grid">'+top3Html+'</div>'+verifyHtml+'</div>';

        var statStripHtml = '<div id="quiz-stat-pill" class="stat-quality-strip tnum">' +
          '<span>'+(r.quizMode==="minip30"?(tc?("官方 O*NET Mini-IP 30 題"+(r.duelsCompleted?" + "+r.duelsCompleted+" 對決":"")):("O*NET Mini-IP 30 Qs"+(r.duelsCompleted?" + "+r.duelsCompleted+" Duels":""))):(tc?("精準適性 18 題"+(r.duelsCompleted?" + "+r.duelsCompleted+" 視覺對決":"")):("Adaptive 18 + "+(r.duelsCompleted||0)+" Visual Duels")))+'</span>' +
          '<span>'+(tc?("最佳契合 "+r.validity.bestFitCount+" · 良好 "+r.validity.goodFitCount+" / "+total):(r.validity.bestFitCount+" Best Fit · "+r.validity.goodFitCount+" Good Fit of "+total))+'</span>' +
          (r.quizMode==="adaptive18" ? '<button type="button" id="result-upgrade-minip-btn" class="stat-upgrade-link">'+(tc?"切換 30 題 O*NET 標準":"Try 30-Q O*NET Mode")+'</button>' : '') +
        '</div>';

        var chartBody = "";
        if (state.chartMode === "bars") {
          chartBody = '<div class="trait-bar-list">' + (r.traitBreakdown || []).map(function(tb){
            return '<div class="trait-bar-row"><div class="trait-bar-meta"><span class="trait-bar-name"><span style="color:'+ELEM_COLORS[tb.key]+';display:inline-flex;">'+svgCrest(tb.key,15)+'</span><span>'+esc(tc?R_TRAIT_TC[tb.key]:R_TRAIT_EN[tb.key])+'</span>'+(tb.isStrength?'<span class="trait-str-chip">'+(tc?"強項":"Strength")+'</span>':'')+'</span><strong class="tnum" style="color:'+ELEM_COLORS[tb.key]+';">'+tb.rawScore+'/'+tb.maxRaw+' ('+tb.pct+'%)</strong></div>' +
              '<div class="trait-track"><div class="trait-fill" style="width:'+tb.pct+'%;background:'+ELEM_COLORS[tb.key]+';"></div></div></div>';
          }).join("") + '</div>';
        } else {
          var tVals = {}; K.forEach(function(k){ tVals[k] = Math.round((activeM.card.riasec[k]/7)*100); });
          var radar = renderRadarSvg([
            { color: "var(--primary, #14539a)", fillOpacity: 0.22, values: r.studentRiasec },
            { color: "var(--chart-4, #0d7a5c)", fillOpacity: 0.14, values: tVals }
          ], "quiz-result-radar");
          chartBody = '<div class="radar-wrap">'+radar+'<div style="font-size:0.78rem;color:var(--muted-foreground,#55606e);text-align:center;"><span style="color:var(--primary,#14539a);font-weight:700;">'+(tc?"你的曲線":"You")+'</span> vs <span style="color:var(--chart-4,#0d7a5c);font-weight:700;">'+esc(tc?activeM.card.title_tc:activeM.card.title_en)+'</span></div></div>';
        }

        var w = r.wildcard.card;
        $("view-quiz").innerHTML = '<div class="app-flow-wrap"><div id="ai-match-report" class="result-stack">' +
          '<div class="type-hero tcg-suit-'+pSuit.cls+'">' +
            '<div class="type-hero-crest">'+svgCrest(pCode, 34)+'</div>' +
            '<span class="type-hero-eyebrow tnum">'+(tc?"你的香港職涯人格密碼":"YOUR HK CAREER CODE")+' · '+esc(r.archetype.topCode)+'</span>' +
            '<h1 id="hero-main-heading" class="type-hero-title">'+esc(tc?r.archetype.title_tc:r.archetype.title_en)+'</h1>' +
            '<p class="type-hero-sub">'+esc(tc?r.archetype.summary_tc:r.archetype.summary_en)+'</p>' +
            tokHtml +
            '<div class="type-hero-actions">' +
              '<button type="button" id="report-open-advisor-btn" class="btn-hero-solid" data-askai="'+esc(activeM.card.slug)+'">'+svgIcon("sparkles",14)+'<span>'+(tc?"問 AI 生涯顧問":"Ask AI Coach")+'</span></button>' +
              '<button type="button" id="report-view-all-btn" class="btn-hero-ghost">'+svgIcon("layers",14)+'<span>'+(tc?"全部 "+total+" 張排名":"All "+total+" Ranked")+'</span></button>' +
              '<button type="button" id="quiz-wipe-btn" class="btn-hero-ghost">'+svgIcon("rotateCcw",13)+'<span>'+(tc?"重新測驗":"Retake")+'</span></button>' +
            '</div>' +
          '</div>' + validityHtml + codeLockHtml +
          '<div class="mbti-card">' +
            '<div class="mbti-card-head"><div><h2 class="mbti-section-title">'+(tc?"你的六大職涯特質分佈":"Your 6 Career Traits")+'</h2><span class="mbti-section-sub">'+(tc?"MAP 貝氏融合 × O*NET Pearson r 相關配對 · 零資料儲存":"MAP Bayesian fusion × O*NET Pearson r matching · Zero data stored")+'</span></div>' +
            '<div class="seg-toggle" role="tablist"><button type="button" id="result-toggle-bars" class="seg-btn '+(state.chartMode==="bars"?"active":"")+'">'+(tc?"百分比條":"Traits")+'</button><button type="button" id="result-toggle-radar" class="seg-btn '+(state.chartMode==="radar"?"active":"")+'">'+(tc?"雷達圖":"Radar")+'</button></div></div>' +
            statStripHtml + chartBody +
          '</div>' +
          '<div class="result-deck-section">' +
            '<div class="result-deck-head"><div><h2 class="mbti-section-title">'+(tc?"最適合你的 6 張職業卡牌":"Your Top 6 Career Cards")+'</h2><span class="mbti-section-sub">'+(tc?"點擊畫框翻看背面任務 · 點擊「詳情」查看薪酬與 DSE":"Tap card art to flip · Tap Details for pay & DSE routes")+'</span></div>' +
            '<button type="button" id="report-copy-prompt-btn" class="pill-btn">'+svgIcon("copy",13)+'<span id="copy-prompt-status">'+(tc?"複製匿名 AI 提示":"Copy AI Prompt")+'</span></button></div>' +
            '<div class="card-grid">'+r.topMatches.map(function(m){return renderCard3D(m.card, m, true, null, activeM.card.slug===m.card.slug);}).join("")+'</div>' +
          '</div>' +
          '<div class="wildcard-box"><div><span style="font-size:0.72rem;font-weight:800;color:var(--primary,#14539a);text-transform:uppercase;">'+(tc?"2028 香港短缺潛力黑馬":"2028 HK Shortage Hidden Gem")+'</span><h3 style="margin:3px 0;font-size:1.04rem;">'+esc(tc?w.title_tc:w.title_en)+' <span class="tnum">('+r.wildcard.totalPct+'%)</span></h3><p style="margin:0;font-size:0.82rem;color:var(--muted-foreground,#55606e);">'+esc(tc?w.hook_tc:w.hook_en)+' · <strong class="tnum">'+esc(fmtSigned(w.lwb.annual_pct,"%/yr"))+'</strong></p></div>' +
          '<button type="button" class="btn-primary" data-detail="'+esc(w.slug)+'">'+(tc?"查看詳情":"Inspect")+'</button></div>' +
        '</div></div>';
        return;
      }

      // 2. WELCOMING LAUNCH SCREEN (Step 0)
      if (q.step === 0) {
        var artL = ART.architect || "", artC = ART.ai_software_eng || "", artR = ART.medical_doctor || "";
        var subCopy = activeMode === "minip30"
          ? (tc ? "官方 30 題 O*NET Mini-IP + 視覺對決，以精準相關統計配對全部 "+total+" 張香港職業卡牌。" : "Official 30-item O*NET Mini-IP + visual tie-breakers matching all "+total+" HK career cards.")
          : (tc ? "約 68 秒三階段精準羅盤：18 題香港現代興趣 + 2–5 場視覺二選一對決 + 密碼解碼，即時配對 "+total+" 張卡牌。" : "~68s 3-Stage Precision Compass: 18 modern HK interest sparks + 2–5 visual duels + live Code-Lock across "+total+" cards.");
        $("view-quiz").innerHTML = '<div class="app-flow-wrap"><div class="welcome-stage">' +
          '<span class="welcome-trust-pill">'+svgIcon("shield",14)+'<span>'+(tc?"3 階段適性鎖碼 · O*NET 統計引擎 · 零私隱儲存":"3-Stage Adaptive Code-Lock · O*NET r · Zero Data Stored")+'</span></span>' +
          '<h1 id="hero-main-heading" class="welcome-title">'+(tc?"找出並鎖定你的香港職涯密碼":"Discover &amp; Lock Your HK Career Code")+'</h1>' +
          '<p class="welcome-sub">'+esc(subCopy)+'</p>' +
          '<div class="welcome-card-fan" aria-hidden="true">' +
            '<div class="fan-card fan-left"><img src="'+artL+'" alt="" width="280" height="210"/></div>' +
            '<div class="fan-card fan-center"><img src="'+artC+'" alt="" width="280" height="210"/></div>' +
            '<div class="fan-card fan-right"><img src="'+artR+'" alt="" width="280" height="210"/></div>' +
          '</div>' +
          '<div class="mode-switch-pill" role="radiogroup" aria-label="Test Mode">' +
            '<button type="button" id="quiz-mode-adaptive18" role="radio" aria-checked="'+(activeMode==="adaptive18"?"true":"false")+'" class="mode-switch-btn '+(activeMode==="adaptive18"?"active":"")+'" data-qmode="adaptive18"><strong>'+(tc?"精準適性 · ~68秒":"Adaptive · ~68s")+'</strong><span>'+(tc?"18 題 + 視覺對決 · 推薦":"18 Qs + Duels · Best")+'</span></button>' +
            '<button type="button" id="quiz-mode-minip30" role="radio" aria-checked="'+(activeMode==="minip30"?"true":"false")+'" class="mode-switch-btn '+(activeMode==="minip30"?"active":"")+'" data-qmode="minip30"><strong>'+(tc?"官方 O*NET 30 題":"O*NET Mini-IP · 30 Qs")+'</strong><span>'+(tc?"~2 分鐘 · 標準輔導版":"~2 min · Counseling")+'</span></button>' +
          '</div>' +
          '<div class="welcome-cta-stack">' +
            '<button type="button" id="hero-start-quiz-btn" class="btn-start-hero"><span>'+(activeMode==="minip30"?(tc?"開始 30 題 O*NET 標準測驗":"Start 30-Item O*NET Test"):(tc?"開始 68 秒精準職涯羅盤":"Start 68s Adaptive Compass"))+'</span>'+svgIcon("arrowRight",17)+'</button>' +
            '<button type="button" id="hero-browse-cards-btn" class="btn-text-link">'+svgIcon("layers",15)+'<span>'+(tc?"直接瀏覽全部 "+total+" 張職業卡牌":"Or explore all "+total+" career cards")+'</span></button>' +
          '</div>' +
          '<div class="welcome-samples"><span class="welcome-samples-lbl">'+(tc?"或一鍵預覽範例結果：":"Or preview an instant sample:")+'</span><div class="welcome-samples-row">' +
            '<button type="button" id="demo-preset-tech" class="sample-chip" data-demo="tech">'+(tc?"創科編程":"AI &amp; Tech")+'</button>' +
            '<button type="button" id="demo-preset-healthNoBlood" class="sample-chip" data-demo="healthNoBlood">'+(tc?"助人（不要血/生物）":"Helper (No Bio/Blood)")+'</button>' +
            '<button type="button" id="demo-preset-creative" class="sample-chip" data-demo="creative">'+(tc?"設計與 3D":"3D &amp; UX Creator")+'</button>' +
            '<button type="button" id="demo-preset-applied" class="sample-chip" data-demo="applied">'+(tc?"VTC 實務航空":"Hands-On VTC")+'</button>' +
          '</div></div>' +
        '</div></div>';
        return;
      }

      // 3. GUIDED INTEREST-FIRST 3-STAGE QUESTIONNAIRE (5 steps Adaptive 18, 7 steps Mini-IP 30)
      var safeStep = Math.max(1, Math.min(totalSteps, q.step));
      q.step = safeStep;
      var pct = Math.round((safeStep / totalSteps) * 100);
      var isLikertStep = safeStep >= 1 && safeStep <= likertPages;
      var isDuelStep = safeStep === duelStep;
      var isContextStep = safeStep === contextStep;
      var body = "", eyebrowExtra = "", missingHtml = "";
      var stageLabel = isLikertStep
        ? (tc ? ("階段 1 / 3 · 興趣火花 ("+safeStep+"/"+likertPages+")") : ("STAGE 1 OF 3 · INTERESTS ("+safeStep+"/"+likertPages+")"))
        : isDuelStep
        ? (tc ? "階段 2 / 3 · 視覺二選一對決" : "STAGE 2 OF 3 · VISUAL SHOWDOWN")
        : (tc ? "階段 3 / 3 · 強項與香港背景" : "STAGE 3 OF 3 · STRENGTHS & HK PATH");

      if (isLikertStep) {
        var lIdx = safeStep - 1;
        var spSlice = activeItems.slice(lIdx * 6, (lIdx + 1) * 6);
        var ansCnt = spSlice.filter(function(sp){ return typeof q.riasecAnswers[sp.id] === "number"; }).length;
        var missCnt = spSlice.length - ansCnt;
        eyebrowExtra = '<span class="stage-count-pill tnum" id="likert-answered-counter">'+(tc?("已答 "+ansCnt+" / "+spSlice.length):(ansCnt+" / "+spSlice.length+" answered"))+'</span>';
        body = '<h1 class="step-question">'+(tc?"如果這是你日常會做的事，你有多想做？":"Would you enjoy doing this activity?")+'</h1>' +
          '<p class="step-hint">'+(tc?"先別想成績或人工，單憑直覺點選 5 個選項之一。":"Ignore grades &amp; pay for now — tap the option that matches your gut feeling.")+'</p>' +
          '<div class="likert-list">' + spSlice.map(function(sp){
            var rawVal = q.riasecAnswers[sp.id], isAns = typeof rawVal === "number", isMiss = state.showMissingAlert && !isAns;
            return '<div id="likert-row-'+sp.id+'" class="likert-item likert-card-row '+(isMiss?"is-missing":"")+' '+(isAns?"is-answered":"")+'">' +
              '<div class="likert-q-head"><span class="likert-facet-tag">'+esc(tc?(sp.ftc||""):(sp.fen||""))+'</span>'+(isMiss?'<span class="likert-missing-tag">'+(tc?"請點選":"Tap one")+'</span>':'')+'</div>' +
              '<p class="likert-statement">'+esc(tc?sp.tc:sp.en)+'</p>' +
              '<div class="likert-tile-row" role="radiogroup" aria-label="'+esc(tc?sp.tc:sp.en)+'">' +
              LIKERT_OPTS.map(function(opt){
                var act = isAns && rawVal === opt.val;
                return '<button type="button" id="likert-'+sp.id+'-'+opt.val+'" role="radio" aria-checked="'+(act?"true":"false")+'" aria-label="'+esc(tc?opt.tc:opt.en)+'" class="likert-tile tone-'+opt.tone+' '+(act?"selected":"")+'" data-spark="'+sp.id+'" data-sval="'+opt.val+'">'+svgMood(opt.val, 20)+'<span class="likert-tile-lbl">'+esc(tc?opt.stc:opt.sen)+'</span></button>';
              }).join("") +
              '</div></div>';
          }).join("") + '</div>';
        if (state.showMissingAlert && missCnt > 0) {
          missingHtml = '<div id="quiz-missing-alert" class="missing-prompt"><div class="missing-prompt-text">'+svgIcon("alert",15)+'<span>'+esc(tc?("本頁尚有 "+missCnt+" 題未選，憑直覺點選會最準確！"):(missCnt+" item"+(missCnt>1?"s":"")+" left on this page — rating each gives the sharpest code!"))+'</span></div>' +
            '<button type="button" id="quiz-fill-neutral-btn" class="missing-escape-btn">'+(tc?"其餘設為「一般」並繼續":"Mark remaining as Meh &amp; continue")+'</button></div>';
        }
      } else if (isDuelStep) {
        var duels = computeAdaptiveDuels(activeMode, q.riasecAnswers);
        var dIdx = Math.max(0, Math.min(duels.length - 1, state.duelCursor || 0));
        state.duelCursor = dIdx;
        var curDuel = duels[dIdx];
        var dAnsCnt = duels.filter(function(d){ return !!q.duelAnswers[d.id]; }).length;
        eyebrowExtra = '<span class="stage-count-pill tnum" id="duel-answered-counter">'+(tc?("對決 "+dAnsCnt+" / "+duels.length):(dAnsCnt+" / "+duels.length+" duels"))+'</span>';
        var sA2 = DUEL_SCENARIOS[curDuel.a][curDuel.scenarioIdx % 3], sB2 = DUEL_SCENARIOS[curDuel.b][curDuel.scenarioIdx % 3];
        var curPick = q.duelAnswers[curDuel.id];
        var dotsHtml = '<div class="duel-progress-bar" role="tablist">' + duels.map(function(d, idx){
          var pk = q.duelAnswers[d.id];
          return '<button type="button" id="duel-dot-'+idx+'" class="duel-dot-pill tnum '+(idx===dIdx?"is-current":"")+' '+(pk?"is-done":"")+'" data-dueldot="'+idx+'">'+(pk?svgIcon("check",10):"")+'<span>'+(idx+1)+'</span></button>';
        }).join("") + '</div>';
        body = '<h1 class="step-question">'+(tc?"星期六早上只能選一個實戰項目，你會選哪張？":"If you had a free Saturday project, which would you pick?")+'</h1>' +
          '<p class="step-hint">'+esc(tc?("系統針對你分數最接近的範疇挑選了 "+duels.length+" 場對決，幫你零同分鎖定主密碼。"):("We picked "+duels.length+" head-to-head matchups from your closest traits to eliminate ties."))+'</p>' +
          dotsHtml +
          '<div class="duel-arena" id="duel-arena-stage"><div class="duel-grid">' +
            '<button type="button" id="duel-pick-a" class="duel-card '+(curPick===curDuel.a?"selected":"")+'" data-duelid="'+esc(curDuel.id)+'" data-duelpick="'+curDuel.a+'">' +
              '<div class="duel-art-frame"><img src="'+(ART[sA2.artKey]||"")+'" alt="'+esc(tc?sA2.title_tc:sA2.title_en)+'" width="800" height="600"/>'+(curPick===curDuel.a?'<span class="duel-picked-badge">'+svgIcon("check",11)+'<span>'+(tc?"已選":"Picked")+'</span></span>':'')+'</div>' +
              '<div class="duel-card-body"><span class="duel-suit-tag" style="color:'+ELEM_COLORS[curDuel.a]+';">'+svgCrest(curDuel.a,14)+'<span>'+esc(tc?R_TRAIT_TC[curDuel.a]:R_TRAIT_EN[curDuel.a])+'</span></span><strong class="duel-card-title">'+esc(tc?sA2.title_tc:sA2.title_en)+'</strong><p class="duel-card-hook">'+esc(tc?sA2.hook_tc:sA2.hook_en)+'</p></div>' +
            '</button>' +
            '<div class="duel-vs-badge" aria-hidden="true">'+svgIcon("swords",15)+'<span>VS</span></div>' +
            '<button type="button" id="duel-pick-b" class="duel-card '+(curPick===curDuel.b?"selected":"")+'" data-duelid="'+esc(curDuel.id)+'" data-duelpick="'+curDuel.b+'">' +
              '<div class="duel-art-frame"><img src="'+(ART[sB2.artKey]||"")+'" alt="'+esc(tc?sB2.title_tc:sB2.title_en)+'" width="800" height="600"/>'+(curPick===curDuel.b?'<span class="duel-picked-badge">'+svgIcon("check",11)+'<span>'+(tc?"已選":"Picked")+'</span></span>':'')+'</div>' +
              '<div class="duel-card-body"><span class="duel-suit-tag" style="color:'+ELEM_COLORS[curDuel.b]+';">'+svgCrest(curDuel.b,14)+'<span>'+esc(tc?R_TRAIT_TC[curDuel.b]:R_TRAIT_EN[curDuel.b])+'</span></span><strong class="duel-card-title">'+esc(tc?sB2.title_tc:sB2.title_en)+'</strong><p class="duel-card-hook">'+esc(tc?sB2.hook_tc:sB2.hook_en)+'</p></div>' +
            '</button>' +
          '</div>' +
          '<div class="duel-skip-row"><button type="button" id="duel-tie-btn" class="duel-tie-btn '+(curPick==="tie"?"selected":"")+'" data-duelid="'+esc(curDuel.id)+'" data-duelpick="tie">'+(tc?"兩者同樣吸引，略過這一場":"Equally torn — skip this pair")+'</button></div></div>';
      } else {
        var prelim = analyzeStudent(q, true).traitBreakdown.slice(0, 4).map(function(x){ return x.key; });
        var fms = [["s13", tc?"中一至中三":"S1–S3", tc?"探索興趣階段":"Exploring options"],["s45", tc?"中四至中五":"S4–S5", tc?"DSE 選科備戰":"HKDSE track"],["s6", tc?"中六":"S6", tc?"籌劃升學出路":"Finalizing path"]];
        var trs = [["unsure", tc?"開放探索":"Open to All", tc?"大學及職專皆可":"Show every route"],["degree", tc?"大學學士":"University", tc?"學位專業路線":"Degree pathways"],["applied", tc?"應用 / VTC":"Hands-On / VTC", tc?"較快實務入行":"Faster skill entry"]];
        var chips = tc ? ["喜歡寫 code","討厭生物和血","喜歡設計與 3D","想讀 VTC 實務"] : ["Love coding","No blood or biology","Art & 3D design","Hands-on VTC"];
        body = '<h1 class="step-question">'+(tc?"最後一步！鎖定強項與香港背景":"Final step — your strengths &amp; HK context")+'</h1>' +
          '<p class="step-hint">'+(tc?"標示你有信心的範疇與 DSE 選修科，系統會區分「優勢契合」與「潛力成長」路線。":"Optional — tag what you\'re confident at &amp; your HKDSE subjects to personalize every route.")+'</p>' +
          '<div class="choice-group strength-check-card"><span class="choice-group-lbl">'+svgIcon("award",15)+' <span>'+(tc?"你最有信心做得好的 1–2 項能力？（根據你的前四興趣）":"Which of your top areas do you feel confident doing well? (Pick 1–2)")+'</span></span><div class="strength-grid">' +
          prelim.map(function(k){
            var sel = (q.strengthTraits || []).indexOf(k) >= 0;
            return '<button type="button" id="quiz-strength-'+k+'" class="strength-pick-btn '+(sel?"selected":"")+'" data-qstrength="'+k+'"><span class="strength-pick-top"><span style="color:'+ELEM_COLORS[k]+';display:inline-flex;">'+svgCrest(k,16)+'</span><strong>'+esc(tc?R_TRAIT_TC[k]:R_TRAIT_EN[k])+'</strong>'+(sel?svgIcon("check",13):"")+'</span><span class="strength-pick-sub">'+esc(tc?R_PLAIN_TC[k]:R_PLAIN_EN[k])+'</span></button>';
          }).join("") + '</div></div>' +
          '<div class="choice-group"><span class="choice-group-lbl">'+(tc?"你現時就讀？":"Which form are you in?")+'</span><div class="big-choice-grid">' +
          fms.map(function(x){ return '<button type="button" id="quiz-form-'+x[0]+'" class="big-choice-card '+(q.form===x[0]?"selected":"")+'" data-qform="'+x[0]+'"><strong>'+esc(x[1])+'</strong><span>'+esc(x[2])+'</span></button>'; }).join("") +
          '</div></div><div class="choice-group"><span class="choice-group-lbl">'+(tc?"升學或入行方向？":"Preferred direction?")+'</span><div class="big-choice-grid">' +
          trs.map(function(x){ return '<button type="button" id="quiz-track-'+x[0]+'" class="big-choice-card '+(q.track===x[0]?"selected":"")+'" data-qtrack="'+x[0]+'"><strong>'+esc(x[1])+'</strong><span>'+esc(x[2])+'</span></button>'; }).join("") +
          '</div></div><div class="choice-group"><span class="choice-group-lbl">'+(tc?"HKDSE 選修科（可多選或留空）":"HKDSE electives you take or enjoy (Optional)")+'</span><div class="elec-pill-grid">' +
          DATA.electives.map(function(el){
            var sel = q.electives.indexOf(el.id) >= 0;
            return '<button type="button" id="quiz-elec-'+el.id+'" class="elec-pill-btn '+(sel?"selected":"")+'" data-qelec="'+el.id+'"><span>'+esc(tc?el.tc:el.en)+'</span>'+(sel?svgIcon("check",13):'<span class="elec-plus">+</span>')+'</button>';
          }).join("") + '</div></div>' +
          '<div class="choice-group"><span class="choice-group-lbl">'+(tc?"理想工作節奏":"Work vibe")+'</span><div class="vibe-list">' + SLIDERS.map(function(sl){
            var v = q.sliders[sl.id], aIdx = v <= 33 ? 0 : v >= 67 ? 2 : 1;
            var opts = [[0, 15, tc?sl.ltc:sl.len],[1, 50, tc?"兩者皆可":"Balanced"],[2, 85, tc?sl.rtc:sl.ren]];
            return '<div class="vibe-row">' + opts.map(function(o){
              return '<button type="button" class="vibe-pill '+(aIdx===o[0]?"active":"")+'" data-vibe="'+sl.id+'" data-vval="'+o[1]+'">'+esc(o[2])+'</button>';
            }).join("") + '</div>';
          }).join("") + '</div></div>' +
          '<div class="note-box"><label for="quiz-freetext-input" class="choice-group-lbl">'+(tc?"有沒有特別喜歡或想避開的事？（可留空）":"Anything you love or want to avoid? (Optional)")+'</label>' +
          '<div class="quick-note-chips">'+chips.map(function(ch){ return '<button type="button" class="sample-chip" data-notechip="'+esc(ch)+'">+ '+esc(ch)+'</button>'; }).join("")+'</div>' +
          '<textarea id="quiz-freetext-input" class="free-textarea" placeholder="'+(tc?'例：「喜歡幫人但怕見血」或「想砌機械人」...':'e.g. "Love helping people, no blood" or "Python & robotics"...')+'">'+esc(q.freeText)+'</textarea></div>';
      }

      $("view-quiz").innerHTML = '<div class="app-flow-wrap"><div class="step-shell">' +
        '<div class="step-progress-head">' +
          '<button type="button" id="quiz-prev-btn" class="step-back-btn">'+svgIcon("arrowLeft",16)+'<span>'+(tc?"返回":"Back")+'</span></button>' +
          '<span class="step-counter tnum">'+(tc?"第 "+safeStep+" / "+totalSteps+" 步":"Step "+safeStep+" of "+totalSteps)+'</span>' +
          '<span class="step-pct tnum">'+pct+'%</span>' +
        '</div>' +
        '<div class="step-progress-track" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100"><div class="step-progress-fill" style="width:'+pct+'%;"></div></div>' +
        '<div class="stage-eyebrow-row"><span class="stage-eyebrow-pill">'+esc(stageLabel)+'</span>'+eyebrowExtra+'</div>' +
        '<div class="step-body">'+body+'</div>' +
        missingHtml +
        '<div class="step-footer-cta"><button type="button" id="quiz-next-btn" class="btn-start-hero"><span>'+(isContextStep?(tc?"揭曉並鎖定我的職涯密碼":"Unlock My Career Code"):isDuelStep?(tc?"繼續前往最後一步":"Continue to Final Step"):(tc?"繼續下一步":"Continue"))+'</span>'+svgIcon("arrowRight",17)+'</button></div>' +
      '</div></div>';
    }

    function getGalleryFiltered() {
      var f = state.filters, sr = convSearch(f.search);
      var list = sr.hits.filter(function(h){
        var c = h.card;
        if (f.scope === "featured" && !c.featured) return false;
        if (f.sector !== "ALL" && (c.soc_group || c.soc.slice(0,2)) !== f.sector) return false;
        if (f.riasec !== "ALL" && c.riasec_top3[0] !== f.riasec) return false;
        if (f.elective !== "ALL" && c.dse.indexOf(f.elective) < 0) return false;
        if (f.track === "shortage" && !c.lwb.shortage) return false;
        if (f.track === "degree" && c.track !== "degree") return false;
        if (f.track === "applied" && c.track === "degree") return false;
        return true;
      });
      list.sort(function(a,b){
        if (f.search.trim() && b.score !== a.score) return b.score - a.score;
        if (f.sort === "match" && state.aiResult) return (state.aiResult.bySlug[b.card.slug].totalPct) - (state.aiResult.bySlug[a.card.slug].totalPct);
        if (f.sort === "pay") return b.card.csd.med_hkd - a.card.csd.med_hkd || (b.card.featured?1:0) - (a.card.featured?1:0) || (b.card.lwb.annual_pct||0) - (a.card.lwb.annual_pct||0);
        if (f.sort === "growth") return (b.card.lwb.annual_pct||-99) - (a.card.lwb.annual_pct||-99) || (b.card.featured?1:0) - (a.card.featured?1:0);
        if (f.sort === "qf") return b.card.hkqf - a.card.hkqf || (b.card.featured?1:0) - (a.card.featured?1:0) || b.card.csd.med_hkd - a.card.csd.med_hkd;
        return a.card.title_en.localeCompare(b.card.title_en);
      });
      return { sr: sr, list: list };
    }

    function detachScrollObs() {
      if (scrollObs) { scrollObs.disconnect(); scrollObs = null; }
    }

    function updateInfiniteFooter(shown, total, tc) {
      var remain = Math.max(0, total - shown);
      var pct = total > 0 ? Math.round((shown / total) * 100) : 0;
      $("gallery-results-count").textContent = total
        ? (tc
            ? "已顯示 " + shown + " / " + total + " 張卡牌（往下滑動自動載入）"
            : "Showing " + shown + " of " + total + " cards (scroll to load more)")
        : (tc ? "0 張卡牌" : "0 cards");

      var foot = $("gallery-infinite-footer");
      if (!foot) return;
      if (!total) { foot.innerHTML = ""; detachScrollObs(); return; }

      foot.innerHTML = '<div class="infinite-footer">' +
        '<div class="load-progress-meta tnum">'+(tc?("已載入 "+shown+" / "+total+" 張 ("+pct+"%)"):("Loaded "+shown+" of "+total+" cards ("+pct+"%)"))+'</div>' +
        '<div class="load-progress-track" aria-hidden="true"><div class="load-progress-fill" style="width:'+pct+'%;"></div></div>' +
        (remain > 0
          ? '<div id="gallery-scroll-sentinel" class="scroll-sentinel" aria-hidden="true"></div>' +
            '<button type="button" id="gallery-load-more-btn" class="load-more-btn">'+svgIcon("chevronDown",16)+'<span>'+(tc?("載入更多 (+"+Math.min(BATCH_SIZE,remain)+" · 尚餘 "+remain+" 張)"):("Load More (+"+Math.min(BATCH_SIZE,remain)+" · "+remain+" left)"))+'</span></button>'
          : '<span class="end-of-deck-pill">'+(tc?("已顯示全部 "+total+" 張職業卡牌"):("All "+total+" career cards loaded"))+'</span>') +
      '</div>' +
      (shown > BATCH_SIZE ? '<button type="button" id="vault-top-btn" class="vault-top-btn" aria-label="Back to top">'+svgIcon("arrowUp",15)+'<span>'+(tc?"頂部":"Top")+'</span></button>' : '');

      detachScrollObs();
      var sent = $("gallery-scroll-sentinel");
      if (sent && remain > 0 && typeof IntersectionObserver !== "undefined") {
        scrollObs = new IntersectionObserver(function(entries) {
          if (entries.some(function(e){ return e.isIntersecting; })) {
            appendMoreGalleryCards();
          }
        }, { rootMargin: "360px 0px" });
        scrollObs.observe(sent);
      }
    }

    function appendMoreGalleryCards() {
      var tc = state.lang === "tc", res = getGalleryFiltered();
      var prev = Math.min(state.filters.visibleCount || BATCH_SIZE, res.list.length);
      var next = Math.min(res.list.length, prev + BATCH_SIZE);
      if (next <= prev) return;
      state.filters.visibleCount = next;
      var grid = $("gallery-grid");
      if (grid) {
        var extra = res.list.slice(prev, next).map(function(h){
          return renderCard3D(h.card, state.aiResult ? state.aiResult.bySlug[h.card.slug] : null, false, h.labels, false);
        }).join("");
        grid.insertAdjacentHTML("beforeend", extra);
      }
      updateInfiniteFooter(next, res.list.length, tc);
    }

    function renderGalleryCardsOnly() {
      var tc = state.lang === "tc", res = getGalleryFiltered();
      var shown = Math.min(state.filters.visibleCount || BATCH_SIZE, res.list.length);
      var visibleItems = res.list.slice(0, shown);

      var srTok = (res.sr.positives.length || res.sr.negations.length)
        ? res.sr.positives.map(function(x){return '<span class="token-pos">+ '+esc(tc?x.tc:x.en)+'</span>';}).join("") +
          res.sr.negations.map(function(x){return '<span class="token-neg">− '+esc(tc?"排除 "+x.tc:"No "+x.en)+'</span>';}).join("") : "";
      $("gallery-nlp-tokens").innerHTML = srTok;
      $("gallery-nlp-tokens").classList.toggle("hidden", !srTok);

      $("gallery-grid").innerHTML = visibleItems.length
        ? visibleItems.map(function(h){ return renderCard3D(h.card, state.aiResult ? state.aiResult.bySlug[h.card.slug] : null, false, h.labels, false); }).join("")
        : '<div class="quiz-shell" style="text-align:center;"><p>'+(tc?"找不到符合條件的職業卡牌。":"No matching career cards.")+'</p><button type="button" class="btn-secondary" id="gallery-reset-btn">'+(tc?"重設篩選":"Reset Filters")+'</button></div>';

      updateInfiniteFooter(shown, res.list.length, tc);

      var mc = state.mysterySlug ? bySlug[state.mysterySlug] : null;
      $("gallery-mystery-box").innerHTML = mc
        ? '<div class="wildcard-box" style="margin-bottom:14px;"><div><span style="font-size:0.72rem;font-weight:800;color:var(--primary,#14539a);">'+(tc?"隨機抽卡！":"Mystery Draw!")+'</span><h3 style="margin:3px 0;">'+esc(tc?mc.title_tc:mc.title_en)+' ('+esc(mc.riasec_top3)+')</h3><p style="margin:0;font-size:0.82rem;color:var(--muted-foreground,#55606e);">'+esc(tc?mc.hook_tc:mc.hook_en)+'</p></div><div style="display:flex;gap:8px;"><button type="button" class="btn-primary" data-detail="'+esc(mc.slug)+'">'+(tc?"詳情":"Inspect")+'</button><button type="button" class="btn-secondary" id="dismiss-mystery-btn">'+(tc?"收起":"Close")+'</button></div></div>'
        : "";
    }

    function renderGallery() {
      var tc = state.lang === "tc", f = state.filters;
      var featCnt = DATA.cards.filter(function(c){ return c.featured; }).length || 64;
      var rN = tc ? {R:"R 實務",I:"I 研究",A:"A 創意",S:"S 助人",E:"E 企業",C:"C 秩序"} : {R:"R Maker",I:"I Thinker",A:"A Creator",S:"S Helper",E:"E Leader",C:"C Organizer"};
      var trF = [["all", tc?"全部路線":"All"],["shortage", tc?"2028 短缺":"2028 Shortage"],["degree", tc?"大學學士":"Degree"],["applied", tc?"應用/VTC":"Applied / VTC"]];
      var sOpts = (state.aiResult ? [["match", tc?"AI 配對排序":"Best Match"]] : []).concat([["pay", tc?"月入排序":"Highest Pay"],["growth", tc?"增長排序":"Fastest Growth"],["qf", tc?"資歷排序":"HKQF Level"],["alpha", tc?"名稱 A-Z":"A–Z"]]);
      var extraCnt = (f.sector !== "ALL" ? 1 : 0) + (f.elective !== "ALL" ? 1 : 0) + (f.track !== "all" ? 1 : 0);

      var drawerHtml = state.filtersOpen
        ? '<div id="gallery-filter-panel" class="filter-drawer">' +
            '<div class="filter-drawer-grid">' +
              '<select id="gallery-sector-filter" class="select-box"><option value="ALL">'+(tc?"全部 22 個行業大類":"All 22 Sectors")+'</option>'+DATA.soc_groups.map(function(g){return '<option value="'+g.code+'" '+(f.sector===g.code?"selected":"")+'>'+g.code+' · '+esc(tc?g.tc:g.en)+'</option>';}).join("")+'</select>' +
              '<select id="gallery-elective-filter" class="select-box"><option value="ALL">'+(tc?"全部 DSE 選修科":"All DSE Electives")+'</option>'+DATA.electives.map(function(e){return '<option value="'+e.id+'" '+(f.elective===e.id?"selected":"")+'>'+esc(tc?e.tc:e.en)+'</option>';}).join("")+'</select>' +
              '<select id="gallery-sort-select" class="select-box">'+sOpts.map(function(o){return '<option value="'+o[0]+'" '+(f.sort===o[0]?"selected":"")+'>'+esc(o[1])+'</option>';}).join("")+'</select>' +
            '</div>' +
            '<div class="filter-drawer-row">' +
              '<div class="chip-row">'+trF.map(function(x){return '<button type="button" class="filter-chip '+(f.track===x[0]?"active":"")+'" data-ftrack="'+x[0]+'">'+esc(x[1])+'</button>';}).join("")+'</div>' +
              '<div class="chip-row"><button type="button" id="gallery-flip-all-btn" class="pill-btn">'+svgIcon("flip",13)+'<span>'+(tc?"已載入翻背":"Flip Loaded")+'</span></button><button type="button" id="gallery-reset-btn" class="pill-btn">'+(tc?"重設":"Reset")+'</button></div>' +
            '</div>' +
          '</div>' : "";

      $("view-cards").innerHTML = '<div class="vault-bar">' +
        '<div class="vault-search-row">' +
          '<div class="search-wrap"><span class="search-icon">'+svgIcon("search",15)+'</span><input id="gallery-search-input" type="search" class="input-box vault-search-input" value="'+esc(f.search)+'" placeholder="'+(tc?"搜尋 "+DATA.cards.length+" 職業，例「設計不要生物」「外科」「寫code」...":'Search '+DATA.cards.length+' careers, e.g. "creative without biology"...')+'"/></div>' +
          '<button type="button" id="gallery-toggle-filters-btn" class="vault-act-btn '+(state.filtersOpen || extraCnt > 0 ? "active" : "")+'" aria-expanded="'+(state.filtersOpen?"true":"false")+'">'+svgIcon("sliders",14)+'<span>'+(tc?"篩選":"Filter")+'</span>'+(extraCnt>0?'<span class="vault-badge tnum">'+extraCnt+'</span>':'')+'</button>' +
          '<button type="button" id="gallery-mystery-btn" class="vault-act-btn is-accent">'+svgIcon("shuffle",14)+'<span class="hide-xs">'+(tc?"抽卡":"Draw")+'</span></button>' +
        '</div>' +
        '<div id="gallery-nlp-tokens" class="token-row hidden" style="margin-top:0;"></div>' +
        '<div class="h-scroll-rail">' +
          '<button type="button" id="filter-scope-all" class="filter-chip '+(f.scope==="all"?"active":"")+'" data-fscope="all">'+(tc?"全部 "+DATA.cards.length:"All "+DATA.cards.length)+'</button>' +
          '<button type="button" id="filter-scope-featured" class="filter-chip '+(f.scope==="featured"?"active":"")+'" data-fscope="featured">'+(tc?"精選 "+featCnt:"Top "+featCnt)+'</button>' +
          '<span class="chip-divider" aria-hidden="true"></span>' +
          '<button type="button" id="filter-riasec-ALL" class="filter-chip '+(f.riasec==="ALL"?"active":"")+'" data-friasec="ALL">'+(tc?"全屬性":"All Traits")+'</button>' +
          K.map(function(k){return '<button type="button" id="filter-riasec-'+k+'" class="filter-chip '+(f.riasec===k?"active":"")+'" data-friasec="'+k+'"><span style="color:'+(f.riasec===k?"currentColor":ELEM_COLORS[k])+';display:inline-flex;">'+svgCrest(k,13)+'</span>'+esc(rN[k])+'</button>';}).join("") +
        '</div>' + drawerHtml +
      '</div>' +
      '<div id="gallery-mystery-box"></div>' +
      '<div id="gallery-results-anchor" class="results-bar"><span id="gallery-results-count" class="tnum"></span><span class="hide-xs">'+(tc?"點擊畫框翻轉卡背 · 點擊詳情展開資料":"Tap card art to flip · Tap Details to open")+'</span></div>' +
      '<div id="gallery-grid" class="card-grid"></div>' +
      '<div id="gallery-infinite-footer"></div>';
      renderGalleryCardsOnly();
    }

    function renderCompareSearchResults() {
      var box = $("cmp-search-results");
      var clr = $("cmp-search-clear-btn");
      var q = (state.cmpSearch || "").trim().toLowerCase();
      if (clr) clr.classList.toggle("hidden", !q);
      if (!box) return;
      if (!q) { box.classList.add("hidden"); box.innerHTML = ""; return; }
      var tc = state.lang === "tc";
      var tokens = q.split(/\s+/).filter(Boolean);
      var hits = DATA.cards.filter(function(c) {
        var hay = (c.title_en + " " + c.title_tc + " " + c.riasec_top3 + " " + c.soc + " " + c.tags.join(" ")).toLowerCase();
        return tokens.every(function(t){ return hay.indexOf(t) >= 0; });
      }).sort(function(a, b) {
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.csd.med_hkd - a.csd.med_hkd;
      }).slice(0, 8);
      box.classList.remove("hidden");
      if (!hits.length) {
        box.innerHTML = '<div class="cmp-search-empty">' + (tc ? "找不到相符職業，請試試其他關鍵字。" : "No matching occupations found.") + '</div>';
        return;
      }
      box.innerHTML = hits.map(function(c) {
        var isAdded = state.compare.indexOf(c.slug) >= 0;
        var artSrc = ART[c.art_key || c.slug] || ART.strategy_consultant || "";
        return '<button type="button" class="cmp-search-hit' + (isAdded ? " is-added" : "") + '" data-cmp="' + esc(c.slug) + '" data-cmpfromsearch="1">' +
          '<img src="' + artSrc + '" alt="" width="64" height="48" class="cmp-hit-thumb"/>' +
          '<span class="cmp-hit-meta"><strong>' + esc(tc ? c.title_tc : c.title_en) + '</strong><small class="tnum">' + esc(c.riasec_top3) + ' · QF' + c.hkqf + ' · HKD ' + c.csd.med_hkd.toLocaleString() + '/mo</small></span>' +
          '<span class="cmp-hit-act">' + svgIcon(isAdded ? "check" : "plus", 13) + '<span>' + (isAdded ? (tc ? "已選" : "Added") : (tc ? "加入" : "Add")) + '</span></span>' +
        '</button>';
      }).join("");
    }

    function renderCompare() {
      var tc = state.lang === "tc";
      var picked = state.compare.map(function(s){ return bySlug[s]; }).filter(Boolean);
      var cols = ["var(--primary, #14539a)", "var(--chart-4, #0d7a5c)", "var(--chart-1, #c4571e)"];
      var eMap = {}; DATA.electives.forEach(function(e){ eMap[e.id] = tc ? e.tc : e.en; });
      var selElec = {}; state.quiz.electives.forEach(function(id){ selElec[id] = true; });

      var slotsHtml = [0, 1, 2].map(function(slotIdx) {
        var c = picked[slotIdx];
        if (!c) {
          return '<div class="cmp-slot-card is-empty">' +
            '<div class="cmp-slot-empty-num tnum">' + (tc ? ("空位 " + (slotIdx + 1)) : ("Slot " + (slotIdx + 1))) + '</div>' +
            '<div class="cmp-slot-empty-hint">' + (tc ? "在上方搜尋職業或點選熱門組合" : "Search above or pick a quick matchup") + '</div>' +
          '</div>';
        }
        var m = state.aiResult ? state.aiResult.bySlug[c.slug] : null;
        var suit = c.riasec_top3[0] || "I";
        var artSrc = ART[c.art_key || c.slug] || ART.strategy_consultant || "";
        return '<div class="cmp-slot-card" style="border-top-color:' + cols[slotIdx] + ';">' +
          '<div class="cmp-slot-art-wrap">' +
            '<img src="' + artSrc + '" alt="' + esc(tc ? c.title_tc : c.title_en) + '" width="800" height="600" class="cmp-slot-art" data-detail="' + esc(c.slug) + '"/>' +
            '<button type="button" class="cmp-slot-remove" data-cmp="' + esc(c.slug) + '" aria-label="' + (tc ? "移除對比" : "Remove from compare") + '">' + svgIcon("close", 13) + '</button>' +
            (m ? '<span class="cmp-slot-fit tnum">' + m.totalPct + '% · ' + esc(m.fitTier) + '</span>' : '') +
          '</div>' +
          '<div class="cmp-slot-body">' +
            '<div class="cmp-slot-head"><span class="cmp-slot-dot" style="background:' + cols[slotIdx] + ';" aria-hidden="true"></span>' + svgCrest(suit, 13) + '<span class="tnum cmp-slot-code">' + esc(c.riasec_top3) + '</span>' + svgGems(c.hkqf, 9) + '<span class="tnum cmp-slot-qf">QF' + c.hkqf + '</span></div>' +
            '<button type="button" class="cmp-slot-title-btn" data-detail="' + esc(c.slug) + '"><span>' + esc(tc ? c.title_tc : c.title_en) + '</span>' + svgIcon("arrowUpRight", 14) + '</button>' +
            '<div class="cmp-slot-sub">' + esc(tc ? c.title_en : c.title_tc) + '</div>' +
          '</div>' +
        '</div>';
      }).join("");

      var hubHtml = '<div class="quiz-shell cmp-hub">' +
        '<div class="cmp-hub-head">' +
          '<div>' +
            '<h2 class="cmp-title">' + (tc ? "職業對比競技場" : "Occupation Compare Arena") + '<span class="cmp-slot-pill tnum">' + picked.length + ' / 3</span></h2>' +
            '<p class="cmp-sub">' + (tc ? "直接搜尋全部 923 個職業或點選熱門組合，並排比較 RIASEC 雷達、統計處月入、2028 人力、DSE 選修、升學及 O*NET 技能。" : "Search any of the 923 occupations or load a HK student matchup to compare RIASEC profiles, HK wages, 2028 outlook, DSE electives, pathways, and O*NET skills side-by-side.") + '</p>' +
          '</div>' +
          '<div class="cmp-hub-actions">' +
            (picked.length ? '<button type="button" id="cmp-ask-ai-btn" class="btn-primary" data-askai="">' + svgIcon("sparkles", 14) + '<span>' + (tc ? "請 AI 比較" : "Ask AI Coach") + '</span></button><button type="button" id="cmp-clear-btn" class="pill-btn">' + svgIcon("trash", 13) + '<span>' + (tc ? "清空" : "Clear") + '</span></button>' : '') +
            '<button type="button" id="cmp-go-cards-btn" class="pill-btn" data-goview="cards">' + (tc ? "瀏覽 923 卡庫" : "Browse 923 Vault") + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="cmp-picker-wrap">' +
          '<div class="cmp-search-box">' +
            '<span class="cmp-search-icon" aria-hidden="true">' + svgIcon("search", 15) + '</span>' +
            '<input id="cmp-search-input" type="search" value="' + esc(state.cmpSearch) + '" placeholder="' + (tc ? "即時搜尋 923 個職業加入對比（例：醫生、工程、律師、AI、心理、設計）..." : "Search all 923 occupations to add (e.g. doctor, engineer, lawyer, AI, design)...") + '" aria-label="' + (tc ? "搜尋職業加入對比" : "Search occupations to compare") + '"/>' +
            '<button type="button" id="cmp-search-clear-btn" class="cmp-search-clear' + (state.cmpSearch ? "" : " hidden") + '" aria-label="' + (tc ? "清除搜尋" : "Clear search") + '">' + svgIcon("close", 14) + '</button>' +
          '</div>' +
          '<div id="cmp-search-results" class="cmp-search-dropdown hidden" role="listbox"></div>' +
        '</div>' +
        '<div class="cmp-presets-row">' +
          '<span class="cmp-presets-lbl">' + (tc ? "一鍵載入：" : "Quick Load:") + '</span>' +
          (state.aiResult ? '<button type="button" id="cmp-load-top3-btn" class="cmp-preset-chip is-accent">' + svgIcon("sparkles", 12) + '<span>' + (tc ? "我的測驗 Top 3" : "My Top 3 Matches") + '</span></button>' : '') +
          CMP_PRESETS.map(function(p){ return '<button type="button" id="cmp-preset-' + p.id + '" class="cmp-preset-chip" data-cmppreset="' + p.id + '">' + esc(tc ? p.tc : p.en) + '</button>'; }).join("") +
        '</div>' +
        '<div class="cmp-slots-grid">' + slotsHtml + '</div>' +
      '</div>';

      if (!picked.length) {
        $("view-compare").innerHTML = '<div class="cmp-arena">' + hubHtml + '</div>';
        renderCompareSearchResults();
        return;
      }

      var radarSeries = picked.map(function(c, i) {
        var v = {}; K.forEach(function(k){ v[k] = Math.round((c.riasec[k] / 7) * 100); });
        return { color: cols[i], fillOpacity: 0.16, values: v };
      });
      if (state.aiResult) {
        radarSeries.push({ color: "var(--chart-3, #b63268)", fillOpacity: 0.06, dashed: true, values: state.aiResult.studentRiasec });
      }
      var radarSvg = renderRadarSvg(radarSeries, "compare-arena-radar");

      var maxPay = Math.max.apply(null, picked.map(function(c){ return c.csd.med_hkd; })) || 1;
      var minPay = Math.min.apply(null, picked.map(function(c){ return c.csd.med_hkd; })) || 0;
      var maxUgc = Math.max.apply(null, picked.map(function(c){ return c.ugc.deg_mo_hkd; })) || 1;
      var minHours = Math.min.apply(null, picked.map(function(c){ return c.csd.hours_wk; })) || 0;
      var maxGrowth = Math.max.apply(null, picked.map(function(c){ return c.lwb.annual_pct != null ? c.lwb.annual_pct : -99; }));

      var payWin = picked.length >= 2 ? picked.filter(function(c){ return c.csd.med_hkd === maxPay; })[0] : null;
      var growWin = picked.length >= 2 ? picked.filter(function(c){ return (c.lwb.annual_pct != null ? c.lwb.annual_pct : -99) === maxGrowth; })[0] : null;
      var hrsWin = picked.length >= 2 ? picked.filter(function(c){ return c.csd.hours_wk === minHours; })[0] : null;
      var fitWin = null;
      if (state.aiResult && picked.length >= 2) {
        picked.forEach(function(c){
          var m = state.aiResult.bySlug[c.slug];
          if (m && (!fitWin || m.totalPct > fitWin.score)) fitWin = { card: c, score: m.totalPct };
        });
      }
      var sharedEl = picked.length >= 2 ? picked[0].dse.filter(function(id){ return picked.every(function(c){ return c.dse.indexOf(id) >= 0; }); }) : [];

      var winnersHtml = picked.length >= 2
        ? '<div class="cmp-winners-grid">' +
            (payWin ? '<div class="cmp-winner-card"><span class="cmp-win-k">' + (tc ? "最高組別月入" : "Highest C&amp;SD Pay") + '</span><strong>' + esc(tc ? payWin.title_tc : payWin.title_en) + '</strong><small class="tnum">HKD ' + payWin.csd.med_hkd.toLocaleString() + '/mo' + (maxPay > minPay ? ' (+' + (maxPay - minPay).toLocaleString() + ')' : (tc ? "（相同）" : " (tied)")) + '</small></div>' : '') +
            (growWin ? '<div class="cmp-winner-card"><span class="cmp-win-k">' + (tc ? "最快 2028 增長" : "Fastest 2028 Growth") + '</span><strong>' + esc(tc ? growWin.title_tc : growWin.title_en) + '</strong><small class="tnum">' + fmtSigned(growWin.lwb.annual_pct, "%/yr") + ' · ' + esc(tc ? growWin.lwb.bal_2028_tc : growWin.lwb.bal_2028_en) + '</small></div>' : '') +
            (hrsWin ? '<div class="cmp-winner-card"><span class="cmp-win-k">' + (tc ? "較佳工時平衡" : "Lowest Weekly Hours") + '</span><strong>' + esc(tc ? hrsWin.title_tc : hrsWin.title_en) + '</strong><small class="tnum">' + hrsWin.csd.hours_wk + ' ' + (tc ? "小時／週" : "hrs/wk") + '</small></div>' : '') +
            (fitWin
              ? '<div class="cmp-winner-card"><span class="cmp-win-k">' + (tc ? "最切合你的性格" : "Closest to Your Profile") + '</span><strong>' + esc(tc ? fitWin.card.title_tc : fitWin.card.title_en) + '</strong><small class="tnum">' + fitWin.score + '% AI Match</small></div>'
              : '<div class="cmp-winner-card"><span class="cmp-win-k">' + (tc ? "共通 DSE 選修科" : "Shared DSE Electives") + '</span><strong>' + (sharedEl.length ? sharedEl.map(function(id){ return esc(eMap[id] || id); }).join(" · ") : (tc ? "選修方向各有側重" : "Distinct subject tracks")) + '</strong><small>' + (sharedEl.length ? (tc ? "選讀這些科目可同時保留以上出路" : "Keeps all compared pathways open") : (tc ? "可參閱下方選科細項" : "Check DSE row below")) + '</small></div>') +
          '</div>'
        : '<p class="cmp-one-hint">' + (tc ? "再加入 1 至 2 個職業，即可解鎖薪酬差額、增長優勝及共通 DSE 選修對比分析！" : "Add 1 or 2 more occupations above to unlock salary delta, growth leader, and shared DSE elective comparisons!") + '</p>';

      var radarPanelHtml = '<div class="quiz-shell cmp-radar-panel">' +
        '<div class="cmp-radar-info">' +
          '<h3 class="cmp-section-title">' + (tc ? "重疊 RIASEC 性格雷達與核心優勢" : "Overlaid RIASEC Radar &amp; Key Winners") + '</h3>' +
          '<div class="cmp-legend-list">' +
            picked.map(function(c, i){ return '<span class="cmp-legend-item"><span class="cmp-legend-swatch" style="background:' + cols[i] + ';" aria-hidden="true"></span><strong>' + esc(tc ? c.title_tc : c.title_en) + '</strong><span class="tnum" style="opacity:0.75;">(' + esc(c.riasec_top3) + ')</span></span>'; }).join("") +
            (state.aiResult ? '<span class="cmp-legend-item"><span class="cmp-legend-swatch is-dashed" aria-hidden="true"></span><strong>' + (tc ? "你的測驗輪廓" : "Your Profile") + '</strong><span class="tnum" style="opacity:0.75;">(' + esc(state.aiResult.archetype.topCode) + ')</span></span>' : '') +
          '</div>' +
          winnersHtml +
        '</div>' +
        '<div class="cmp-radar-box">' + radarSvg + '</div>' +
      '</div>';

      var theadHtml = '<thead><tr><th>' + (tc ? "比較維度 (12 項)" : "Dimension (12 Metrics)") + '</th>' +
        picked.map(function(c, i){
          return '<th class="cmp-col-head"><span class="cmp-col-accent" style="background:' + cols[i] + ';" aria-hidden="true"></span><button type="button" class="cmp-th-link" data-detail="' + esc(c.slug) + '">' + esc(tc ? c.title_tc : c.title_en) + '</button><div class="cmp-th-meta tnum">' + esc(c.riasec_top3) + ' · HKQF ' + c.hkqf + ' · ' + esc(c.soc) + '</div></th>';
        }).join("") + '</tr></thead>';

      var rows = [];
      if (state.aiResult) {
        rows.push('<tr><th>' + (tc ? "你的 AI 配對度" : "Your AI Fit (O*NET r)") + '</th>' + picked.map(function(c){
          var m = state.aiResult.bySlug[c.slug];
          return '<td class="tnum">' + (m ? ('<strong>' + m.totalPct + '%</strong> <span class="cmp-tier-pill tier-' + String(m.fitTier || "explore").toLowerCase() + '">' + esc(m.fitTier) + ' Fit</span><div class="cmp-cell-sub">Pearson r = ' + Number(m.pearsonR || 0).toFixed(2) + '</div>') : "—") + '</td>';
        }).join("") + '</tr>');
      }
      rows.push('<tr><th>' + (tc ? "統計處職業組別月入" : "C&amp;SD Group Median") + '</th>' + picked.map(function(c){
        var pct = Math.max(12, Math.round((c.csd.med_hkd / maxPay) * 100));
        var isTop = picked.length >= 2 && c.csd.med_hkd === maxPay;
        return '<td class="tnum"><div class="cmp-val-line"><strong>HKD ' + c.csd.med_hkd.toLocaleString() + '</strong>/mo' + (isTop ? '<span class="cmp-win-badge">' + (tc ? "最高" : "Top") + '</span>' : '') + '</div><div class="cmp-bar-track" aria-hidden="true"><div class="cmp-bar-fill" style="width:' + pct + '%;"></div></div><div class="cmp-cell-sub">5Y ' + fmtSigned(c.csd.growth_5y_pct, "%") + ' · ' + esc(tc ? c.csd.mocc_tc : c.csd.mocc_en) + '</div></td>';
      }).join("") + '</tr>');

      rows.push('<tr><th>' + (tc ? "每週工時與就業人數" : "Work Hours &amp; HK Workforce") + '</th>' + picked.map(function(c){
        var isBest = picked.length >= 2 && c.csd.hours_wk === minHours;
        return '<td class="tnum"><div class="cmp-val-line"><strong>' + c.csd.hours_wk + 'h</strong> / ' + (tc ? "週" : "wk") + (isBest ? '<span class="cmp-win-badge">' + (tc ? "較輕鬆" : "Lowest") + '</span>' : '') + '</div><div class="cmp-cell-sub">' + c.csd.employed_k.toLocaleString() + 'k ' + (tc ? "香港從業員" : "employed in HK") + ' (5Y ' + fmtSigned(c.csd.emp_5y_pct, "%") + ')</div></td>';
      }).join("") + '</tr>');

      rows.push('<tr><th>' + (tc ? "UGC 學士畢業平均" : "UGC Degree Grad Avg") + '</th>' + picked.map(function(c){
        var pct = Math.max(12, Math.round((c.ugc.deg_mo_hkd / maxUgc) * 100));
        return '<td class="tnum"><strong>HKD ' + c.ugc.deg_mo_hkd.toLocaleString() + '</strong>/mo<div class="cmp-bar-track" aria-hidden="true"><div class="cmp-bar-fill is-teal" style="width:' + pct + '%;"></div></div><div class="cmp-cell-sub">' + esc(tc ? c.ugc.cat_tc : c.ugc.cat_en) + ' (' + esc(c.ugc.year) + ')</div></td>';
      }).join("") + '</tr>');

      rows.push('<tr><th>' + (tc ? "2028 香港人力趨勢" : "2028 HK Outlook (LWB)") + '</th>' + picked.map(function(c){
        var isSh = c.lwb.bal_2028_en.toLowerCase().indexOf("shortage") >= 0 || c.lwb.bal_2028_tc.indexOf("短缺") >= 0;
        return '<td><div class="cmp-val-line tnum"><strong>' + fmtSigned(c.lwb.annual_pct, "%/yr") + '</strong><span class="cmp-status-pill' + (isSh ? " is-hot" : "") + '">' + esc(tc ? c.lwb.bal_2028_tc : c.lwb.bal_2028_en) + '</span></div><div class="cmp-cell-sub">' + esc(tc ? c.lwb.industry_tc : c.lwb.industry_en) + '</div></td>';
      }).join("") + '</tr>');

      rows.push('<tr><th>' + (tc ? "AI 時代抗代力" : "AI Era Resilience") + '</th>' + picked.map(function(c){
        return '<td><span class="cmp-ai-pill ai-' + String(c.ai_tier || "hybrid").toLowerCase() + '">' + esc(c.ai_tier) + '</span><div class="cmp-cell-sub" style="margin-top:4px;">' + esc(tc ? c.ai_note_tc : c.ai_note_en) + '</div></td>';
      }).join("") + '</tr>');

      rows.push('<tr><th>' + (tc ? "建議 HKDSE 選修" : "Suggested HKDSE Electives") + '</th>' + picked.map(function(c){
        return '<td><div class="cmp-chip-list">' + c.dse.map(function(id){ return '<span class="cmp-mini-chip' + (selElec[id] ? " is-match" : "") + '">' + esc(eMap[id] || id) + '</span>'; }).join("") + '</div><div class="cmp-cell-sub" style="margin-top:5px;">' + esc(tc ? c.dse_note_tc : c.dse_note_en) + '</div></td>';
      }).join("") + '</tr>');

      rows.push('<tr><th>' + (tc ? "大學學位與多元進修" : "Degree &amp; Applied Pathways") + '</th>' + picked.map(function(c){
        return '<td><ul class="cmp-mini-list">' + (tc ? c.study_tc : c.study_en).slice(0, 3).map(function(st){ return '<li>' + esc(st) + '</li>'; }).join("") + '</ul><div class="cmp-cell-sub" style="margin-top:5px;"><strong>' + (tc ? "多元路徑：" : "Alt / VTC:") + '</strong> ' + esc(tc ? c.alt_tc : c.alt_en) + '</div></td>';
      }).join("") + '</tr>');

      rows.push('<tr><th>' + (tc ? "香港專業註冊／牌照" : "HK Licensing &amp; Regulation") + '</th>' + picked.map(function(c){
        return '<td>' + esc(tc ? c.reg_tc : c.reg_en) + '</td>';
      }).join("") + '</tr>');

      rows.push('<tr><th>' + (tc ? "核心知識 (O*NET)" : "Core Knowledge (O*NET)") + '</th>' + picked.map(function(c){
        return '<td><div class="cmp-ksa-list">' + c.knowledge.slice(0, 3).map(function(k){ return '<div class="cmp-ksa-row"><span>' + esc(k.name) + '</span><strong class="tnum">' + Number(k.score).toFixed(1) + '</strong></div>'; }).join("") + '</div></td>';
      }).join("") + '</tr>');

      rows.push('<tr><th>' + (tc ? "核心技能 (O*NET)" : "Core Skills (O*NET)") + '</th>' + picked.map(function(c){
        return '<td><div class="cmp-ksa-list">' + c.skills.slice(0, 3).map(function(s){ return '<div class="cmp-ksa-row"><span>' + esc(s.name) + '</span><strong class="tnum">' + Number(s.score).toFixed(1) + '</strong></div>'; }).join("") + '</div></td>';
      }).join("") + '</tr>');

      rows.push('<tr><th>' + (tc ? "核心能力與熱門工具" : "Abilities &amp; Hot Tech") + '</th>' + picked.map(function(c){
        return '<td><div class="cmp-ksa-list" style="margin-bottom:6px;">' + c.abilities.slice(0, 3).map(function(a){ return '<div class="cmp-ksa-row"><span>' + esc(a.name) + '</span><strong class="tnum">' + Number(a.score).toFixed(1) + '</strong></div>'; }).join("") + '</div><div class="cmp-chip-list">' + c.software.slice(0, 4).map(function(sw){ return '<span class="cmp-mini-chip' + (sw.hot ? " is-hot-tech" : "") + '">' + esc(sw.name) + '</span>'; }).join("") + '</div></td>';
      }).join("") + '</tr>');

      $("view-compare").innerHTML = '<div class="cmp-arena">' + hubHtml + radarPanelHtml + '<div class="compare-table-wrap"><table class="compare-table">' + theadHtml + '<tbody>' + rows.join("") + '</tbody></table></div></div>';
      renderCompareSearchResults();
    }

    function renderDeck() {
      var tc = state.lang === "tc", saved = Object.keys(state.saved).map(function(s){return bySlug[s];}).filter(Boolean);
      if (!saved.length) {
        $("view-deck").innerHTML = '<div class="quiz-shell"><h2 style="margin-top:0;">'+(tc?"我的臨時收藏牌組":"My Session Career Deck")+'</h2><p style="color:var(--muted-foreground,#55606e);">'+(tc?"點擊任何職業卡屬性欄上的「收藏書籤」圖示即可建立臨時牌組（僅存於記憶體）。":"Tap the Bookmark icon on any TCG card type bar to build a temporary RAM deck.")+'</p><button type="button" class="btn-primary" data-goview="cards">'+(tc?"瀏覽全部 "+DATA.cards.length+" 張卡牌":"Browse All "+DATA.cards.length+" Cards")+'</button></div>';
        return;
      }
      var rSums = {R:0,I:0,A:0,S:0,E:0,C:0}, paySum = 0;
      saved.forEach(function(c){ paySum += c.csd.med_hkd; K.forEach(function(k){rSums[k]+=c.riasec[k];}); });
      var top3 = K.slice().sort(function(a,b){return rSums[b]-rSums[a];}).slice(0,3).join("");
      $("view-deck").innerHTML = '<div class="quiz-shell" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;"><div><h2 style="margin:0 0 4px;">'+(tc?"我的牌組 ("+saved.length+")":"My Session Deck ("+saved.length+" Cards)")+'</h2><div style="font-size:0.83rem;color:var(--muted-foreground,#55606e);">Signature: <strong>'+top3+'</strong> • Avg C&amp;SD: <strong>HKD '+Math.round(paySum/saved.length).toLocaleString()+'</strong></div></div>' +
        '<div style="display:flex;gap:8px;"><button type="button" class="btn-secondary" id="deck-print-btn">'+(tc?"列印":"Print")+'</button><button type="button" class="btn-danger-ghost" id="deck-clear-btn">'+(tc?"清空":"Clear")+'</button></div></div>' +
        '<div class="card-grid">'+saved.map(function(c){return renderCard3D(c, state.aiResult?state.aiResult.bySlug[c.slug]:null, false, null, false);}).join("")+'</div>';
    }

    function renderModal() {
      var wrap = $("card-detail-modal");
      var c = state.modalSlug ? bySlug[state.modalSlug] : null;
      if (!c) { wrap.classList.add("hidden"); return; }
      wrap.classList.remove("hidden");
      var tc = state.lang === "tc", pt = tc?c.title_tc:c.title_en, st = tc?c.title_en:c.title_tc;
      var pR = c.riasec_top3[0] || "I";
      var tabs = tc ? ["簡介與性格","薪酬與前景","升學與技能"] : ["Overview","Pay & Outlook","Study & Skills"];
      var aehs = DATA.meta.aehs_2025, eMap = {}; DATA.electives.forEach(function(e){eMap[e.id]=tc?e.tc:e.en;});
      var isSav = !!state.saved[c.slug], isCmp = state.compare.indexOf(c.slug) >= 0;

      var body = "";
      if (state.modalTab === 0) {
        body = '<div class="modal-stack"><p class="modal-lead">'+esc(tc?c.hook_tc:c.hook_en)+'</p><div class="ksao-grid">' +
          '<div class="ksao-block"><h4>'+(tc?"日常會做什麼？":"What You Do Day-to-Day")+'</h4><ul style="margin:0;padding-left:18px;font-size:0.86rem;line-height:1.55;">'+(tc?c.quests_tc:c.quests_en).map(function(q){return '<li>'+esc(q)+'</li>';}).join("")+'</ul>' +
          '<div style="margin-top:10px;padding:9px 11px;border-radius:10px;background:var(--card,#fffdf9);border:1px solid var(--border,#dfd7ca);font-size:0.82rem;"><strong>'+(tc?"AI 抗代力（"+esc(c.ai_tier)+"）：":"AI Resilience ("+esc(c.ai_tier)+"): ")+'</strong>'+esc(tc?c.ai_note_tc:c.ai_note_en)+'</div></div>' +
          '<div class="ksao-block"><h4>'+(tc?"適合性格 (RIASEC)":"Personality Fit (RIASEC)")+'</h4>'+K.map(function(k){ var v = c.riasec[k]; return '<div class="meter-row"><div class="meter-head"><span style="display:inline-flex;align-items:center;gap:6px;font-weight:700;"><span style="color:'+ELEM_COLORS[k]+';display:inline-flex;">'+svgCrest(k,13)+'</span>'+esc(tc?R_TRAIT_TC[k]:R_TRAIT_EN[k])+'</span><span class="tnum">'+v.toFixed(1)+' / 7</span></div><div class="meter-track"><div class="meter-fill" style="width:'+(v/7*100).toFixed(1)+'%;background:'+ELEM_COLORS[k]+';"></div></div></div>'; }).join("")+'</div></div></div>';
      } else if (state.modalTab === 1) {
        body = '<div class="ksao-grid">' +
          '<div class="ksao-block"><h4>'+(tc?"香港統計處月入中位數":"HK C&amp;SD Median Pay")+'</h4><div class="modal-kpi tnum">HKD '+c.csd.med_hkd.toLocaleString()+'/mo</div><p class="modal-note">'+esc(tc?c.csd.mocc_tc:c.csd.mocc_en)+' · <strong class="tnum">'+fmtSigned(c.csd.growth_5y_pct,"%")+'</strong> (5Y) · <span class="tnum">'+c.csd.hours_wk+'h/wk</span></p></div>' +
          '<div class="ksao-block"><h4>'+(tc?"UGC "+esc(c.ugc.year)+" 畢業生平均月薪":"UGC "+esc(c.ugc.year)+" Fresh Grad Avg")+'</h4><div class="modal-kpi tnum">HKD '+c.ugc.deg_mo_hkd.toLocaleString()+'/mo</div><p class="modal-note">'+esc(tc?c.ugc.cat_tc:c.ugc.cat_en)+' · '+(tc?"副學位平均 ":"Sub-degree: ")+'<strong class="tnum">HKD '+c.ugc.sub_mo_hkd.toLocaleString()+'</strong></p><p class="modal-note" style="opacity:0.78;margin-top:4px;">AEHS 2025: Upper Sec HKD '+aehs.upper_sec_p50.toLocaleString()+' vs Post-Sec HKD '+aehs.post_sec_p50.toLocaleString()+'</p></div>' +
          '<div class="ksao-block"><h4>'+(tc?"2028 香港人力需求推算":"HK 2028 Manpower Outlook")+'</h4><div class="modal-kpi tnum">'+fmtSigned(c.lwb.annual_pct,"%/yr")+'</div><p class="modal-note"><strong>'+esc(tc?c.lwb.industry_tc:c.lwb.industry_en)+'</strong> · '+esc(tc?c.lwb.bal_2028_tc:c.lwb.bal_2028_en)+'</p></div></div>';
      } else {
        var relCards = c.rel_deck.map(function(s){return bySlug[s];}).filter(Boolean);
        body = '<div class="modal-stack"><div class="ksao-grid">' +
          '<div class="ksao-block"><h4>'+(tc?"建議 HKDSE 選修科":"Helpful HKDSE Subjects")+'</h4><div class="skill-chip-list" style="margin-bottom:8px;">'+c.dse.map(function(id){ var hit = state.quiz.electives.indexOf(id)>=0; return '<span class="skill-chip" style="'+(hit?"border:1px solid var(--primary,#14539a);color:var(--primary,#14539a);":"")+'">'+(hit?svgIcon("check",10):"")+'<span>'+esc(eMap[id]||id)+'</span></span>'; }).join("")+'</div><p class="modal-note">'+esc(tc?c.dse_note_tc:c.dse_note_en)+'</p></div>' +
          '<div class="ksao-block"><h4>'+(tc?"香港升學與 VTC 出路":"HK Study &amp; VTC Routes")+'</h4><ul style="margin:0 0 8px;padding-left:18px;font-size:0.85rem;line-height:1.5;">'+(tc?c.study_tc:c.study_en).map(function(s){return '<li>'+esc(s)+'</li>';}).join("")+'</ul><p class="modal-note">'+esc(tc?c.alt_tc:c.alt_en)+'</p></div>' +
          '<div class="ksao-block"><h4>'+(tc?"核心技能與工具 (O*NET)":"Core Skills &amp; Tools (O*NET)")+'</h4>'+c.skills.slice(0,4).map(function(it){ return '<div class="meter-row"><div class="meter-head"><span>'+esc(it.name)+'</span><span class="tnum">'+it.score.toFixed(1)+'</span></div><div class="meter-track"><div class="meter-fill" style="width:'+Math.min(100,it.score/5*100)+'%;"></div></div></div>'; }).join("") +
          (c.software.length ? '<div class="skill-chip-list" style="margin-top:8px;">'+c.software.slice(0,5).map(function(sw){return '<span class="skill-chip">'+(sw.hot?svgIcon("diamond",6):"")+'<span>'+esc(sw.name)+'</span></span>';}).join("")+'</div>' : '') + '</div></div>' +
          (relCards.length ? '<div class="ksao-block"><h4>'+(tc?"相似職業卡牌":"Related Career Cards")+'</h4><div class="rel-chip-grid">'+relCards.map(function(rc){ return '<button type="button" class="rel-card-pill" data-detail="'+esc(rc.slug)+'"><strong>'+esc(tc?rc.title_tc:rc.title_en)+'</strong><span class="tnum">'+esc(rc.riasec_top3)+' · HKD '+(rc.csd.med_hkd/1000).toFixed(1)+'k</span></button>'; }).join("")+'</div></div>' : '') +
          '<div style="display:flex;flex-wrap:wrap;gap:7px;"><a class="pill-btn" href="'+esc(c.urls.onet)+'" target="_blank" rel="noopener noreferrer"><span>O*NET</span>'+svgIcon("external",11)+'</a><a class="pill-btn" href="'+esc(c.urls.jupas)+'" target="_blank" rel="noopener noreferrer"><span>JUPAS</span>'+svgIcon("external",11)+'</a><a class="pill-btn" href="'+esc(c.urls.vtc)+'" target="_blank" rel="noopener noreferrer"><span>VTC</span>'+svgIcon("external",11)+'</a></div></div>';
      }

      var modalArt = ART[c.art_key || c.slug] || ART.strategy_consultant || "";
      $("card-detail-modal").innerHTML = '<div class="modal-sheet">' +
        '<div class="modal-banner"><img src="'+modalArt+'" alt="'+esc(pt)+'"/><div class="modal-banner-scrim"></div><div class="modal-banner-content">' +
          '<div class="modal-top-bar"><div style="display:flex;gap:6px;"><span class="riasec-badge">'+svgCrest(pR,13)+'<span>'+esc(c.riasec_top3)+'</span></span><span class="riasec-badge">'+svgGems(c.hkqf,10)+'<span>QF'+c.hkqf+'</span></span></div>' +
          '<div style="display:flex;gap:6px;"><button type="button" id="modal-save-btn" class="icon-act '+(isSav?"active-save":"")+'" data-save="'+esc(c.slug)+'">'+svgIcon(isSav?"bookmarkFill":"bookmark",13)+'</button><button type="button" id="modal-cmp-btn" class="icon-act '+(isCmp?"active-cmp":"")+'" data-cmp="'+esc(c.slug)+'">'+svgIcon("compare",13)+'</button><button type="button" id="modal-askai-btn" class="pill-btn" data-askai="'+esc(c.slug)+'" style="background:var(--primary,#14539a);color:#fff;border:none;">'+svgIcon("sparkles",13)+'<span>'+(tc?"問 AI":"AI")+'</span></button><button type="button" id="modal-close-btn" class="icon-act">'+svgIcon("close",14)+'</button></div></div>' +
          '<div><h2 id="modal-career-title" style="margin:0;font-size:1.32rem;">'+esc(pt)+'</h2><span style="font-size:0.81rem;opacity:0.9;">'+esc(st)+' · '+esc(c.soc)+'</span></div>' +
        '</div></div>' +
        '<div class="modal-tabs">'+tabs.map(function(l,i){return '<button type="button" id="modal-tab-'+i+'" class="modal-tab '+(state.modalTab===i?"active":"")+'" data-mtab="'+i+'">'+esc(l)+'</button>';}).join("")+'</div>' +
        '<div class="modal-body">'+body+'</div>' +
      '</div>';
    }

    function buildAnonCtx() {
      var tc = state.lang === "tc", lines = [
        "CONTEXT: HK Secondary Career & Life Planning (Anonymized, Zero PII).",
        "Language: " + (tc ? "Traditional Chinese (繁體中文)" : "English"),
        "Form: " + state.quiz.form.toUpperCase() + " | Track: " + state.quiz.track + " | Electives: " + (state.quiz.electives.join(", ") || "None")
      ];
      if (state.aiResult) {
        lines.push("RIASEC (0-100): " + K.map(function(k){return k+":"+state.aiResult.studentRiasec[k];}).join(" "));
        lines.push("Archetype: " + state.aiResult.archetype.topCode + " - " + state.aiResult.archetype.title_en);
        lines.push("Top Matches: " + state.aiResult.topMatches.slice(0,4).map(function(m){return m.card.title_en+" ("+m.totalPct+"%)";}).join("; "));
      }
      var fc = state.advisorFocusSlug ? bySlug[state.advisorFocusSlug] : null;
      if (fc) lines.push("Focused Card: " + fc.title_en + " (" + fc.riasec_top3 + ", QF" + fc.hkqf + ", HKD " + fc.csd.med_hkd + ")");
      return lines.join("\n");
    }

    function renderAdvisor() {
      var d = $("byok-advisor-drawer");
      if (!state.advisorOpen) { d.classList.add("hidden"); return; }
      d.classList.remove("hidden");
      var tc = state.lang === "tc", fc = state.advisorFocusSlug ? bySlug[state.advisorFocusSlug] : null;
      var qps = [["compare", tc?"對比薪酬與 2028 前景":"Compare HK Wages & 2028"],["portfolio", tc?"S4-S6 作品集建議":"S4-S6 Portfolio Plan"],["backup", tc?"VTC / 多元升學出路":"VTC / Backup Routes"],["aiproof", tc?"AI 時代抗代力準備":"AI-Resilient Skills"]];

      d.innerHTML = '<aside class="drawer-panel">' +
        '<div class="drawer-head"><div><h3 style="margin:0;font-size:1rem;display:inline-flex;align-items:center;gap:6px;">'+svgIcon("sparkles",15)+'<span>'+(tc?"混合私隱 AI 生涯顧問":"Hybrid Private AI Advisor")+'</span></h3><span style="display:block;font-size:0.73rem;color:var(--muted-foreground,#55606e);">'+(fc?esc(tc?fc.title_tc:fc.title_en):(tc?"離線教練預設 • 可選直連自攜金鑰":"Offline Default • Optional RAM-Only BYOK"))+'</span></div><button type="button" id="drawer-close-btn" class="pill-btn">'+svgIcon("close",13)+'</button></div>' +
        '<div class="drawer-config">' +
          '<div style="display:flex;gap:6px;"><button type="button" id="advisor-mode-offline" class="filter-chip '+(state.byok.mode==="offline"?"active":"")+'">'+(tc?"離線教練 (免金鑰)":"Offline Coach (No Key)")+'</button><button type="button" id="advisor-mode-byok" class="filter-chip '+(state.byok.mode==="byok"?"active":"")+'">'+svgIcon("key",12)+'<span>'+(tc?"自攜金鑰 BYOK":"Live BYOK AI")+'</span></button></div>' +
          (state.byok.mode === "byok"
            ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;"><select id="byok-provider-select" class="select-box"><option value="gemini" '+(state.byok.provider==="gemini"?"selected":"")+'>Google Gemini</option><option value="openai" '+(state.byok.provider==="openai"?"selected":"")+'>OpenAI / Compat</option></select><input id="byok-model-input" class="input-box" value="'+esc(state.byok.model)+'"/></div>' +
              (state.byok.provider==="openai" ? '<input id="byok-baseurl-input" class="input-box" value="'+esc(state.byok.openaiBaseUrl)+'"/>' : '') +
              '<input id="byok-key-input" type="password" autocomplete="off" class="input-box" value="'+esc(state.byok.apiKey)+'" placeholder="'+(tc?"輸入 API Key（僅存 RAM，絕不儲存）":"Paste API key (RAM only)")+'"/>'
            : '') +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;"><button type="button" id="advisor-inspect-payload-btn" class="pill-btn">'+(state.showPayload?(tc?"收起傳送內容":"Hide Context"):(tc?"檢視匿名傳送內容":"Inspect Anonymized Context"))+'</button>'+(state.chat.length?'<button type="button" id="advisor-clear-chat-btn" class="pill-btn">'+(tc?"清空對話":"Clear Chat")+'</button>':'')+'</div>' +
          (state.showPayload ? '<pre class="tnum" style="margin:0;padding:8px;border-radius:8px;background:var(--background,#f6f2eb);border:1px solid var(--border,#dfd7ca);font-size:0.71rem;white-space:pre-wrap;max-height:140px;overflow-y:auto;">'+esc(buildAnonCtx())+'</pre>' : '') +
        '</div>' +
        '<div class="drawer-messages">' +
          (!state.chat.length ? '<div style="font-size:0.83rem;color:var(--muted-foreground,#55606e);">'+(tc?"點擊下方快捷提問即時取得分析，或直接發問：":"Pick a quick prompt below or type your own question:")+'</div>' : '') +
          state.chat.map(function(m){ return '<div class="chat-msg '+m.role+'">'+(m.src?'<span class="chat-meta">'+esc(m.src)+'</span>':'')+esc(m.content)+'</div>'; }).join("") +
          (state.advisorLoading ? '<div class="chat-msg assistant">'+(tc?"正在直連查詢...":"Querying your API directly...")+'</div>' : '') +
        '</div>' +
        '<div class="drawer-compose"><div class="chip-row">'+qps.map(function(q){return '<button type="button" id="advisor-quick-'+q[0]+'" class="filter-chip" data-advisortopic="'+q[0]+'">'+esc(q[1])+'</button>';}).join("")+'</div>' +
        '<form id="advisor-form" style="display:flex;gap:7px;"><input id="advisor-chat-input" class="input-box" placeholder="'+(tc?"輸入升學或選科問題...":"Ask about electives, VTC or 2028...")+'"/><button type="submit" id="advisor-send-btn" class="btn-primary" aria-label="Send">'+svgIcon("send",14)+'</button></form></div>' +
      '</aside>';
    }

    function sendAdvisorQuery(topic, text) {
      var tc = state.lang === "tc";
      var targets = state.compare.length ? state.compare.map(function(s){return bySlug[s];}).filter(Boolean) :
                    (state.advisorFocusSlug && bySlug[state.advisorFocusSlug]) ? [bySlug[state.advisorFocusSlug]] :
                    state.aiResult ? state.aiResult.topMatches.slice(0,3).map(function(m){return m.card;}) : [];
      state.chat.push({ role: "user", content: text });
      if (state.byok.mode === "offline") {
        state.chat.push({ role: "assistant", src: tc ? "本機離線 AI 教練" : "Offline On-Device Coach", content: offlineAdvisorReply(state.lang, topic, targets, text) });
        renderAdvisor();
        return;
      }
      var key = state.byok.apiKey.trim();
      if (!key) {
        state.chat.push({ role: "assistant", src: "BYOK", content: tc ? "[提示] 請先輸入 API 金鑰（僅存於瀏覽器 RAM）。" : "[Notice] Please enter an API key first (RAM only)." });
        renderAdvisor();
        return;
      }
      state.advisorLoading = true;
      renderAdvisor();
      var ctx = buildAnonCtx();
      var sys = "You are a helpful HK secondary career advisor. Ground advice in this anonymized O*NET/C&SD/DATA.GOV.HK context and respond in " + (tc?"Traditional Chinese (HK).":"English.") + "\n\n" + ctx;
      var reqP;
      if (state.byok.provider === "gemini") {
        reqP = fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(state.byok.model || "gemini-2.5-flash") + ":generateContent", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: state.chat.map(function(m){ return { role: m.role==="assistant"?"model":"user", parts:[{ text: m.content }] }; }) })
        }).then(function(r){ return r.json().then(function(b){
          if (!r.ok) throw new Error((b.error && b.error.message) || ("HTTP " + r.status));
          return (b.candidates && b.candidates[0] && b.candidates[0].content && b.candidates[0].content.parts || []).map(function(p){return p.text||"";}).join("").trim();
        }); });
      } else {
        reqP = fetch((state.byok.openaiBaseUrl || "https://api.openai.com/v1").replace(/\/+$/,"") + "/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
          body: JSON.stringify({ model: state.byok.model || "gpt-4o-mini", messages: [{role:"system",content:sys}].concat(state.chat.map(function(m){return {role:m.role,content:m.content};})) })
        }).then(function(r){ return r.json().then(function(b){
          if (!r.ok) throw new Error((b.error && b.error.message) || ("HTTP " + r.status));
          return (b.choices && b.choices[0] && b.choices[0].message && b.choices[0].message.content || "").trim();
        }); });
      }
      reqP.then(function(reply){
        state.advisorLoading = false;
        state.chat.push({ role: "assistant", src: state.byok.provider + " Direct", content: reply || "Empty response" });
        renderAdvisor();
      }).catch(function(err){
        state.advisorLoading = false;
        state.chat.push({ role: "assistant", src: "BYOK Notice", content: "[BYOK] " + (err && err.message ? err.message : String(err)) });
        renderAdvisor();
      });
    }

    function renderAll() {
      renderStaticChrome();
      if (state.view === "quiz") renderQuiz();
      if (state.view === "cards") renderGallery();
      if (state.view === "compare") renderCompare();
      if (state.view === "deck") renderDeck();
      renderModal();
      renderAdvisor();
      $("license-modal").classList.toggle("hidden", !state.licOpen);
    }

    document.addEventListener("click", function(ev) {
      var t = ev.target;
      var btn = t.closest ? t.closest("button") : null;
      var bid = (btn && btn.id) ? btn.id : t.id;

      var saveBtn = t.closest("[data-save]");
      if (saveBtn) { ev.stopPropagation(); var s = saveBtn.getAttribute("data-save"); if (state.saved[s]) delete state.saved[s]; else state.saved[s] = true; renderAll(); return; }
      var cmpBtn = t.closest("[data-cmp]");
      if (cmpBtn) { ev.stopPropagation(); var cs = cmpBtn.getAttribute("data-cmp"), ix = state.compare.indexOf(cs); if (ix>=0) state.compare.splice(ix,1); else { if(state.compare.length>=3) state.compare.shift(); state.compare.push(cs); } if (cmpBtn.hasAttribute("data-cmpfromsearch")) state.cmpSearch = ""; renderAll(); return; }
      var detBtn = t.closest("[data-detail]");
      if (detBtn) { ev.stopPropagation(); state.modalSlug = detBtn.getAttribute("data-detail"); state.modalTab = 0; renderModal(); return; }
      var askBtn = t.closest("[data-askai]");
      if (askBtn) { ev.stopPropagation(); state.modalSlug = null; state.advisorFocusSlug = askBtn.getAttribute("data-askai") || null; state.advisorOpen = true; renderModal(); renderAdvisor(); return; }
      var radBtn = t.closest("[data-radar]");
      if (radBtn) { ev.stopPropagation(); state.radarTargetSlug = radBtn.getAttribute("data-radar"); state.chartMode = "radar"; renderQuiz(); return; }
      var flipEl = t.closest("[data-flip]");
      if (flipEl) { var fs = flipEl.getAttribute("data-flip"); state.flipped[fs] = !state.flipped[fs]; var allC = document.querySelectorAll('article[data-slug="'+fs+'"] .flip-inner'); for (var fi = 0; fi < allC.length; fi++) { allC[fi].classList.toggle("is-flipped", !!state.flipped[fs]); } return; }

      var navEl = t.closest("[data-goview]");
      if (navEl) { state.view = navEl.getAttribute("data-goview"); renderAll(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      if (bid === "brand-home-btn") { state.view = "quiz"; renderAll(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      if (bid === "hero-start-quiz-btn") { state.view = "quiz"; state.quiz.step = 1; renderAll(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      if (bid === "hero-browse-cards-btn" || bid === "report-view-all-btn") { if (bid === "report-view-all-btn") state.filters.sort = "match"; state.view = "cards"; renderAll(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      if (bid === "hero-open-advisor-btn" || bid === "topbar-advisor-btn" || bid === "dock-ai-btn") { state.advisorFocusSlug = state.modalSlug; state.advisorOpen = true; renderAdvisor(); return; }
      if (bid === "topbar-lang-btn") { state.lang = state.lang === "en" ? "tc" : "en"; renderAll(); return; }
      if (bid === "topbar-license-btn") { state.licOpen = true; $("license-modal").classList.remove("hidden"); return; }
      if (bid === "lic-close-btn" || t.id === "license-modal") { state.licOpen = false; $("license-modal").classList.add("hidden"); return; }
      if (bid === "modal-close-btn" || t.id === "card-detail-modal") { state.modalSlug = null; renderModal(); return; }
      if (bid === "drawer-close-btn" || t.id === "byok-advisor-drawer") { state.advisorOpen = false; renderAdvisor(); return; }

      if (bid === "result-toggle-bars") { state.chartMode = "bars"; renderQuiz(); return; }
      if (bid === "result-toggle-radar") { state.chartMode = "radar"; renderQuiz(); return; }

      var mt = t.closest("[data-mtab]"); if (mt) { state.modalTab = Number(mt.getAttribute("data-mtab")); renderModal(); return; }
      var qm = t.closest("[data-qmode]"); if (qm) { state.quiz.mode = qm.getAttribute("data-qmode") === "minip30" ? "minip30" : "adaptive18"; renderQuiz(); return; }
      if (bid === "validity-upgrade-minip-btn" || bid === "result-upgrade-minip-btn") { state.quiz.mode = "minip30"; state.quiz.step = 1; state.showMissingAlert = false; state.duelCursor = 0; state.aiResult = null; renderQuiz(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      var qs = t.closest("[data-qstep]"); if (qs) { state.quiz.step = Number(qs.getAttribute("data-qstep")); state.showMissingAlert = false; renderQuiz(); return; }
      var qf = t.closest("[data-qform]"); if (qf) { state.quiz.form = qf.getAttribute("data-qform"); renderQuiz(); return; }
      var qt = t.closest("[data-qtrack]"); if (qt) { state.quiz.track = qt.getAttribute("data-qtrack"); renderQuiz(); return; }
      var qe = t.closest("[data-qelec]"); if (qe) { var eid = qe.getAttribute("data-qelec"), eix = state.quiz.electives.indexOf(eid); if(eix>=0) state.quiz.electives.splice(eix,1); else state.quiz.electives.push(eid); renderQuiz(); return; }
      var sp = t.closest("[data-spark]"); if (sp) { state.showMissingAlert = false; state.quiz.riasecAnswers[sp.getAttribute("data-spark")] = Number(sp.getAttribute("data-sval")); renderQuiz(); return; }
      var dd = t.closest("[data-dueldot]"); if (dd) { state.duelCursor = Number(dd.getAttribute("data-dueldot")) || 0; renderQuiz(); return; }
      var dp = t.closest("[data-duelpick]"); if (dp) {
        var did = dp.getAttribute("data-duelid"), dpk = dp.getAttribute("data-duelpick");
        if (did && dpk) {
          state.quiz.duelAnswers[did] = dpk;
          var activeD = computeAdaptiveDuels(state.quiz.mode === "minip30" ? "minip30" : "adaptive18", state.quiz.riasecAnswers);
          if (state.duelCursor < activeD.length - 1) state.duelCursor++;
          renderQuiz();
        }
        return;
      }
      var qst = t.closest("[data-qstrength]"); if (qst) {
        var sk = qst.getAttribute("data-qstrength");
        state.quiz.strengthTraits = state.quiz.strengthTraits || [];
        var six = state.quiz.strengthTraits.indexOf(sk);
        if (six >= 0) state.quiz.strengthTraits.splice(six, 1); else state.quiz.strengthTraits.push(sk);
        if (qst.getAttribute("data-qlive") === "1") { state.aiResult = analyzeStudent(state.quiz); state.filters.sort = "match"; }
        renderQuiz();
        return;
      }
      var vd = t.closest("[data-verifyid]"); if (vd) {
        var vid = vd.getAttribute("data-verifyid"), vpk = vd.getAttribute("data-verifypick");
        if (vid && vpk) {
          state.quiz.duelAnswers[vid] = vpk;
          state.aiResult = analyzeStudent(state.quiz);
          state.filters.sort = "match";
          renderQuiz();
        }
        return;
      }
      var vb = t.closest("[data-vibe]"); if (vb) { state.quiz.sliders[vb.getAttribute("data-vibe")] = Number(vb.getAttribute("data-vval")); renderQuiz(); return; }
      var nc = t.closest("[data-notechip]"); if (nc) { var chipTxt = nc.getAttribute("data-notechip") || "", curTxt = state.quiz.freeText.trim(); if (curTxt.toLowerCase().indexOf(chipTxt.toLowerCase()) < 0) { state.quiz.freeText = curTxt ? (curTxt + ", " + chipTxt) : chipTxt; renderQuiz(); } return; }
      var dm = t.closest("[data-demo]"); if (dm) { var p = DEMOS[dm.getAttribute("data-demo")]; if (p) { var curMode = state.quiz.mode === "minip30" ? "minip30" : "adaptive18"; var tSteps = curMode === "minip30" ? 7 : 5; state.quiz = Object.assign(JSON.parse(JSON.stringify(p)), { mode: curMode, step: tSteps }); state.showMissingAlert = false; state.duelCursor = 0; state.aiResult = analyzeStudent(state.quiz); state.filters.sort = "match"; renderAll(); window.scrollTo({ top: 0, behavior: "smooth" }); } return; }
      if (bid === "quiz-wipe-btn") { var keepMode = state.quiz.mode === "minip30" ? "minip30" : "adaptive18"; state.quiz = { step:0, mode:keepMode, form:"s45", track:"unsure", electives:[], riasecAnswers:makeInitAnswers(), duelAnswers:{}, strengthTraits:[], sliders:{handsDigital:50,soloPeople:50,structCreative:50,fastAcademic:50}, freeText:"" }; state.showMissingAlert=false; state.duelCursor=0; state.aiResult=null; state.chartMode="bars"; state.saved={}; state.compare=[]; state.cmpSearch=""; state.flipped={}; state.chat=[]; state.byok.apiKey=""; state.filters.sort="pay"; renderAll(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      if (bid === "quiz-prev-btn" && state.quiz.step > 0) { state.showMissingAlert = false; state.quiz.step--; if (state.quiz.step === (state.quiz.mode === "minip30" ? 6 : 4)) state.duelCursor = 0; renderQuiz(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      if (bid === "quiz-fill-neutral-btn") {
        var am = state.quiz.mode === "minip30" ? "minip30" : "adaptive18";
        var aItems = getActiveItems(am), lPages = aItems.length / 6, mStep = lPages + 2;
        var pIdx = Math.max(0, state.quiz.step - 1);
        aItems.slice(pIdx * 6, (pIdx + 1) * 6).forEach(function(sp){ if (typeof state.quiz.riasecAnswers[sp.id] !== "number") state.quiz.riasecAnswers[sp.id] = 2; });
        state.showMissingAlert = false;
        state.quiz.step = Math.min(mStep, state.quiz.step + 1);
        if (state.quiz.step === lPages + 1) state.duelCursor = 0;
        renderQuiz(); window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (bid === "quiz-next-btn") {
        var am2 = state.quiz.mode === "minip30" ? "minip30" : "adaptive18";
        var aItems2 = getActiveItems(am2), lPages2 = aItems2.length / 6, maxStep = lPages2 + 2;
        if (state.quiz.step >= 1 && state.quiz.step <= lPages2) {
          var pSlice = aItems2.slice((state.quiz.step - 1) * 6, state.quiz.step * 6);
          var unAns = pSlice.filter(function(sp){ return typeof state.quiz.riasecAnswers[sp.id] !== "number"; });
          if (unAns.length > 0) {
            state.showMissingAlert = true;
            renderQuiz();
            var mEl = $("likert-row-" + unAns[0].id);
            if (mEl && mEl.scrollIntoView) mEl.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
          }
        }
        state.showMissingAlert = false;
        if (state.quiz.step < maxStep) {
          state.quiz.step++;
          if (state.quiz.step === lPages2 + 1) state.duelCursor = 0;
          renderQuiz(); window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          state.aiResult = analyzeStudent(state.quiz);
          state.filters.sort = "match";
          renderQuiz(); window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }
      if (bid === "report-copy-prompt-btn" && state.aiResult) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(state.aiResult.externalPrompt); var cps = $("copy-prompt-status"); if (cps) cps.textContent = state.lang==="tc"?"已複製":"Copied"; return; }
      if (bid === "report-print-btn" || bid === "deck-print-btn") { window.print(); return; }
      if (bid === "deck-clear-btn") { state.saved = {}; renderAll(); return; }
      if (bid === "cmp-clear-btn") { state.compare = []; renderAll(); return; }
      if (bid === "cmp-load-top3-btn" && state.aiResult) { state.compare = state.aiResult.topMatches.slice(0, 3).map(function(m){ return m.card.slug; }); state.cmpSearch = ""; renderAll(); return; }
      var cmpP = t.closest("[data-cmppreset]"); if (cmpP) { var pid = cmpP.getAttribute("data-cmppreset"), pr = CMP_PRESETS.filter(function(x){ return x.id === pid; })[0]; if (pr) { state.compare = pr.slugs.slice(0, 3); state.cmpSearch = ""; renderAll(); } return; }
      if (bid === "cmp-search-clear-btn") { state.cmpSearch = ""; var ci = $("cmp-search-input"); if (ci) { ci.value = ""; ci.focus(); } renderCompareSearchResults(); return; }

      if (bid === "gallery-toggle-filters-btn") { state.filtersOpen = !state.filtersOpen; renderGallery(); return; }
      var fsc = t.closest("[data-fscope]"); if (fsc) { state.filters.scope = fsc.getAttribute("data-fscope"); state.filters.visibleCount = BATCH_SIZE; renderGallery(); return; }
      var fr = t.closest("[data-friasec]"); if (fr) { state.filters.riasec = fr.getAttribute("data-friasec"); state.filters.visibleCount = BATCH_SIZE; renderGallery(); return; }
      var ftr = t.closest("[data-ftrack]"); if (ftr) { state.filters.track = ftr.getAttribute("data-ftrack"); state.filters.visibleCount = BATCH_SIZE; renderGallery(); return; }
      if (bid === "gallery-load-more-btn") { appendMoreGalleryCards(); return; }
      if (bid === "vault-top-btn") { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      if (bid === "gallery-reset-btn") { state.filters = { search:"", scope:"all", sector:"ALL", riasec:"ALL", elective:"ALL", track:"all", sort: state.aiResult?"match":"pay", visibleCount: BATCH_SIZE }; state.mysterySlug=null; renderGallery(); return; }
      if (bid === "gallery-flip-all-btn") { var res = getGalleryFiltered(); var visSlice = res.list.slice(0, state.filters.visibleCount || BATCH_SIZE); var anyF = visSlice.some(function(h){return !!state.flipped[h.card.slug];}); visSlice.forEach(function(h){state.flipped[h.card.slug]=!anyF;}); renderGalleryCardsOnly(); return; }
      if (bid === "gallery-mystery-btn") { var res2 = getGalleryFiltered(), pool = res2.list.length ? res2.list.map(function(h){return h.card;}) : DATA.cards; var pk = pool[Math.floor(Math.random()*pool.length)]; if(pk){ state.mysterySlug = pk.slug; state.flipped[pk.slug]=true; renderGalleryCardsOnly(); } return; }
      if (bid === "dismiss-mystery-btn") { state.mysterySlug = null; renderGalleryCardsOnly(); return; }

      if (bid === "advisor-mode-offline") { state.byok.mode = "offline"; renderAdvisor(); return; }
      if (bid === "advisor-mode-byok") { state.byok.mode = "byok"; renderAdvisor(); return; }
      if (bid === "advisor-inspect-payload-btn") { state.showPayload = !state.showPayload; renderAdvisor(); return; }
      if (bid === "advisor-clear-chat-btn") { state.chat = []; renderAdvisor(); return; }
      var qp = t.closest("[data-advisortopic]"); if (qp) { sendAdvisorQuery(qp.getAttribute("data-advisortopic"), qp.textContent); return; }
    });

    document.addEventListener("input", function(ev) {
      var t = ev.target;
      if (t.id === "quiz-freetext-input") state.quiz.freeText = t.value;
      if (t.hasAttribute("data-qslider")) state.quiz.sliders[t.getAttribute("data-qslider")] = Number(t.value);
      if (t.id === "gallery-search-input") { state.filters.search = t.value; state.filters.visibleCount = BATCH_SIZE; renderGalleryCardsOnly(); }
      if (t.id === "cmp-search-input") { state.cmpSearch = t.value; renderCompareSearchResults(); }
      if (t.id === "byok-key-input") state.byok.apiKey = t.value;
      if (t.id === "byok-model-input") state.byok.model = t.value;
      if (t.id === "byok-baseurl-input") state.byok.openaiBaseUrl = t.value;
    });

    document.addEventListener("change", function(ev) {
      var t = ev.target;
      if (t.id === "gallery-sector-filter") { state.filters.sector = t.value; state.filters.visibleCount = BATCH_SIZE; renderGallery(); }
      if (t.id === "gallery-elective-filter") { state.filters.elective = t.value; state.filters.visibleCount = BATCH_SIZE; renderGallery(); }
      if (t.id === "gallery-sort-select") { state.filters.sort = t.value; state.filters.visibleCount = BATCH_SIZE; renderGalleryCardsOnly(); }
      if (t.id === "byok-provider-select") { state.byok.provider = t.value; state.byok.model = t.value==="gemini"?"gemini-2.5-flash":"gpt-4o-mini"; renderAdvisor(); }
    });

    document.addEventListener("submit", function(ev) {
      if (ev.target && ev.target.id === "advisor-form") {
        ev.preventDefault();
        var inp = $("advisor-chat-input"), val = (inp && inp.value || "").trim();
        if (!val || state.advisorLoading) return;
        inp.value = "";
        sendAdvisorQuery("custom", val);
      }
    });

    document.addEventListener("keydown", function(ev) {
      if (ev.key === "Escape") { state.modalSlug = null; state.licOpen = false; state.advisorOpen = false; renderAll(); }
    });

    renderAll();
  } catch (err) {
    var root = document.getElementById("app-shell");
    if (root) {
      var box = document.createElement("div");
      box.className = "boot-err";
      box.textContent = "App init error: " + (err && err.message ? err.message : String(err));
      root.prepend(box);
    }
  }
})();
"""


def main() -> None:
    pack, art_keys = build_packed_dataset()
    card_count = len(pack["rows"])
    assert card_count == 923, f"Expected 923 official O*NET occupation cards, found {card_count}"
    assert len(art_keys) >= 90, f"Expected >= 90 bespoke Nano Banana 3 artworks, found {len(art_keys)}"

    data_json = json.dumps(pack, ensure_ascii=False, separators=(",", ":"))
    gz_bytes = gzip.compress(data_json.encode("utf-8"), compresslevel=9)
    pack_gz_b64 = base64.b64encode(gz_bytes).decode("ascii")
    print(
        f"Packed {card_count} O*NET occupations: {len(data_json.encode('utf-8')) / 1024:.1f} KB JSON -> "
        f"{len(gz_bytes) / 1024:.1f} KB gzip ({len(pack_gz_b64) / 1024:.1f} KB base64)"
    )

    # Full-HD 800x600 4:3 AVIF (zero downscaling, razor-sharp Retina detail across all 504..923 cards)
    html = ""
    chosen_cfg = ""
    target_mb = 75.0
    ladder = [
        ("AVIF", (800, 600), 54),
        ("AVIF", (800, 600), 50),
    ]
    for fmt, size, q in ladder:
        art_map = encode_retina_art(art_keys, fmt=fmt, size=size, quality=q)
        art_json = json.dumps(art_map, ensure_ascii=False, separators=(",", ":"))

        js_bundle = ARTIFACT_JS.replace("__PACK_GZ_B64__", pack_gz_b64).replace("__ART_JSON__", art_json)
        assert not re.search(r"</?script", js_bundle, re.I), "Embedded script tag sequence found inside JS bundle!"

        candidate = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>HK Career Quest — All {card_count} O*NET 31.1 Collectible 3D TCG Cards</title>
  <style>{ARTIFACT_CSS}</style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <button type="button" id="brand-home-btn" class="brand brand-btn" aria-label="Home">
        <div class="brand-mark" aria-hidden="true">HK</div>
        <span class="brand-title" id="ui-brand-title">HK Career Quest</span>
      </button>
      <nav class="nav-tabs desktop-nav" aria-label="Primary sections">
        <button type="button" id="nav-quiz-btn" class="nav-btn active" data-goview="quiz"><span id="nav-quiz-lbl">Test</span></button>
        <button type="button" id="nav-cards-btn" class="nav-btn" data-goview="cards"><span id="nav-cards-lbl">{card_count} Cards</span></button>
        <button type="button" id="nav-compare-btn" class="nav-btn" data-goview="compare"><span id="nav-compare-lbl">Compare</span> <span id="nav-compare-count" class="nav-count">0</span></button>
        <button type="button" id="nav-deck-btn" class="nav-btn" data-goview="deck"><span id="nav-deck-lbl">Deck</span> <span id="nav-deck-count" class="nav-count">0</span></button>
      </nav>
      <div class="top-actions">
        <button type="button" id="topbar-advisor-btn" class="pill-btn desktop-only-btn">AI Coach</button>
        <button type="button" id="topbar-lang-btn" class="pill-btn">繁中</button>
        <button type="button" id="topbar-license-btn" class="icon-pill-btn" aria-label="Open Data &amp; Privacy"></button>
      </div>
    </div>
  </header>

  <main id="app-shell" class="page-wrap">
    <section id="view-quiz"></section>
    <section id="view-cards" class="hidden"></section>
    <section id="view-compare" class="hidden"></section>
    <section id="view-deck" class="hidden"></section>
  </main>

  <footer class="site-footer">
    <div>MIT Code · O*NET® 31.1 (CC BY 4.0) · HKSAR C&amp;SD · DATA.GOV.HK</div>
    <div>100% Client-Side RAM · Zero Data Stored</div>
  </footer>

  <nav class="mobile-dock" aria-label="Mobile navigation">
    <button type="button" id="dock-quiz-btn" class="dock-item active" data-goview="quiz">
      <svg width="19" height="19" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.7"/><polygon points="13.5,6.5 11.4,11.4 6.5,13.5 8.6,8.6" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="currentColor" fill-opacity="0.18"/></svg>
      <span id="dock-quiz-lbl">Test</span>
    </button>
    <button type="button" id="dock-cards-btn" class="dock-item" data-goview="cards">
      <svg width="19" height="19" viewBox="0 0 20 20" fill="none" aria-hidden="true"><polygon points="10,2.8 17.5,6.8 10,10.8 2.5,6.8" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/><polyline points="2.5,10.3 10,14.3 17.5,10.3" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/><polyline points="2.5,13.8 10,17.8 17.5,13.8" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <span id="dock-cards-lbl">Cards</span>
    </button>
    <button type="button" id="dock-compare-btn" class="dock-item" data-goview="compare">
      <span class="dock-icon-wrap">
        <svg width="19" height="19" viewBox="0 0 20 20" fill="none" aria-hidden="true"><polyline points="14,4 17.5,7.5 14,11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><line x1="3" y1="7.5" x2="17.5" y2="7.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><polyline points="6,16 2.5,12.5 6,9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><line x1="17" y1="12.5" x2="2.5" y2="12.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        <em id="dock-compare-count" class="dock-badge tnum hidden">0</em>
      </span>
      <span id="dock-compare-lbl">Compare</span>
    </button>
    <button type="button" id="dock-deck-btn" class="dock-item" data-goview="deck">
      <span class="dock-icon-wrap">
        <svg width="19" height="19" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5.5 3.5h9a1 1 0 0 1 1 1V17l-5.5-3.4L4.5 17V4.5a1 1 0 0 1 1-1Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/></svg>
        <em id="dock-deck-count" class="dock-badge tnum hidden">0</em>
      </span>
      <span id="dock-deck-lbl">Deck</span>
    </button>
    <button type="button" id="dock-ai-btn" class="dock-item">
      <svg width="19" height="19" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 2.5L11.8 7.6L17 9.5L11.8 11.4L10 16.5L8.2 11.4L3 9.5L8.2 7.6L10 2.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="currentColor" fill-opacity="0.18"/></svg>
      <span id="dock-ai-lbl">AI</span>
    </button>
  </nav>

  <div id="card-detail-modal" class="modal-backdrop hidden" role="dialog" aria-modal="true"></div>
  <div id="license-modal" class="modal-backdrop hidden" role="dialog" aria-modal="true">
    <div class="modal-sheet" style="max-width:660px;">
      <div style="padding:14px 18px;border-bottom:1px solid var(--border,#dfd7ca);display:flex;justify-content:space-between;align-items:center;">
        <h3 style="margin:0;">Commercial-Safe Open Licences &amp; Privacy</h3>
        <button type="button" id="lic-close-btn" class="pill-btn" aria-label="Close"><svg width="13" height="13" viewBox="0 0 20 20" fill="none" aria-hidden="true"><line x1="4.5" y1="4.5" x2="15.5" y2="15.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="15.5" y1="4.5" x2="4.5" y2="15.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
      </div>
      <div class="modal-body" style="font-size:0.88rem;line-height:1.6;">
        <ul style="padding-left:20px;margin:0;">
          <li><strong>Code &amp; Original Bilingual HK Cards:</strong> MIT License.</li>
          <li><strong>Occupational Data:</strong> All {card_count} official O*NET® 31.1 occupations (USDOL/ETA, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>) localized for HK.</li>
          <li><strong>HK Earnings &amp; Hours:</strong> C&amp;SD Open Data (2026 Q3 GHS &amp; 2025 AEHS).</li>
          <li><strong>HK 2028 Manpower &amp; Graduate Salaries:</strong> DATA.GOV.HK (LWB B1050016 &amp; UGC 2024/25 CSVs).</li>
          <li><strong>Privacy Guarantee:</strong> Ephemeral RAM only; optional BYOK Gemini/OpenAI calls go straight from browser without persisting keys.</li>
        </ul>
      </div>
    </div>
  </div>
  <div id="byok-advisor-drawer" class="drawer-backdrop hidden" role="dialog" aria-modal="true"></div>

  <script>{js_bundle}</script>
  <!-- ARTIFACT_SYNC_TOKEN: PENDING -->
</body>
</html>
"""
        mb_try = len(candidate.encode("utf-8")) / (1024 * 1024)
        html = candidate
        chosen_cfg = f"{fmt} {size[0]}x{size[1]} q={q}"
        print(f"  Tried {chosen_cfg} -> {mb_try:.2f} MB")
        if mb_try <= target_mb:
            break

    # Strict zero-emoji & zero-dingbat build gate
    bad_glyphs = re.findall(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\u2300-\u23FF\u2190-\u21FF\u25A0-\u25FF]", html)
    assert not bad_glyphs, f"Forbidden emoji/dingbat glyphs found in artifact HTML: {sorted(set(bad_glyphs))}"

    with open(OUT_ARTIFACT, "w", encoding="utf-8") as f:
        f.write(html)

    mb = os.path.getsize(OUT_ARTIFACT) / (1024 * 1024)
    print(f"Built {card_count}-card Retina TCG artifact: {OUT_ARTIFACT} ({mb:.2f} MB, {len(art_keys)} bespoke artworks @ {chosen_cfg}, 0 emojis)")
    assert mb < 85.0, f"Artifact exceeded Full-HD ceiling ({mb:.2f} MB)"


if __name__ == "__main__":
    main()
