import test from "node:test";
import assert from "node:assert/strict";
import fontkit from "@pdf-lib/fontkit";
import { readFileSync } from "node:fs";
import * as names from "./interestNames.ts";
import { onetCode } from "../data/onetCode.ts";
import { findCareers, relatedCareers } from "./hollandSearch.ts";
import { analyzeStudent, createDefaultQuizInput, getActiveQuizItems } from "./aiEngine.ts";
import { reportComparisons } from "./interestComparison.ts";

const data = JSON.parse(readFileSync(new URL("../data/careers_oss.json", import.meta.url)));
const letters = [..."RIASEC"];
const swap = code => code[1]+code[0]+code.slice(2);

test("the print font covers category and character text in both languages",()=>{
  const font=fontkit.create(readFileSync(new URL("../assets/fonts/report-hk.ttf",import.meta.url)));
  const covered=new Set(font.characterSet);
  for (const {code,category,title,summary,third,question,motif} of names.profiles) {
    const copy=JSON.stringify([category,title,summary,third,question,motif]);
    const missing=[...new Set([...copy].filter(k=>!covered.has(k.codePointAt(0))))];
    assert.deepEqual(missing,[],code+" missing "+missing.join(""));
  }
});

test("six leading interests each have five ordered categories with four original portraits", () => {
  assert.equal(names.categories.length, 30);
  for (const a of letters) {
    const categories = names.categories.filter(g=>g.key[0]===a);
    assert.deepEqual(categories.map(g=>g.key[1]).sort(), letters.filter(k=>k!==a).sort());
    for (const category of categories) {
      const members = names.profiles.filter(p=>p.category===category);
      assert.deepEqual(members.map(p=>p.code).sort(),
        letters.filter(k=>!category.key.includes(k)).map(k=>category.key+k).sort());
      for (const p of members) {
        const reverse = names.interestName(swap(p.code));
        assert.notEqual(reverse.category,p.category);
        assert.equal(reverse.series,p.series);
        assert.notEqual(reverse.character,p.character);
      }
    }
  }
  for (const lang of ["tc","en"]) {
    for (const key of ["name","focus","tagline"]) {
      const values = names.categories.map(g=>g[key][lang]);
      assert.equal(new Set(values).size,30);
      assert.ok(values.every(v=>v.trim()===v && v.length>2));
      if (key==="name") assert.ok(names.profiles.every(p=>!values.includes(p.title[lang])));
    }
    const descriptions = names.profiles.map(p=>p.summary[lang]);
    assert.equal(new Set(descriptions).size,120);
    assert.ok(descriptions.every(s=>s.length<=(lang==="en"?115:46)));
  }
  assert.equal(names.interestName("AER").category.name.tc,"創意推動者");
  assert.equal(names.interestName("EAR").category.name.tc,"創意領軍者");
});

test("the directory accepts a leading code, an ordered pair, a full code and bilingual category names",()=>{
  for(const q of ["AE","a-e","ＡＥ","A · E","創意推動者","Creative Catalyst"]) {
    assert.deepEqual(names.directoryMatches(q).map(p=>p.code).sort(),["AEC","AEI","AER","AES"],q);
  }
  assert.equal(names.directoryMatches("E").length,20);
  assert.deepEqual(names.directoryMatches("AER").map(p=>p.code),["AER"]);
  assert.equal(names.directoryMatches("AE","E").length,0);
  assert.equal(names.directoryMatches("","all","EA").length,4);
  assert.equal(names.directoryMatches("實幹先行者","E","EA")[0].code,"EAR");
});

test("all 1,200 character slots prioritise the published first letter, then the ordered pair, with exact codes first",()=>{
  const hands = new Set();
  for (const {code} of names.profiles) {
    const [a,b]=code;
    const pair = a+b;
    const list = relatedCareers(data.cards,code);
    const jobs = list.map(h=>h.card);
    assert.equal(jobs.length,10);
    assert.equal(new Set(jobs.map(j=>j.soc)).size,10,code);
    const codes = jobs.map(onetCode);
    assert.ok(codes.every(k=>k[0]===a),code+" "+codes);
    const available = data.cards.map(onetCode).filter(k=>k.startsWith(pair)).length;
    assert.equal(codes.filter(k=>k.startsWith(pair)).length,Math.min(10,available));
    const tier = k => k===code?0:k.startsWith(pair)?1:k.includes(b)?2:3;
    assert.deepEqual(codes.map(tier),codes.map(tier).sort(),code);
    assert.deepEqual(jobs.map(j=>j.id),findCareers(data,code).hits.slice(0,10).map(h=>h.card.id));
    const reversed = relatedCareers(data.cards,swap(code));
    assert.ok(reversed.every(h=>!jobs.includes(h.card)));
    hands.add(jobs.map(j=>j.id).join(","));
  }
  assert.equal(hands.size,120);
});

test("an A/E tie preserves both categories, and neither portrait changes the 923 personal percentages",()=>{
  const quiz=createDefaultQuizInput("ratings");
  const points={A:5,E:5,R:4,I:3,S:2,C:1};
  quiz.riasecAnswers=Object.fromEntries(getActiveQuizItems("ratings").map(q=>[q.id,points[q.dim]]));
  const result=analyzeStudent(data,quiz);
  assert.deepEqual(result.archetype.options.slice().sort(),["AER","EAR"]);
  assert.equal(result.archetype.tagline,undefined);
  const comparison=r=>reportComparisons(r).all.map(m=>[m.card.id,m.rank,m.percent]);
  const original=comparison(result);
  assert.equal(original.length,923);
  for(const code of ["AER","EAR"]){
    const chosen=analyzeStudent(data,quiz,code);
    assert.equal(chosen.archetype.chosen,code);
    assert.equal(chosen.archetype.tagline,names.interestName(code).category.tagline);
    assert.deepEqual(comparison(chosen),original);
  }
});
