// A small static file server for the built app (dist/), with the identity gate the portal requires, and the one request
// that is not for a file: under the portal, the AI coach's question, passed on to the portal's AI.
// Node built-ins only, so the deployed folder needs no `npm install`.
//
// Modes (decided once at start, from the environment and the build; no request can change them):
// - standalone:    no PORTAL_URL and a standalone build. Everything is served at `/`, no token needed.
// - portal:        PORTAL_URL is set and the build was made for the portal (`npm run build:365`). The app lives under
//                  `/<slug>/`, and every request except the health check needs a valid `x-365-identity` token.
// - misconfigured: a portal build without a usable PORTAL_URL, or PORTAL_URL with a standalone build. Everything except
//                  the health check is refused with 503, and the health check says "misconfigured". Never runs open.
//
// Environment: PORT [8080], HOST [0.0.0.0], PORTAL_URL (unset: standalone), APP_SLUG [hk-career-quest-webapp].
// Text files are sent compressed: the copies are made at build time (scripts/compress-dist.mjs), not here.
// The build marker dist/365-build.json is written by `npm run build:365` (BUILT_FOR_PORTAL=1).
import http from 'node:http'
import { createReadStream, readFileSync, realpathSync, statSync } from 'node:fs'
import { dirname, extname, join, posix, resolve, sep } from 'node:path'
import { pipeline } from 'node:stream'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { coachRules } from './coach-rules.mjs'

const DEFAULT_SLUG = 'hk-career-quest-webapp'
const SLUG_FORMAT = /^[a-z0-9][a-z0-9-]{0,39}$/
const IDENTITY_HEADER = 'x-365-identity'
const JWKS_PATH = '/.well-known/365-jwks.json'
const MAX_TOKEN_LENGTH = 8192
const LIFETIME_SECONDS = 300
const CLOCK_TOLERANCE_SECONDS = 30
const JWKS_REFRESH_MS = 60_000
const JWKS_TIMEOUT_MS = 5_000
const BUILD_MARKER = '365-build.json'

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.pdf': 'application/pdf',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.map': 'application/json; charset=utf-8',
}

/** The files that are worth compressing: text. scripts/compress-dist.mjs puts a `.br` and a `.gz` next to each. */
export const TEXT_EXTENSIONS = new Set(['.html', '.js', '.mjs', '.css', '.json', '.webmanifest', '.svg', '.txt', '.map'])
const COMPRESSED = { br: '.br', gzip: '.gz' }

// Files that must always be revalidated: the page, the service worker and the manifest.
const NO_CACHE_FILES = new Set(['index.html', 'sw.js', 'manifest.webmanifest'])

/** The configuration for one server, read once. */
export function readConfig(distDir, env = process.env) {
  const slug = (env.APP_SLUG ?? '').trim() || DEFAULT_SLUG
  if (!SLUG_FORMAT.test(slug)) throw new Error(`APP_SLUG is not a valid slug: ${JSON.stringify(slug)}`)
  const portalBase = `/${slug}/`

  let marker = null
  try {
    marker = JSON.parse(readFileSync(join(distDir, BUILD_MARKER), 'utf8'))
  } catch {
    marker = null // no marker: a standalone build
  }
  const builtForPortal = marker?.builtForPortal === true

  const rawUrl = (env.PORTAL_URL ?? '').trim()
  const portalUrl = rawUrl ? rawUrl.replace(/\/+$/, '') : null

  let mode
  let reason = ''
  if (!portalUrl) {
    mode = builtForPortal ? 'misconfigured' : 'standalone'
    if (builtForPortal) reason = 'portal build without PORTAL_URL'
  } else if (!isHttpUrl(portalUrl)) {
    mode = 'misconfigured'
    reason = 'PORTAL_URL is not an http(s) URL'
  } else if (!builtForPortal) {
    mode = 'misconfigured'
    reason = 'PORTAL_URL is set but dist/ is not a portal build (run npm run build:365)'
  } else if (marker.basePath !== portalBase) {
    mode = 'misconfigured'
    reason = `dist/ was built for ${JSON.stringify(marker.basePath)}, not ${portalBase}`
  } else {
    mode = 'portal'
  }

  return { slug, mode, reason, portalUrl: mode === 'portal' ? portalUrl : null, basePath: mode === 'standalone' ? '/' : portalBase }
}

function isHttpUrl(s) {
  try {
    const { protocol } = new URL(s)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Identity tokens: ES256 JWTs signed by the portal, verified with its published keys.
// ---------------------------------------------------------------------------------------------------------------------

const B64URL = /^[A-Za-z0-9_-]+$/

function decodeJson(part) {
  if (!B64URL.test(part)) return null
  try {
    const value = JSON.parse(Buffer.from(part, 'base64url').toString('utf8'))
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null
  } catch {
    return null
  }
}

/**
 * The portal's public keys, fetched on first use and kept by `kid`. An unknown `kid` triggers a refresh, but never more
 * than once a minute, so nobody can make this server hammer the portal. A failed fetch leaves the cache as it was.
 */
function createKeyStore(portalUrl, { now, fetchImpl, log }) {
  let keys = new Map()
  let lastAttempt = -Infinity
  let inFlight = null

  async function refresh() {
    lastAttempt = now()
    try {
      const res = await fetchImpl(portalUrl + JWKS_PATH, { signal: AbortSignal.timeout(JWKS_TIMEOUT_MS), redirect: 'error' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const body = await res.json()
      const next = new Map()
      for (const jwk of Array.isArray(body?.keys) ? body.keys : []) {
        if (!jwk || jwk.kty !== 'EC' || jwk.crv !== 'P-256' || typeof jwk.kid !== 'string') continue
        if (jwk.alg !== undefined && jwk.alg !== 'ES256') continue
        if (jwk.use !== undefined && jwk.use !== 'sig') continue
        if (typeof jwk.x !== 'string' || typeof jwk.y !== 'string') continue
        try {
          const key = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: jwk.x, y: jwk.y }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify'])
          next.set(jwk.kid, key)
        } catch {
          // a malformed key is skipped; the others still count
        }
      }
      keys = next
    } catch (e) {
      log(`[career-quest] could not get the portal's keys from ${portalUrl}${JWKS_PATH}: ${e?.message ?? e}`)
    }
  }

  return async function getKey(kid) {
    if (keys.has(kid)) return keys.get(kid)
    if (!inFlight && now() - lastAttempt >= JWKS_REFRESH_MS) inFlight = refresh().finally(() => (inFlight = null))
    if (inFlight) await inFlight
    return keys.get(kid) ?? null
  }
}

/** Resolves to true only for a token this portal signed for this app, within its lifetime. Never throws. */
async function verifyToken(token, { getKey, portalUrl, slug, now }) {
  if (typeof token !== 'string' || token.length === 0 || token.length > MAX_TOKEN_LENGTH) return false
  const parts = token.split('.')
  if (parts.length !== 3) return false
  const [h, p, s] = parts
  const header = decodeJson(h)
  // Only ES256, checked before any key is looked at: this refuses `none`, HS256 and every other algorithm.
  if (!header || header.alg !== 'ES256' || typeof header.kid !== 'string' || header.kid === '') return false
  if (!B64URL.test(s)) return false
  const signature = Buffer.from(s, 'base64url')
  if (signature.length !== 64) return false
  const payload = decodeJson(p)
  if (!payload) return false

  const key = await getKey(header.kid)
  if (!key) return false
  const valid = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, signature, Buffer.from(`${h}.${p}`, 'ascii'))
  if (!valid) return false

  const { iss, aud, sub, iat, exp, nbf } = payload
  if (iss !== portalUrl) return false
  if (!(aud === slug || (Array.isArray(aud) && aud.includes(slug)))) return false
  if (typeof sub !== 'string' || sub === '') return false
  if (!Number.isFinite(iat) || !Number.isFinite(exp)) return false
  const t = now() / 1000
  if (exp - iat > LIFETIME_SECONDS) return false // the portal issues 5-minute tokens; anything longer is not its token
  if (t >= exp + CLOCK_TOLERANCE_SECONDS) return false // expired
  if (t - iat > LIFETIME_SECONDS + CLOCK_TOLERANCE_SECONDS) return false // too old
  if (iat > t + CLOCK_TOLERANCE_SECONDS) return false // issued in the future
  if (nbf !== undefined && (!Number.isFinite(nbf) || nbf > t + CLOCK_TOLERANCE_SECONDS)) return false
  return true
}

// ---------------------------------------------------------------------------------------------------------------------
// Responses
// ---------------------------------------------------------------------------------------------------------------------

const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

/** A self-contained page (no script, no stylesheet, nothing from the app) with a message in both languages. */
function noticePage({ zh, en, href, linkZh, linkEn }) {
  const link = (lang, text) => (href ? `\n<p style="margin:0 0 .5rem" lang="${lang}"><a href="${escapeHtml(href)}" style="color:#14539a">${escapeHtml(text)}</a></p>` : '')
  return `<!doctype html>
<html lang="zh-HK">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>香港職涯探索卡 · HK Career Quest</title>
</head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;background:#f6f2eb;color:#1f2933">
<main style="max-width:28rem;padding:2rem;text-align:center">
<h1 style="font-size:1.25rem;margin:0 0 .5rem" lang="zh-HK">${escapeHtml(zh)}</h1>
<h1 style="font-size:1.25rem;margin:0 0 1.5rem" lang="en">${escapeHtml(en)}</h1>${link('zh-HK', linkZh)}${link('en', linkEn)}
</main>
</body>
</html>
`
}

function send(req, res, status, body, headers) {
  const buf = Buffer.from(body)
  res.writeHead(status, { 'x-content-type-options': 'nosniff', 'content-length': buf.length, ...headers })
  res.end(req.method === 'HEAD' ? undefined : buf)
}

const sendJson = (req, res, status, value) =>
  send(req, res, status, JSON.stringify(value), { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })

const sendHtml = (req, res, status, html) =>
  send(req, res, status, html, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' })

function sendNotFound(req, res, isApi) {
  if (isApi) return sendJson(req, res, 404, { error: { code: 'not_found' } })
  send(req, res, 404, 'Not found', { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' })
}

function cacheControl(relPath) {
  if (NO_CACHE_FILES.has(relPath)) return 'no-cache'
  if (relPath.startsWith('assets/')) return 'public, max-age=31536000, immutable' // file names carry a content hash
  return 'public, max-age=86400'
}

// ---------------------------------------------------------------------------------------------------------------------
// The AI coach under the portal. The portal authorizes the model, holds the key, and counts the call for the visitor.
// ---------------------------------------------------------------------------------------------------------------------

const COACH_PATH = 'api/coach'
/** The longest question (as the field on the page has it) and summary. Three cards with a report take about 2,000 characters. */
const COACH_QUESTION_CHARS = 4_000
const COACH_CONTEXT_CHARS = 8_000
/** Room for both texts in Chinese (3 bytes a character), and for JSON around them. */
const COACH_BODY_BYTES = 48_000
/** The longest answer. 300 words, or as much in Chinese, take well under this. */
const COACH_ANSWER_TOKENS = 1_000
/** A little more than the portal gives its provider (120 seconds): an answer that comes after we gave up is charged all the same. */
const COACH_TIMEOUT_MS = 125_000

/** The portal's reasons that a visitor may know, each with its own status. Anything else is our own `upstream_error`. */
const PORTAL_ERRORS = {
  invalid_request: 400,
  unauthenticated: 401,
  credit_exhausted: 402,
  account_inactive: 403,
  app_without_ai: 403,
  request_too_large: 413,
  rate_limited: 429,
  ai_paused: 503,
  ai_not_configured: 503,
  usage_unavailable: 503,
}

/** The body of a request as text, or null when it is longer than `limit` bytes. */
async function readBody(req, limit) {
  const chunks = []
  let size = 0
  // Not destroyed on the way out: the refusal still has to be sent.
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length
    if (size > limit) return null
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString('utf8')
}

/** What the page asks, checked: `{ lang, question, context }`, or null. */
function readQuestion(text) {
  let body
  try {
    body = JSON.parse(text)
  } catch {
    return null
  }
  const { lang, question, context } = body ?? {}
  if (lang !== 'tc' && lang !== 'en') return null
  if (typeof question !== 'string' || question.trim() === '' || question.length > COACH_QUESTION_CHARS) return null
  if (typeof context !== 'string' || context.length > COACH_CONTEXT_CHARS) return null
  return { lang, question: question.trim(), context }
}

/** Ask the portal's AI with the visitor's own token. Gives `{ reply }` or `{ code }`; never the portal's own message. */
async function askPortal({ lang, question, context }, { token, portalUrl, fetchImpl, log, left, model }) {
  const failed = (why) => {
    log(`[career-quest] the coach got no answer: ${why}`)
    return { code: 'upstream_error' }
  }
  // What a visitor writes or attaches is never part of the rules.
  const messages = [
    { role: 'system', content: coachRules(lang) },
    ...(context ? [{ role: 'user', content: `Career summary from the app:\n${context}` }] : []),
    { role: 'user', content: question },
  ]
  try {
    const res = await fetchImpl(`${portalUrl}/api/ai/v1/chat/completions`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ ...(model ? { model } : {}), messages, stream: false, max_completion_tokens: COACH_ANSWER_TOKENS }),
      signal: AbortSignal.any([AbortSignal.timeout(COACH_TIMEOUT_MS), left]),
      redirect: 'error',
    })
    const body = await res.json().catch(() => null)
    if (!res.ok) {
      const code = body?.error?.code
      const known = typeof code === 'string' && Object.hasOwn(PORTAL_ERRORS, code) && PORTAL_ERRORS[code] === res.status
      return known ? { code } : failed(`HTTP ${res.status}`)
    }
    const reply = body?.choices?.[0]?.message?.content
    return typeof reply === 'string' && reply.trim() ? { reply: reply.trim() } : failed('an empty answer')
  } catch (e) {
    if (left.aborted) return { code: 'upstream_error' } // nobody is there to read it, and nothing went wrong
    return failed(e?.name === 'TimeoutError' ? 'it took too long' : 'the portal could not be reached')
  }
}

/** The coach's question from the page, for a visitor whose `token` has been checked. */
async function askCoach(req, res, options) {
  const fail = (status, code) => sendJson(req, res, status, { error: { code } })
  // A form of another site cannot send this content type without asking first, so nobody spends a visitor's credit with one.
  if (!/^application\/json\s*(;|$)/i.test(req.headers['content-type'] ?? '')) return fail(415, 'invalid_request')
  const text = await readBody(req, COACH_BODY_BYTES)
  if (text === null) {
    res.setHeader('connection', 'close') // the rest of the body is not read
    return fail(413, 'request_too_large')
  }
  const question = readQuestion(text)
  if (!question) return fail(400, 'invalid_request')
  // A visitor who has left (Stop, or a closed page) pays nothing, as long as the portal has not asked its provider yet.
  const left = new AbortController()
  res.once('close', () => left.abort())
  const { reply, code } = await askPortal(question, { ...options, left: left.signal })
  if (code) return fail(PORTAL_ERRORS[code] ?? 502, code)
  sendJson(req, res, 200, { reply })
}

// ---------------------------------------------------------------------------------------------------------------------
// The server
// ---------------------------------------------------------------------------------------------------------------------

/**
 * Turn the request target into a path relative to dist/, or null. The path is decoded exactly once, must not contain a
 * NUL or a backslash, and after normalisation must still lie under the base path.
 */
function toRelativePath(url, basePath) {
  if (typeof url !== 'string' || !url.startsWith('/')) return null
  const rawPath = url.split('?')[0].split('#')[0]
  let decoded
  try {
    decoded = decodeURIComponent(rawPath)
  } catch {
    return null
  }
  if (decoded.includes('\0') || decoded.includes('\\')) return null
  const normalised = posix.normalize(decoded)
  if (basePath !== '/' && normalised === basePath.slice(0, -1)) return '' // `/<slug>` without the trailing slash
  if (!normalised.startsWith(basePath)) return null
  return normalised.slice(basePath.length)
}

function resolveFile(distRoot, rel) {
  const target = resolve(distRoot, '.' + posix.sep + rel)
  if (target !== distRoot && !target.startsWith(distRoot + sep)) return null
  try {
    const real = realpathSync(target)
    if (!real.startsWith(distRoot + sep)) return null
    const stat = statSync(real)
    return stat.isFile() ? { path: real, size: stat.size } : null
  } catch {
    return null
  }
}

/** The encodings of an `Accept-Encoding` header that this server has, the client's favourite first; Brotli wins a tie. */
function acceptedEncodings(header) {
  const quality = new Map()
  for (const item of (header ?? '').toLowerCase().split(',')) {
    const [name, ...params] = item.split(';').map((s) => s.trim())
    const q = params.find((p) => p.startsWith('q='))
    quality.set(name, q ? Number.parseFloat(q.slice(2)) || 0 : 1)
  }
  const of = (name) => quality.get(name) ?? quality.get('*') ?? 0
  return Object.keys(COMPRESSED).filter((name) => of(name) > 0).sort((a, b) => of(b) - of(a))
}

function serveFile(req, res, distRoot, file, rel) {
  const extension = extname(rel).toLowerCase()
  const isText = TEXT_EXTENSIONS.has(extension)
  let encoding
  for (const name of isText ? acceptedEncodings(req.headers['accept-encoding']) : []) {
    const compressed = resolveFile(distRoot, rel + COMPRESSED[name])
    if (!compressed) continue
    file = compressed
    encoding = name
    break
  }
  res.writeHead(200, {
    'content-type': CONTENT_TYPES[extension] ?? 'application/octet-stream',
    'content-length': file.size,
    'cache-control': cacheControl(rel),
    'x-content-type-options': 'nosniff',
    ...(isText && { vary: 'Accept-Encoding' }),
    ...(encoding && { 'content-encoding': encoding }),
  })
  if (req.method === 'HEAD') return res.end()
  // `pipeline`, not `pipe`: it closes the file however the response ends (sent in full, dropped by the client, or a
  // failed read), and a failed read destroys the response, so the client sees a cut-off download, not a short one.
  pipeline(createReadStream(file.path), res, () => {})
}

/**
 * Create the HTTP server (not yet listening). Options: `distDir` (default: dist/ next to this file), `env`
 * (default: process.env), `now` and `fetch` (for tests), `log` (default: console.error).
 */
export function createServer({ distDir = join(dirname(fileURLToPath(import.meta.url)), 'dist'), env = process.env, now = Date.now, fetch: fetchImpl = globalThis.fetch, log = console.error } = {}) {
  const config = readConfig(distDir, env)
  const { slug, mode, portalUrl, basePath } = config
  // Optional portal model name, only from the server. Leave it out to use the portal default.
  const model = mode === 'portal' ? env.COACH_MODEL?.trim() : undefined
  let distRoot
  try {
    distRoot = realpathSync(distDir)
  } catch {
    distRoot = resolve(distDir)
  }
  const healthPaths = new Set([`/${slug}/api/health`, `/${slug}/api/health/`])
  if (mode === 'standalone') healthPaths.add('/api/health').add('/api/health/')
  const getKey = mode === 'portal' ? createKeyStore(portalUrl, { now, fetchImpl, log }) : null

  async function handle(req, res) {
    const pathOnly = (req.url ?? '').split('?')[0]
    const isCoach = mode === 'portal' && pathOnly === basePath + COACH_PATH
    const methods = isCoach ? ['POST'] : ['GET', 'HEAD']
    if (!methods.includes(req.method)) {
      return send(req, res, 405, 'Method not allowed', { allow: methods.join(', '), 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' })
    }

    if (healthPaths.has(pathOnly)) {
      if (mode === 'misconfigured') return sendJson(req, res, 503, { ok: false, error: 'misconfigured' })
      return sendJson(req, res, 200, { ok: true, slug })
    }

    const rel = toRelativePath(req.url, basePath)
    const isApi = rel !== null && (rel === 'api' || rel.startsWith('api/'))

    if (mode === 'misconfigured') {
      if (isApi) return sendJson(req, res, 503, { error: { code: 'misconfigured' } })
      return sendHtml(req, res, 503, noticePage({ zh: '這個 App 尚未完成設定', en: 'This app is not set up yet' }))
    }

    if (mode === 'portal') {
      const token = req.headers[IDENTITY_HEADER]
      const ok = await verifyToken(token, { getKey, portalUrl, slug, now }).catch(() => false)
      if (!ok) {
        if (isApi) return sendJson(req, res, 401, { error: { code: 'unauthenticated' } })
        return sendHtml(
          req,
          res,
          401,
          noticePage({
            zh: '請由入口網站打開這個 App',
            en: 'Please open this app from the portal',
            href: `${portalUrl}/${slug}`,
            linkZh: '前往入口網站打開',
            linkEn: 'Open it from the portal',
          }),
        )
      }
      if (isCoach) return askCoach(req, res, { token, portalUrl, fetchImpl, log, model })
    }

    if (rel === null || rel === BUILD_MARKER) return sendNotFound(req, res, isApi)
    if (isApi) return sendNotFound(req, res, true) // this app has no API besides the health check and the coach

    // The compressed copies are only sent in the place of their file.
    if (Object.values(COMPRESSED).includes(posix.extname(rel))) return sendNotFound(req, res, false)
    const file = rel === '' ? resolveFile(distRoot, 'index.html') : resolveFile(distRoot, rel)
    if (file) return serveFile(req, res, distRoot, file, rel === '' ? 'index.html' : rel)
    // A single-page app: an unknown path without a file extension is a client-side route.
    if (posix.extname(rel) === '') {
      const index = resolveFile(distRoot, 'index.html')
      if (index) return serveFile(req, res, distRoot, index, 'index.html')
    }
    return sendNotFound(req, res, false)
  }

  const server = http.createServer((req, res) => {
    handle(req, res).catch((e) => {
      log(`[career-quest] request failed: ${e?.message ?? e}`)
      if (!res.headersSent) send(req, res, 500, 'Internal server error', { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' })
      else res.destroy()
    })
  })
  server.on('clientError', (_err, socket) => {
    if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n')
    else socket.destroy()
  })
  server.appConfig = config
  return server
}

// Started directly (`node server.mjs` / `npm start`): listen and log one line.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number.parseInt(process.env.PORT ?? '', 10) || 8080
  const host = (process.env.HOST ?? '').trim() || '0.0.0.0'
  const server = createServer()
  const { mode, basePath, reason } = server.appConfig
  server.listen(port, host, () => {
    console.log(`[career-quest] mode=${mode} port=${port} base=${basePath}${reason ? ` (${reason})` : ''}`)
  })
}
