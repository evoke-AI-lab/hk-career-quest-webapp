import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { t } from '../../lib/i18n.ts'
import { askPortalCoach } from './portalCoach.ts'

const realFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = realFetch })
const PATH = '/hk-career-quest-webapp/api/coach'
const ask = (signal = new AbortController().signal) => askPortalCoach('HKHC 001', 'How do I start?', 'en', signal, PATH)

test("a question goes to the app's own server only, with the attached summary and without any key", async () => {
  const calls = []
  globalThis.fetch = async (...call) => { calls.push(call); return Response.json({ reply: 'Try a project.' }) }
  assert.deepEqual(await ask(), { ok: true, reply: 'Try a project.' })
  assert.equal(calls.length, 1)
  const [url, init] = calls[0]
  assert.equal(url, PATH)
  assert.deepEqual(JSON.parse(init.body), { lang: 'en', question: 'How do I start?', context: 'HKHC 001' })
  assert.deepEqual(Object.keys(init.headers), ['Content-Type'])
})

test('a visitor without credit is told so in both languages, and any other failure has a text too', async () => {
  globalThis.fetch = async () => Response.json({ error: { code: 'credit_exhausted' } }, { status: 402 })
  const none = await ask()
  assert.deepEqual(none, { ok: false, error: 'noCredit' })
  assert.equal(t('zh-HK', none.error), '你現在沒有可用的 AI 額度')
  assert.equal(t('en', none.error), 'You have no AI credit to use at the moment')
  for (const fail of [
    async () => new Response('Bad gateway', { status: 502 }),
    async () => Response.json({ error: { code: 'constructor' } }, { status: 500 }),
    async () => Response.json({}),
    async () => { throw Error('offline') },
  ]) {
    globalThis.fetch = fail
    assert.deepEqual(await ask(), { ok: false, error: 'coachError' })
  }
})
