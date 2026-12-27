import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import fixtures from "../../scripts/education/characterCases.cjs";
import { explorationSample } from "../utils/explorationSample.ts";
import { analyzeStudent, createDefaultQuizInput, DEMO_PRESETS, RIASEC_KEYS } from "./aiEngine.ts";
import { choiceProfile } from "./choiceScoring.ts";
import { charactersFor, interestName } from "./interestNames.ts";
import { buildCareerContext } from "./careerContext.ts";

const data = JSON.parse(readFileSync(new URL("../data/careers_oss.json", import.meta.url)));
for (const c of fixtures.cases) {
  test("synthetic journey · " + c.id, () => {
    const {quiz, steps} = fixtures.replay(c);
    const r = analyzeStudent(data,quiz);
    const e = r.evidence;
    assert.equal(e.reason,c.reason);
    assert.equal(e.answered,c.answered ?? 18);
    assert.equal(e.skipped,c.skipped ?? 0);
    assert.equal(e.equal,c.equal ?? 0);
    assert.equal(steps.length,e.answered + e.skipped);
    assert.equal(r.showMatches,!c.reason);
    if (c.reason) {
      assert.equal(choiceProfile(quiz).signal,0);
      assert.ok(r.allScored.every(m => m.totalPct === 0 && m.breakdown.riasecPct === 0));
      assert.doesNotMatch(r.externalPrompt, /\d+%|\/100|RSC|Dependable Ally/);
      assert.doesNotMatch(buildCareerContext("en",quiz,r,null,[]),/RSC|Dependable Ally|[RIASEC]:\d/);
    } else {
      assert.ok(r.allScored[0].totalPct > 0);
    }
    if (c.id === "mixed") {
      assert.deepEqual(steps.slice(0,6).map(s => s.button),[0,3,2,4,1,5]);
      assert.equal(e.agreement,0.274358974359);
      assert.deepEqual(RIASEC_KEYS.map(k=>r.studentRiasec[k]),[72,45,36,55,42,51]);
      assert.equal(r.traitBreakdown.map(t=>t.key).join(""),"RSCIEA");
      assert.equal(r.archetype.provisional,true);
    }
    if (c.name) {
      const code = c.id === "mixed" ? "RSC" : c.id;
      assert.equal(r.archetype.topCode,code);
      assert.equal(r.archetype.title_en,c.name);
      assert.deepEqual(r.archetype.options,[code]);
      assert.deepEqual(charactersFor(r.archetype),[interestName(code)]);
      if (c.id !== "mixed") assert.ok(!r.archetype.provisional);
    } else {
      assert.deepEqual(r.archetype.options,[]);
      assert.equal(r.archetype.topCode,"");
      assert.deepEqual(charactersFor(r.archetype),[]);
      assert.ok(r.traitBreakdown.every(t=>t.pct === 50));
    }
  });
}

test("a genuine tie waits for a choice, and either choice gives the same six-area career scores", () => {
  const quiz = { ...createDefaultQuizInput(), ...DEMO_PRESETS.creative };
  const pending = analyzeStudent(data, quiz);
  assert.deepEqual([...pending.archetype.options].sort(), ["AEI","AES"]);
  assert.equal(pending.showMatches,false);
  assert.equal(analyzeStudent(data,quiz,"RSC").showMatches,false);
  const rankings = [];
  for (const code of ["AEI","AES"]) {
    const r = analyzeStudent(data,quiz,code);
    assert.ok(r.showMatches);
    assert.equal(r.archetype.chosen,code);
    assert.equal(r.archetype.topCode,code);
    assert.equal(r.archetype.title_en,interestName(code).title.en);
    assert.deepEqual(charactersFor(r.archetype),[interestName(code)]);
    assert.deepEqual(r.studentRiasec,pending.studentRiasec);
    rankings.push(r.allScored.map(m=>[m.card.id,m.totalPct]));
  }
  assert.deepEqual(rankings[0],rankings[1]);
  assert.equal(pending.archetype.chosen,undefined);
  assert.deepEqual(analyzeStudent(data,quiz),pending);
});

test("close neighbours are optional previews and cannot be submitted as a tie choice", () => {
  const quiz = explorationSample("nearby");
  const initial = analyzeStudent(data,quiz);
  assert.equal(initial.showMatches,true);
  assert.deepEqual(initial.archetype.options, ["ASR"]);
  assert.deepEqual(initial.archetype.alternatives, ["ASI"]);
  assert.equal(initial.studentRiasec.R - initial.studentRiasec.I,2);
  assert.deepEqual(analyzeStudent(data,quiz,"ASI"),initial);
});

test("a narrow spread can describe a distinct order without implying a career score", () => {
  const cycle = Array.from("42032404122111030021", Number);
  const { quiz } = fixtures.replay({stage:"school",cycle});
  const profile = choiceProfile(quiz);
  assert.ok(profile.spread < .11);
  assert.equal(profile.signal,0);
  assert.equal(profile.evidence.reason,"similar");
  const r = analyzeStudent(data,quiz);
  assert.deepEqual(r.archetype.options,["AER"]);
  assert.equal(r.archetype.provisional,true);
  assert.deepEqual(r.archetype.alternatives,["EAR","AEI","AES","AEC"]);
  assert.ok(!r.showMatches && r.allScored.every(m => !m.totalPct));
});

test("neutral picture answers cannot create a character from unequal warm-ups alone", () => {
  const { quiz } = fixtures.replay({stage:"school",ratings:"432100",cycle:[2]});
  const r = analyzeStudent(data,quiz);
  assert.equal(r.evidence.reason,"similar");
  assert.deepEqual(r.archetype.options,[]);
  assert.equal(r.showMatches,false);
});

test("a tie choice cannot bypass a mixed career check or invent a match after skips", () => {
  const quiz = explorationSample("mixed");
  const initial = analyzeStudent(data,quiz);
  assert.equal(initial.archetype.options.length,4);
  assert.equal(initial.showMatches,false);
  for (const code of initial.archetype.options) {
    const resolved = analyzeStudent(data,quiz,code);
    assert.equal(resolved.archetype.chosen,code);
    assert.ok(resolved.archetype.provisional);
    assert.equal(resolved.showMatches,false);
    assert.ok(resolved.allScored.every(m=>m.totalPct === 0));
  }
  for (const reason of ["lowInterest","insufficient","oneSide","similar"]) {
    const r = analyzeStudent(data,explorationSample(reason),"RIA");
    assert.deepEqual(r.archetype.options,[]);
    assert.equal(r.showMatches,false);
  }
});

test("the reconstruction is independent of language, stage, style and mirrored positions", () => {
  const q = fixtures.replay(fixtures.cases.find(c=>c.id==="mixed")).quiz;
  for(const form of ["s45","university","adult"]) {
    for (const mirror of [true,false]) {
      const r = analyzeStudent(data,{...q,form,mirror,sliders:{...q.sliders,fastAcademic:85},skillFocus:["digital"]});
      assert.equal(r.archetype.topCode,"RSC");
      assert.equal(r.archetype.title_tc,"可靠同行者");
      assert.equal(r.evidence.reason,"mixed");
      assert.equal(r.showMatches,false);
      assert.ok(r.allScored.every(m=>m.totalPct===0));
    }
  }
});
