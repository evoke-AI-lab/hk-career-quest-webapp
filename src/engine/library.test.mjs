// The same product rules apply to the public static site and the gated 365 build.
import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {entryView} from "../utils/entry.ts"
import {createDefaultQuizInput, DEMO_PRESETS, analyzeStudent, generateLocalAdvisorReply, profileSimilarity} from "./aiEngine.ts"
import {choiceProfile} from "./choiceScoring.ts"
import {buildCareerContext} from "./careerContext.ts"

const data = JSON.parse(readFileSync(new URL("../data/careers_oss.json", import.meta.url),"utf8"))
const quiz = {...createDefaultQuizInput(), ...DEMO_PRESETS.tech}
const keys = [..."RIASEC"]

test("default library order survives scoring and the report is optional", () => {
  assert.equal(entryView(new URLSearchParams(),false), "cards")
  assert.equal(entryView(new URLSearchParams("view=quiz"),false), "quiz")
  const order=data.cards.map(c=>c.id)
  assert.deepEqual(order, Array.from({length:923},(_,i)=>i+1))
  const result=analyzeStudent(data, quiz)
  assert.equal(result.allScored.length,923)
  assert.deepEqual(data.cards.map(c=>c.id),order)
  const flat=analyzeStudent(data, createDefaultQuizInput())
  assert.equal(flat.showMatches,false)
})
test("the 923 similarities measure the distance between profiles with a discount for weak evidence", () => {
  const profile=choiceProfile(quiz)
  const unit = values => {
    const mean=values.reduce((sum,v)=>sum+v,0)/values.length
    const centred=values.map(x=>x-mean)
    return centred.map(x=>x/Math.hypot(...centred))
  }
  const student=unit(profile.vector)
  const found=analyzeStudent(data,quiz).allScored
  for(const match of found) {
    const occupation=unit(keys.map(k=>match.card.riasec[k]))
    const distance=Math.hypot(...student.map((x,i)=>x-occupation[i]))
    assert.equal(match.breakdown.riasecPct,Math.round(100*profile.signal*(1-distance/2)),match.card.slug)
    if(quiz.electives.length && match.card.dse.length && !match.card.dse.some(x=>quiz.electives.includes(x)))
      assert.equal(match.breakdown.electivePct,0)
  }
  assert.equal(profileSimilarity(1,0),0)
  assert.equal(profileSimilarity(-1,1),0)
})
for(const lang of ["tc","en"]) test("ask without a quiz or card and refer to two careers by title or ID in "+lang,()=>{
  const options={cards:data.cards,focusCard:null,compareCards:[],aiResult:null}
  const question=lang==="tc"?"家庭醫生和 HKHC 003 的工作有甚麼分別？":"Compare a family doctor and HKHC 003"
  const response=generateLocalAdvisorReply(lang,"custom",{...options,customQuestion:question})
  for (const i of [0,2])assert.ok(response.includes(lang==="tc"?data.cards[i].title_tc:data.cards[i].title_en))
  assert.doesNotMatch(response,/HK\$|\d+%/)
  const general=generateLocalAdvisorReply(lang,"custom",{...options,customQuestion:"I am 16. Where can I start?"})
  assert.ok(general.length>0 && !general.includes(data.cards[15].title_en))
  const summary=buildCareerContext(lang,{...quiz,freeText:"PRIVATE_TEST_NOTE"},analyzeStudent(data,quiz),null,[])
  assert.doesNotMatch(summary,/PRIVATE_TEST_NOTE|\d+%|Top 5/)
})