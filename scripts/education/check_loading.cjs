// Production builds only. Simulate network trouble on the current origin.
const { chromium, webkit } = require("playwright")
const assert = require("node:assert/strict")
const url = process.env.CARD_APP_URL || "http://127.0.0.1:3005/"
const wk = process.env.BROWSER === "webkit"

async function check(browser, locale) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, locale, hasTouch: true, isMobile: true,
    reducedMotion: "reduce", serviceWorkers: "block",
  })
  const problems = []
  const requests = []
  const broken = new Set(["career-details", "career-texts"])
  page.on("pageerror", e => problems.push(e.message))
  page.setDefaultTimeout(12000)
  try {
    page.on("request", request => {
      const dest = new URL(request.url())
      if (dest.origin !== new URL(url).origin) problems.push("Unexpected origin " + dest.host)
      requests.push(dest.pathname.split("/").pop())
    })
    const breakOnce = async route => {
      const filename = new URL(route.request().url()).pathname.split("/").pop()
      const match = [...broken].find(key => filename.startsWith(key + "-"))
      if (match) {
        broken.delete(match)
        return route.fulfill({ status:503, body:"Temporarily unavailable" })
      }
      return route.continue()
    }
    const grid = page.locator("#gallery-grid article")
    const first = grid.first()
    await page.goto(url, { waitUntil:"domcontentloaded" })
    await page.locator("#entry-start").waitFor()
    assert.equal(requests.some(name=>/^(career-details-|career-texts-|hk-references-|views-|ReadingRoom-|socialArt-|socialVideo-|reportPdf-)/.test(name)),false)
    await page.locator("#dock-cards-btn").click()
    await first.waitFor()
    assert.equal(await grid.count(),24)
    assert.equal(requests.filter(name => name.startsWith("careers-")).length,1)
    assert.equal(requests.some(name => /^(career-details-|career-texts-|hk-references-|views-)/.test(name)), false)
    // Interception disables the normal HTTP cache. Only enable it after
    // observing the real first navigation.
    await page.route("**/career-*.json", breakOnce)
    const saved = first.locator('[id^="btn-save-"]')
    await saved.click()
    await first.locator(".tcg-art-window").click()
    await first.locator(".load-retry-btn").click()
    await first.locator(".tcg-quest-list li").first().waitFor({state:"attached"})
    assert.equal(await saved.getAttribute("aria-pressed"),"true")
    await first.locator(".flip-back .tcg-card-name").click()
    await page.locator("#gallery-load-more-btn").scrollIntoViewIfNeeded()
    await page.locator("#view-cards .load-retry-btn").click()
    await grid.nth(47).waitFor({state:"attached"})
    assert.equal(await grid.count(),48)
    await page.locator("#gallery-search-input").fill("HKHC 923")
    await page.waitForFunction(() => document.querySelector("#gallery-grid .serial-number b")?.textContent === "923")
    await page.locator("#gallery-search-input").fill("")
    await page.waitForFunction(() => document.querySelector("#gallery-grid .serial-number b")?.textContent === "001")
    assert.equal(await saved.getAttribute("aria-pressed"),"true")
    assert.equal(requests.filter(name => name.startsWith("career-texts-")).length,2)
    assert.equal(requests.filter(name => name.startsWith("career-details-")).length,2)
    await page.reload({ waitUntil:"domcontentloaded" })
    await first.waitFor()
    assert.equal(await saved.getAttribute("aria-pressed"),"false")
    assert.deepEqual(problems,[])
    console.log("PASS",locale,"initial batch, retry, paging, HKHC 923, saved state reset and same-origin loading")
  } finally { await page.close() }
}
;(async()=>{
  const browser = await (wk ? webkit : chromium).launch(process.env.TEST_BROWSER_PATH
    ? { executablePath:process.env.TEST_BROWSER_PATH }
    : !wk && process.env.CHROME_CHANNEL ? {channel:process.env.CHROME_CHANNEL} : {})
  try {
    for(const lang of ["zh-HK","en"]) await check(browser, lang)
  } finally { await browser.close() }
})().catch(e => {console.error(e); process.exitCode = 1})
