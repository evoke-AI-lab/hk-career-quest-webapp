import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { analyzeStudent, createDefaultQuizInput, DEMO_PRESETS } from "./aiEngine.ts";
import { individualItems } from "./individualRatings.ts";
import { warmUps, roundRobin, newScenes } from "./choiceBank.ts";
import { activityAngles } from "./activityAngles.copy.ts";
import { explorationSample } from "../utils/explorationSample.ts";
import { profiles } from "./interestNames.ts";
import { reflectOnInterests, characterReading } from "./interestReflection.ts";
import { STORY_LENGTH, REVEAL_PAGE } from "../utils/storyTitles.ts";

const data=JSON.parse(readFileSync(new URL("../data/careers_oss.json",import.meta.url)));
function ratings(points,adjust={}) {
  const quiz=createDefaultQuizInput("ratings");
  quiz.riasecAnswers=Object.fromEntries(individualItems.map(q=>[q.id,adjust[q.id]??points[q.dim]]));
  return quiz;
}

test("the same three activities explain the code on the card, in the story and in the report",()=>{
  for(const lang of ["tc","en"]) {
    const thirds=new Set(), pairs=new Set();
    for(const {code,summary} of profiles){
      const r=characterReading(code,lang);
      assert.equal(r.summary,summary[lang],code);
      for(const [i,letter] of [...code.slice(0,2)].entries()) {
        assert.ok(r.connection.includes("("+letter+")") || r.connection.includes("（"+letter+"）"),code+" "+i);
      }
      pairs.add(r.connection);
      assert.equal(r.parts.map(p=>p.key).join(""),code);
      assert.deepEqual(r.parts.map(p=>p.action),[r.first,r.second,r.third]);
      assert.equal(new Set(r.parts.map(p=>p.action)).size,3);
      for(const part of r.parts){
        assert.ok(part.meaning.length>=4,code);
        assert.ok(part.action.length>=5,code);
        assert.doesNotMatch(part.action,/[?？]|\d+%/);
        assert.match(part.action,lang==="tc"?/[一-龥]/:/^[^一-龥]+$/);
      }
      thirds.add(r.third);
    }
    assert.equal(thirds.size,120);
    assert.equal(pairs.size,30);
    const film=characterReading("AES",lang);
    assert.match(film.first,/海報|poster/i);
    assert.match(film.second,/伙伴|義工|team|volunteer/i);
    assert.match(film.third,/義工|volunteer/i);
    assert.match(film.question,/義工|volunteer/i);
  }
});

test("an interest in third place can be neutral or lower. Display the real score and best answer separately",()=>{
  const quiz=ratings({A:6,E:5,S:2,I:1,C:0,R:1},{"rate-S1":3});
  const before=JSON.stringify(quiz);
  const result=analyzeStudent(data,quiz);
  for(const lang of ["tc","en"]){
    const r=reflectOnInterests(quiz,result,lang);
    assert.equal(r.code,"AES");
    assert.ok(result.studentRiasec.S<50);
    assert.ok(r.context.includes(String(result.studentRiasec.S)));
    assert.match(r.context,/S/);
    assert.match(r.context,/中點|midpoint/i);
    assert.match(r.evidence.at(-1).answer,/4\/7/);
    assert.equal(r.evidence.at(-1).mean,3.2);
    assert.equal(r.evidence.at(-1).count,5);
    assert.match(r.evidence.at(-1).basis,/3\.2/);
    assert.deepEqual(r.evidence.map(x=>x.score),[...r.code].map(k=>result.studentRiasec[k]));
  }
  assert.equal(JSON.stringify(quiz),before);
});

test("the opening describes real ratings, separating rank from liking and ignoring skipped activities",()=>{
  for (const lang of ["tc","en"]) {
    const quiz=ratings({A:6,E:4,S:2,I:1,C:0,R:1},{"rate-A1":-1,"rate-S1":3});
    const r=reflectOnInterests(quiz,analyzeStudent(data,quiz),lang);
    assert.equal(r.code,"AES");
    assert.match(r.context,/4 項|all 4/i);
    assert.match(r.context,/很喜歡|Like a lot/);
    assert.match(r.context,/最高.*一般|highest.*Neutral/i);
    // The same score can include a liked task as well as a disliked one.
    const other=ratings({A:6,E:4,S:2,I:1,C:0,R:1},{"rate-A1":-1,"rate-S1":4,"rate-S2":1});
    const mixed=reflectOnInterests(other,analyzeStudent(data,other),lang);
    assert.equal(mixed.code,"AES");
    assert.equal(mixed.evidence[2].mean,r.evidence[2].mean);
    assert.match(mixed.context,/1 項.*高於|1 of 5.*above/i);
    assert.doesNotMatch(mixed.context,/最高.*一般|highest.*Neutral/i);
    const closer=ratings({A:6,E:5,S:4,I:1,C:0,R:1},{"rate-A1":2});
    const next=reflectOnInterests(closer,analyzeStudent(data,closer),lang);
    assert.match(next.context,/4 項.*高於|4 of 5.*above/i);
    assert.match(next.context,/E.*S/);
    assert.doesNotMatch(next.context,/5 項.*都選|all 5/i);
  }
});

test("the character reveal is still chapter five, with space for reflection before jobs",()=>{
  assert.equal(REVEAL_PAGE,4);
  assert.equal(STORY_LENGTH,7);
});

test("each of the 96 answerable activities has two possible, unscored sources of interest",()=>{
  const tasks=[...individualItems,...warmUps,...[...roundRobin,...newScenes].flatMap(p=>[p.a,p.b])];
  const all=tasks.map(q=>q.art).sort();
  assert.equal(all.length,96);
  assert.deepEqual(Object.keys(activityAngles).sort(),all);
  for(const lang of ["tc","en"]) {
    for(const task of tasks){
      const parts=activityAngles[task.art][lang].split(" · ");
      assert.equal(parts.length,2);
      assert.notEqual(parts[0],parts[1]);
      for(const part of parts) assert.match(part,lang==="tc"?/[一-龥]/:/^[^一-龥]+$/);
    }
  }
});

test("a real seven-point rating profile can reach each reading in both languages",()=>{
  for(const {code} of profiles){
    const order=code+[..."RIASEC"].filter(k=>!code.includes(k)).join("");
    const quiz=ratings(Object.fromEntries([...order].map((k,i)=>[k,6-i])));
    const result=analyzeStudent(data,quiz);
    for(const lang of ["tc","en"]) {
      const r=reflectOnInterests(quiz,result,lang);
      assert.equal(r.code,code);
      assert.equal(r.kind,"matched");
      assert.equal(r.reading.question,characterReading(code,lang).question);
      assert.equal(r.evidence.map(c=>c.key).join(""),code);
      for(const row of r.evidence) assert.equal(row.angles,activityAngles[row.art][lang]);
    }
  }
});

for(const lang of ["tc","en"]) {
  test(lang+" · all 120 readings have a distinct question and 30 ordered interpretations",()=>{
    const questions=new Set(), strengths=new Set(), frictions=new Set(), adjustments=new Set();
    for(const {code} of profiles) {
      const reading=characterReading(code,lang);
      const opposite=characterReading(code[1]+code[0]+code[2],lang);
      assert.equal(reading.scene,opposite.scene);
      assert.equal(reading.first,opposite.second);
      assert.notEqual(reading.first,reading.second);
      assert.notEqual(reading.strength,opposite.strength);
      assert.notEqual(reading.friction,opposite.friction);
      for(const field of ["title","strength","friction","adjust","question","first","second","scene","follow","otherFollow"]) {
        const s=reading[field];
        assert.ok(s.trim().length>4,code+" "+field);
        assert.match(s,lang==="tc"?/[一-龥]/:/^[^一-龥]+$/);
        assert.doesNotMatch(s,/你一定|你天生|你就是|you always|your personality|you are a natural/i);
      }
      assert.match(reading.question,/[?？]$/);
      questions.add(reading.question);
      strengths.add(reading.strength);
      frictions.add(reading.friction);
      adjustments.add(reading.adjust);
    }
    assert.deepEqual([questions.size,strengths.size,frictions.size,adjustments.size],[120,30,30,30]);
  });

  test(lang+" · the evidence preserves actual ratings, skips, and differences inside a letter",()=>{
    const quiz=ratings({A:6,E:4,R:3,I:2,S:1,C:0},{"rate-A3":-1,"rate-A5":2});
    const result=analyzeStudent(data,quiz);
    const r=reflectOnInterests(quiz,result,lang);
    assert.equal(r.code,"AER");
    assert.equal(r.kind,"matched");
    assert.equal(r.evidence.map(x=>x.key).join(""),"AER");
    assert.equal(r.evidence[0].art,"rating-1/b");
    assert.match(r.evidence[0].answer,/7\/7/);
    assert.match(r.evidence[2].answer,/4\/7/);
    assert.equal(r.evidence[0].count,4);
    assert.equal(r.evidence[0].mean,6);
    assert.match(r.evidence[2].answer,/一般|Neutral/);
    assert.ok(r.contrast.includes(individualItems.find(q=>q.id==="rate-A5")[lang]));
    assert.ok(r.contrast.includes("3/7"));
    assert.ok(!r.contrast.includes(individualItems.find(q=>q.id==="rate-A3")[lang]));
    assert.match(r.context,/第三|third/i);
    const uniform=ratings({A:6,E:5,R:4,I:2,S:1,C:0});
    const same=reflectOnInterests(uniform,analyzeStudent(data,uniform),lang);
    assert.equal(same.code,r.code);
    assert.notEqual(same.contrast,r.contrast);
    assert.doesNotMatch(same.contrast,/3\/7/);
  });

  test(lang+" · a mixed replay stays tentative and cites actual choices without using screen position",()=>{
    const quiz=explorationSample("varied"), result=analyzeStudent(data,quiz);
    const snapshot=JSON.stringify([quiz,result.archetype,result.studentRiasec]);
    const r=reflectOnInterests(quiz,result,lang);
    assert.equal(r.code,"RSC");
    assert.equal(r.kind,"provisional");
    assert.match(r.context,/暫定|tentative/i);
    assert.match(r.contrast,/情境|situation/i);
    for(const row of r.evidence){
      const area=result.evidence.areas[row.key];
      assert.ok(area.activities.some(a=>a.art===row.art && a[lang]===row.task));
      assert.match(row.answer,new RegExp(area.selected+"\\s*/\\s*"+area.compared));
    }
    assert.deepEqual(reflectOnInterests({...quiz,mirror:true},result,lang),r);
    assert.equal(JSON.stringify([quiz,result.archetype,result.studentRiasec]),snapshot);
  });

  test(lang+" · contrasting choices refer to the two activities actually picked in different settings",()=>{
    const quiz=explorationSample("mixed");
    const code=analyzeStudent(data,quiz).archetype.options[0];
    const chosen=analyzeStudent(data,quiz,code);
    const r=reflectOnInterests(quiz,chosen,lang);
    for(const scene of [roundRobin[8],newScenes[8]]) {
      const task=scene.a.area===quiz.pairs[scene.id].pick?scene.a:scene.b;
      assert.ok(r.contrast.includes(task[lang]));
    }
    for(const row of r.evidence) assert.equal(row.angles,activityAngles[row.art][lang]);
    const trials=["adult","university","secondary"].map(form=>reflectOnInterests({...quiz,form},chosen,lang).trial);
    assert.equal(new Set(trials).size,3);
  });

  test(lang+" · tied and unassigned results never get a default role",()=>{
    for(const id of ["oneSide","insufficient","similar","lowInterest"]){
      const quiz=explorationSample(id);
      const r=reflectOnInterests(quiz,analyzeStudent(data,quiz),lang);
      assert.equal(r.kind,"open");
      assert.equal(r.code,undefined);
      assert.equal(r.reading,undefined);
      assert.deepEqual(r.evidence,[]);
    }
    const quiz=DEMO_PRESETS.tech, result=analyzeStudent(data,quiz);
    const pending=reflectOnInterests(quiz,result,lang);
    assert.equal(pending.kind,"tied");
    assert.equal(pending.reading,undefined);
    assert.deepEqual(pending.evidence,[]);
    for(const code of result.archetype.options) {
      const selected=reflectOnInterests(quiz,analyzeStudent(data,quiz,code),lang);
      assert.equal(selected.code,code);
      assert.equal(selected.evidence.map(x=>x.key).join(""),code);
      assert.match(selected.context,/同分|tie/i);
    }
  });
}
