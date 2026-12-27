import { test } from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {analyzeStudent,DEMO_PRESETS} from "./aiEngine.ts";
import {explorationSample} from "../utils/explorationSample.ts";
import {individualItems} from "./individualRatings.ts";
import {storySteps,answeredActivities} from "./storySteps.ts";
const data=JSON.parse(readFileSync(new URL("../data/careers_oss.json",import.meta.url)));
test("three letters are revealed in result order with real choices from the mixed replay",()=>{
  const quiz=explorationSample("varied");
  const result=analyzeStudent(data,quiz);
  const steps=storySteps(result.archetype);
  assert.deepEqual(steps.map(s=>s.letters.join("")),["R","S","C"]);
  for(const x of answeredActivities(quiz,result)){
    assert.ok(result.evidence.areas[x.key].activities.some(a=>a.art===x.art) || x.warmup!==undefined);
  }
});
test("rating evidence never invents an activity and retains its actual seven-point answer",()=>{
  const quiz=structuredClone({...DEMO_PRESETS.tech,mode:"ratings"});
  for(const q of individualItems) quiz.riasecAnswers[q.id]=q.dim==="S"?-1:q.dim==="A"?6:3;
  const result=analyzeStudent(data,quiz);
  const events=answeredActivities(quiz,result);
  assert.ok(!events.some(x=>x.key==="S"));
  assert.equal(events.find(x=>x.key==="A").rating,6);
  for(const x of events) assert.equal(quiz.riasecAnswers[individualItems.find(i=>i.art===x.art).id],x.rating);
});
test("ties are named as alternatives, a chosen order is respected, no code gets a neutral six-area tour",()=>{
  const options=["CIR","CRI","CSR","CRS","CIS","CSI"];
  const steps=storySteps({options});
  assert.equal(steps[0].letters.join(""),"C");
  assert.ok(steps.slice(1).every(s=>s.tied && !s.assigned));
  assert.equal([...steps[1].letters,...steps[2].letters].sort().join(""),"IRS");
  assert.deepEqual(storySteps({options,chosen:"CSR"}).map(s=>s.assigned),[..."CSR"]);
  const open=storySteps({options:[]});
  assert.equal(open.flatMap(s=>s.letters).join(""),"RIASEC");
  assert.ok(open.every(s=>!s.assigned&&!s.tied));
});
