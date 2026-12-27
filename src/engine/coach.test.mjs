// The coach answers with what the question needs, and with nothing less.
import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createCareers } from '../data/careers.ts'
import { splitCareers } from '../data/split.ts'
import { DEMO_PRESETS, analyzeStudent } from './aiEngine.ts'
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
  return { broken, careers }
}
const quiz = { ...DEMO_PRESETS.tech, freeText: 'PRIVATE_TEST_NOTE' }
const ask = (over = {}) => ({ lang: 'en', quiz, aiResult: null, selected: [], ...over })

test('a missing index or missing texts block the catalogue and can be retried before answering', async () => {
  for (const pattern of [/cards/, /texts/]) {
    const { careers, broken } = await careersWithout(pattern)
    await assert.rejects(careers.search.load())
    assert.equal(careers.search.state, 'failed')
    assert.equal(careers.search.value, null)
    broken.pattern = null
    const data = await careers.search.load()
    assert.equal(data.cards.length, 923)
    assert.ok(offlineAnswer(ask(), data.cards, 'custom', 'What can I try?').length > 0)
  }
})

test('general and named questions work offline, even with unavailable details', async () => {
  const { careers } = await careersWithout(/details/)
  const { cards } = await careers.search.load()
  const chosen = cards[0]
  await assert.rejects(careers.loadDetails([chosen]))
  for (const lang of ['en','tc']) {
    const title = lang === 'tc' ? chosen.title_tc : chosen.title_en
    assert.ok(!offlineAnswer(ask({lang}), cards, 'custom', 'Careers?').includes(title))
    assert.ok(offlineAnswer(ask({lang}), cards, 'custom', 'HKHC 001').includes(title))
    assert.ok(offlineAnswer(ask({lang, selected:[chosen]}), cards, 'compare', '').includes(title))
  }
})

test('profile and selected careers have separate opt-ins and no raw answers', async () => {
  const { careers } = await careersWithout(/details/)
  const data = await careers.search.load()
  const selected = data.cards.slice(0,4)
  for (const lang of ['en','tc']) {
    const base = ask({ selected, lang })
    assert.equal(contextToSend(base, false, true), '')
    const pending = { ...base, aiResult: analyzeStudent(data, quiz) }
    assert.doesNotMatch(contextToSend(pending,false,true), /RIASEC|PRIVATE_TEST_NOTE|\d+%/)
    const full = { ...base, aiResult: analyzeStudent(data, quiz, "IRC") }
    assert.equal(contextToSend(full), '')
    const cards = contextToSend(full,true)
    const profile = contextToSend(full,false,true)
    assert.equal(contextToSend(full,true,true), [cards,profile].join('\n'))
    assert.match(profile, /RIASEC/)
    assert.doesNotMatch(profile, /HKHC 00[123]|PRIVATE_TEST_NOTE|undefined/)
    assert.equal(cards.match(/HKHC 00/g).length,3)
    assert.doesNotMatch(cards, /HKHC 004|PRIVATE_TEST_NOTE|undefined/)
  }
})

test('a request snapshot still refers to the original career after another one is selected', async () => {
  const { careers, broken } = await careersWithout(/details/)
  const { cards } = await careers.search.load()
  const original = ask({ selected: [cards[0]] })
  const snapshot = contextToSend(original,true)
  await assert.rejects(careers.loadDetails(original.selected))
  const other = ask({ selected: [cards[1]] })
  assert.notEqual(contextToSend(other,true), snapshot)
  broken.pattern = null
  const [first] = await careers.loadDetails(original.selected)
  assert.equal(first.slug, cards[0].slug)
  assert.equal(contextToSend(original,true), snapshot)
  assert.ok(snapshot.includes(first.title_en))
  assert.ok(!snapshot.includes(cards[1].title_en))
})
