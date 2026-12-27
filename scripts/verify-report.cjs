// Node 22.22+ runs the engine's TypeScript directly. No browser or provider needed.
const assert = require("node:assert/strict");
const data = require("../src/data/careers_oss.json");
const {
  DEMO_PRESETS, DUEL_SCENARIOS, RIASEC_KEYS, analyzeStudent,
  createDefaultQuizInput, generateLocalAdvisorReply,
} = require("../src/engine/aiEngine.ts");
const { careerStep, changeStage, explorationPicks, pastSchool, skillAreas, skillFit, stages } = require("../src/engine/pathways.ts");
const { storyTitle } = require("../src/utils/storyTitles.ts");
const { skillLabel } = require("../src/utils/cardCopy.ts");

const { followUps } = require("../src/engine/choiceScoring.ts");
const { cards } = data;
const skills = card => [...card.skills, ...card.tskills].map(s => s.name);
const artKeys = new Set(cards.map(c => c.art_key || c.slug));
for (const key of RIASEC_KEYS) {
  for (const scene of DUEL_SCENARIOS[key]) {
    assert.ok(artKeys.has(scene.artKey), "Missing scene art " + scene.artKey);
    for (const field of ["title_en", "title_tc", "hook_en", "hook_tc"]) {
      assert.ok(scene[field]);
      assert.doesNotMatch(scene[field], /RIASEC|Holland|霍蘭德|\([RIASEC]\)|實務型|研究型|藝術型|社會型|企業型|常規型/);
    }
  }
}
for (const c of cards) {
  assert.ok(storyTitle(c, "en").length <= 55);
  assert.match(storyTitle(c, "tc"), /[\u3400-\u9fff]/);
  for (const skill of skills(c)) assert.notEqual(skillLabel(skill, true), skill);
}
for (const area of skillAreas) {
  assert.ok(cards.some(c => skillFit(c, [area.id]).matched.length), "No role has " + area.id);
}

const base = createDefaultQuizInput();
const flat = analyzeStudent(data, base);
assert.equal(flat.validity.status, "flat");
assert.ok(flat.allScored.every(m => m.totalPct <= 72 && m.breakdown.electivePct === null));

// A missing US profile must stay missing, even when local data is rich.
assert.equal(cards.filter(c => !skills(c).length).length, 13);
assert.equal(cards.filter(c => !c.activities.length).length, 12);
const legislator = cards.find(c => c.id === 68);
for (const stage of ["university", "adult"]) {
  assert.match(careerStep(legislator, stage, [], "en"), /LegCo/);
  assert.match(careerStep(legislator, stage, [], "tc"), /立法會/);
}
const withoutPay = { ...data, cards: cards.map(c => ({
  ...c, hk: c.hk.family ? { family: c.hk.family } : {}
})) };
let profiles = 0;
for (const example of Object.values(DEMO_PRESETS)) {
  const quiz = { ...base, ...example };
  const pairs = followUps(quiz);
  assert.equal(new Set(pairs.map(p => p.id)).size, pairs.length);
  assert.ok(pairs.every(p => quiz.pairs[p.id]));
  for (const stage of Object.keys(stages)) {
    const q = changeStage(quiz, stage);
    const initial = analyzeStudent(data, q);
    const choice = initial.archetype.options.length > 1 ? initial.archetype.options[0] : undefined;
    if (choice) {
      assert.equal(initial.showMatches, false);
      assert.ok(initial.allScored.every(m => m.totalPct === 0));
    }
    const result = choice ? analyzeStudent(data, q, choice) : initial;
    const ranked = result.allScored;
    assert.deepEqual(analyzeStudent(withoutPay, q, choice).allScored.map(m => [m.card.id,m.totalPct]),
      ranked.map(m => [m.card.id,m.totalPct]), "Market information altered a preference score");
    assert.equal(ranked.length, cards.length);
    assert.equal(new Set(ranked.map(m => m.card.slug)).size, cards.length);
    assert.equal(result.traitBreakdown.length, 6);
    assert.equal(result.showMatches,true);
    // Resolve equal displayed scores independently, without treating
    // a fixed iteration order as an extra direction the visitor chose.
    const expected = result.traitBreakdown.slice(0,3).reduce((prefixes, slot) =>
      prefixes.flatMap(prefix => result.traitBreakdown
        .filter(t => t.pct === slot.pct && !prefix.includes(t.key)).map(t => prefix + t.key)), [""]);
    assert.deepEqual([...result.archetype.options].sort(), expected.sort());
    if (expected.length === 1) assert.equal(result.archetype.topCode, expected[0]);
    for (const [i, match] of ranked.entries()) {
      assert.equal(match.rank, i + 1);
      const { riasecPct, styleNlpPct, skillPct, electivePct, adjustment } = match.breakdown;
      if (!match.card.activities.length) assert.equal(styleNlpPct, null);
      if (!skills(match.card).length) assert.equal(skillPct, null);
      const parts = [styleNlpPct, skillPct, electivePct].filter(n => n != null);
      const recalculated = (riasecPct * 70 + parts.reduce((sum, n) => sum + n * 15, 0)) / (70 + 15 * parts.length);
      assert.equal(match.totalPct, Math.round(recalculated) + adjustment);
      assert.equal(result.bySlug[match.card.slug], match);
      assert.ok(Number.isInteger(match.totalPct) && match.totalPct >= 0 && match.totalPct <= 100);
      if (i > 0) assert.ok(match.totalPct <= ranked[i - 1].totalPct);
    }
    const ideas = explorationPicks(ranked);
    assert.equal(ideas.length, 3);
    assert.equal(new Set([ranked[0].card.soc_group, ...ideas.map(p => p.match.card.soc_group)]).size, 4);
    for (const {match, sharedSkill} of ideas) {
      assert.ok(match.rank > 6 && !match.penalized);
      if (sharedSkill) assert.ok([match.card, ranked[0].card].every(c => [...c.skills,...c.tskills].some(s => s.name === sharedSkill && s.score >= 3)));
      else assert.ok(match.card.riasec_top3.includes(ranked[0].card.riasec_top3[0]));
    }
    if (pastSchool(stage)) {
      assert.deepEqual(q.electives, []);
      assert.equal(q.track, "unsure");
      assert.ok(ranked.every(m => m.breakdown.electivePct === null && m.breakdown.skillPct === null));
      const stale = analyzeStudent(data, { ...q, electives: ["chem", "phy", "bio"], track: "degree" }, choice);
      assert.deepEqual(stale.allScored.map(m => [m.card.slug, m.totalPct]), ranked.map(m => [m.card.slug, m.totalPct]));
      const revised = analyzeStudent(data, { ...q, skillFocus: ["digital", "people"] }, choice);
      assert.ok(revised.allScored.some(m => m.totalPct !== result.bySlug[m.card.slug].totalPct));
      assert.ok(revised.allScored.every(m => (m.breakdown.skillPct != null) === (skills(m.card).length > 0) && m.breakdown.electivePct === null));
      for (const lang of ["en", "tc"]) {
        const reply = generateLocalAdvisorReply(lang, "portfolio", { quiz: q, aiResult: result, focusCard: ranked[0].card, compareCards: [] });
        assert.doesNotMatch(reply, /HKDSE|S4–S6|文憑試|中四至中六/);
        assert.ok(reply.includes(careerStep(ranked[0].card, stage, q.skillFocus || [], lang)));
      }
    } else {
      assert.ok(ranked.every(m => m.breakdown.skillPct === null));
      assert.deepEqual(changeStage({...base, form: "adult", skillFocus: ["build"]}, stage).skillFocus, []);
    }
    profiles++;
  }
}
console.log(`Verified ${profiles} stage and interest combinations, all ${cards.length} rankings, related roles, scene art and both languages.`);
