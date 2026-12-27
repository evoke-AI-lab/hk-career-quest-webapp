import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { analyzeStudent } from "../engine/aiEngine.ts";
import { openProfileCopy, provisionalCopy } from "./profileMessage.ts";
import { explorationSample } from "./explorationSample.ts";

const data = JSON.parse(readFileSync(new URL("../data/careers_oss.json",import.meta.url)));
const causes = {
  oneSide: [/同一邊/, /same side/i],
  insufficient: [/足夠/, /enough/i],
  similar: [/接近/, /similar|close/i],
  lowInterest: [/暖身/, /warm-up/i]
};

for (const [reason, words] of Object.entries(causes)) {
  test("the story and report explain a missing character for " + reason, () => {
    const quiz = explorationSample(reason);
    const result = analyzeStudent(data, quiz);
    assert.equal(result.evidence.reason, reason);
    assert.equal(result.validity.status, "flat");
    assert.equal(result.showMatches, false);
    assert.deepEqual(result.archetype.options, []);
    for (const [index, lang] of ["tc", "en"].entries()) {
      const copy = openProfileCopy(result, lang);
      assert.match(copy.title, index ? /no character match/i : /未.*角色/);
      assert.match(copy.reason, words[index]);
      assert.match(copy.explanation, words[index]);
      assert.match(copy.explanation, index ? /three/i : /三/);
      assert.ok(copy.tip.length > 10);
      assert.doesNotMatch(Object.values(copy).join(" "), /\d+%|undefined|NaN/);
    }
  });
}

test("varied answers explain why RSC and its interest similarities are tentative", () => {
  const result = analyzeStudent(data, explorationSample("varied"));
  assert.equal(result.evidence.reason, "mixed");
  assert.equal(result.validity.status, "provisional");
  assert.equal(result.showMatches, false);
  for (const lang of ["en", "tc"]) {
    const copy = provisionalCopy(result,lang);
    assert.match(copy.label, /provisional|暫定/i);
    assert.match(copy.reason, /情境|situation/i);
    assert.match(copy.summary, /RSC/);
    assert.match(copy.tip, /相似度排名暫供參考|similarity ranking is tentative/i);
    assert.doesNotMatch(Object.values(copy).join(" "), /\d+%|undefined|NaN/);
  }
});

test("broad enthusiasm and unknown demo links are handled separately", () => {
  const quiz = explorationSample("similar");
  for (const k in quiz.riasecAnswers) quiz.riasecAnswers[k] = 4;
  const enthusiastic = analyzeStudent(data, quiz);
  assert.match(openProfileCopy(enthusiastic,"tc").reason, /很多活動/);
  assert.match(openProfileCopy(enthusiastic,"en").reason, /many activities/i);
  assert.equal(explorationSample("unknown"), null);
  assert.equal(explorationSample("constructor"), null);
});
