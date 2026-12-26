import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { roundRobin, warmUps, newScenes } from './choiceBank.ts'
import { choiceProfile, followUps, onRoute, scaleAnswer } from './choiceScoring.ts'
import { journeyFor } from './quizJourney.ts'
import { skillFit } from './pathways.ts'
import { analyzeStudent, createDefaultQuizInput, hasMiniIp } from './aiEngine.ts'

const data = JSON.parse(readFileSync(new URL('../data/careers_oss.json', import.meta.url)))
const order = (letters, strength = 2) => s => ({
  pick: letters.indexOf(s.a.area) < letters.indexOf(s.b.area) ? s.a.area : s.b.area, strength
})
function run(answer, ratings = '222222', mirror = false) {
  const input = { ...createDefaultQuizInput(), mirror }
  warmUps.forEach((q,i) => { input.riasecAnswers[q.id] = Number(ratings[i]) })
  const ask = (q,i) => { input.pairs[q.id] = answer(q,i,input) }
  roundRobin.forEach(ask)
  followUps(input).forEach((q,i) => ask(q,i+15))
  return input
}
function sameChoices(letters, mirror) {
  return run((q,i,x) => i<15 ? scaleAnswer(q,mirror,(letters[i]==='A') !== mirror ? 0 : 4)
    : x.pairs[roundRobin[newScenes.indexOf(q)].id], '222222', mirror)
}
test('the inclusive decision at 54/90 is insensitive to floating point and side order', () => {
  for (const mirror of [true,false]) {
    for (const letters of ['BABABABAAAAAAAA','BABAABBAAAAAAAA']) {
      const p = choiceProfile(sameChoices(letters,mirror))
      assert.equal(p.evidence.agreement, .6)
      assert.equal(p.evidence.reason, undefined)
      assert(p.signal > 0)
    }
  }
})
test('an incoherent profile stays open even at the old 0.4 boundary', () => {
  for (const mirror of [true,false]) {
    for (const letters of ['BBAAAABAAAAAAAAAABA','BAAABABAAABBAAAAABA']) {
      const p = choiceProfile(run((s,i) => scaleAnswer(s,mirror,(letters[i]==='A') !== mirror ? 0 : 4),'222222',mirror))
      assert.equal(p.evidence.reason,'mixed')
      assert.equal(p.signal,0)
    }
  }
})
test('relative comparisons alone cannot turn broadly negative warm-ups into a high match', () => {
  const input = run(order('ECIRSA'),'120011')
  const result = analyzeStudent(data,input)
  assert.equal(result.evidence.reason,'lowInterest')
  assert(!result.showMatches)
  assert(result.allScored.every(m => m.totalPct===0))
  assert.doesNotMatch(result.externalPrompt,/\d+%|\/100/)
  assert.equal(choiceProfile(run(order('ECIRSA'),'222222')).evidence.reason, undefined)
})
test('missing and reversed rechecks do not warrant ranked results', () => {
  for (const mode of ['skip','reverse']) {
    const input = run((s,i) => i < 15 ? order('RIASEC')(s) : mode==='skip' ? 'skip' : order('CESAIR')(s))
    const p = choiceProfile(input)
    assert.equal(p.evidence.rechecked,mode==='skip' ? 0 : 3)
    assert.equal(p.evidence.reversals,mode==='skip' ? 0 : 3)
    assert.equal(p.evidence.reason,mode==='skip' ? 'insufficient' : 'mixed')
    assert.equal(p.signal,0)
  }
  const missing = run(order('RIASEC'))
  delete missing.pairs[followUps(missing)[0].id]
  assert.equal(choiceProfile(missing).evidence.reason,'insufficient')
})
test('lower ties do not cause a close-leaders warning, and a shared lead does', () => {
  for (const area of 'RIASEC') {
    const x = run(q => [q.a.area,q.b.area].includes(area) ? {pick:area,strength:2} : 'equal')
    const r = analyzeStudent(data,x)
    assert.equal(r.archetype.topCode,area)
    assert.equal(r.validity.status,'valid')
    assert.equal(r.studentRiasec[area],90)
    assert.equal(r.traitBreakdown[0].confidence,'strong')
  }
  const top = k => 'EA'.includes(k)
  const q = run(s => top(s.a.area)===top(s.b.area)?'equal':{pick:top(s.a.area)?s.a.area:s.b.area,strength:2})
  const r = analyzeStudent(data,q)
  assert.equal(r.validity.status,'low_diff')
  assert.deepEqual([...r.archetype.topCode].sort(), ['A','E'])
})
test('skipped comparisons are never presented as answered', () => {
  const x = run(() => 'skip')
  const e = choiceProfile(x).evidence
  assert.equal(e.answered,0)
  assert.equal(e.skipped,20)
  assert.equal(e.directional + e.equal + e.skipped,e.core+e.extra)
  assert(Object.values(e.areas).every(k => k.compared===0))
})
test('edited routes give identical scores and job order to fresh answers', () => {
  const old = run(order('RIASEC'))
  const fresh = run(order('IASECR'),'443123')
  const changed = { ...fresh, pairs: { ...old.pairs, ...fresh.pairs }, duelAnswers:{ obsolete:'S' } }
  assert(Object.keys(changed.pairs).length > Object.keys(fresh.pairs).length)
  assert.deepEqual(onRoute(changed).pairs,fresh.pairs)
  assert.deepEqual(choiceProfile(changed),choiceProfile(fresh))
  const snapshot = x => analyzeStudent(data,x).allScored.map(m=>[m.card.id,m.totalPct])
  assert.deepEqual(snapshot(changed),snapshot(fresh))
})
test('a small change in strength changes the index without reversing well-separated job suggestions', () => {
  const x = run(order('RIASEC'))
  const a = choiceProfile(x)
  const b = choiceProfile(run((q,i) => order('RIASEC',i===0?1:2)(q)))
  assert.notDeepEqual(a.vector,b.vector)
  assert.equal(a.matchVector.length,6)
  assert.deepEqual(a.matchVector,b.matchVector)
  assert(b.signal<a.signal)
  assert(a.signal<1)
})
test('unanswered warm-ups and invented choices never supply missing evidence', () => {
  const q = run(order('RIASEC'))
  const x = { ...q, pairs: { ...q.pairs, 'pair-3': {pick:'R', strength:1} } }
  assert.equal(choiceProfile(x).evidence.reason, 'insufficient')
  delete q.riasecAnswers.crane
  assert.equal(choiceProfile(q).evidence.reason,'insufficient')
})

test('optional work style rounds exact half points up, including 44.5', () => {
  const x = run(order('RIASEC'))
  x.sliders = { handsDigital:15, soloPeople:15, structCreative:15, fastAcademic:15 }
  const card = { ...data.cards[0], style:[4.59,3.69,2.75,4.25] }
  const result = analyzeStudent({...data,cards:[card,...data.cards.slice(1)]},x)
  const match = result.allScored.find(v=>v.card.id===card.id)
  assert.equal(match.breakdown.styleNlpPct,45)
})
test('skill importance uses the same half-up rounding for one or several skills', () => {
  const card = { skills:[{name:'Science',score:1.38}], tskills:[] }
  assert.equal(skillFit(card,['analysis']).pct,10)
  card.skills = [{name:'Science',score:2.88},{name:'Instructing',score:3.62},{name:'Active Listening',score:3.88}]
  assert.equal(skillFit(card,['analysis','people','explain']).pct,62)
  assert.equal(skillFit(card,['explain','people','analysis']).pct,62)
  assert.equal(skillFit(card,['quality']).pct,null)
})
test('editing points to the first missing pair until all replacements have an answer', () => {
  const input = { ...run(order('RIASEC')), step:1, editing:true }
  const current = followUps(input)
  const missing = current[1].id
  delete input.pairs[missing]
  const journey = journeyFor(input)
  assert.equal(journey.pendingPairStep,journey.firstExtra + 1)
  input.step = journey.pendingPairStep
  assert.equal(journeyFor(input).pendingPairStep,input.step)
  input.pairs[missing] = 'skip'
  assert.equal(journeyFor(input).pendingPairStep,null)
})
test('an unavailable old item bank uses the same hybrid route and scores as a fresh run', {skip:hasMiniIp}, () => {
  const x = run(order('SCEAIR'))
  const y = { ...x, mode:'minip30', duelAnswers:{ obsolete:'A' } }
  const review = journeyFor(y)
  assert.equal(review.questions.length,6)
  assert.equal(review.legacy.length,0)
  assert.deepEqual(review.pairs,journeyFor(x).pairs)
  const snapshot = input => analyzeStudent(data,input).allScored.map(m=>[m.card.id,m.totalPct])
  assert.deepEqual(snapshot(x),snapshot(y))
})
