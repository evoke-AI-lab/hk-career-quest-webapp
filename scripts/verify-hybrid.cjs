// Deterministic software checks only. These are synthetic response patterns,
// never a substitute for measuring reliability or validity with participants.
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { warmUps, roundRobin, newScenes, practice } = require("../src/engine/choiceBank.ts");
const { individualItems } = require("../src/engine/individualRatings.ts");
const { followUps, choiceProfile, onRoute, visiblePair, scaleAnswer } = require("../src/engine/choiceScoring.ts");
const { journeyFor } = require("../src/engine/quizJourney.ts");
const { createDefaultQuizInput, RIASEC_KEYS: keys, analyzeStudent } = require("../src/engine/aiEngine.ts");
const data = require("../src/data/careers_oss.json");
const areas = x => [x.a.area,x.b.area];
const sorted = xs => xs.slice().sort().join("");
const close = (a,b) => assert(Math.abs(a-b)<1e-10, a+" ≠ "+b);
const scenes = [practice,...roundRobin,...newScenes];
const pairActivities = [...warmUps,...scenes.flatMap(t=>[t.a,t.b])];
const art = [...pairActivities,...individualItems];
assert.equal(sorted(warmUps.map(w=>w.dim)),sorted(keys));
const panels = new Set(art.map(p=>p.art));
assert.equal(panels.size,98);
assert.equal(art.length,panels.size);
for (const key of panels) {
  assert.match(key,/^(?:practice|(?:warm|pair|extra|rating)-\d+)\/[ab]$/);
  const sheet = key.split("/")[0];
  if (key.endsWith("/b")) continue;
  assert(panels.has(sheet+"/b"),key);
  const bytes=readFileSync(join(__dirname,"..","public/activities",sheet+".webp"));
  assert.equal(bytes.toString("ascii",8,12),"WEBP",sheet);
  assert.equal(bytes.readUInt32LE(4)+8,bytes.length,sheet);
}
for (const scene of scenes) {
  for (const mirror of [false,true]) {
    const tasks=visiblePair(scene,mirror);
    for (const [i,task] of tasks.entries()) {
      const expected = (mirror ? 1-i : i) ? scene.b : scene.a;
      assert.equal(task.art,scene.id+"/"+(expected===scene.a?"a":"b"));
      assert.equal(task.tc,expected.tc);
      assert.equal(task.en,expected.en);
      assert.equal(scaleAnswer(scene,mirror,i*4).pick,expected.area);
    }
  }
}
// A task may be shared by the two formats, but is unique within each one.
for(const lang of ["tc","en"]) for (const bank of [[...pairActivities,...scenes],individualItems]) {
  const content=bank.map(i=>i[lang]);
  assert(content.every(s=>lang==="en"?/[A-Za-z]/.test(s):/[\u3400-\u9fff]/.test(s)));
  assert.equal(new Set(content).size,content.length);
  assert.doesNotMatch(content.join("\n"),/RIASEC|Holland|霍蘭德|\([RIASEC]\)|實務型|研究型|藝術型|社會型|企業型|常規型/);
}
for(const group of [roundRobin,newScenes]){
  const seen=new Set(group.map(x=>sorted(areas(x))));
  assert.equal(group.length,15);
  for(const a of keys) {
    assert([2,3].includes(group.filter(x=>x.a.area===a).length));
    for(const b of keys) if(a!==b) assert(seen.has(sorted([a,b])));
  }
  for(let i=0;i<15;i+=3) assert.equal(sorted(group.slice(i,i+3).flatMap(areas)), sorted(keys));
}
for(const [i,item] of roundRobin.entries()){
  assert.deepEqual(areas(item).reverse(),areas(newScenes[i]));
  assert(item.id!==newScenes[i].id && !item.revisit && newScenes[i].revisit);
  assert.deepEqual(visiblePair(item,true),[item.b,item.a]);
}
function ratings(value=4) {
  return {...createDefaultQuizInput(),riasecAnswers:Object.fromEntries(warmUps.map(q=>[q.id,value]))};
}
function route(q) {
  const next=followUps(q);
  assert(next.length>=3 && next.length<=5);
  assert.equal(new Set(next.map(s=>s.id)).size,next.length);
  assert.equal(sorted(next.slice(0,3).flatMap(areas)),sorted(keys));
  assert.equal(new Set(next.slice(3).flatMap(areas)).size,2*(next.length-3));
  for(const item of next)assert(item.revisit && newScenes.includes(item));
  return next;
}
function play(answer,q=ratings()) {
  let i=0;
  for(const s of roundRobin)q.pairs[s.id]=answer(s,i++);
  for(const s of route(q))q.pairs[s.id]=answer(s,i++);
  return q;
}
const prefer=(order,strength=2)=>s=>({
  pick:order.indexOf(s.a.area)<order.indexOf(s.b.area)?s.a.area:s.b.area,strength
});
const ordered=prefer("RIASEC");
function open(q,reason) {
  const p=choiceProfile(q), result=analyzeStudent(data,q);
  assert.equal(p.evidence.reason,reason);
  assert.equal(p.signal,0);
  assert(!result.showMatches);
  if (reason === "mixed") {
    assert.deepEqual([...result.archetype.options].sort(), ["RAE", "REA"]);
    assert.equal(result.archetype.chosen, undefined);
    assert.equal(result.archetype.provisional, true);
  } else {
    assert.equal(result.archetype.topCode,"");
    assert.deepEqual(result.archetype.options,[]);
  }
  assert.equal(result.closeRunnerUp,null);
  assert.doesNotMatch(result.externalPrompt,/\d+%|\/100/);
  assert.equal(result.allScored.length,923);
  assert.equal(new Set(result.allScored.map(m=>m.card.id)).size,923);
  assert.equal(new Set(result.allScored.slice(0,6).map(m=>m.card.soc_group)).size,6);
  assert.equal(sorted(result.allScored.slice(0,6).map(m=>m.card.riasec_top3[0])),sorted(keys));
}
open(play(()=>"equal"),"similar");
open(play(()=>"skip"),"insufficient");
open(play((s,i)=>i===0?ordered(s):"equal"),"similar");
open(play(ordered,ratings(0)),"lowInterest");
open(play(ordered,ratings(1)),"lowInterest");
open(play((s,i)=>({pick:areas(s)[i%2],strength:2})),"mixed");
for(const i of [0,1]){
  open(play(s=>({pick:areas(s)[i],strength:2})),"oneSide");
  open(play(s=>({pick:areas(s)[i],strength:1}),{...ratings(),mirror:true}),"oneSide");
}
const invalid=play(ordered);
invalid.riasecAnswers[warmUps[0].id]=10;
open(invalid,"insufficient");
const missing=play(ordered);
for(const s of [...roundRobin,...newScenes].filter(t=>areas(t).includes("A")))missing.pairs[s.id]={pick:"X",strength:2};
open(missing,"insufficient");

const clear=play(ordered);
const baseline=choiceProfile(clear);
const ordering=p=>keys.slice().sort((a,b)=>p.scores[b]-p.scores[a]).join("");
assert.equal(ordering(baseline),"RIASEC");
close(baseline.evidence.agreement,7/9);
assert.equal(baseline.evidence.core,15);
assert.equal(baseline.evidence.extra,3);
assert.equal(baseline.evidence.observed,15);
assert.equal(baseline.evidence.directional,18);
assert.deepEqual(choiceProfile(play(ordered,ratings(2))).vector,baseline.vector);
assert.equal(choiceProfile(play(prefer("RIASEC",1))).signal<baseline.signal,true);
const answer=analyzeStudent(data,clear);
assert(answer.showMatches);
assert.deepEqual(answer.traitBreakdown.map(item=>item.pct),[90,74,58,42,26,10]);
assert.equal(answer.archetype.topCode,"RIA");
assert(answer.allScored.every(m=>m.totalPct<100 && m.totalPct===m.breakdown.riasecPct));
assert(answer.allScored.at(-1).totalPct<answer.allScored[0].totalPct);
const vector=r=>r.allScored.map(m=>[m.card.id,m.totalPct]);
const annotated=analyzeStudent(data,{...clear,strengthTraits:["E","C"],freeText:"Love finance. No blood. 喜歡設計",track:"degree"});
assert.deepEqual(vector(answer),vector(annotated));
const reflected=analyzeStudent(data,{...clear,mirror:true});
assert.deepEqual(vector(answer),vector(reflected));

// An omitted comparison has no side effect. If its new scene is answered,
// it counts exactly as one pair. A reversal cancels within that pair.
const absent=play(ordered);
absent.pairs[roundRobin[0].id]="skip";
assert(route(absent).includes(newScenes[0]));
for(const s of route(absent))absent.pairs[s.id]=ordered(s);
const recovered=choiceProfile(onRoute(absent));
assert.deepEqual(recovered.vector,baseline.vector);
assert.equal(recovered.evidence.skipped,1);
absent.pairs[newScenes[0].id]="skip";
const unobserved=choiceProfile(absent);
assert.equal(unobserved.evidence.observed,14);
assert(unobserved.signal>0 && unobserved.signal<baseline.signal);
const changed=play(ordered);
const redo=route(changed)[0];
changed.pairs[redo.id]={pick:areas(redo).find(k=>k!==ordered(redo).pick),strength:2};
const p=choiceProfile(changed);
const before=ordered(redo).pick;
close(p.scores[before],baseline.scores[before]-.16);
assert(p.evidence.agreement<baseline.evidence.agreement);
const other=play(prefer("SAECIR"));
const edited={...other,pairs:{...clear.pairs,...other.pairs,"old":"equal"}};
assert.deepEqual(onRoute(edited).pairs,other.pairs);
assert.deepEqual(choiceProfile(edited).vector,choiceProfile(other).vector);
assert.equal(journeyFor(clear).firstChoice,7);
assert.equal(journeyFor(clear).firstExtra,22);
assert.equal(journeyFor(clear).firstPreference,25);
assert.equal(journeyFor(play(()=>"equal")).firstPreference,27);
for(const area of keys){
  const one=play(s=>areas(s).includes(area)?{pick:area,strength:2}:"equal");
  const r=analyzeStudent(data,one);
  assert.equal(r.showMatches,false);
  assert.equal(r.archetype.options.length,20);
  assert.ok(r.archetype.options.every(code=>code[0]===area));
  assert.equal(r.archetype.topCode,area);
  const confirmed = analyzeStudent(data,one,r.archetype.options[0]);
  assert.ok(confirmed.showMatches);
  assert.deepEqual(confirmed.studentRiasec,r.studentRiasec);
  close(r.evidence.agreement,1);
}
function* permutations(prefix,rest){
  if(!rest.length)yield prefix;
  for(const v of rest)yield* permutations(prefix+v,rest.filter(k=>k!==v));
}
let n=0;
for(const order of permutations("",keys)){
  const q=play(prefer(order)), p=choiceProfile(q);
  const mirror=choiceProfile({...q,mirror:true});
  assert(p.signal>0 && p.signal===mirror.signal,order);
  assert.equal(ordering(p),order);
  assert.deepEqual(mirror.vector,p.vector);
  for (const flip of [false,true]) {
    const result = analyzeStudent({ cards:[], electives:[] }, { ...q, mirror:flip });
    assert.deepEqual(result.archetype.options, [order.slice(0,3)]);
    assert.equal(result.archetype.topCode, order.slice(0,3));
  }
  close(p.evidence.agreement,7/9);
  assert.equal(p.evidence.extra,3);
  for(const [i,k] of [...order].entries())close(p.scores[k],.8-i*.32);
  n++;
}
assert.equal(n,720);
console.log("Verified all 720 synthetic orders and mirrors, 98 distinct activity panels, practice, 15 pairs, adaptive routing, missing answers, mixed choices and six single interests.");
