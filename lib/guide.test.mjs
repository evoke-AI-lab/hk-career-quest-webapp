import assert from 'node:assert/strict'
import { test } from 'node:test'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import manifest from '../365.json' with { type: 'json' }
import { filesOnMain, guideMistakes } from './guide.ts'

const { guide, repoUrl } = manifest
const problems = (value) => guideMistakes(value, repoUrl).map((message) => message.split(': ')[0])

test('the portal accepts the bilingual career guide and finds its printable cards', () => {
  assert.deepEqual(guideMistakes(guide, repoUrl), [])
  const files = filesOnMain(guide)
  assert.ok(files.length > 0)
  for (const file of files) assert.ok(existsSync(join(import.meta.dirname, '..', file)), file)
})

test('search limits count Unicode characters and apply to each language', () => {
  const search = (word, count) => problems({ search: { 'zh-HK': [word], en: Array(count).fill('careers') } })
  assert.deepEqual(search('𨋢'.repeat(40), 15), [])
  assert.deepEqual(search('𨋢'.repeat(41), 16), ['guide.search.zh-HK.0', 'guide.search.en'])
})

test('missing translations, long answers and unknown guide keys identify the faulty field', () => {
  assert.deepEqual(problems({ classroom: { en: 'Compare three jobs' } }), ['guide.classroom.zh-HK'])
  const question = guide.faq[0]
  assert.deepEqual(problems({ faq: [{ ...question, answer: { ...question.answer, en: 'x'.repeat(601) } }] }), ['guide.faq.0.answer.en'])
  assert.deepEqual(problems({ FAQ: [] }), ['guide.FAQ'])
})

test('materials must be reviewed downloads of this repository', () => {
  const item = guide.materials[0]
  for (const url of [item.url.replace('/main/', '/feature/'), item.url.replace('hk-career-quest-webapp', 'other'), item.url + '.png']) {
    assert.deepEqual(problems({ materials: [{ ...item, url }] }), ['guide.materials.0.url'])
  }
})
