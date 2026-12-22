// The coach answers with what the question needs, and with nothing less.
import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createCareers } from '../data/careers.ts'
import { splitCareers } from '../data/split.ts'
import { DEMO_PRESETS } from './aiEngine.ts'
import { contextToSend, offlineAnswer } from './coach.ts'

const files = splitCareers(JSON.parse(readFileSync(new URL('../data/careers_oss.json', import.meta.url), 'utf8')))
const served = { '/cards': files.cards, '/texts': files.texts, ...Object.fromEntries(files.details.map((d, n) => [`/details-${n}`, d])) }
const realFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = realFetch })

/** The careers, with the addresses that match `broken.pattern` out of reach. */
async function careersWithout(pattern) {
  const broken = { pattern }
  globalThis.fetch = async (url) => (broken.pattern?.test(url) ? new Response('', { status: 503 }) : Response.json(served[url]))
  const careers = createCareers({ core: files.core, cards: '/cards', texts: '/texts', details: files.details.map((_, n) => `/details-${n}`) })
  const { cards } = await careers.cards.load()
  return { broken, careers, card: (slug) => cards.find((c) => c.slug === slug) }
}
const quiz = DEMO_PRESETS.tech
const ask = (over) => ({ topic: 'compare', history: [{ id: 'u', role: 'user', content: 'Which one?' }], quiz, analysed: null, focusCard: null, compareCards: [], ...over })

test('a finished test whose result cannot be loaded is not taken for no test', async () => {
  const { broken, careers } = await careersWithout(/texts/)
  assert.match(await offlineAnswer(careers, ask(), 'en'), /Run the Quick AI Quiz/)
  assert.doesNotMatch(await contextToSend(careers, ask(), 'en'), /Matched Archetype/)

  const question = ask({ analysed: quiz })
  await assert.rejects(offlineAnswer(careers, question, 'en'))
  await assert.rejects(contextToSend(careers, question, 'en'))

  broken.pattern = null
  assert.match(await offlineAnswer(careers, question, 'en'), /Offline Instant Comparison/)
  assert.match(await offlineAnswer(careers, question, 'tc'), /離線即時對比分析/)
  assert.match(await contextToSend(careers, question, 'en'), /Matched Archetype/)
})

test('an offline question about a named career does not wait for the result it does not use', async () => {
  const { careers, card } = await careersWithout(/texts/)
  assert.match(await offlineAnswer(careers, ask({ analysed: quiz, focusCard: card('lawyer') }), 'en'), new RegExp(card('lawyer').title_en))
})

test("a question to the pupil's own AI needs only the details of the career in focus", async () => {
  const { broken, careers, card } = await careersWithout(/details/)
  const compareCards = [card('lawyer'), card('architect')]
  const context = await contextToSend(careers, ask({ compareCards }), 'en')
  assert.match(context, /Comparing Cards: .* AI resilience\) vs /)
  assert.doesNotMatch(context, /undefined/)

  const focused = ask({ compareCards, focusCard: card('chef') ?? card('pharmacist') })
  await assert.rejects(contextToSend(careers, focused, 'en'))
  broken.pattern = null
  assert.match(await contextToSend(careers, focused, 'en'), /Alt Track: \S/)
})

test('a question that is tried again is still about the career it was asked about', async () => {
  const { broken, careers, card } = await careersWithout(/details/)
  const lawyer = card('lawyer')
  const architect = card('architect')
  const question = ask({ focusCard: lawyer })
  await assert.rejects(offlineAnswer(careers, question, 'en'))
  await assert.rejects(contextToSend(careers, question, 'en'))

  // Another career is opened and asked about before the first question is tried again
  broken.pattern = null
  assert.ok((await offlineAnswer(careers, ask({ focusCard: architect }), 'en')).includes(architect.title_en))
  for (const answer of [offlineAnswer, contextToSend]) {
    const text = await answer(careers, question, 'en')
    assert.ok(text.includes(lawyer.title_en))
    assert.ok(!text.includes(architect.title_en))
  }
})
