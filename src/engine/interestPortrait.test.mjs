import test from "node:test";
import assert from "node:assert/strict";
import { profiles } from "./interestNames.ts";
import { characterReading } from "./characterInsights.ts";
import { playbooks } from "./characterPlaybooks.copy.ts";

const sceneProps = /海報|銀幕|放映|義工|零件|主題圖案|單車|車輪|摺紙|輪胎|poster|film night|screening|volunteer|wheel|folding|origami|open day/i;
for (const lang of ["tc","en"]) {
  test(lang+" · a portrait describes interests, working conditions and trade-offs without assigning a case",()=>{
    const themes=new Set(), settings=new Set();
    for (const {code,summary} of profiles) {
      const r=characterReading(code,lang);
      const guide=playbooks[code][lang];
      assert.doesNotMatch([summary[lang],r.question,...r.parts.map(p=>p.action),...Object.values(guide)].join(" "),sceneProps,code);
      assert.ok(r.environment?.length>12,code);
      assert.ok(r.reverse?.length>=(lang==="tc"?8:18),code);
      assert.ok(r.driver?.length>=5,code);
      assert.equal(r.headline,guide.title);
      assert.notEqual(r.environment,r.reverse);
      assert.equal(r.reverse,characterReading(code[1]+code[0]+code[2],lang).driver);
      assert.doesNotMatch(JSON.stringify(r),/you must|your personality|你注定|你天生|你一定|最適合你的職業/i);
      themes.add(r.headline);
      settings.add(r.environment);
    }
    assert.equal(themes.size,120);
    assert.equal(settings.size,120);
  });
}
test("the two orders and the third interest change the interpretation of practical work",()=>{
  const ris=characterReading("RIS","en"), irs=characterReading("IRS","en"), ric=characterReading("RIC","en");
  assert.notEqual(ris.driver,irs.driver);
  assert.notEqual(ris.driver,ric.driver);
  assert.match(ris.third,/user|people|someone|learn|help|support/i);
  assert.match(ric.third,/record|repeat|reliable|consisten|standards/i);
  assert.notEqual(ris.question,ric.question);
  assert.notEqual(ris.question,irs.question);
});

test("a ranked interest at or below 50 stays a question, even in first place",async()=>{
  const {focusLine}=await import("./characterInsights.ts");
  for(const lang of ["tc","en"]) for(const {code} of profiles){
    for(const {action} of characterReading(code,lang).parts) {
      for (const score of [0,43,50]){
        const prompt=focusLine(action,score,lang);
        assert.match(prompt,lang==="tc"?/嗎？$/:/^Would you enjoy [a-z]+ing .*\?$/);
        assert.ok(prompt.toLowerCase().includes(action.toLowerCase()));
      }
      assert.equal(focusLine(action,51,lang),action);
      assert.equal(focusLine(action,undefined,lang),action);
    }
  }
});

test("the same letters in different positions express different interests",()=>{
  // Keep a small editorial regression set for the profiles that used to
  // share the same advice. Verify the actions as well as the code shown.
  const examples={
    RIA:[[/親手/,/有效/,/設計/],[/making/i,/testing/i,/designing/i]],
    RIS:[[/親手/,/原因/,/幫助/],[/solving/i,/investigating/i,/helping/i]],
    IRA:[[/解釋/,/動手/,/構思/],[/investigating/i,/first-hand/i,/inventing/i]],
    ARI:[[/創作/,/親手/,/研究/],[/creating/i,/making/i,/investigating/i]],
    AES:[[/創作/,/爭取/,/鼓勵/],[/creating/i,/winning support/i,/helping/i]],
    EAS:[[/號召/,/構思/,/鼓勵/],[/mobilising/i,/imagining/i,/helping/i]],
  };
  for(const [code,[tc,en]] of Object.entries(examples)){
    for(const lang of ["tc","en"]){
      const {parts}=characterReading(code,lang);
      assert.equal(parts.map(p=>p.key).join(""),code);
      parts.forEach(({action},i)=>assert.match(action,(lang==="tc"?tc:en)[i],code+" "+lang));
    }
  }
});
