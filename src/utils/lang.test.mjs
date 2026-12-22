// `npm test`. Node.js runs lang.ts as it is: it leaves out the types itself.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { visitorLang } from './lang.ts'

const starts = (languages, expected) => assert.equal(visitorLang(languages), expected, languages.join(','))

test("the app starts in the first of the browser's languages it knows", () => {
  starts(['zh-HK', 'zh', 'en'], 'tc')
  starts(['en-GB', 'en', 'zh-HK'], 'en')
  starts(['ja', 'zh-TW', 'en'], 'tc')
  starts(['fr', 'en', 'zh'], 'en')
})

test('Cantonese (yue) counts as Chinese', () => {
  for (const first of ['yue', 'yue-HK', 'yue-Hant-HK', 'YUE-hk']) starts([first, 'en'], 'tc')
  starts(['en', 'yue-HK'], 'en')
})

test('it starts in English when it knows none of them', () => {
  for (const languages of [[], ['fr'], ['zha', 'enm', 'yuex']]) starts(languages, 'en')
})
