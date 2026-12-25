import { test, afterEach } from "node:test"
import assert from "node:assert/strict"
import { callByokAdvisor } from "./byokClient.ts"

const realFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = realFetch })
const messages = [{ id: "1", role: "user", content: "How do I start?" }]
const config = { provider: "openai", apiKey: "synthetic-value", openaiBaseUrl: "https://example.invalid/v1" }

for (const provider of ["openai", "gemini"]) {
  test(provider + " only receives an explicit request with a key in the header", async () => {
    const calls = []
    globalThis.fetch = async (url, init) => {
      calls.push([url, init])
      return Response.json(provider === "gemini"
        ? { candidates: [{ content: { parts: [{ text: "Test answer" }] } }] }
        : { choices: [{ message: { content: "Test answer" } }] })
    }
    const ask = key => callByokAdvisor({ ...config, provider, apiKey: key }, "HKHC 001", messages, "en")
    assert.equal((await ask("")).ok, false)
    assert.equal(calls.length, 0)
    assert.deepEqual(await ask(config.apiKey), { ok:true, reply:"Test answer" })
    assert.equal(calls.length, 1)
    const [url, init] = calls[0]
    assert.equal(new URL(url).host, provider === "gemini" ? "generativelanguage.googleapis.com" : "example.invalid")
    assert.ok(!url.includes(config.apiKey) && !init.body.includes(config.apiKey))
    assert.ok(JSON.stringify(init.headers).includes(config.apiKey))
    assert.match(init.body, /HKHC 001/)
    assert.equal(init.credentials, "omit")
    assert.equal(init.referrerPolicy, "no-referrer")
    assert.equal(init.redirect, "error")
  })
  test(provider + " errors cannot echo the key or user content", async () => {
    for (const fail of [
      async () => Response.json({ error:{ message:config.apiKey } }, {status:401}),
      async () => { throw Error(config.apiKey) },
    ]) {
      globalThis.fetch = fail
      const result = await callByokAdvisor({...config,provider}, "", messages, "tc")
      assert.equal(result.ok, false)
      assert.ok(!result.error.includes(config.apiKey))
      assert.match(result.error, /[\u3400-\u9fff]/)
    }
  })
}

test("only secure services and local development endpoints can receive an API key", async () => {
  let sent = false
  globalThis.fetch = async () => { sent = true; throw Error("mock") }
  for (const openaiBaseUrl of ["http://example.invalid", "https://user@localhost/v1", "example.invalid/v1", "https://example.invalid/v1?key=x"]) {
    const result = await callByokAdvisor({ ...config, openaiBaseUrl }, "", messages, "en")
    assert.equal(result.ok, false)
    assert.equal(sent, false)
  }
  await callByokAdvisor({ ...config, openaiBaseUrl: "http://localhost:8080/v1" }, "", messages, "en")
  assert.equal(sent, true)
})
