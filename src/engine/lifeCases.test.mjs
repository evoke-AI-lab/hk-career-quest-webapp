import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import fontkit from "@pdf-lib/fontkit";
import { profiles } from "./interestNames.ts";
const topics = ["study","hobby","search","work"];

for (const lang of ["tc","en"]) {
  const end = lang === "tc" ? /？$/ : /\?$/;
  test(lang+" · the opening explains the interests before inviting reflection", () => {
    for (const p of profiles) {
      assert.doesNotMatch(p.summary[lang], /[?？]|你是|你天生|you (are|always|must)\b/i, p.code);
      assert.match(p.summary[lang], lang==="tc" ? /。$/ : /\.$/, p.code);
    }
  });

  test(lang+" · all 120 codes have their own four choices and questions without a preset occupation", async () => {
    const { lifeCases } = await import("./lifeCases.copy.ts");
    assert.deepEqual(Object.keys(lifeCases).sort(), profiles.map(p=>p.code).sort());
    const questions = new Set(), actions = new Set();
    for (const {code} of profiles) {
      const row = lifeCases[code];
      assert.deepEqual(Object.keys(row),topics,code);
      for (const topic of topics) {
        assert.equal(row[topic][lang].length,2,code+" "+topic);
        const [criteria,question] = row[topic][lang];
        assert.equal(criteria.length,3,code+" "+topic+" needs three interest-specific decisions");
        assert.equal(new Set(criteria).size,3);
        for(const criterion of criteria) assert.ok(criterion.trim()===criterion && criterion.length>=4,criterion);
        const action=criteria.join(" ");
        assert.match(question,end,code+" "+topic);
        assert.equal(question.match(/[？?]/g).length,1);
        assert.doesNotMatch(action,/[？?]/);
        assert.doesNotMatch(action+question,/聚會|義工|主題圖案|車輪|單車|放映|海報|volunteer|wheel|poster|screening|film night/i,code);
        for (const other of profiles.filter(p=>p.code.startsWith(code.slice(0,2))&&p.code!==code)) {
          const [sameAdvice,differentQuestion]=lifeCases[other.code][topic][lang];
          assert.notEqual(action,sameAdvice.join(" "),code+" and "+other.code+" share "+topic+" advice");
          assert.notEqual(question,differentQuestion);
        }
        assert.ok(question.length <= (lang==="tc" ? 52 : 114), question);
        assert.ok(action.length <= (lang==="tc" ? 75 : 185), action);
        for (const s of [question,action]) {
          assert.ok(s.trim()===s && s.length>6, code+" "+topic);
          assert.match(s,lang==="tc" ? /[一-龥]/ : /^[^一-龥]+$/);
          assert.doesNotMatch(s,/你天生|你就是|你一定|你總是|你適合|你屬於|you are (?:an? |naturally)|you always|your personality/i);
        }
        questions.add(question);
        actions.add(action);
      }
    }
    assert.equal(questions.size,480);
    assert.equal(actions.size,120*4);
  });
}

test("the independent library supplies sources, applications and limits in both languages", async () => {
  const { references } = await import("./references.copy.ts");
  const { researchLinks } = await import("./interestReflection.ts");
  const { reading } = await import("./characterInsights.ts");
  const { developmentSources } = await import("./development.ts");
  for (const {href} of [...researchLinks,...developmentSources,...reading]) {
    assert.ok(references.some(r=>r.url===href),href+" must be in the library");
  }
  assert.equal(new Set(references.map(r=>r.url)).size,references.length);
  assert.equal(new Set(references.map(r=>r.id)).size,references.length);
  for (const topic of ["method",...topics]) {
    const entries = references.filter(r=>r.topic===topic);
    assert.ok(entries.length>=2,topic);
    for (const entry of entries) {
      assert.ok(entry.title && entry.venue);
      assert.equal(new URL(entry.url).protocol,"https:");
      for (const lang of ["tc","en"]) {
        assert.match(entry.question[lang],lang==="tc"?/？$/:/\?$/);
        for (const field of ["finding","use","limit"]) {
          assert.ok(entry[field][lang].length>6,entry.url+" "+field);
        }
      }
    }
  }
});

test("the downloadable report can print every career guidance prompt", async () => {
  const { lifeCases, openCases } = await import("./lifeCases.copy.ts");
  const { references } = await import("./references.copy.ts");
  const font = fontkit.create(readFileSync(new URL("../assets/fonts/report-hk.ttf",import.meta.url)));
  const chars = new Set(font.characterSet);
  const missing = [...new Set([...JSON.stringify([lifeCases,openCases,references])].filter(c=>!chars.has(c.codePointAt(0))))];
  assert.deepEqual(missing,[]);
});
