// For the tests of components: one of them as HTML, loaded with vite.config.ts as each build loads it.
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

/** What `npm run build:365` sets. `{}` is a copy that runs on its own. */
export const PORTAL = { BUILT_FOR_PORTAL: '1', VITE_BASE_PATH: '/hk-career-quest-webapp/' }

/** The component `name` of the file `path`, once for each of `cases` (its props), in a build with the environment `env`. */
export async function htmlIn(env, path, name, cases) {
  Object.assign(process.env, env)
  const vite = await createServer({
    appType: 'custom', logLevel: 'error', server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true },
  })
  try {
    const component = (await vite.ssrLoadModule(path))[name]
    return cases.map((props) => renderToStaticMarkup(createElement(component, props)))
  } finally {
    await vite.close()
    for (const name of Object.keys(env)) delete process.env[name]
  }
}
