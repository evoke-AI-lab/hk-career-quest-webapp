// Reproducible, synthetic quiz examples for verify_interest_profiles.py.
import { readFileSync } from "node:fs";
import { analyzeStudent } from "../../src/engine/aiEngine.ts";
import { reportComparisons } from "../../src/engine/interestComparison.ts";
import fixtures from "../education/characterCases.cjs";
const data = JSON.parse(readFileSync(new URL("../../src/data/careers_oss.json", import.meta.url)));
const results = {};
for (const c of fixtures.cases) {
  const {quiz} = fixtures.replay(c);
  const r = analyzeStudent(data,quiz);
  const {all} = reportComparisons(r);
  if (all.length) results[c.id] = {
    scores: r.studentRiasec, percent: Object.fromEntries(all.map(m=>[m.card.soc,m.percent]))
  };
}
process.stdout.write(JSON.stringify(results));
