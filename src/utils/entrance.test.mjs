import test from 'node:test'
import assert from 'node:assert/strict'
import {entryView} from './entry.ts'
import {createDefaultQuizInput} from '../engine/quizDefaults.ts'
import {quickStart, readingUrl, sampleUrl, welcomeCast} from './entrance.ts'
import {interestName} from '../engine/interestNames.ts'

test('welcome, old job links and language routes stay separate',()=>{
  for(const q of ['', 'lang=en', 'view=home', 'lang=tc&v=30']) assert.equal(entryView(new URLSearchParams(q),false),'home')
  for(const q of ['cards=2,1','hk=123','view=cards']) assert.equal(entryView(new URLSearchParams(q),false),'cards')
  for(const item of welcomeCast) assert.equal(interestName(item.code).character,item.character)
})
test('quick start honours format, stage and paused activities',()=>{
  for(const mode of ['hybrid','ratings']){
    const quiz={...createDefaultQuizInput(mode),form:'adult'}
    const started=quickStart(quiz)
    assert.equal(started.step,1)
    assert.equal(started.mode,mode)
    assert.equal(started.form,'adult')
    assert.equal(quiz.step,0)
    const paused={...started,riasecAnswers:{example:6},step:0,resumeAt:13,mirror:false}
    const resumed=quickStart(paused)
    assert.deepEqual(resumed,{...paused,step:13,resumeAt:undefined})
    assert.equal(quickStart(resumed),resumed)
  }
})
test('samples and reading links only carry public choices',()=>{
  for(const base of ['https://example.test/app/','file:///offline/index.html']){
    const page=new URL(base+'?profile=AER&sample=my-note&q=custom&other=123#answers')
    const sample=sampleUrl(page,'tc')
    assert.deepEqual(Object.fromEntries(sample.searchParams),{lang:'tc',sample:'creative',format:'ratings',chapter:'report'})
    assert.equal(sample.hash,'')
    assert.equal(sample.pathname,page.pathname)
    const blog=readingUrl(page,'en','blog','first-letter')
    assert.deepEqual(Object.fromEntries(blog.searchParams),{lang:'en',view:'blog',article:'first-letter'})
    assert.equal(blog.hash,'')
  }
})
