import test from "node:test";
import assert from "node:assert/strict";
import data from "../data/careers_oss.json" with {type:"json"};
import { analyzeStudent } from "./aiEngine.ts";
import { createDefaultQuizInput, RIASEC_KEYS } from "./quizDefaults.ts";
import { journeyFor } from "./quizJourney.ts";
import { onRoute } from "./choiceScoring.ts";
import { pauseQuiz } from "../utils/entrance.ts";
import { reportComparisons } from "./interestComparison.ts";
import { encodeProgress, decodeProgress } from "./progressFile.ts";

function fresh(mode) {
  return {...createDefaultQuizInput(mode),questionSeed:421,mirror:mode==="hybrid",step:1};
}

test("progress retains the exact question, review destination, stage, skip and order without free text",()=>{
  const quiz = {...fresh("ratings"),form:"adult",reviewReturn:3,step:2,freeText:"omit this note",apiKey:"omit this key"};
  const {questions} = journeyFor(quiz);
  quiz.riasecAnswers = {[questions[0].id]:3,[questions[1].id]:-1};
  const text = encodeProgress(pauseQuiz(quiz));
  assert.doesNotMatch(text,/omit|apiKey|freeText|externalPrompt|slug|result|search/i);
  const saved = decodeProgress(text,data);
  assert.equal(saved.result,null);
  assert.equal(saved.quiz.step,2);
  assert.equal(saved.quiz.reviewReturn,3);
  assert.equal(saved.quiz.form,"adult");
  assert.deepEqual(saved.quiz.riasecAnswers,quiz.riasecAnswers);
  assert.deepEqual(journeyFor(saved.quiz).questions,questions);
});

test("all-neutral and all-equal profiles still have no character after a round trip",()=>{
  for (const mode of ["ratings","hybrid"]) {
    const quiz=fresh(mode);
    for (const q of journeyFor(quiz).questions) quiz.riasecAnswers[q.id]=mode==="ratings" ? 3 : 2;
    if (mode==="hybrid") {
      for (const scene of journeyFor(quiz).pairs.slice(0,15)) quiz.pairs[scene.id]="equal";
      quiz.pairs[journeyFor(quiz).pairs[1].id]="skip";
      for (const scene of journeyFor(quiz).pairs.slice(15)) quiz.pairs[scene.id]="equal";
    }
    quiz.step=journeyFor(quiz).firstPreference;
    const saved=decodeProgress(encodeProgress(quiz,analyzeStudent(data,quiz)),data);
    assert.deepEqual(saved.quiz.pairs,quiz.pairs);
    assert.deepEqual(journeyFor(saved.quiz).pairs,journeyFor(quiz).pairs);
    assert.equal(saved.quiz.mirror,quiz.mirror);
    assert.deepEqual(saved.result.archetype.options,[]);
    assert.deepEqual(reportComparisons(saved.result).all,[]);
    assert.deepEqual(Object.values(saved.result.studentRiasec),[50,50,50,50,50,50]);
    if (mode==="hybrid") {
      assert.equal(saved.result.evidence.skipped,1);
      assert.equal(saved.result.evidence.equal,19);
    }
  }
});

test("preserve shuffled activities, mirrored sides, adaptive routes and edits at each pause",()=>{
  const lengths=new Set();
  for(const seed of [0,421,0xffffffff]) for(const mirror of [true,false]) for(const skips of [0,1,2]) {
    let quiz={...fresh("hybrid"),questionSeed:seed,mirror,form:"s6",electives:["ict","phys"],track:"applied"};
    const order="IASCRE";
    const {questions}=journeyFor(quiz);
    for(const q of questions) quiz.riasecAnswers[q.id]=Math.max(0,4-order.indexOf(q.dim));
    function roundTrip() {
      const restored=decodeProgress(encodeProgress(pauseQuiz(quiz)),data);
      assert.equal(restored.result,null);
      assert.deepEqual(journeyFor(restored.quiz),journeyFor(quiz));
      for(const key of ["questionSeed","mirror","pairs","riasecAnswers","form","track","electives","step","skippedChoiceAt"])
        assert.deepEqual(restored.quiz[key],quiz[key]);
      quiz=restored.quiz;
    }
    quiz.step=journeyFor(quiz).firstChoice;
    for(let i=0;i<journeyFor(quiz).pairs.length;i++) {
      roundTrip();
      const pair=journeyFor(quiz).pairs[i];
      const [a,b]=[pair.a.area,pair.b.area];
      quiz.pairs[pair.id]=i<skips ? "skip" : {
        pick:order.indexOf(a)<order.indexOf(b) ? a : b, strength:2,
      };
      quiz.step++;
    }
    const journey=journeyFor(quiz);
    lengths.add(journey.pairs.length);
    const initial=analyzeStudent(data,quiz);
    const report=decodeProgress(encodeProgress(quiz,initial),data);
    assert.deepEqual(report.result.studentRiasec,initial.studentRiasec);
    assert.deepEqual(report.result.archetype.options,initial.archetype.options);
    quiz.editing=true;
    quiz.skippedChoiceAt=journey.firstChoice+1;
    roundTrip();
    quiz.step=quiz.skippedChoiceAt;
    delete quiz.skippedChoiceAt;
    quiz.pairs[journey.pairs[1].id]="equal";
    quiz=onRoute(quiz);
    roundTrip();
  }
  assert.deepEqual([...lengths].sort(),[18,19,20]);
});

test("a review file can reopen a skipped pair only on its completed route",()=>{
  const quiz=fresh("hybrid");
  for (const q of journeyFor(quiz).questions) quiz.riasecAnswers[q.id]=2;
  for (const p of journeyFor(quiz).pairs.slice(0,15)) quiz.pairs[p.id]="equal";
  const second=journeyFor(quiz).pairs[1];
  quiz.pairs[second.id]="skip";
  const route=journeyFor(quiz);
  for (const p of route.pairs.slice(15)) quiz.pairs[p.id]="equal";
  quiz.pairs[route.pairs.at(-1).id]="skip";
  quiz.reviewReturn=route.firstPreference;
  for (const step of [route.firstChoice+1,route.firstPreference-1]) {
    const text=encodeProgress(pauseQuiz({...quiz,step}));
    const saved=decodeProgress(text,data).quiz;
    assert.equal(saved.reviewReturn,route.firstPreference);
    assert.equal(saved.step,step);
    assert.equal(saved.pairs[route.pairs[step-route.firstChoice].id],"skip");
    const raw=JSON.parse(text);
    for (const change of [{step:route.firstChoice},{step:1},{reviewReturn:route.firstPreference-1},
      {report:true},{editing:true},{pairs:{...raw.pairs,[route.pairs[0].id]:undefined}}])
      assert.throws(()=>decodeProgress(JSON.stringify({...raw,...change}),data));
  }
});

test("tie choices and closed preferences survive, all similarities are recalculated",()=>{
  const quiz={...fresh("ratings"),form:"university",skillFocus:["analysis"],strengthTraits:["A"],
    answeredPreferences:["handsDigital","skills","strengths","note"],freeText:"private"};
  quiz.sliders.handsDigital=85;
  for(const q of journeyFor(quiz).questions) quiz.riasecAnswers[q.id]=({R:4,I:6,A:6,S:3,E:1,C:2})[q.dim];
  quiz.step=journeyFor(quiz).end;
  for(const choice of [undefined,"IAR","AIR"]) {
    const result=analyzeStudent(data,quiz,choice);
    const text=encodeProgress(quiz,result);
    assert.doesNotMatch(text,/private|bySlug|studentRiasec|externalPrompt|correlation/);
    const copy=decodeProgress(text,data);
    assert.equal(copy.result.archetype.chosen,choice);
    assert.deepEqual(copy.quiz.skillFocus,["analysis"]);
    assert.equal(copy.quiz.sliders.handsDigital,85);
    assert.deepEqual(copy.quiz.answeredPreferences,["handsDigital","skills","strengths"]);
    assert.deepEqual(reportComparisons(copy.result).all.map(m=>[m.card.id,m.percent,m.rank]),
      reportComparisons(result).all.map(m=>[m.card.id,m.percent,m.rank]));
  }
});

test("unrecognised, mismatched, overlarge and out-of-route progress files fail closed",()=>{
  const quiz=fresh("hybrid");
  const {questions,pairs}=journeyFor(quiz);
  for (const q of questions) quiz.riasecAnswers[q.id]=2;
  quiz.step=7;
  quiz.pairs[pairs[0].id]={pick:pairs[0].a.area,strength:1};
  const text=encodeProgress(quiz);
  assert.deepEqual(decodeProgress(text,data).quiz.pairs,quiz.pairs);
  const original=JSON.parse(text);
  const unknown=RIASEC_KEYS.find(k=>![pairs[0].a.area,pairs[0].b.area].includes(k));
  for(const change of [{format:"unknown"},{form:"invalid"},{mode:"ratings"},{step:80},{step:10},{questionSeed:-1},
    {editing:"yes"},{mirror:3},{report:true},{chosen:"AIR"},{riasecAnswers:{unknown:0}},
    {riasecAnswers:{...quiz.riasecAnswers,[questions[0].id]:-1}},
    {pairs:{[pairs[0].id]:{pick:unknown,strength:2}}},{pairs:{[pairs[0].id]:{pick:pairs[0].a.area,strength:5}}},
    {pairs:{other:"equal"}},{electives:["other"]},{skillFocus:["other"]},{freeText:"untrusted"}]) {
    assert.throws(()=>decodeProgress(JSON.stringify({...original,...change}),data));
  }
  for(const invalid of ["null","[]","{}","bad json"," ".repeat(17000)+text,text.replace("{",'{"__proto__":{},')])
    assert.throws(()=>decodeProgress(invalid,data));
});
