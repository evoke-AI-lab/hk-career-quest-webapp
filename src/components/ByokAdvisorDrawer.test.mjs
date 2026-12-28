// `npm test`. Loads the coach's panel as each build does, with vite.config.ts, and writes it as HTML. That no part of the
// visitor's own key is in the portal's files at all, vite.config.ts checks at each build.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PORTAL, htmlIn } from './as-built.mjs'

const panelIn = (env, langs, messages = []) => htmlIn(env, '/src/components/ByokAdvisorDrawer.tsx', 'ByokAdvisorDrawer', langs.map((lang) => ({
  open: true, lang, quiz: { form: 'S4' }, aiResult: null, cards: [], initialCards: [], compareCards: [], messages,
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

const shown = async (role, content) => (await panelIn(PORTAL, ['tc'], [{ id: '1', role, content }]))[0]

test("the bold and the headings of the coach's answer are shown as bold, without their signs", async () => {
  const html = await shown('assistant', '## 兩個職業\n**城市規劃師**：看整區。\n**土地測量師**：量度土地。')
  for (const bold of ['兩個職業', '城市規劃師', '土地測量師']) assert.ok(html.includes(`<strong>${bold}</strong>`), bold)
  assert.doesNotMatch(html, /\*\*|## /)
})

test('a star that begins a line of the answer is shown as a point of a list', async () => {
  assert.match(await shown('assistant', '下一步：\n* 觀察校園人流\n  * 量度課室'), /下一步：\n• 觀察校園人流\n {2}• 量度課室/)
})

test('a sign that is no Markdown stays in the answer', async () => {
  assert.match(await shown('assistant', '2 * 3 * 4 = 24，C# 是 #1，**未完'), /2 \* 3 \* 4 = 24，C# 是 #1，\*\*未完/)
})

test('HTML in an answer stays text', async () => {
  assert.match(await shown('assistant', '**<img src=x>**'), /<strong>&lt;img src=x&gt;<\/strong>/)
})

test('what the visitor wrote is shown as they wrote it', async () => {
  assert.match(await shown('user', '**我** 想問'), /\*\*我\*\* 想問/)
})
