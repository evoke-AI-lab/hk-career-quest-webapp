import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { analyzeStudent, getActiveQuizItems, createDefaultQuizInput, RIASEC_KEYS as keys, DEMO_PRESETS } from "./aiEngine.ts";
import { journeyFor, activityPictures } from "./quizJourney.ts";
import { reportComparisons } from "./interestComparison.ts";
import { onetCode } from "../data/onetCode.ts";
import { entryFormat } from "../utils/entry.ts";
import { buildCareerContext } from "./careerContext.ts";
import { replay } from "../../scripts/education/characterCases.cjs";
import { individualProfile, rated, ratingScale } from "./individualRatings.ts";

const data = JSON.parse(readFileSync(new URL("../data/careers_oss.json", import.meta.url)));
const items = getActiveQuizItems("ratings");
function pattern(rating) {
  const quiz = createDefaultQuizInput("ratings");
  quiz.riasecAnswers = Object.fromEntries(items.map(q=>[q.id, rating(q.dim,q)]));
  return quiz;
}
const example = () => pattern(k=>({R:0,I:6,A:5,S:3,E:2,C:1})[k]);
const assess = q => analyzeStudent(data,q);
const compare = q => reportComparisons(assess(q)).all.map(m=>[m.card.id,m.percent,m.rank]);

test("seven labelled levels run from dislike through a neutral fourth to like, independent of warm-ups",()=>{
  assert.deepEqual(ratingScale.map(s=>s.tc),["很不喜歡","不喜歡","有點不喜歡","一般","有點喜歡","喜歡","很喜歡"]);
  assert.deepEqual(ratingScale.map(s=>s.en),["Dislike a lot","Dislike","Slightly dislike","Neutral","Slightly like","Like","Like a lot"]);
  const empty={cards:[],electives:[]};
  for (let v=0;v<7;v++){
    assert.ok(rated(v));
    const result=analyzeStudent(empty,pattern(()=>v));
    assert.equal(result.maxRawScale,30);
    for (const trait of result.traitBreakdown) {
      assert.equal(trait.rawScore,v*5);
      assert.equal(trait.maxRaw,30);
      assert.equal(trait.pct,[0,17,33,50,67,83,100][v]);
      assert.equal(trait.driversEn.length,v>3?5:0);
      assert.equal(trait.driversTc.length,v>3?5:0);
    }
    assert.equal(result.archetype.options.length,0);
  }
});

test("all 31 distinct scores per interest and all 25 after one skip use only answered items",()=>{
  for(const count of [4,5]){
    const values=new Set();
    for(let sum=0;sum<=6*count;sum++){
      const q=pattern((k,item)=>{
        if(k!=="I")return k==="R"?6:0;
        const index=Number(item.id.at(-1))-1;
        return index===count ? -1 : Math.max(0,Math.min(6,sum-6*index));
      });
      const result=analyzeStudent({cards:[],electives:[]},q);
      assert.deepEqual(result.individual.areas.I,{sum,count});
      assert.equal(result.studentRiasec.I,Math.round(100*sum/(6*count)));
      const t=result.traitBreakdown.find(x=>x.key==="I");
      assert.equal(t.rawScore,sum);
      assert.equal(t.maxRaw,6*count);
      values.add(t.pct);
    }
    assert.equal(values.size,6*count+1);
  }
});

test("the bilingual worked example distinguishes a rating of 2, a skip and a neutral 4",()=>{
  // The learner sees levels 1–7. Internally each answered level starts at zero.
  for(const [last,expected] of [[2,63],[null,75],[4,70]]){
    const levels=[7,6,5,4,last];
    const q=pattern((dim,item)=>{
      if(dim!=="I") return dim==="R"?6:1;
      const v=levels[Number(item.id.at(-1))-1];
      return v===null ? -1 : v-1;
    });
    assert.equal(assess(q).studentRiasec.I,expected);
  }
});

test("demo answers keep the same verbal preferences as the five original labels",()=>{
  for(const {riasecAnswers:answers} of Object.values(DEMO_PRESETS)){
    for(const item of items){
      const oldLevel=answers[item.dim.toLowerCase()+item.id.at(-1)];
      const label=ratingScale[answers[item.id]].en;
      assert.equal(label,["Dislike a lot","Dislike","Neutral","Like","Like a lot"][oldLevel]);
    }
  }
});

test("a C lead and exact R/I/S tie keep all six characters until the learner distinguishes the activities",()=>{
  const quiz=pattern(k=>({C:6,R:5,I:5,S:5,A:3,E:2})[k]);
  const tied=assess(quiz);
  assert.deepEqual(tied.archetype.options.slice().sort(),["CIR","CIS","CRI","CRS","CSI","CSR"]);
  assert.equal(reportComparisons(tied).all.length,923);
  quiz.riasecAnswers["rate-I3"]=6;
  quiz.riasecAnswers["rate-S2"]=4;
  const distinct=assess(quiz);
  assert.deepEqual(distinct.studentRiasec,{R:83,I:87,A:50,S:80,E:33,C:100});
  assert.deepEqual(distinct.archetype.options,["CIR"]);
  assert.equal(reportComparisons(distinct).all.length,923);
});

test("the normalized spread check remains at 12.5 points with a neutral fourth option",()=>{
  const quiz=pattern(()=>3);
  quiz.riasecAnswers["rate-I1"]=6;
  assert.equal(individualProfile(quiz).evidence.reason,"similar");
  quiz.riasecAnswers["rate-I2"]=-1;
  assert.equal(individualProfile(quiz).evidence.reason,undefined);
  assert.equal(assess(quiz).studentRiasec.I,63);
  const low=pattern(k=>k==="I"?3:1);
  assert.equal(individualProfile(low).evidence.reason,"lowInterest");
});

test("new visitors rate activities first, while explicit pair and classic sample links stay intact",()=>{
  for(const [url,mode] of [["","ratings"],["format=pairs","hybrid"],["practice=1","hybrid"],["sample=varied","hybrid"],["sample=applied&format=ratings","ratings"],["sample=varied&format=ratings","hybrid"]])
    assert.equal(entryFormat(new URLSearchParams(url)),mode);
});

test("30 distinct original bilingual activities, equal coverage with a dedicated scene and an O*NET example per item",()=>{
  assert.equal(items.length,30);
  assert.equal(new Set(items.map(i=>i.id)).size,30);
  assert.equal(new Set(items.map(i=>activityPictures[i.id])).size,30);
  for(const lang of ["tc","en"]) assert.equal(new Set(items.map(i=>i[lang])).size,30);
  for(let i=0;i<items.length;i+=6) assert.deepEqual(items.slice(i,i+6).map(x=>x.dim).sort(),[...keys].sort());
  for (const item of items) {
    assert.match(item.tc,/[一-龥]/);
    assert.match(item.en,/[a-z]/);
    const slug=item.exampleSlug;
    assert.match(activityPictures[item.id],/^rating-\d+\/[ab]$/);
    assert.ok(existsSync(new URL("../../public/activities/"+item.art.split("/")[0]+".webp",import.meta.url)));
    assert.ok(existsSync(new URL("../../public/cards/"+slug+".webp",import.meta.url)),slug);
    assert.equal(onetCode(data.cards.find(c=>c.slug===slug))[0],item.dim,slug);
  }
});

test("individual format never routes to pairs, side checks, follow-ups or adaptive duels",()=>{
  const quiz=example();
  for(let step=1;step<=30;step++){
    const route=journeyFor({...quiz,step});
    assert.equal(route.phase,"ratings");
    assert.equal(route.index,step-1);
    assert.deepEqual(route.pairs,[]);
    assert.deepEqual(route.legacy,[]);
    assert.equal(route.pendingPairStep,null);
    assert.ok(route.sections.every(s=>s.count>0));
  }
  assert.equal(journeyFor({...quiz,step:31}).phase,"style");
  const result=assess(quiz);
  assert.equal(result.quizMode,"ratings");
  assert.equal(result.duelsCompleted,0);
  assert.equal(result.closeRunnerUp,null);
  assert.equal(result.evidence,undefined);
  assert.equal(result.archetype.topCode,"IAS");
  assert.deepEqual(result.studentRiasec,{R:0,I:100,A:83,S:50,E:33,C:17});
  assert.equal(result.individual.answered,30);
  assert.equal(result.individual.skipped,0);
  assert.equal(compare(quiz).length,923);
});

test("only the relevant five items can move each interest. No adult, work-style, strength, side or writing bonus",()=>{
  const quiz=example();
  const base=assess(quiz).studentRiasec;
  const expected=compare(quiz);
  for(const form of ["adult","university","s13","s45","s6"]){
    const changed={...quiz,form,mirror:true,pairs:DEMO_PRESETS.applied.pairs,duelAnswers:{verify_R_I:"R"},strengthTraits:["R"],
      freeText:"robots, build computers, mechanical repair",skillFocus:["quality"],sliders:{handsDigital:100,structCreative:0,soloPeople:100,fastAcademic:0}};
    assert.deepEqual(assess(changed).studentRiasec,base);
    assert.deepEqual(compare(changed),expected);
  }
  for (const item of items) {
    const q=structuredClone(quiz);
    const step=q.riasecAnswers[item.id]===6 ? -1:1;
    q.riasecAnswers[item.id]+=step;
    const sum=items.filter(i=>i.dim===item.dim).reduce((s,i)=>s+q.riasecAnswers[i.id],0);
    assert.deepEqual(assess(q).studentRiasec,{...base,[item.dim]:Math.round(sum*100/30)});
  }
});

test("a skip is missing, never neutral or a zero. Thin, flat and wholly low profiles have no percentages",()=>{
  const q=example();
  const r=items.filter(i=>i.dim==="R");
  q.riasecAnswers[r[0].id]=-1;
  q.riasecAnswers[r[1].id]=3;
  const partial=assess(q);
  assert.equal(partial.studentRiasec.R,13);
  assert.equal(partial.individual.areas.R.count,4);
  assert.equal(partial.individual.skipped,1);
  assert.equal(reportComparisons(partial).all.length,923);
  q.riasecAnswers[r[2].id]=-1;
  for(const [quiz,reason] of [[q,"insufficient"],[pattern(()=>-1),"insufficient"],[pattern(()=>3),"similar"],
    [pattern(()=>6),"similar"],[pattern(k=>k==="C"?1:0),"lowInterest"]]){
    const result=assess(quiz);
    assert.equal(result.individual.reason,reason);
    assert.equal(result.archetype.options.length,0);
    assert.doesNotMatch(buildCareerContext("en",quiz,result,null,[]), /R:\d|Leading interests/);
    assert.equal(reportComparisons(result).all.length,0);
  }
  for (const value of [undefined,NaN,1.5,7,-2,"2",null]){
    const incomplete=example();
    incomplete.riasecAnswers[r[0].id]=value;
    assert.equal(assess(incomplete).individual.reason,"insufficient");
    assert.equal(compare(incomplete).length,0);
  }
});
test("a tie affects the optional character only. All job similarities remain available and unchanged",()=>{
  const q=pattern(k=>({R:1,I:6,A:5,S:5,E:0,C:3})[k]);
  const tied=assess(q);
  assert.deepEqual(tied.archetype.options.slice().sort(),["IAS","ISA"]);
  assert.match(tied.externalPrompt,/tied/i);
  assert.match(buildCareerContext("en",q,tied,null,[]),/tied/i);
  assert.doesNotMatch(tied.externalPrompt,/I, A, S|I, S, A/);
  const before=reportComparisons(tied).all;
  assert.equal(before.length,923);
  for(const code of ["IAS","ISA"]){
    const picked=analyzeStudent(data,q,code);
    assert.equal(picked.archetype.chosen,code);
    assert.match(picked.externalPrompt,/tied/i);
    assert.deepEqual(reportComparisons(picked).all,before);
  }
});
test("an extremely small range of ratings is flagged rather than amplified into a confident rank",()=>{
  const q=pattern(()=>3);
  q.riasecAnswers[items[0].id]=4;
  const result=assess(q);
  assert.equal(result.individual.reason,"similar");
  assert.equal(result.showMatches,false);
  assert.equal(result.archetype.options.length,0);
  assert.equal(reportComparisons(result).all.length,0);
});
test("two Adult activity decisions can put R ahead of S despite identical warm-ups",()=>{
  const [a,b]=["IASRCE","IARSCE"].map(order=>replay({order,stage:"adult",ratings:"222222"}).quiz);
  assert.deepEqual(a.riasecAnswers,b.riasecAnswers);
  assert.deepEqual(Object.keys(a.pairs).sort(),Object.keys(b.pairs).sort());
  assert.deepEqual(Object.keys(a.pairs).filter(k=>JSON.stringify(a.pairs[k])!==JSON.stringify(b.pairs[k])).sort(),["extra-13","pair-13"]);
  for(const [quiz,code,R,S] of [[a,"IAS",42,58],[b,"IAR",58,42]]){
    const result=assess(quiz);
    assert.equal(result.archetype.topCode,code);
    assert.deepEqual(result.studentRiasec,{R,I:90,A:74,S,E:10,C:26});
  }
});
test("replicate the Adult R example and retain the same scores when the screen is mirrored",()=>{
  const q=replay({order:"RIASEC",ratings:"022222",stage:"adult"}).quiz;
  for (const mirror of [true,false]) {
    const result=assess({...q,mirror});
    assert.deepEqual(result.studentRiasec,{R:86,I:75,A:59,S:43,E:27,C:11});
    assert.equal(result.archetype.topCode,"RIA");
  }
});
