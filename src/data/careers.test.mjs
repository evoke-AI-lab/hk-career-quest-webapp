import { afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createCareers } from './careers.ts'
import { splitCareers } from './split.ts'

const source = JSON.parse(readFileSync(new URL('./careers_oss.json', import.meta.url), 'utf8'))
const files = splitCareers(source)
const served = new Map([['/cards.json', files.cards], ['/texts.json', files.texts], ...files.details.map((d, n) => [`/details-${n}.json`, d])])
const addresses = { core: files.core, cards: '/cards.json', texts: '/texts.json', details: files.details.map((_, n) => `/details-${n}.json`) }

const realFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = realFetch })

/** Answers from `served`, except for the addresses in `broken`. Returns the list of what was asked for. */
function serve(broken = new Map()) {
  const asked = []
  globalThis.fetch = async (url) => {
    asked.push(url)
    if (broken.has(url)) return broken.get(url)()
    return Response.json(served.get(url))
  }
  return asked
}
const bySlug = (data, ...slugs) => slugs.map((slug) => data.cards.find((c) => c.slug === slug))

test('nothing is loaded before it is needed, and nothing twice', async () => {
  const asked = serve()
  const careers = createCareers(addresses)
  assert.deepEqual(asked, [])
  assert.equal(careers.cards.state, 'idle')
  assert.equal(careers.empty.meta.card_count, 923)

  const [data] = await Promise.all([careers.cards.load(), careers.cards.load()])
  assert.equal(careers.cards.state, 'ready')
  assert.equal(careers.cards.value, data)
  assert.equal(data.cards.length, 24)
  assert.equal(data.cards[23].hook_en, source.cards[23].hook_en)
  assert.deepEqual(asked, ['/cards.json'])

  const { cards } = await careers.search.load()
  assert.deepEqual(asked, ['/cards.json', '/texts.json'])
  assert.equal(cards[0].hook_tc, source.cards[0].hook_tc)
  assert.deepEqual(cards[922].tags, source.cards[922].tags)
})

test('details come in the file of the career, and only once for careers that share it', async () => {
  const asked = serve()
  const careers = createCareers(addresses)
  const used = bySlug(await careers.cards.load(), 'medical_doctor', 'chinese_medicine')
  assert.equal(careers.withDetails(used), null)
  assert.equal(careers.detailsLoad(used).state, 'idle')

  const loading = careers.loadDetails(used)
  assert.equal(careers.detailsLoad(used).state, 'loading')
  const [doctor] = await loading
  assert.equal(careers.detailsLoad(used).state, 'ready')
  assert.deepEqual(doctor.quests_tc, source.cards[0].quests_tc)
  assert.equal(doctor.title_en, 'Family Doctor')
  assert.equal(asked.length, 2)

  const all = await careers.loadDetails((await careers.search.load()).cards)
  assert.equal(all.length, 923)
  assert.equal(asked.length, 2 + addresses.details.length)
  assert.equal(careers.detailsLoad([]).state, 'ready')
  assert.deepEqual(careers.withDetails([]), [])
})

test('every failure can be tried again: no network, an error, and a page in place of the data', async () => {
  const failures = [
    () => { throw new TypeError('Failed to fetch') },
    () => new Response('Not found', { status: 404 }),
    () => new Response('<!doctype html><title>Sign in</title>', { headers: { 'content-type': 'text/html' } }),
  ]
  for (const failure of failures) {
    const broken = new Map([['/cards.json', failure]])
    serve(broken)
    const careers = createCareers(addresses)
    let changes = 0
    const stop = careers.subscribe(() => changes++)
    await assert.rejects(careers.search.load())
    assert.equal(careers.cards.state, 'failed')
    assert.equal(careers.search.state, 'failed')
    assert.ok(changes >= 4)

    broken.clear()
    const before = careers.version()
    assert.equal((await careers.search.load()).cards.length, 923)
    assert.equal(careers.cards.state, 'ready')
    assert.ok(careers.version() > before)

    const [card] = careers.cards.value.cards
    for (const address of addresses.details) broken.set(address, failure)
    await assert.rejects(careers.loadDetails([card]))
    assert.deepEqual(careers.detailsLoad([card]), { state: 'failed', failures: 1 })
    assert.equal(careers.withDetails([card]), null)
    broken.clear()
    assert.equal((await careers.loadDetails([card])).length, 1)
    stop()
  }
})

test('the single-file build has the same careers without any request', async () => {
  const asked = serve()
  const careers = createCareers(files)
  const { cards } = await careers.search.load()
  const [last] = await careers.loadDetails(cards.slice(-1))
  assert.equal(last.description, source.cards.at(-1).description)
  assert.deepEqual(asked, [])
})

test('a failed early read is consumed once, then retry uses a new request', async () => {
  const tag = { dataset: { file: '/cards.json' }, earlyRead: { controller: new AbortController(), response: Promise.resolve(null) } }
  const asked = serve()
  const careers = createCareers(addresses)
  const previous = globalThis.document
  try {
    globalThis.document = { getElementById: id => id === 'first-careers' ? tag : null }
    await assert.rejects(careers.cards.load())
    assert.deepEqual(asked, [])
    assert.equal(tag.earlyRead, undefined)
    assert.equal((await careers.cards.load()).cards.length, 24)
    assert.deepEqual(asked, ['/cards.json'])
  } finally {
    if (previous === undefined) delete globalThis.document
    else globalThis.document = previous
  }
})
