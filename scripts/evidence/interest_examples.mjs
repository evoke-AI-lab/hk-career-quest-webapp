// Reproducible, synthetic quiz examples for verify_interest_profiles.py.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { analyzeStudent, DEMO_PRESETS } from "../../src/engine/aiEngine.ts";
import { reportComparisons } from "../../src/engine/interestComparison.ts";
import { explorationSample } from "../../src/utils/explorationSample.ts";
import fixtures from "../education/characterCases.cjs";
const data = JSON.parse(readFileSync(new URL("../../src/data/careers_oss.json", import.meta.url)));
const results = {};
function record(id,quiz,expected) {
  const r = analyzeStudent(data,quiz);
  const {all} = reportComparisons(r);
  assert.equal(all.length, expected ? data.cards.length : 0,id);
  if (all.length) results[id] = {
    scores: r.studentRiasec, percent: Object.fromEntries(all.map(m=>[m.card.soc,m.percent]))
  };
}
for (const c of fixtures.cases) {
  record(c.id,fixtures.replay(c).quiz,!!c.name);
}
record("pending-creative",DEMO_PRESETS.creative,true);
record("pending-mixed",explorationSample("mixed"),true);
for (const name of ["tech","creative","applied","healthNoBlood"]) {
  record("individual-"+name,{...DEMO_PRESETS[name],mode:"ratings",form:"adult"},true);
}
process.stdout.write(JSON.stringify(results));
