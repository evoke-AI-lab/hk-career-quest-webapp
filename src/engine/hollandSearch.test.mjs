import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {profiles} from "./interestNames.ts";
import {onetCode} from "../data/onetCode.ts";
import {findCareers,parseHolland,relatedCareers} from "./hollandSearch.ts";
const data=JSON.parse(readFileSync(new URL("../data/careers_oss.json",import.meta.url)));
const slugs=hits=>hits.map(h=>h.card.slug);

test("Holland codes tolerate case, wide letters and explicit exclusions without consuming job titles or IDs",()=>{
  for(const s of ["ARE","are","ＡＲＥ","A R E","a-r-e","A·R·E"]) assert.equal(parseHolland(s)?.code,"ARE",s);
  for(const s of ["音樂","software engineer","A&E nurse","CARE","123","RIASEC","19-3092.00","RAA"]) assert.equal(parseHolland(s),null,s);
  for(const s of ["R -A","r without a","R 不含 A","R 排除 A"]) assert.deepEqual(parseHolland(s),{code:"R",exclude:"A"});
  assert.deepEqual(parseHolland("-C"),{code:"",exclude:"C"});
  assert.equal(findCareers(data,"546").hits[0].card.id,546);
  assert.equal(findCareers(data,"").hits.length,923);
});
test("the three ARE occupations lead both the directory and a code lookup",()=>{
  const hits=findCareers(data,"are").hits;
  assert.deepEqual(hits.filter(h=>h.exact).map(h=>h.card.id).sort((a,b)=>a-b),[48,373,589]);
  assert.ok(hits.slice(0,3).every(h=>h.exact));
  assert.ok(hits.slice(3).every(h=>!h.exact));
  assert.deepEqual(slugs(relatedCareers(data.cards,"ARE")),slugs(hits.slice(0,10)));
  assert.notDeepEqual(slugs(hits.slice(0,10)),slugs(relatedCareers(data.cards,"EAR")));
});
test("all 120 characters have 10 distinct related jobs, exact official codes first and input order immaterial",()=>{
  for(const {code} of profiles){
    const hits=relatedCareers(data.cards,code);
    assert.equal(new Set(slugs(hits)).size,10,code);
    assert.deepEqual(slugs(hits),slugs(relatedCareers([...data.cards].reverse(),code)));
    const exact=Math.min(10,data.cards.filter(c=>onetCode(c)===code).length);
    hits.forEach(({card},i)=>{
      assert.equal(onetCode(card)===code,i<exact,code);
      assert.ok([...code].some(k=>onetCode(card).includes(k)));
    });
  }
});
test("strict include and exclude scan every official position, never add a padded letter",()=>{
  const all=data.cards;
  for(const inc of ["R","AI","S","ES","C","I",""]){
    const exc=inc.includes("I")?"C":"IE";
    const keep=c=>[...inc].every(k=>onetCode(c).includes(k))&&![...exc].some(k=>onetCode(c).includes(k));
    const result=findCareers(data,"",{include:inc,exclude:exc});
    assert.deepEqual(slugs(result.hits),all.filter(keep).map(c=>c.slug));
  }
  const hits=findCareers(data,"r -a").hits;
  assert.equal(hits.length,all.filter(c=>onetCode(c).includes("R")&&!onetCode(c).includes("A")).length);
  assert.ok(hits.every(({card})=>onetCode(card).includes("R")&&!onetCode(card).includes("A")));
  assert.equal(findCareers(data,"ARE",{include:"R",exclude:"R"}).hits.length,0);
  assert.equal(findCareers(data,"048",{include:"R",exclude:"E"}).hits.length,0);
  assert.ok(findCareers(data,"AR").hits[0].exact);
});
