import test from "node:test";
import assert from "node:assert/strict";
import { profiles } from "./interestNames.ts";
import { characterReading, portraitContrasts, portraitQuote } from "./characterInsights.ts";

const fields=["voice","drive","fit","blindSpot","reward","closing"];
test("nested speech stays distinct inside each character’s opening line",()=>{
  for(const {code} of profiles) {
    assert.match(portraitQuote(code,"tc"),/^「[^「」]+」$/u,code);
    assert.match(portraitQuote(code,"en"),/^“[^“”]+”$/u,code);
  }
});

for (const lang of ["tc","en"]) {
  test(lang+" · keep the focus, reverse the first pair once and contrast all three third-interest alternatives",()=>{
    for(const {code} of profiles){
      const rows=portraitContrasts(code,lang);
      assert.equal(rows.length,5);
      assert.equal(new Set(rows.map(row=>row.code)).size,5);
      assert.equal(rows[0].code,code);
      assert.equal(rows[1].code,code[1]+code[0]+code[2]);
      for (const row of rows.slice(2)) assert.equal(row.code.slice(0,2),code.slice(0,2));
      for (const row of rows){
        assert.equal(row.name,profiles.find(p=>p.code===row.code).title[lang]);
        assert.equal(row.portrait,characterReading(row.code,lang).portrait);
      }
    }
  });
  test(lang+" · each of the 120 characters has its own voice, motivation, conditions, blind spot, reward and closing line",()=>{
    for(const [i,key] of fields.entries()){
      const seen=new Set();
      for(const {code} of profiles) {
        const s=characterReading(code,lang).portrait?.[key];
        assert.ok(s && s.trim()===s,code+" missing "+key);
        assert.ok(s.length>=(lang==="tc"?[6,50,35,34,7,10]:[12,110,80,72,14,22])[i],code+" short "+key);
        if(key==="voice") assert.match(s,lang==="tc"?/我/:/\bI\b|\bmy\b|\bme\b/i,code);
        assert.doesNotMatch(s,/你天生|注定|you were born|guaranteed|always fail|your personality/i);
        assert.equal(seen.has(s),false,code+" duplicates "+key);
        seen.add(s);
      }
      assert.equal(seen.size,120);
    }
  });
}
