// `npm test`. Loads the component as each build does, with vite.config.ts, and writes it as HTML.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PORTAL, htmlIn } from './as-built.mjs'

const barIn = (env, ...langs) => htmlIn(env, '/src/components/PortalBar.tsx', 'PortalBar', langs.map((lang) => ({ lang })))

test('under the portal a visitor finds the way back to its front page, in both languages', async () => {
  const [chinese, english] = await barIn(PORTAL, 'tc', 'en')
  assert.match(chinese, /<a [^>]*href="\/"/)
  assert.match(chinese, /aria-label="返回 365"/)
  assert.match(english, /aria-label="Back to 365"/)
})

test('a copy that runs on its own has no portal to go back to, also when it is served from a folder', async () => {
  assert.deepEqual(await barIn({}, 'en'), [''])
  assert.deepEqual(await barIn({ VITE_BASE_PATH: '/careers/' }, 'en'), [''])
})
