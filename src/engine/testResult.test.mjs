// While the careers' texts are not there, a finished test has no result yet. That is not the same as no test.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { analyzeStudent, DEMO_PRESETS } from './aiEngine.ts'
import { compareByOrder } from './listOrder.ts'
import { hkFacts } from '../utils/hongKong.ts'
import { resultState } from './testResult.ts'

const source = JSON.parse(readFileSync(new URL('../data/careers_oss.json', import.meta.url), 'utf8'))
const answers = DEMO_PRESETS.tech
const result = analyzeStudent(source, answers)

test('no test, a result that is loading, one that failed and one that is there are four different states', () => {
  for (const load of ['idle', 'loading', 'failed', 'ready']) assert.equal(resultState(null, null, load), 'none')
  assert.equal(resultState(answers, null, 'idle'), 'loading')
  assert.equal(resultState(answers, null, 'loading'), 'loading')
  assert.equal(resultState(answers, null, 'failed'), 'failed')
  assert.equal(resultState(answers, result, 'ready'), 'ready')
})

test('number, published group income and name are independent of test results', () => {
  const hits = source.cards.map(card => ({ card, score: 0 }))
  const sorted = mode => [...hits].reverse().sort(compareByOrder(mode)).map(hit => hit.card)
  assert.deepEqual(sorted('number').map(c => c.id), source.cards.map(c => c.id))
  const groups = sorted('group').map(c => hkFacts(c).group?.amount ?? -1)
  assert.deepEqual(groups, [...groups].sort((a,b) => b-a))
  const names = sorted('alpha').map(c => c.title_en)
  assert.deepEqual(names, [...names].sort((a,b) => a.localeCompare(b)))
  const two = [hits[0], { ...hits[1], score: 1 }]
  assert.equal(two.sort(compareByOrder('number', 'jobs'))[0].card.id, 2)
  assert.equal(two.sort(compareByOrder('number', ' '))[0].card.id, 1)
  const scores = result.allScored.map(c => c.totalPct)
  assert.deepEqual(scores, [...scores].sort((a,b) => b-a))
})
