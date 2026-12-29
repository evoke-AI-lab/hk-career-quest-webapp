import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { analyzeStudent, STYLE_SLIDERS } from "./aiEngine.ts";
import { roundRobin, warmUps } from "./choiceBank.ts";
import { followUps, onRoute } from "./choiceScoring.ts";
import { individualItems, SKIP_RATING } from "./individualRatings.ts";
import { reportComparisons } from "./interestComparison.ts";
import { createDefaultQuizInput } from "./quizDefaults.ts";
import { journeyFor } from "./quizJourney.ts";
import { checkpoint, returnFromReview, reviewItems } from "./visitorJourney.ts";
import { leaveQuiz, pauseQuiz, quickStart } from "../utils/entrance.ts";
import { cases, replay } from "../../scripts/education/characterCases.cjs";

const ids = items => items.map(q => q.id);
const styleOrder = quiz => {
  const {firstPreference} = journeyFor(quiz);
  return STYLE_SLIDERS.map((_,i) => journeyFor({...quiz,step:firstPreference+i}).preference);
};
const content = quiz => {
  const {questions,pairs} = journeyFor(quiz);
  return [ids(questions),ids(pairs),styleOrder(quiz)];
};
const areas = p => [p.a.area,p.b.area];
const trial = (mode, questionSeed) => ({...createDefaultQuizInput(mode),step:1,questionSeed});

test("start draws once per new test, never on pause, resume, back or review", t => {
  let draws=0;
  t.mock.method(Math, "random", () => [0,.41,.87][draws++]);
  const fresh = () => quickStart(createDefaultQuizInput("ratings"));
  const a = fresh();
  const before = content(a);
  assert.equal(draws,1);
  const first = journeyFor(a).questions[0];
  const mid = {...a,step:2,riasecAnswers:{[first.id]:SKIP_RATING}};
  for (const q of [quickStart(pauseQuiz(mid)),quickStart(leaveQuiz(mid)),quickStart({...a,step:0}),returnFromReview(mid,1)]) {
    assert.deepEqual(content(q),before);
  }
  assert.equal(draws,1);
  assert.notDeepEqual(content(fresh())[0],before[0]);
  assert.equal(draws,2);
});

test("all 30 activities move, every six cover RIASEC and no adjacent interests repeat", () => {
  const bank = ids(individualItems);
  const openings = new Set(), layouts = new Set(), styles = new Set();
  for (let i=0;i<256;i++) {
    const q=trial("ratings",Math.imul(i,2654435761)>>>0);
    const {questions}=journeyFor(q);
    const order=ids(questions);
    assert.deepEqual(order.slice().sort(),bank.slice().sort());
    assert.deepEqual(ids(journeyFor({...q,step:17,form:"adult",editing:true}).questions),order);
    for(let at=0;at<30;at+=6)
      assert.equal(new Set(questions.slice(at,at+6).map(item=>item.dim)).size,6);
    for(let at=1;at<30;at++) assert.notEqual(questions[at].dim,questions[at-1].dim);
    openings.add(order[0]);layouts.add(order.join());
    const style=styleOrder(q);
    assert.deepEqual(style.slice().sort(),ids(STYLE_SLIDERS).sort());
    styles.add(style.join());
  }
  assert.equal(openings.size,30);
  assert.equal(layouts.size,256);
  assert.equal(styles.size,24);
  assert.deepEqual(ids(individualItems),bank);
});

test("review, skips and edits refer to the exact positions a person saw", () => {
  const q=trial("ratings",789);
  const {questions}=journeyFor(q);
  assert.notDeepEqual(ids(questions),ids(individualItems));
  questions.slice(0,20).forEach((item,i)=>{q.riasecAnswers[item.id]=i===7?SKIP_RATING:i%7;});
  q.step=21;
  const review=reviewItems(q);
  assert.deepEqual(review.map(x=>x.item.id),ids(questions.slice(0,20)));
  assert.equal(checkpoint(q,"en").skipped,1);
  assert.equal(checkpoint(q,"tc").done,20);
  for (const {item,position,value} of review) {
    const edit=returnFromReview(pauseQuiz(q),position);
    const route=journeyFor(edit);
    assert.equal(route.questions[route.index].id,item.id);
    assert.equal(q.riasecAnswers[item.id],value);
    assert.equal(edit.reviewReturn,21);
  }
});

test("warm-ups, balanced picture rounds and eligible follow-ups vary without changing the route",()=>{
  const {quiz}=replay(cases.find(c=>c.id==="mixed"));
  const core=ids(roundRobin), warm=ids(warmUps), selected=ids(followUps(quiz));
  const starts=[new Set(),new Set(),new Set()];
  for(let i=0;i<128;i++){
    const q={...quiz,questionSeed:Math.imul(i,2654435761)>>>0};
    const {questions,pairs,firstExtra,firstChoice}=journeyFor(q);
    assert.equal(firstExtra-firstChoice,15);
    assert.deepEqual(ids(questions).sort(),warm.slice().sort());
    assert.deepEqual(ids(pairs.slice(0,15)).sort(),core.slice().sort());
    assert.deepEqual(ids(pairs.slice(15)).sort(),selected.slice().sort());
    for(let n=0;n<=15;n+=3) assert.equal(new Set(pairs.slice(n,n+3).flatMap(areas)).size,6);
    for(let n=1;n<15;n++) assert.ok(!areas(pairs[n]).some(k=>areas(pairs[n-1]).includes(k)));
    starts[0].add(questions[0].id);starts[1].add(pairs[0].id);starts[2].add(pairs[15].id);
    assert.deepEqual(ids(journeyFor({...q,mirror:!q.mirror,step:17}).pairs),ids(pairs));
    const changed={...q,pairs:{...q.pairs}};
    delete changed.pairs[pairs[16].id];
    assert.equal(journeyFor(onRoute(changed)).pendingPairStep,firstExtra+1);
  }
  assert.deepEqual(starts.map(s=>s.size),[6,15,3]);
  assert.deepEqual(ids(roundRobin),core);
  assert.deepEqual(ids(warmUps),warm);
});

test("the same answers in different orders give the same code, six scores and all 923 ranks",()=>{
  const data=JSON.parse(readFileSync(new URL("../data/careers_oss.json",import.meta.url)));
  const compare=q=>{
    const result=analyzeStudent(data,q);
    const matches=reportComparisons(result).all.map(m=>[m.card.id,m.percent,m.rank]);
    assert.equal(matches.length,923);
    return [result.archetype.topCode,result.studentRiasec,matches];
  };
  const direct=createDefaultQuizInput("ratings");
  for (const item of individualItems) direct.riasecAnswers[item.id]="CRSEAI".indexOf(item.dim)+1;
  for (const original of [direct, replay(cases[0]).quiz]){
    const reference=compare(original);
    for (const seed of [0,3,48291,4294967295]) {
      const q={...trial(original.mode,seed),mirror:original.mirror};
      for(const item of journeyFor(q).questions) q.riasecAnswers[item.id]=original.riasecAnswers[item.id];
      for(const pair of journeyFor(q).pairs.slice(0,15)) q.pairs[pair.id]=original.pairs[pair.id];
      for(const pair of journeyFor(q).pairs.slice(15)) q.pairs[pair.id]=original.pairs[pair.id];
      assert.deepEqual(compare(q),reference);
    }
  }
});
