// `npm test`. Loads the component as each build does, with vite.config.ts, and writes it as HTML.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

async function barIn(env, lang) {
  Object.assign(process.env, env)
  const vite = await createServer({ appType: 'custom', logLevel: 'error', server: { middlewareMode: true, ws: false, watch: null } })
  try {
    const { PortalBar } = await vite.ssrLoadModule('/src/components/PortalBar.tsx')
    return renderToStaticMarkup(createElement(PortalBar, { lang }))
  } finally {
    await vite.close()
    for (const name of Object.keys(env)) delete process.env[name]
  }
}
const PORTAL = { BUILT_FOR_PORTAL: '1', VITE_BASE_PATH: '/hk-career-quest-webapp/' }

test('under the portal a visitor finds the way back to its front page, in both languages', async () => {
  const chinese = await barIn(PORTAL, 'tc')
  assert.match(chinese, /<a [^>]*href="\/"/)
  assert.match(chinese, /aria-label="返回 365"/)
  assert.match(await barIn(PORTAL, 'en'), /aria-label="Back to 365"/)
})

test('a copy that runs on its own has no portal to go back to, also when it is served from a folder', async () => {
  assert.equal(await barIn({}, 'en'), '')
  assert.equal(await barIn({ VITE_BASE_PATH: '/careers/' }, 'en'), '')
})
