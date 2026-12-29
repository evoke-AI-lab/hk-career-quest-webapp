import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createDefaultQuizInput, analyzeStudent, DEMO_PRESETS } from "./aiEngine.ts"
import { reportComparisons } from "./interestComparison.ts"
import { interestName } from "./interestNames.ts"
import { individualItems, SKIP_RATING } from "./individualRatings.ts"
import { journeyFor } from "./quizJourney.ts"
import { checkpoint, reviewItems, returnFromReview } from "./visitorJourney.ts"
import { exampleReport, hasWork, leaveQuiz, pauseQuiz, quickStart, sampleUrl } from "../utils/entrance.ts"

test("the cover preview is the exact sample report, including its pictured top three",()=>{
  const data=JSON.parse(readFileSync(new URL("../data/careers_oss.json",import.meta.url)))
  for (const form of ["adult","s45","university"]) {
    const report=analyzeStudent(data,{ ...DEMO_PRESETS.creative, mode:"ratings", form, step:1 })
    assert.equal(report.archetype.topCode,exampleReport.code)
    assert.equal(interestName(exampleReport.code).character,exampleReport.character)
    assert.equal(exampleReport.en,report.archetype.title_en)
    assert.equal(exampleReport.tc,report.archetype.title_tc)
    const jobs=reportComparisons(report).all.slice(0,3)
    assert.deepEqual(exampleReport.jobs,jobs.map(({card,percent})=>({
      tc:card.title_tc,en:card.title_en,slug:card.slug,percent
    })))
    for(const {card} of jobs) assert.equal(card.art_key || card.slug,card.slug)
    const url=sampleUrl(new URL("https://example.test/?answers=private&profile=IRC#me"),"tc",form)
    assert.equal(url.searchParams.get("stage"),form==="s45"?null:form)
    assert.deepEqual([...url.searchParams.keys()].sort(),["chapter","format","lang","sample",...(form==="s45"?[]:["stage"])])
    assert.equal(url.hash,"")
  }
})

test("leaving during the feedback animation keeps the accepted tap and the next screen",()=>{
  const quiz=quickStart(createDefaultQuizInput("ratings"))
  assert.equal(hasWork(quiz),false)
  assert.equal(leaveQuiz(quiz).resumeAt,undefined)
  const first = journeyFor(quiz).questions[0].id
  const tapped={...quiz,riasecAnswers:{[first]:0},resumeAt:2}
  assert.equal(hasWork(tapped),true)
  assert.equal(leaveQuiz({...tapped,resumeAt:undefined}).resumeAt,1)
  const paused=pauseQuiz(tapped)
  assert.equal(checkpoint(paused,"en").position,2)
  assert.equal(checkpoint(paused,"tc").total,30)
  assert.equal(checkpoint(paused,"en").done,1)
  assert.equal(quickStart(paused).step,2)
  assert.equal(quickStart(paused).riasecAnswers[first],0)
  assert.equal(pauseQuiz(paused),paused)
  assert.equal(pauseQuiz({...quiz,practice:true}).resumeAt,undefined)
  assert.equal(pauseQuiz(quiz).resumeAt,1)
})

test("reviewing a visited item returns to the exact checkpoint without crossing unanswered activities",()=>{
  const q={...createDefaultQuizInput("ratings"),resumeAt:4,riasecAnswers:{"rate-I1":0,"rate-A1":SKIP_RATING,"rate-S1":6}}
  const items=reviewItems(q)
  assert.deepEqual(items.map(i=>i.position),[1,2,3])
  assert.deepEqual(items.map(i=>i.value),[0,SKIP_RATING,6])
  assert.equal(checkpoint(q,"tc").skipped,1)
  assert.equal(checkpoint(q,"en").done,3)
  assert.equal(returnFromReview(q,4),q)
  const review=returnFromReview(q,2)
  assert.equal(review.step,2)
  assert.equal(review.reviewReturn,4)
  assert.equal(review.resumeAt,undefined)
  assert.equal(quickStart(pauseQuiz(review)).reviewReturn,4)
  assert.equal(returnFromReview(review,1).reviewReturn,4)
  assert.equal(returnFromReview({...q,mode:"hybrid"},1).reviewReturn,undefined)
})

test("pausing on follow-ups, optional work style or the final step names the real phase",()=>{
  const quiz={...createDefaultQuizInput("hybrid"),mirror:false}
  const route=journeyFor(quiz)
  const pairs={...quiz,step:route.firstChoice+1}
  assert.equal(checkpoint(pairs,"en").position,2)
  assert.equal(checkpoint(pairs,"tc").total,route.sections[1].count)
  assert.equal(checkpoint(pairs,"en").phase,"choice")
  assert.equal(quickStart(pauseQuiz(pairs)).mirror,false)
  assert.deepEqual(reviewItems(pairs),[])
  const direct={...createDefaultQuizInput("ratings"),riasecAnswers:Object.fromEntries(individualItems.map((item,i)=>[item.id,i%7]))}
  for(const [n,phase] of [[31,"style"],[34,"style"],[35,"ready"],[36,"optional"]]){
    const paused={...direct,resumeAt:n}
    assert.equal(checkpoint(paused,"tc").phase,phase)
    assert.equal(returnFromReview(paused,8).reviewReturn,n)
    assert.equal(checkpoint(paused,"en").done,30)
  }
})

test("the initial calculation default never claims an unconfirmed school year in the report or coach",async()=>{
  const { stageLabel }=await import("./pathways.ts")
  const q=createDefaultQuizInput("ratings")
  const data={cards:[],electives:[]}
  assert.doesNotMatch(analyzeStudent(data,q).externalPrompt,/S4|S5/)
  assert.equal(stageLabel(q,"tc"),"中學生")
  assert.equal(stageLabel(q,"en"),"Secondary school")
  assert.match(analyzeStudent(data,{...q,answeredPreferences:["year"]}).externalPrompt,/S4/)
  assert.equal(stageLabel({...q,answeredPreferences:["year"]},"tc"),"中四至中五")
  assert.equal(stageLabel({...q,form:"adult"},"tc"),"成人")
  assert.equal(stageLabel({...q,form:"university"},"en"),"University")
})
