// `npm test`. Loads the coach's panel as each build does, with vite.config.ts, and writes it as HTML. That no part of the
// visitor's own key is in the portal's files at all, vite.config.ts checks at each build.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PORTAL, htmlIn } from './as-built.mjs'

const panelIn = (env, langs) => htmlIn(env, '/src/components/ByokAdvisorDrawer.tsx', 'ByokAdvisorDrawer', langs.map((lang) => ({
  open: true, lang, quiz: { form: 'S4' }, aiResult: null, cards: [], initialCards: [], compareCards: [], messages: [],
  byok: { mode: 'offline', provider: 'openai', apiKey: '', model: '', openaiBaseUrl: '' },
})))

test('under the portal the coach offers 365 AI, in both languages', async () => {
  for (const html of await panelIn(PORTAL, ['tc', 'en'])) assert.match(html, /id="advisor-mode-online"[^>]*>365 AI</)
})

test("a copy that runs on its own offers the visitor's own key instead", async () => {
  const [html] = await panelIn({}, ['en'])
  assert.match(html, /id="advisor-mode-online"[^>]*>Use my API key</)
  assert.doesNotMatch(html, /365 AI/)
})
