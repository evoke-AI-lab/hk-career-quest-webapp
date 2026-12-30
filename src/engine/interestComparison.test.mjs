import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import fixtures from "../../scripts/education/characterCases.cjs";
import { explorationSample } from "../utils/explorationSample.ts";
import { analyzeStudent, DEMO_PRESETS, RIASEC_KEYS as keys } from "./aiEngine.ts";
import { compareInterests, reportComparisons, patternHighlights } from "./interestComparison.ts";
import { createDefaultQuizInput } from "./quizDefaults.ts";
import { journeyFor } from "./quizJourney.ts";
import { interestScale, onetCode } from "../data/onetCode.ts";

const data = JSON.parse(readFileSync(new URL("../data/careers_oss.json", import.meta.url)));
const varying = () => analyzeStudent(data, explorationSample("varied"));
const fromList = values => Object.fromEntries(keys.map((key, i) => [key, values[i]]));

test("the same AIS character can give different job ranks because the six scores differ",()=>{
  for(const [last,writer,designer,gap] of [[3,[1,65],[49,43],"C"],[50,[1,76],[30,49],"I"]]) {
    const q=createDefaultQuizInput("ratings");
    for(const item of journeyFor(q).questions) {
      q.riasecAnswers[item.id]=({R:1,I:5,A:6,S:4,E:3,C:last===50 ? 3 : Number(item.id==="rate-C1")})[item.dim];
    }
    const result=analyzeStudent(data,q);
    assert.equal(result.archetype.topCode,"AIS");
    assert.deepEqual(result.studentRiasec,fromList([17,83,100,67,50,last]));
    const matches=reportComparisons(result);
    for(const [slug,code,pair] of [["poets_lyricists_creative_writers","AI",writer],["graphic_designer","AC",designer]]) {
      const {card,rank,percent}=matches.bySlug.get(slug);
      assert.equal(onetCode(card),code);
      assert.deepEqual([rank,percent],pair);
    }
    const {card}=matches.bySlug.get("graphic_designer");
    assert.deepEqual(patternHighlights(result.studentRiasec,card.riasec),
      {shared:["A"],difference:gap,higher:last===3?"career":"student"});
  }
});

test("explaining two patterns respects tied leaders, flat inputs and proportional scales",()=>{
  const a=fromList([70,70,60,50,40,30]);
  assert.deepEqual(patternHighlights(a,fromList([7,7,6,5,4,3])),{shared:["R","I"]});
  assert.equal(patternHighlights(a,fromList([7,7,7,7,7,7])),null);
  assert.equal(patternHighlights(fromList(keys.map(()=>50)),fromList([1,2,3,4,5,6])),null);
  assert.deepEqual(patternHighlights(a,fromList([1,2,3,4,5,6])).shared,[]);
});

test("O*NET high points can have one, two or three letters, independent of the study deck's top three", () => {
  const counts = [0,0,0,0];
  for (const card of data.cards) {
    const code = onetCode(card);
    assert.match(code, /^[RIASEC]{1,3}$/);
    assert.equal(new Set(code).size, code.length);
    assert.ok(card.riasec_top3.startsWith(code));
    counts[code.length]++;
  }
  assert.deepEqual(counts,[0,20,413,490]);
  for (const [id,code] of [[777,"RC"],[240,"IR"],[46,"AR"],[1,"SI"],[29,"RCE"]]) {
    assert.equal(onetCode(data.cards.find(c=>c.id===id)),code);
  }
});

test("comparison excludes flat and invalid inputs, preserves shape across scales and respects reversal", () => {
  const a = fromList([90,80,60,50,40,20]);
  assert.equal(compareInterests(a,fromList([6.5,6,5,4.5,4,3])).percent,100);
  assert.equal(compareInterests(a,fromList([1.5,2,3,3.5,4,5])).percent,0);
  for (const bad of [{},{...a,A:NaN},{...a,R:101},fromList(keys.map(()=>50))]) {
    assert.equal(compareInterests(bad,fromList([7,5,4,3,2,1])),null);
  }
  for (const bad of [[7,6,5,4,3,0],[8,2,3,4,5,6],[3,3,3,3,3,3],[5,4,3,2,1]]) {
    assert.equal(compareInterests(a,fromList(bad)),null);
  }
});

test("the RSC example orders similarities while keeping career recommendations tentative", () => {
  const r = varying();
  const report = reportComparisons(r);
  assert.equal(r.showMatches,false);
  assert.deepEqual(keys.map(k=>r.studentRiasec[k]),[72,45,36,55,42,51]);
  assert.equal(report.all.length,923);
  assert.equal(report.picks.length,6);
  assert.deepEqual(report.picks,report.all.slice(0,6));
  assert.ok(report.all.every(m=>m.tentative && m.rank>=1));
  for (const [id,pct] of [[546,91],[777,66],[240,44],[46,17],[1,44],[6,52]]) {
    assert.equal(report.all.find(m=>m.card.id===id).percent,pct);
  }
  assert.equal(r.allScored[0].card.id,777);
  assert.ok(r.allScored.every(m=>m.totalPct===0));
});

// Independent geometry check. The distance between two centred unit vectors ranges from 0 to 2.
function unit(profile) {
  const v = keys.map(k=>profile[k]);
  const centred = v.map(x=>x-v.reduce((a,b)=>a+b)/6);
  return centred.map(x=>x/Math.hypot(...centred));
}
for (const c of fixtures.cases) {
  test("career comparison · "+c.id, () => {
    const {quiz}=fixtures.replay(c);
    const r=analyzeStudent(data,quiz);
    const {all,picks}=reportComparisons(r);
    if (c.reason && c.id!=="mixed") {
      assert.deepEqual([all,picks],[[],[]]);
      return;
    }
    assert.equal(picks.length,6);
    assert.equal(all.length,923);
    assert.equal(new Set(all.map(m=>m.card.soc)).size,923);
    const student=unit(r.studentRiasec);
    let rank=0;
    for (const [i,m] of all.entries()) {
      const reference=unit(m.card.riasec);
      const distance=Math.hypot(...student.map((v,j)=>v-reference[j]));
      assert.equal(m.percent,Math.round(100*(1-distance/2)),m.card.soc);
      if (i) assert.ok(m.percent<=all[i-1].percent);
      if (!i || m.percent!==all[i-1].percent) rank=i+1;
      assert.equal(m.rank,rank);
      assert.equal(m.tentative,r.archetype.provisional);
    }
    assert.deepEqual(picks,all.slice(0,6));
  });
}

test("incomplete, uniformly low, one-sided or flat answers do not manufacture percentages",()=>{
  for (const key of ["lowInterest","oneSide","similar","insufficient"]) {
    assert.deepEqual(reportComparisons(analyzeStudent(data,explorationSample(key))).picks,[],key);
  }
});

test("optional context cannot alter a six-interest percentage or its place in the report", () => {
  const quiz = explorationSample("nearby");
  const compare = q => reportComparisons(analyzeStudent(data,q)).all.map(m=>[m.card.id,m.percent,m.rank]);
  const expected = compare(quiz);
  assert.equal(expected.length,923);
  const sliders = {handsDigital:15,soloPeople:85,structCreative:15,fastAcademic:85};
  for (const extra of [
    {sliders, answeredPreferences:Object.keys(sliders)},
    {form:"s6",electives:[data.electives[0].id],strengthTraits:["E","I"]},
    {form:"adult",skillFocus:["people","analysis"]},
  ]) assert.deepEqual(compare({...quiz,...extra}),expected);
});

test("every job chart uses the same endpoints and midpoint for the O*NET 1–7 scale", () => {
  assert.deepEqual([1, 4, 7].map(interestScale), [0, 50, 100]);
  assert.ok(Math.abs(interestScale(6.29) - 88.166666667) < 1e-8);
});

test("the library, saved cards and detail views share the report percentage for every occupation", async () => {
  const { compareByOrder } = await import("./listOrder.ts");
  const { individualItems } = await import("./individualRatings.ts");
  const { createDefaultQuizInput } = await import("./aiEngine.ts");
  const input = createDefaultQuizInput("ratings");
  const values = {R:1,I:4,A:3,S:2,E:1,C:0};
  input.riasecAnswers = Object.fromEntries(individualItems.map(q=>[q.id,values[q.dim]]));
  const result = analyzeStudent(data,input);
  const scores = reportComparisons(result);
  assert.equal(scores.bySlug.size,923);
  const reference = unit(result.studentRiasec);
  for (const card of data.cards) {
    const job = unit(card.riasec);
    const distance = Math.hypot(...job.map((v,i)=>v-reference[i]));
    const match = scores.bySlug.get(card.slug);
    assert.equal(match.percent,Math.round(100*(1-distance/2)),card.soc);
  }
  const hits = data.cards.map(card=>({card,score:1})).reverse();
  assert.deepEqual([...hits].sort(compareByOrder("similarity","",scores)).map(h=>h.card.slug),scores.all.map(m=>m.card.slug));
  const tentative = reportComparisons(varying());
  assert.deepEqual([...hits].sort(compareByOrder("similarity","",tentative)).map(h=>h.card.slug),tentative.all.map(m=>m.card.slug));
  const first = hits.find(h=>h.card.slug===scores.all.at(-1).card.slug);
  first.score=4;
  assert.equal([...hits].sort(compareByOrder("similarity","find",scores))[0],first);
  for(const context of [undefined, reportComparisons(analyzeStudent(data,explorationSample("insufficient")))]) {
    assert.equal([...hits].sort(compareByOrder("similarity","",context))[0].card.id,1);
  }
});

for (const [kind,quiz] of [["ordinary",DEMO_PRESETS.creative],["provisional",explorationSample("mixed")]]) {
  test(kind+" picture comparison ties show all percentages before making a character choice",()=>{
    const result = analyzeStudent(data,quiz);
    assert.ok(result.archetype.options.length > 1);
    assert.equal(result.showMatches,false);
    const before = reportComparisons(result).all;
    assert.equal(before.length,923);
    const withoutPortrait = {...result,archetype:{...result.archetype,options:[]}};
    assert.deepEqual(reportComparisons(withoutPortrait).all,before);
    assert.equal(new Set(before.map(m=>m.card.slug)).size,923);
    let rank = 0;
    for (const [i,match] of before.entries()) {
      if (i) assert.ok(match.percent <= before[i-1].percent);
      if (!i || match.percent !== before[i-1].percent) rank=i+1;
      assert.equal(match.rank,rank);
      assert.equal(match.tentative,kind==="provisional");
      const a=unit(result.studentRiasec), b=unit(match.card.riasec);
      assert.equal(match.percent,Math.round(100*(1-Math.hypot(...a.map((x,j)=>x-b[j]))/2)));
    }
    for (const code of result.archetype.options) {
      const picked = analyzeStudent(data,quiz,code);
      assert.equal(picked.archetype.chosen,code);
      assert.deepEqual(reportComparisons(picked).all,before);
    }
  });
}
