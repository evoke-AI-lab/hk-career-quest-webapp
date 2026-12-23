// While the careers' texts are not there, a finished test has no result yet. That is not the same as no test.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { analyzeStudent, DEMO_PRESETS } from './aiEngine.ts'
import { orderInUse, compareByOrder } from './listOrder.ts'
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

test('without a result the order "match" is the order by pay, by name and in fact', () => {
  assert.equal(orderInUse('match', null), 'pay')
  assert.equal(orderInUse('match', result), 'match')
  for (const order of ['pay', 'growth', 'qf', 'alpha']) {
    assert.equal(orderInUse(order, null), order)
    assert.equal(orderInUse(order, result), order)
  }
  const sorted = (order, aiResult) => [...source.cards].sort(compareByOrder(orderInUse(order, aiResult), aiResult))
  const waiting = sorted('match', null)
  assert.deepEqual(waiting.map((c) => c.slug), sorted('pay', null).map((c) => c.slug))
  assert.ok(waiting.every((c, n) => n === 0 || c.csd.med_hkd <= waiting[n - 1].csd.med_hkd))
  const matched = sorted('match', result).map((c) => result.bySlug[c.slug].totalPct)
  assert.ok(matched.every((pct, n) => n === 0 || pct <= matched[n - 1]))
  const names = sorted('alpha', null).map((c) => c.title_en)
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b)))
})
