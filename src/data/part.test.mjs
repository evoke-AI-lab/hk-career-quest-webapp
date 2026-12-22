import { afterEach, mock, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPart, TIMEOUT_MS, together } from './part.ts'

afterEach(() => mock.timers.reset())
const settled = () => new Promise((resolve) => setImmediate(resolve))
const never = () => new Promise(() => {})

test('a download that never ends counts as failed after a minute, also one that cannot be stopped', async () => {
  mock.timers.enable({ apis: ['setTimeout'] })
  const attempts = []
  const part = createPart((signal, failures) => {
    attempts.push({ signal, failures })
    return failures === 0 ? never() : Promise.resolve('here')
  }, () => {})

  const first = part.load()
  mock.timers.tick(TIMEOUT_MS - 1)
  await settled()
  assert.equal(part.state, 'loading')
  assert.equal(attempts[0].signal.aborted, false)

  mock.timers.tick(1)
  await assert.rejects(first)
  assert.equal(part.state, 'failed')
  assert.equal(attempts[0].signal.aborted, true) // stops a fetch(); an import() goes on, but nobody waits for it
  assert.equal(TIMEOUT_MS, 60_000)

  // The second attempt is a new one, and is told so: an import() needs another address for that.
  assert.equal(await part.load(), 'here')
  assert.deepEqual(attempts.map((a) => a.failures), [0, 1])
})

test('what came in time is not ended later', async () => {
  mock.timers.enable({ apis: ['setTimeout'] })
  let used
  const part = createPart(async (signal) => { used = signal; return 1 }, () => {})
  await part.load()
  mock.timers.tick(TIMEOUT_MS)
  assert.equal(used.aborted, false)
  assert.equal(part.state, 'ready')
})

test('a part counts its failures in a row, until it is there', async () => {
  let works = false
  const seen = []
  const part = createPart(async () => { if (!works) throw new Error('no'); return 1 }, () => seen.push(`${part.state} ${part.failures}`))
  await assert.rejects(part.load())
  await assert.rejects(part.load())
  works = true
  await part.load()
  assert.deepEqual(seen, ['loading 0', 'failed 1', 'loading 1', 'failed 2', 'loading 2', 'ready 0'])
})

test('several parts together: failed when one is, ready when all are', () => {
  const load = (state, failures = 0) => ({ state, failures })
  assert.deepEqual(together([]), load('ready'))
  assert.deepEqual(together([load('ready'), load('ready')]), load('ready'))
  assert.deepEqual(together([load('ready'), load('idle')]), load('idle'))
  assert.deepEqual(together([load('idle'), load('loading', 1)]), load('loading', 1))
  assert.deepEqual(together([load('failed', 2), load('loading', 1), load('ready')]), load('failed', 2))
})
