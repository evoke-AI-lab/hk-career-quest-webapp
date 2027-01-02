// Tests for server.mjs: run with `node --test server.test.mjs`. No dependency: keys are generated here with WebCrypto
// and a small local server plays the portal's key endpoint. Every server listens on an OS-assigned port on 127.0.0.1.
import { after, before, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import net from 'node:net'
import { chmodSync, existsSync, fstatSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { brotliCompressSync, brotliDecompressSync, gunzipSync, gzipSync } from 'node:zlib'
import { createServer } from './server.mjs'

const SLUG = 'hk-career-quest-webapp'
const BASE = `/${SLUG}/`
const SENTINEL = 'SENTINEL-NOT-FOR-SERVING'
const { subtle } = globalThis.crypto

// ---------------------------------------------------------------------------------------------------------------------
// Fixtures: two small builds (standalone and portal) next to a file that must never be served.
// ---------------------------------------------------------------------------------------------------------------------

const root = mkdtempSync(join(tmpdir(), 'career-quest-server-'))
writeFileSync(join(root, 'server.mjs'), SENTINEL)

function makeDist(name, base, portal) {
  const dist = join(root, name)
  mkdirSync(join(dist, 'assets'), { recursive: true })
  mkdirSync(join(dist, 'cards'), { recursive: true })
  writeFileSync(join(dist, 'index.html'), `<!doctype html><title>Fixture App Page</title><script src="${base}assets/index-Ab12Cd34.js"></script>`)
  writeFileSync(join(dist, 'assets', 'index-Ab12Cd34.js'), 'console.log("app")')
  writeFileSync(join(dist, 'assets', 'index-Ef56Gh78.css'), 'body{}')
  mkdirSync(join(dist, 'education'))
  for (const ext of ['xlsx', 'csv', 'pdf', 'md']) {
    writeFileSync(join(dist, 'education', 'sample.' + ext), 'Reference file')
  }
  writeFileSync(join(dist, 'cards', 'actors.webp'), Buffer.from('RIFF0000WEBPVP8 '))
  // What scripts/compress-dist.mjs adds. The stylesheet has no compressed copy.
  for (const file of ['index.html', 'assets/index-Ab12Cd34.js']) {
    const content = readFileSync(join(dist, file))
    writeFileSync(join(dist, `${file}.br`), brotliCompressSync(content))
    writeFileSync(join(dist, `${file}.gz`), gzipSync(content))
  }
  if (portal) {
    writeFileSync(join(dist, '365-build.json'), JSON.stringify({ builtForPortal: true, basePath: base }))
  } else {
    // Only a standalone build has a service worker and a manifest (vite.config.ts).
    writeFileSync(join(dist, 'sw.js'), 'self.addEventListener("fetch",()=>{})')
    writeFileSync(join(dist, 'manifest.webmanifest'), JSON.stringify({ start_url: base, scope: base }))
  }
  return dist
}

const standaloneDist = makeDist('dist-standalone', '/', false)
const portalDist = makeDist('dist-portal', BASE, true)

// ---------------------------------------------------------------------------------------------------------------------
// Keys, tokens and a stand-in for the portal's JWKS endpoint.
// ---------------------------------------------------------------------------------------------------------------------

const b64url = (data) => Buffer.from(typeof data === 'string' ? data : new Uint8Array(data)).toString('base64url')

async function makeKey(kid) {
  const pair = await subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])
  const { kty, crv, x, y } = await subtle.exportKey('jwk', pair.publicKey)
  return { kid, privateKey: pair.privateKey, jwk: { kty, crv, x, y, kid, alg: 'ES256', use: 'sig' } }
}

async function sign(key, claims, header = {}) {
  const h = b64url(JSON.stringify({ alg: 'ES256', kid: key.kid, typ: 'JWT', ...header }))
  const p = b64url(JSON.stringify(claims))
  const sig = await subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key.privateKey, Buffer.from(`${h}.${p}`))
  return `${h}.${p}.${b64url(sig)}`
}

let jwks // { keys: [...] } served by the stand-in portal
let jwksFetches = 0
let jwksServer
let portalUrl
let keyA
let keyB

const nowSeconds = () => Math.floor(Date.now() / 1000)
const claims = (over = {}) => {
  const iat = nowSeconds()
  return {
    iss: portalUrl,
    aud: SLUG,
    sub: 'user-1',
    name: 'Chan Tai Man',
    user_type: 'school',
    schools: [],
    locale: 'zh-HK',
    iat,
    exp: iat + 300,
    ...over,
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------------------------------------------------

const servers = []

async function start(options) {
  const server = createServer(options)
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  servers.push(server)
  return `http://127.0.0.1:${server.address().port}`
}

/** A raw request: the path is sent exactly as given (fetch would normalise `..`). */
function request(origin, path, { method = 'GET', headers = {}, body } = {}) {
  const { hostname, port } = new URL(origin)
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname, port, path, method, headers }, (res) => {
      const chunks = []
      res.on('data', (c) => chunks.push(c))
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }))
    })
    req.on('error', reject)
    req.end(body)
  })
}

const withToken = (token) => ({ headers: { 'x-365-identity': token } })

/**
 * GET `path` on its own connection and resolve, once that connection has closed, with how it went: the status, the
 * bytes received and whether the body arrived in full. Never rejects. With `onFirstBytes`, the body is not read past
 * its first chunk: the callback runs while the server is still sending, then the connection is dropped.
 */
function download(origin, path, onFirstBytes) {
  const { hostname, port } = new URL(origin)
  return new Promise((resolve) => {
    const result = { status: null, bytes: 0, complete: false }
    const req = http.request({ hostname, port, path, agent: false }, (res) => {
      result.status = res.statusCode
      res.on('data', (chunk) => {
        result.bytes += chunk.length
        if (!onFirstBytes) return
        res.pause()
        res.removeAllListeners('data')
        onFirstBytes()
        req.destroy()
      })
      res.on('end', () => (result.complete = true))
      res.on('error', () => {}) // a dropped connection
    })
    req.on('error', () => {}) // a connection the server closed
    req.on('close', () => resolve(result))
    req.end()
  })
}

// Where the system lists a process's open descriptors (Linux, macOS, the BSDs); not on Windows.
const FD_DIR = '/dev/fd'

/** How many of this process's open descriptors are on the file at `path`: same device and inode. */
function openDescriptorsOn(path) {
  const { dev, ino } = statSync(path)
  let count = 0
  for (const name of readdirSync(FD_DIR)) {
    try {
      const stat = fstatSync(Number(name))
      if (stat.dev === dev && stat.ino === ino) count++
    } catch {
      // closed since the listing was made (the listing's own descriptor always is)
    }
  }
  return count
}

/** Wait until `check()` is true, for at most `ms`. Resolves to its last value. */
async function eventually(check, ms = 2000) {
  const deadline = Date.now() + ms
  while (!check() && Date.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 10))
  return check()
}

before(async () => {
  keyA = await makeKey('key-a')
  keyB = await makeKey('key-b')
  jwks = { keys: [keyA.jwk] }
  jwksServer = http.createServer((req, res) => {
    if (req.url === '/.well-known/365-jwks.json') {
      jwksFetches++
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify(jwks))
    } else {
      res.writeHead(404)
      res.end()
    }
  })
  await new Promise((resolve) => jwksServer.listen(0, '127.0.0.1', resolve))
  portalUrl = `http://127.0.0.1:${jwksServer.address().port}`
})

after(async () => {
  for (const s of servers) s.close()
  jwksServer.close()
  rmSync(root, { recursive: true, force: true })
})

// ---------------------------------------------------------------------------------------------------------------------
// Standalone
// ---------------------------------------------------------------------------------------------------------------------

describe('standalone (no PORTAL_URL, standalone build)', () => {
  let origin
  before(async () => {
    origin = await start({ distDir: standaloneDist, env: {} })
  })

  test('serves index.html at / without a token, not cached', async () => {
    const r = await request(origin, '/')
    assert.equal(r.status, 200)
    assert.match(r.headers['content-type'], /^text\/html/)
    assert.equal(r.headers['cache-control'], 'no-cache')
    assert.equal(r.headers['x-content-type-options'], 'nosniff')
    assert.match(r.body, /<title>Fixture App Page<\/title>/)
  })

  test('serves hashed assets with a long cache and the right type', async () => {
    const js = await request(origin, '/assets/index-Ab12Cd34.js')
    assert.equal(js.status, 200)
    assert.match(js.headers['content-type'], /^text\/javascript/)
    assert.equal(js.headers['cache-control'], 'public, max-age=31536000, immutable')
    assert.equal(js.body, 'console.log("app")')
    const css = await request(origin, '/assets/index-Ef56Gh78.css')
    assert.match(css.headers['content-type'], /^text\/css/)
    const webp = await request(origin, '/cards/actors.webp')
    assert.equal(webp.status, 200)
    assert.equal(webp.headers['content-type'], 'image/webp')
  })

  test('serves the service worker and manifest with no-cache and no Service-Worker-Allowed header', async () => {
    const sw = await request(origin, '/sw.js')
    assert.equal(sw.status, 200)
    assert.equal(sw.headers['cache-control'], 'no-cache')
    assert.equal(sw.headers['service-worker-allowed'], undefined)
    const mf = await request(origin, '/manifest.webmanifest')
    assert.equal(mf.headers['content-type'], 'application/manifest+json')
    assert.equal(mf.headers['cache-control'], 'no-cache')
  })

  test('health answers ok with the slug', async () => {
    const r = await request(origin, `/${SLUG}/api/health`)
    assert.equal(r.status, 200)
    assert.deepEqual(JSON.parse(r.body), { ok: true, slug: SLUG })
  })

  test('an unknown route without an extension falls back to index.html', async () => {
    const r = await request(origin, '/quiz/step-2')
    assert.equal(r.status, 200)
    assert.match(r.body, /<title>Fixture App Page<\/title>/)
  })

  test('an unknown file with an extension is 404', async () => {
    assert.equal((await request(origin, '/missing.js')).status, 404)
  })

  test('traversal attempts are 404 and never return the file', async () => {
    for (const path of ['/../server.mjs', '/%2e%2e/server.mjs', '/%2e%2e%2fserver.mjs', '/..%2f..%2fserver.mjs', `/${encodeURI(join(root, 'server.mjs'))}`]) {
      const r = await request(origin, path)
      assert.equal(r.status, 404, path)
      assert.ok(!r.body.includes(SENTINEL), path)
    }
  })
})

// ---------------------------------------------------------------------------------------------------------------------
// Portal mode
// ---------------------------------------------------------------------------------------------------------------------

describe('portal mode (PORTAL_URL set, portal build)', () => {
  let origin
  before(async () => {
    origin = await start({ distDir: portalDist, env: { PORTAL_URL: portalUrl } })
  })

  test('a page without a token is 401 with a bilingual HTML page linking to the portal', async () => {
    const r = await request(origin, BASE)
    assert.equal(r.status, 401)
    assert.match(r.headers['content-type'], /^text\/html/)
    assert.equal(r.headers['cache-control'], 'no-store')
    assert.match(r.body, /lang="zh-HK"/)
    assert.match(r.body, /lang="en"/)
    assert.ok(r.body.includes(`href="${portalUrl}/${SLUG}"`))
    assert.ok(!r.body.includes('Fixture App Page</title>'))
  })

  test('an API path without a token is 401 JSON', async () => {
    const r = await request(origin, `${BASE}api/anything`)
    assert.equal(r.status, 401)
    assert.match(r.headers['content-type'], /^application\/json/)
    assert.deepEqual(JSON.parse(r.body), { error: { code: 'unauthenticated' } })
  })

  test('health answers 200 with the slug without a token', async () => {
    const r = await request(origin, `${BASE}api/health`)
    assert.equal(r.status, 200)
    assert.deepEqual(JSON.parse(r.body), { ok: true, slug: SLUG })
  })

  test('a valid token gets the page and the assets', async () => {
    const token = await sign(keyA, claims())
    const page = await request(origin, BASE, withToken(token))
    assert.equal(page.status, 200)
    assert.match(page.body, /<title>Fixture App Page<\/title>/)
    const bare = await request(origin, `/${SLUG}`, withToken(token))
    assert.equal(bare.status, 200)
    assert.match(bare.body, /<title>Fixture App Page<\/title>/)
    const js = await request(origin, `${BASE}assets/index-Ab12Cd34.js`, withToken(token))
    assert.equal(js.status, 200)
    assert.equal(js.body, 'console.log("app")')
  })

  test('education downloads require a valid identity and have the correct media types', async () => {
    const token = await sign(keyA, claims())
    for (const [ext, type] of Object.entries({
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      csv: 'text/csv',
      pdf: 'application/pdf',
      md: 'text/markdown',
    })) {
      const url = BASE + 'education/sample.' + ext
      assert.equal((await request(origin, url)).status, 401)
      const file = await request(origin, url, withToken(token))
      assert.equal(file.status, 200)
      assert.equal(file.headers['content-type'].split(';')[0], type)
    }
  })

  test('there is no service worker or manifest: 404, not the page', async () => {
    const token = await sign(keyA, claims())
    for (const file of ['sw.js', 'manifest.webmanifest']) {
      const r = await request(origin, BASE + file, withToken(token))
      assert.equal(r.status, 404, file)
    }
  })

  test('a token within the 30 s clock tolerance is accepted', async () => {
    const iat = nowSeconds() - 320
    const r = await request(origin, BASE, withToken(await sign(keyA, claims({ iat, exp: iat + 300 }))))
    assert.equal(r.status, 200)
  })

  test('bad tokens are refused with 401', async () => {
    const iat = nowSeconds()
    const hmacKey = await subtle.importKey('raw', Buffer.from('not-a-real-secret'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
    const hsHeader = b64url(JSON.stringify({ alg: 'HS256', kid: 'key-a', typ: 'JWT' }))
    const hsPayload = b64url(JSON.stringify(claims()))
    const hsSig = b64url(await subtle.sign('HMAC', hmacKey, Buffer.from(`${hsHeader}.${hsPayload}`)))
    const noneToken = `${b64url(JSON.stringify({ alg: 'none', typ: 'JWT' }))}.${hsPayload}.`
    const valid = await sign(keyA, claims())
    const [vh, vp] = valid.split('.')

    const cases = {
      'wrong audience': await sign(keyA, claims({ aud: 'another-app' })),
      'wrong issuer': await sign(keyA, claims({ iss: 'https://portal.example.com' })),
      'issuer with a trailing slash': await sign(keyA, claims({ iss: `${portalUrl}/` })),
      expired: await sign(keyA, claims({ iat: iat - 400, exp: iat - 100 })),
      'expired beyond the tolerance (short lifetime)': await sign(keyA, claims({ iat: iat - 100, exp: iat - 40 })),
      'issued too long ago': await sign(keyA, claims({ iat: iat - 340, exp: iat + 60 })),
      'lifetime over 300 s': await sign(keyA, claims({ exp: iat + 3600 })),
      'issued in the future': await sign(keyA, claims({ iat: iat + 120, exp: iat + 420 })),
      'no subject': await sign(keyA, claims({ sub: undefined })),
      'no kid': await sign(keyA, claims(), { kid: undefined }),
      HS256: `${hsHeader}.${hsPayload}.${hsSig}`,
      'alg none': noneToken,
      'ES256 header with an empty signature': `${vh}.${vp}.`,
      'signed by an unknown key': await sign(await makeKey('key-a'), claims()),
      'tampered payload': `${vh}.${b64url(JSON.stringify(claims({ sub: 'someone-else' })))}.${valid.split('.')[2]}`,
      garbage: 'not.a.token',
      // Correctly signed and otherwise valid, so only the length check can refuse it.
      'over-long header': await sign(keyA, claims({ name: 'Chan Tai Man '.repeat(700) })),
    }
    assert.ok(cases['over-long header'].length > 8192)
    assert.ok(cases['over-long header'].length < 16000) // still well within Node's own header limit
    for (const [name, token] of Object.entries(cases)) {
      const r = await request(origin, BASE, withToken(token))
      assert.equal(r.status, 401, name)
    }
  })

  test('a path under another base is 404 even with a valid token', async () => {
    const token = await sign(keyA, claims())
    for (const path of ['/other/', '/other/index.html', '/', '/index.html', '/sw.js']) {
      const r = await request(origin, path, withToken(token))
      assert.equal(r.status, 404, path)
    }
  })

  test('traversal attempts are 404 and never return the file', async () => {
    const token = await sign(keyA, claims())
    const paths = [
      `${BASE}../server.mjs`,
      `${BASE}%2e%2e/server.mjs`,
      `${BASE}%2e%2e%2fserver.mjs`,
      `${BASE}..%2f..%2fserver.mjs`,
      `${BASE}%2e%2e%2f%2e%2e%2fserver.mjs`,
      `${BASE}${encodeURI(join(root, 'server.mjs'))}`,
      `${BASE}${encodeURIComponent(join(root, 'server.mjs'))}`,
      `${BASE}..%5c..%5cserver.mjs`,
      `${BASE}index.html%00.js`,
      `${BASE}%00`,
      `${BASE}365-build.json`,
      `${BASE}%E0%A4%A`,
    ]
    for (const path of paths) {
      const r = await request(origin, path, withToken(token))
      assert.equal(r.status, 404, path)
      assert.ok(!r.body.includes(SENTINEL), path)
    }
  })

  test('an unknown route without an extension falls back to index.html; with an extension it is 404', async () => {
    const token = await sign(keyA, claims())
    const page = await request(origin, `${BASE}compare/arena`, withToken(token))
    assert.equal(page.status, 200)
    assert.match(page.body, /<title>Fixture App Page<\/title>/)
    assert.equal((await request(origin, `${BASE}cards/missing.webp`, withToken(token))).status, 404)
    const api = await request(origin, `${BASE}api/unknown`, withToken(token))
    assert.equal(api.status, 404)
    assert.match(api.headers['content-type'], /^application\/json/)
  })

  test('HEAD returns the headers only', async () => {
    const token = await sign(keyA, claims())
    const r = await request(origin, `${BASE}assets/index-Ab12Cd34.js`, { method: 'HEAD', ...withToken(token) })
    assert.equal(r.status, 200)
    assert.equal(r.headers['content-length'], String(Buffer.byteLength('console.log("app")')))
    assert.match(r.headers['content-type'], /^text\/javascript/)
    assert.equal(r.body, '')
  })

  test('methods other than GET and HEAD are 405', async () => {
    const token = await sign(keyA, claims())
    for (const method of ['POST', 'PUT', 'DELETE', 'OPTIONS']) {
      const r = await request(origin, BASE, { method, ...withToken(token) })
      assert.equal(r.status, 405, method)
      assert.equal(r.headers.allow, 'GET, HEAD')
    }
    assert.equal((await request(origin, `${BASE}api/health`, { method: 'POST' })).status, 405)
  })

  test('a malformed request does not stop the server', async () => {
    await new Promise((resolve) => {
      const socket = net.connect(new URL(origin).port, '127.0.0.1', () => socket.end('NOT HTTP AT ALL\r\n\r\n'))
      socket.on('data', () => {})
      socket.on('close', resolve)
      socket.on('error', resolve)
    })
    const r = await request(origin, `${BASE}api/health`)
    assert.equal(r.status, 200)
  })
})

describe('the AI coach, by way of the portal', () => {
  const COACH = `${BASE}api/coach`
  const question = { lang: 'tc', question: '怎樣入行？', context: 'HKHC 001' }
  const answered = (content) => Response.json({ choices: [{ message: { content } }] })

  /** The app with a stand-in for the portal's AI, and what that was asked. */
  async function coach(answer, model = '') {
    const asked = []
    const logged = []
    const origin = await start({
      distDir: portalDist,
      env: { PORTAL_URL: portalUrl, COACH_MODEL: model },
      log: (line) => logged.push(line),
      fetch: async (url, init) => {
        if (!String(url).endsWith('/chat/completions')) return fetch(url, init)
        asked.push({ url, init, body: JSON.parse(init.body) })
        return answer(init)
      },
    })
    const token = await sign(keyA, claims())
    const ask = (body, headers = {}) =>
      request(origin, COACH, {
        method: 'POST',
        headers: { ...withToken(token).headers, 'content-type': 'application/json', ...headers },
        body: typeof body === 'string' ? body : JSON.stringify(body),
      })
    return { origin, asked, logged, token, ask }
  }

  test('only the server can request a portal model and an empty setting keeps the portal default', async () => {
    for (const model of ['', '  ', '  classroom  ']) {
      const { asked, ask } = await coach(() => answered('Yes'), model)
      assert.equal((await ask({ ...question, model: 'from-page' })).status, 200)
      assert.equal(asked.length, 1)
      assert.equal(asked[0].body.model, model.trim() || undefined)
      assert.equal(Object.hasOwn(asked[0].body, 'model'), Boolean(model.trim()))
    }
  })

  test("asks the portal as the visitor, with the rules apart from the visitor's words, and gives the answer", async () => {
    const { asked, token, ask } = await coach(() => answered(' 先做一個小專題。 '))
    const r = await ask(question)
    assert.equal(r.status, 200)
    assert.deepEqual(JSON.parse(r.body), { reply: '先做一個小專題。' })
    assert.equal(r.headers['cache-control'], 'no-store')
    assert.equal(asked.length, 1)
    assert.equal(asked[0].url, `${portalUrl}/api/ai/v1/chat/completions`)
    assert.equal(asked[0].init.headers.authorization, `Bearer ${token}`)
    const { messages, max_completion_tokens: limit } = asked[0].body
    assert.deepEqual(messages.map((m) => m.role), ['system', 'user', 'user'])
    assert.match(messages[0].content, /Traditional Chinese/)
    assert.doesNotMatch(messages[0].content, /HKHC 001|怎樣入行/)
    assert.match(messages[1].content, /HKHC 001/)
    assert.equal(messages[2].content, '怎樣入行？')
    assert.ok(limit > 0 && limit <= 1000)
  })

  test('a question without a summary is sent alone', async () => {
    const { asked, ask } = await coach(() => answered('Yes'))
    assert.equal((await ask({ lang: 'en', question: 'Hello?', context: '' })).status, 200)
    assert.deepEqual(asked[0].body.messages.map((m) => m.role), ['system', 'user'])
  })

  test('nobody asks without a valid token, and only with POST', async () => {
    const { origin, asked, token } = await coach(() => answered('Yes'))
    const headers = { 'content-type': 'application/json' }
    const body = JSON.stringify(question)
    for (const over of [{}, withToken('nonsense').headers, withToken(await sign(keyA, claims({ aud: 'another-app' }))).headers]) {
      const r = await request(origin, COACH, { method: 'POST', headers: { ...headers, ...over }, body })
      assert.equal(r.status, 401)
      assert.deepEqual(JSON.parse(r.body), { error: { code: 'unauthenticated' } })
    }
    const got = await request(origin, COACH, withToken(token))
    assert.equal(got.status, 405)
    assert.equal(got.headers.allow, 'POST')
    assert.equal(asked.length, 0)
  })

  test('a form of another site, an empty question and one that is too long cost nothing', async () => {
    const { asked, ask } = await coach(() => answered('Yes'))
    assert.equal((await ask(question, { 'content-type': 'text/plain' })).status, 415)
    for (const bad of ['', 'not json', 'null', '[]', { ...question, question: '  ' }, { ...question, question: 'x'.repeat(4001) },
      { ...question, question: 7 }, { ...question, context: 'x'.repeat(8001) }, { ...question, context: null }, { ...question, lang: 'fr' }]) {
      const r = await ask(bad)
      assert.equal(r.status, 400, JSON.stringify(bad).slice(0, 60))
      assert.deepEqual(JSON.parse(r.body), { error: { code: 'invalid_request' } })
    }
    assert.equal((await ask('x'.repeat(100_000))).status, 413)
    assert.equal((await ask('x'.repeat(100_000), { 'transfer-encoding': 'chunked' })).status, 413)
    assert.equal(asked.length, 0)
  })

  test("the portal's reason reaches the visitor as a code, and nothing else of its answer does", async () => {
    for (const [status, code] of [[402, 'credit_exhausted'], [403, 'app_without_ai'], [429, 'rate_limited'], [503, 'ai_paused']]) {
      const { ask, logged } = await coach(() => Response.json({ error: { code, message: 'SECRET-DETAIL' } }, { status }))
      const r = await ask(question)
      assert.equal(r.status, status)
      assert.deepEqual(JSON.parse(r.body), { error: { code } })
      assert.deepEqual(logged, [])
    }
  })

  test('an answer that is no answer is an error, and neither the question nor the token is logged', async () => {
    for (const answer of [
      () => new Response('<h1>SECRET-DETAIL</h1>', { status: 503 }),
      () => Response.json({ error: { code: 'made_up' } }, { status: 402 }),
      () => Response.json({ error: { code: 'credit_exhausted' } }, { status: 500 }),
      () => Response.json({ choices: [] }),
      () => answered('  '),
      () => { throw new Error('connect ECONNREFUSED') },
    ]) {
      const { ask, logged, token } = await coach(answer)
      const r = await ask(question)
      assert.equal(r.status, 502)
      assert.deepEqual(JSON.parse(r.body), { error: { code: 'upstream_error' } })
      assert.equal(logged.length, 1)
      assert.ok(!logged[0].includes(token) && !logged[0].includes('怎樣入行') && !logged[0].includes('SECRET-DETAIL'))
    }
  })

  test('a visitor who leaves stops the question, and that is no error', async () => {
    let stopped
    const isStopped = new Promise((resolve) => (stopped = resolve))
    const { origin, asked, logged, token } = await coach(({ signal }) => new Promise((_, reject) => {
      signal.addEventListener('abort', () => { reject(signal.reason); stopped() })
    }))
    const page = new AbortController()
    const waiting = fetch(origin + COACH, {
      method: 'POST',
      headers: { ...withToken(token).headers, 'content-type': 'application/json' },
      body: JSON.stringify(question),
      signal: page.signal,
    })
    assert.ok(await eventually(() => asked.length === 1))
    page.abort()
    await assert.rejects(waiting)
    await isStopped
    assert.deepEqual(logged, [])
  })

  test('a copy that runs on its own has no such address', async () => {
    const origin = await start({ distDir: standaloneDist, env: {} })
    const r = await request(origin, '/api/coach', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(question) })
    assert.equal(r.status, 405)
  })
})

describe('compressed files', () => {
  const SCRIPT = 'assets/index-Ab12Cd34.js'
  let origin
  before(async () => {
    origin = await start({ distDir: standaloneDist, env: {} })
  })

  /** The raw bytes of an answer: `request` reads them as text. */
  const get = (path, acceptEncoding, { base = origin, headers = {}, method = 'GET' } = {}) =>
    new Promise((resolve, reject) => {
      const all = acceptEncoding === undefined ? headers : { ...headers, 'accept-encoding': acceptEncoding }
      const req = http.request(`${base}${path}`, { method, headers: all }, (res) => {
        const chunks = []
        res.on('data', (c) => chunks.push(c))
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }))
      })
      req.on('error', reject)
      req.end()
    })

  test('a browser gets Brotli, with the type and the cache rule of the file itself', async () => {
    const res = await get(`/${SCRIPT}`, 'gzip, deflate, br, zstd')
    assert.equal(res.status, 200)
    assert.equal(res.headers['content-encoding'], 'br')
    assert.equal(res.headers.vary, 'Accept-Encoding')
    assert.equal(res.headers['content-type'], 'text/javascript; charset=utf-8')
    assert.equal(res.headers['cache-control'], 'public, max-age=31536000, immutable')
    assert.equal(res.headers['x-content-type-options'], 'nosniff')
    assert.equal(Number(res.headers['content-length']), res.body.length)
    assert.equal(brotliDecompressSync(res.body).toString(), 'console.log("app")')
  })

  test('the encoding is one the client accepts', async () => {
    const cases = {
      gzip: 'gzip',
      'gzip, deflate': 'gzip',
      'GZIP;q=0.8': 'gzip',
      'br;q=0, gzip': 'gzip',
      'gzip;q=1, br;q=0.5': 'gzip',
      'gzip, br': 'br',
      '*': 'br',
      'br;q=0, *': 'gzip',
      '': undefined,
      identity: undefined,
      'deflate, zstd': undefined,
      'gzip;q=0, br;q=0.0': undefined,
      '*;q=0': undefined,
    }
    for (const [accept, expected] of Object.entries(cases)) {
      const res = await get(`/${SCRIPT}`, accept)
      assert.equal(res.headers['content-encoding'], expected, accept)
      assert.equal(res.headers.vary, 'Accept-Encoding', accept)
      const plain = expected === 'br' ? brotliDecompressSync(res.body) : expected ? gunzipSync(res.body) : res.body
      assert.equal(plain.toString(), 'console.log("app")', accept)
    }
    assert.equal((await get(`/${SCRIPT}`)).headers['content-encoding'], undefined)
  })

  test('the page is compressed under every address it answers to, and still not cached', async () => {
    for (const path of ['/', '/index.html', '/some/route']) {
      const res = await get(path, 'br')
      assert.equal(res.headers['content-encoding'], 'br', path)
      assert.equal(res.headers['cache-control'], 'no-cache', path)
      assert.match(brotliDecompressSync(res.body).toString(), /Fixture App Page/, path)
    }
  })

  test('a file without a compressed copy is sent as it is, and a picture does not vary', async () => {
    const css = await get('/assets/index-Ef56Gh78.css', 'br')
    assert.equal(css.headers['content-encoding'], undefined)
    assert.equal(css.headers.vary, 'Accept-Encoding')
    assert.equal(css.body.toString(), 'body{}')
    const picture = await get('/cards/actors.webp', 'br')
    assert.equal(picture.headers['content-encoding'], undefined)
    assert.equal(picture.headers.vary, undefined)
  })

  test('HEAD answers as GET does, without the body', async () => {
    const res = await get(`/${SCRIPT}`, 'br', { method: 'HEAD' })
    assert.equal(res.headers['content-encoding'], 'br')
    assert.ok(Number(res.headers['content-length']) > 0)
    assert.equal(res.body.length, 0)
  })

  test('the copies have no address of their own', async () => {
    for (const path of [`/${SCRIPT}.br`, `/${SCRIPT}.gz`, '/index.html.br']) assert.equal((await get(path, 'br')).status, 404, path)
  })

  test('under the portal the token comes first', async () => {
    const base = await start({ distDir: portalDist, env: { PORTAL_URL: portalUrl } })
    const refused = await get(`${BASE}${SCRIPT}`, 'br', { base })
    assert.equal(refused.status, 401)
    assert.equal(refused.headers['content-encoding'], undefined)
    const headers = { 'x-365-identity': await sign(keyA, claims()) }
    const allowed = await get(`${BASE}${SCRIPT}`, 'br', { base, headers })
    assert.equal(allowed.status, 200)
    assert.equal(allowed.headers['content-encoding'], 'br')
    assert.equal((await get(`${BASE}365-build.json.br`, 'br', { base, headers })).status, 404)
  })
})

describe('portal keys', () => {
  test('keys are fetched once and cached', async () => {
    const origin = await start({ distDir: portalDist, env: { PORTAL_URL: portalUrl } })
    const before = jwksFetches
    for (let i = 0; i < 3; i++) assert.equal((await request(origin, BASE, withToken(await sign(keyA, claims())))).status, 200)
    assert.equal(jwksFetches - before, 1)
  })

  test('an unknown kid refreshes the keys at most once a minute', async () => {
    let clock = Date.now()
    const origin = await start({ distDir: portalDist, env: { PORTAL_URL: portalUrl }, now: () => clock })
    jwks = { keys: [keyA.jwk] }
    const before = jwksFetches
    const tokenFor = (key) => sign(key, claims({ iat: Math.floor(clock / 1000), exp: Math.floor(clock / 1000) + 300 }))
    assert.equal((await request(origin, BASE, withToken(await tokenFor(keyA)))).status, 200)
    assert.equal(jwksFetches - before, 1)

    // The portal rotates to key B. Within the first minute an unknown kid does not trigger another fetch.
    jwks = { keys: [keyA.jwk, keyB.jwk] }
    clock += 10_000
    assert.equal((await request(origin, BASE, withToken(await tokenFor(keyB)))).status, 401)
    assert.equal((await request(origin, BASE, withToken(await tokenFor(keyB)))).status, 401)
    assert.equal(jwksFetches - before, 1)

    // A minute after the last fetch the unknown kid triggers one refresh and the token is accepted.
    clock += 60_000
    assert.equal((await request(origin, BASE, withToken(await tokenFor(keyB)))).status, 200)
    assert.equal((await request(origin, BASE, withToken(await tokenFor(keyB)))).status, 200)
    assert.equal(jwksFetches - before, 2)
  })

  test('an unreachable key endpoint means 401, not a crash', async () => {
    const closed = http.createServer()
    await new Promise((resolve) => closed.listen(0, '127.0.0.1', resolve))
    const deadUrl = `http://127.0.0.1:${closed.address().port}`
    await new Promise((resolve) => closed.close(resolve))
    const logged = []
    const origin = await start({ distDir: portalDist, env: { PORTAL_URL: deadUrl }, log: (line) => logged.push(line) })
    const r = await request(origin, BASE, withToken(await sign(keyA, claims({ iss: deadUrl }))))
    assert.equal(r.status, 401)
    assert.equal(logged.length, 1)
    assert.match(logged[0], /could not get the portal's keys/)
    assert.equal((await request(origin, `${BASE}api/health`)).status, 200)
  })

  test('a key endpoint that answers garbage means 401', async () => {
    const bad = http.createServer((req, res) => res.end('{not json'))
    await new Promise((resolve) => bad.listen(0, '127.0.0.1', resolve))
    servers.push(bad)
    const badUrl = `http://127.0.0.1:${bad.address().port}`
    const logged = []
    const origin = await start({ distDir: portalDist, env: { PORTAL_URL: badUrl }, log: (line) => logged.push(line) })
    assert.equal((await request(origin, BASE, withToken(await sign(keyA, claims({ iss: badUrl }))))).status, 401)
    assert.equal(logged.length, 1)
  })
})

// ---------------------------------------------------------------------------------------------------------------------
// Downloads that do not end normally
// ---------------------------------------------------------------------------------------------------------------------

describe('downloads', () => {
  // Far more than the socket buffers between the two ends can hold, so the server cannot have finished reading the
  // file by the time the client has its first bytes.
  const BIG_SIZE = 32 * 1024 * 1024
  const BIG_URL = '/assets/big-Jk90Lm12.bin'
  const bigFile = join(standaloneDist, 'assets', 'big-Jk90Lm12.bin')
  const lockedFile = join(standaloneDist, 'assets', 'locked-Np34Qr56.js')
  let origin
  before(async () => {
    writeFileSync(bigFile, Buffer.alloc(BIG_SIZE, 'x'))
    writeFileSync(lockedFile, 'console.log("locked")')
    origin = await start({ distDir: standaloneDist, env: {} })
  })

  const cannotCount = existsSync(FD_DIR) ? false : `no ${FD_DIR} on this platform to count open descriptors with`
  test('an abandoned download closes the file', { skip: cannotCount }, async () => {
    assert.equal(openDescriptorsOn(bigFile), 0)

    // First show the count sees what it should: the file is open while a download is under way.
    let openDuringDownload = 0
    const first = await download(origin, BIG_URL, () => (openDuringDownload = openDescriptorsOn(bigFile)))
    assert.equal(first.status, 200)
    assert.equal(openDuringDownload, 1)

    for (let i = 0; i < 20; i++) {
      const r = await download(origin, BIG_URL, () => {})
      assert.equal(r.status, 200)
      assert.ok(r.bytes > 0 && r.bytes < BIG_SIZE && !r.complete, `download ${i} was cut short`)
    }
    await eventually(() => openDescriptorsOn(bigFile) === 0)
    assert.equal(openDescriptorsOn(bigFile), 0, 'descriptors left open on the file after 21 abandoned downloads')

    // The server still serves the whole file, and closes it after a normal end too.
    const full = await download(origin, BIG_URL)
    assert.deepEqual(full, { status: 200, bytes: BIG_SIZE, complete: true })
    await eventually(() => openDescriptorsOn(bigFile) === 0)
    assert.equal(openDescriptorsOn(bigFile), 0)
  })

  // The file can be found but not opened, so the read fails after the status line and headers were decided.
  const cannotLock = process.platform === 'win32' || process.getuid?.() === 0 ? 'needs a file this user cannot read' : false
  test('a file that cannot be read cuts the response short and does not stop the server', { skip: cannotLock }, async () => {
    chmodSync(lockedFile, 0o000)
    try {
      for (let i = 0; i < 3; i++) {
        const r = await download(origin, '/assets/locked-Np34Qr56.js')
        assert.equal(r.complete, false)
        assert.equal(r.bytes, 0)
      }
    } finally {
      chmodSync(lockedFile, 0o644)
    }
    const health = await request(origin, `/${SLUG}/api/health`)
    assert.equal(health.status, 200)
    const js = await request(origin, '/assets/locked-Np34Qr56.js')
    assert.equal(js.status, 200)
    assert.equal(js.body, 'console.log("locked")')
  })
})

// ---------------------------------------------------------------------------------------------------------------------
// Misconfigured
// ---------------------------------------------------------------------------------------------------------------------

describe('misconfigured', () => {
  for (const [name, options] of [
    ['a portal build without PORTAL_URL', { distDir: portalDist, env: {} }],
    ['a portal build with a PORTAL_URL that is not a URL', { distDir: portalDist, env: { PORTAL_URL: 'not a url' } }],
    ['a standalone build with PORTAL_URL set', { distDir: standaloneDist, env: { PORTAL_URL: 'https://portal.example.com' } }],
  ]) {
    test(`${name}: 503 everywhere and misconfigured on health`, async () => {
      const origin = await start(options)
      const health = await request(origin, `${BASE}api/health`)
      assert.equal(health.status, 503)
      assert.deepEqual(JSON.parse(health.body), { ok: false, error: 'misconfigured' })

      const page = await request(origin, BASE)
      assert.equal(page.status, 503)
      assert.match(page.headers['content-type'], /^text\/html/)
      assert.match(page.body, /lang="zh-HK"/)
      assert.match(page.body, /lang="en"/)
      assert.ok(!page.body.includes('Fixture App Page</title>'))

      const api = await request(origin, `${BASE}api/anything`)
      assert.equal(api.status, 503)
      assert.equal(JSON.parse(api.body).error.code, 'misconfigured')

      for (const path of [`${BASE}assets/index-Ab12Cd34.js`, '/', '/assets/index-Ab12Cd34.js']) {
        assert.equal((await request(origin, path)).status, 503, path)
      }
    })
  }
})
