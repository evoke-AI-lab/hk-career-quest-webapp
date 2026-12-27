#!/usr/bin/env python3
"""Comprehensive automated verification suite for the HK Career Quest Vite + React + TypeScript PWA."""

import json
import os
import re
import subprocess
import sys
from PIL import Image

WEBAPP_DIR = "."
results = []


def gate(name: str, passed: bool, detail: str = "") -> None:
    status = "PASS" if passed else "FAIL"
    results.append((name, passed, detail))
    print(f"[{status}] {name}" + (f" — {detail}" if detail else ""))


def main() -> None:
    # 1. Legal / Copyright Hygiene across src/, public/, dist/, root governance docs
    forbidden_legal = [
        re.compile(r"portfolio\.lifeplanning\.edb\.gov\.hk", re.I),
        re.compile(r"hkacmgm", re.I),
        re.compile(r"hkfyg", re.I),
        re.compile(r"Jockey\s+Club", re.I),
        re.compile(r"jupas\.edu\.hk/en/programme", re.I),
        re.compile(r"\bJS[1-9]\d{3}\b"),
    ]
    legal_hits = []
    for root, dirs, files in os.walk(WEBAPP_DIR):
        dirs[:] = [d for d in dirs if d not in ("node_modules", ".git")]
        for fn in sorted(files):
            fp = os.path.join(root, fn)
            if fp.endswith("verify_webapp.py"):
                continue
            if fn.endswith((".ts", ".tsx", ".css", ".html", ".json", ".md", ".svg", ".webmanifest", ".js")) or fn == "LICENSE":
                try:
                    txt = open(fp, encoding="utf-8", errors="ignore").read()
                except OSError:
                    continue
                for pat in forbidden_legal:
                    m = pat.search(txt)
                    if m:
                        legal_hits.append(f"{os.path.relpath(fp, WEBAPP_DIR)} -> {m.group(0)}")
    gate("Legal hygiene: zero restricted source names, URLs, or JUPAS codes", len(legal_hits) == 0, "; ".join(legal_hits[:5]))

    # 2. Privacy & Network Hygiene
    # Note: zero storage/cookie APIs anywhere in src/; fetch( permitted ONLY inside src/engine/byokClient.ts (the user's
    # own AI key), src/engine/portalCoach.ts (the app's own server, for the portal's AI) and src/data/careers.ts (the app's
    # own career files)!
    forbidden_storage = [
        re.compile(r"\blocalStorage\b"),
        re.compile(r"\bsessionStorage\b"),
        re.compile(r"document\.cookie"),
        re.compile(r"\bindexedDB\b"),
        re.compile(r"\bXMLHttpRequest\b"),
        re.compile(r"\bsendBeacon\b"),
    ]
    storage_hits = []
    fetch_files = []
    for root, _, files in os.walk(os.path.join(WEBAPP_DIR, "src")):
        for fn in sorted(files):
            if not fn.endswith((".ts", ".tsx")):
                continue
            fp = os.path.join(root, fn)
            rel = os.path.relpath(fp, WEBAPP_DIR)
            txt = open(fp, encoding="utf-8").read()
            for pat in forbidden_storage:
                m = pat.search(txt)
                if m:
                    storage_hits.append(f"{rel} -> {m.group(0)}")
            if re.search(r"\bfetch\s*\(", txt):
                fetch_files.append(rel.replace(os.sep, "/"))

    gate(
        "Privacy audit: zero persistent browser storage/cookies; fetch() only for the opt-in AI and the app's own career files",
        len(storage_hits) == 0 and sorted(fetch_files) == ["src/data/careers.ts", "src/engine/byokClient.ts", "src/engine/portalCoach.ts"],
        f"storage={storage_hits}, fetch_files={fetch_files}",
    )

    # 3. Assets, 96 Bespoke 800x600 WebP Artworks & 923-Occupation PWA Output Audit
    data = json.load(open(os.path.join(WEBAPP_DIR, "src", "data", "careers_oss.json"), encoding="utf-8"))
    cards = data["cards"]
    art_keys = sorted({c.get("art_key") or c["slug"] for c in cards})
    bad_art = []
    for ak in art_keys:
        for folder in ("public/cards", "dist/cards"):
            wp = os.path.join(WEBAPP_DIR, folder, f"{ak}.webp")
            if not os.path.isfile(wp):
                bad_art.append(f"missing {folder}/{ak}.webp")
                continue
            with Image.open(wp) as im:
                if im.size != (800, 600):
                    bad_art.append(f"{folder}/{ak}.webp={im.size}")

    all_public_webps = [f for f in os.listdir(os.path.join(WEBAPP_DIR, "public", "cards")) if f.endswith(".webp")]
    import hashlib
    used_md5s = {
        ak: hashlib.md5(open(os.path.join(WEBAPP_DIR, "public", "cards", f"{ak}.webp"), "rb").read()).hexdigest()
        for ak in art_keys
        if os.path.isfile(os.path.join(WEBAPP_DIR, "public", "cards", f"{ak}.webp"))
    }
    unique_used_md5s = len(set(used_md5s.values()))
    pwa_ok = (
        os.path.isfile(os.path.join(WEBAPP_DIR, "public/icons/icon-192.png"))
        and os.path.isfile(os.path.join(WEBAPP_DIR, "public/icons/icon-512.png"))
        and os.path.isfile(os.path.join(WEBAPP_DIR, "dist/manifest.webmanifest"))
        and os.path.isfile(os.path.join(WEBAPP_DIR, "dist/sw.js"))
    )
    gate(
        f"923 O*NET cards + 923/923 unique 800x600 WebPs & PWA build ({len(cards)} cards, {len(art_keys)} art_keys, {unique_used_md5s} unique MD5s, {len(all_public_webps)} WebPs on disk)",
        len(bad_art) == 0 and len(cards) == 923 and len(art_keys) == 923 and unique_used_md5s == 923 and pwa_ok,
        "; ".join(bad_art[:5]),
    )

    # 3b. Zero Unicode Emojis & Dingbats across src/ (including careers_oss.json)
    emoji_re = re.compile(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\u2300-\u23FF\u2190-\u21FF\u25A0-\u25FF]")
    emoji_hits = []
    for root, _, files in os.walk(os.path.join(WEBAPP_DIR, "src")):
        for fn in sorted(files):
            if fn.endswith((".ts", ".tsx", ".css", ".json")):
                fp = os.path.join(root, fn)
                found = sorted(set(emoji_re.findall(open(fp, encoding="utf-8").read())))
                if found:
                    emoji_hits.append(f"{os.path.relpath(fp, WEBAPP_DIR)}->{found}")
    gate(
        "Iconography hygiene: zero Unicode emojis or dingbats in src/ & 923-card JSON (100% SVG icons)",
        len(emoji_hits) == 0,
        "; ".join(emoji_hits[:5]),
    )

    # 4. Oxlint & TypeScript + Vite Build check
    p_lint = subprocess.run(["npm", "run", "lint"], cwd=WEBAPP_DIR, capture_output=True, text=True)
    p_build = subprocess.run(["npm", "run", "build"], cwd=WEBAPP_DIR, capture_output=True, text=True)
    no_lint_warnings = "Found 0 warnings and 0 errors" in (p_lint.stdout + p_lint.stderr)
    gate("Lint & TS Build: oxlint 0 warnings/errors + tsc -b && vite build clean",
         p_lint.returncode == 0 and no_lint_warnings and p_build.returncode == 0,
         (p_lint.stdout.splitlines()[-1] if p_lint.stdout else ""))

    # 5. Functional AI Engine, 3-Stage Adaptive Precision Compass, MAP Thurstonian Fusion, Pearson r & 923-Wide NLP
    node_script = """
import assert from "node:assert/strict";
import fs from "node:fs";
import * as ai from "./src/engine/aiEngine.ts";

const data = JSON.parse(fs.readFileSync("./src/data/careers_oss.json", "utf8"));
assert.equal(data.cards.length, 923);
assert.equal(data.soc_groups.length, 22);
assert.equal(ai.HK_TRIFACET_18_ITEMS.length, 18);
assert.equal(ai.MINI_IP_ITEMS.length, 30);
assert.equal(ai.getActiveQuizItems("adaptive18").length, 18);
assert.equal(ai.getActiveQuizItems("minip30").length, 30);

// Zero pre-filled neutral bias check
const defaultIn = ai.createDefaultQuizInput("adaptive18");
assert.equal(Object.keys(defaultIn.riasecAnswers).length, 0, "Default riasecAnswers must be empty!");

// Persona 1: AI & Coding across 923 cards (verify speed, MAP fusion, Pearson r, Best Fit, competenceTag)
const t0 = performance.now();
const r1 = ai.analyzeStudent(data, ai.DEMO_PRESETS.tech);
const dt = performance.now() - t0;
assert(dt < 250, `analyzeStudent took too long: ${dt}ms`);
assert.equal(r1.allScored.length, 923);
assert.equal(r1.quizMode, "adaptive18");
assert.equal(r1.maxRawScale, 12);
assert.equal(r1.duelsCompleted, 3);
assert.equal(r1.traitBreakdown.length, 6);
assert.equal(r1.validity.status, "valid");
assert(r1.validity.bestFitCount >= 5, `Expected Best Fit cards, got ${r1.validity.bestFitCount}`);
assert(r1.topMatches[0].pearsonR >= 0.729 && r1.topMatches[0].fitTier === "Best");
assert.equal(r1.topMatches[0].competenceTag, "sweet_spot", "Expected Sweet Spot competenceTag for I/C strength");
assert(r1.topMatches.slice(0, 6).some(m => m.card.soc.startsWith("15-") || m.card.soc.startsWith("17-")));

// Official 30-item O*NET Mini-IP Standard Mode
const r30 = ai.analyzeStudent(data, { ...ai.DEMO_PRESETS.tech, mode: "minip30" });
assert.equal(r30.quizMode, "minip30");
assert.equal(r30.itemCount, 30);
assert.equal(r30.maxRawScale, 20);

// Tech-Not-Bio I Student (loves Code/Math/AI + Deep Analysis, dislikes Science Wet-Lab) -> MUST rank I #1!
const techNotBio = {
  ...defaultIn,
  riasecAnswers: {
    hk_r1: 2, hk_r2: 1, hk_r3: 1,
    hk_i1: 4, hk_i2: 0, hk_i3: 4,
    hk_a1: 2, hk_a2: 1, hk_a3: 1,
    hk_s1: 1, hk_s2: 1, hk_s3: 0,
    hk_e1: 1, hk_e2: 1, hk_e3: 1,
    hk_c1: 2, hk_c2: 1, hk_c3: 2,
  },
};
const rTechNotBio = ai.analyzeStudent(data, techNotBio);
assert.equal(rTechNotBio.archetype.primary, "I", `Tech-Not-Bio student failed to get I primary: got ${rTechNotBio.archetype.topCode}`);

// MAP Bayesian Thurstonian Tie-Breaking (exact 3-way tie R=I=C=9/12 -> duels cleanly break into IRC!)
const tieAns = {
  hk_r1: 3, hk_r2: 3, hk_r3: 3,
  hk_i1: 3, hk_i2: 3, hk_i3: 3,
  hk_a1: 1, hk_a2: 1, hk_a3: 1,
  hk_s1: 1, hk_s2: 1, hk_s3: 1,
  hk_e1: 1, hk_e2: 1, hk_e3: 1,
  hk_c1: 3, hk_c2: 3, hk_c3: 3,
};
const duels = ai.computeAdaptiveDuels("adaptive18", tieAns);
assert(duels.length >= 2 && duels.length <= 5, `Expected 2..5 adaptive duels, got ${duels.length}`);
const rTiedBroken = ai.analyzeStudent(data, {
  ...defaultIn,
  riasecAnswers: tieAns,
  duelAnswers: { duel_I_R: "I", duel_C_I: "I", duel_C_R: "R" },
});
assert.equal(rTiedBroken.archetype.topCode, "IRC", `Expected IRC after duels, got ${rTiedBroken.archetype.topCode}`);
assert(rTiedBroken.traitBreakdown[0].duelWins === 2 && rTiedBroken.traitBreakdown[1].duelWins === 1);

// Rule-of-8 Close Runner-Up Detection & 1-Tap Verification Resolution
const rNearTie = ai.analyzeStudent(data, { ...defaultIn, riasecAnswers: tieAns });
assert(rNearTie.closeRunnerUp !== null, "Expected closeRunnerUp on exact tie");
const ru = rNearTie.closeRunnerUp;
const rVerified = ai.analyzeStudent(data, {
  ...defaultIn,
  riasecAnswers: tieAns,
  duelAnswers: { [ru.id]: ru.letterB },
});
assert(
  rVerified.closeRunnerUp === null || rVerified.closeRunnerUp.id !== ru.id,
  "Verification duel should not repeat the same verified pair"
);

// Flat-Profile Validity Guard (empty/uniform ratings + no decisive duels must NOT hallucinate Best Fit!)
const rFlat = ai.analyzeStudent(data, defaultIn);
assert.equal(rFlat.validity.status, "flat", `Expected flat validity status, got ${rFlat.validity.status}`);
assert.equal(rFlat.validity.bestFitCount, 0);
assert.equal(rFlat.topMatches[0].pearsonR, 0);
assert.equal(rFlat.topMatches[0].fitTier, "Explore");

// Elevation-Bias Invariance Test WITH Duels (+2 constant Likert shift yields identical Pearson r & #1 career!)
const lowAns = {};
const highAns = {};
for (const sp of ai.HK_TRIFACET_18_ITEMS) {
  const base = sp.dim === "A" ? 2 : sp.dim === "I" ? 1 : 0;
  lowAns[sp.id] = base;
  highAns[sp.id] = base + 2;
}
const sampleDuels = { duel_A_I: "A", duel_I_R: "I" };
const rLow = ai.analyzeStudent(data, { ...defaultIn, riasecAnswers: lowAns, duelAnswers: sampleDuels });
const rHigh = ai.analyzeStudent(data, { ...defaultIn, riasecAnswers: highAns, duelAnswers: sampleDuels });
assert.equal(rLow.archetype.topCode, rHigh.archetype.topCode, "Elevation shift altered topCode!");
assert.equal(rLow.topMatches[0].card.slug, rHigh.topMatches[0].card.slug, "Elevation shift distorted #1 match!");
assert.equal(rLow.topMatches[0].pearsonR, rHigh.topMatches[0].pearsonR, "Pearson r not elevation-invariant with duels!");

// Persona 2: Negation constraint ("hate blood and biology / 討厭生物和血") across ALL 923 occupations
const rNeg = ai.analyzeStudent(data, ai.DEMO_PRESETS.healthNoBlood);
assert(rNeg.detectedAvoidances.length >= 2);
const badPrefixes = ["29-12", "29-102", "29-113", "29-114", "29-115", "29-116", "29-117", "29-201", "19-1"];
for (const m of rNeg.topMatches.slice(0, 6)) {
  assert(!badPrefixes.some(p => m.card.soc.startsWith(p)), `Clinical/Bio leaked: ${m.card.soc} ${m.card.title_en}`);
}

// Conversational Search with Negation across ALL 923 occupations
const cs = ai.conversationalSearch(data, "creative tech without biology");
assert(cs.negations.some(n => n.id === "biology_life"), "negation missing in conversationalSearch");
assert(cs.hits.length > 10 && cs.hits.some(h => h.card.slug === "ux_ui_designer" || h.card.slug === "ai_software_eng"));
for (const h of cs.hits) {
  assert(!h.card.soc.startsWith("19-1") && !["biotech_scientist","med_lab_tech","medical_doctor"].includes(h.card.slug), `biology leaked: ${h.card.slug}`);
}

// Local Offline Advisor
const adv = ai.generateLocalAdvisorReply("tc", "compare", [r1.topMatches[0].card]);
assert(adv.includes("HKD") && !adv.includes("undefined") && !adv.includes("NaN"));

console.log(`ALL 923 CARDS 3-STAGE ADAPTIVE COMPASS + MAP BAYESIAN DUELS + O*NET r VERIFIED in ${dt.toFixed(1)}ms!`);
"""
    p_node = subprocess.run(
        ["node", "--input-type=module", "-e", node_script],
        cwd=WEBAPP_DIR,
        capture_output=True,
        text=True,
    )
    gate(
        "TypeScript AI Engine tests on ALL 923 cards (3-Stage Adaptive 18/30, MAP Bayesian Duels, Tech-Not-Bio, Elevation Invariance, Rule-of-8, Flat Guard, 923-NLP)",
        p_node.returncode == 0,
        (p_node.stdout or p_node.stderr).strip(),
    )

    passed = sum(1 for _, ok, _ in results if ok)
    print(f"\nSUMMARY: {passed}/{len(results)} verification gates passed.")
    if passed != len(results):
        sys.exit(1)


if __name__ == "__main__":
    main()
