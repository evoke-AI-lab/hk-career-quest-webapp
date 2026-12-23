import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { brotliCompressSync, gzipSync } from 'node:zlib'
import { unpack } from './columns.ts'
import { splitCareers } from './split.ts'

const source = JSON.parse(readFileSync(new URL('./careers_oss.json', import.meta.url), 'utf8'))
const files = splitCareers(source)
const received = (packed) => unpack(JSON.parse(JSON.stringify(packed)))

test('the files hold what the source holds, for every career', () => {
  const cards = received(files.cards)
  const texts = received(files.texts)
  const details = files.details.map((file) => new Map(received(file).map((c) => [c.slug, c])))
  assert.equal(cards.length, source.cards.length)

  const notSent = new Set()
  source.cards.forEach((career, n) => {
    const { file, ...card } = cards[n]
    const got = { ...card, ...texts[n], ...details[file].get(career.slug) }
    for (const field of Object.keys(career)) {
      if (field in got) assert.deepEqual(got[field], career[field], `${career.slug}: ${field}`)
      else notSent.add(field)
    }
  })
  assert.deepEqual([...notSent].sort(), ['id', 'job_zone', 'onet_edu', 'realm', 'rel_ext', 'tskills', 'work_styles'])
  assert.deepEqual({ ...files.core, cards: source.cards }, source)
})

test('the careers of the first page are less than 70 KB compressed, and there are few files', () => {
  const text = JSON.stringify(files.cards)
  assert.ok(brotliCompressSync(text).length < 70_000)
  assert.ok(gzipSync(text, { level: 9 }).length < 70_000)
  assert.ok(files.details.length <= 12)
})

test('data the split does not know stops the build', () => {
  const [first, ...rest] = source.cards
  const withCards = (cards) => () => splitCareers({ ...source, meta: { ...source.meta, card_count: cards.length }, cards })
  assert.throws(withCards([{ ...first, salary: 1 }, ...rest]), /"salary" of medical_doctor/)
  const { hook_en: _, ...withoutHook } = first
  assert.throws(withCards([withoutHook, ...rest]), /"hook_en" of medical_doctor/)
  assert.throws(withCards([first, first]), /twice/)
  assert.throws(() => splitCareers({ ...source, cards: rest }), /card_count/)
})
