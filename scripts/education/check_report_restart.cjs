// Run with Playwright against dist-single or set CARD_APP_URL to the offline app.
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
const base = process.env.CARD_APP_URL || pathToFileURL(path.resolve("dist-single/index.html")).href;

async function check(browser, lang, width) {
  const mobile = width < 769;
  const tc = lang === "tc";
  const page = await browser.newPage({
    viewport: { width, height: width === 320 ? 568 : mobile ? 844 : 900 },
    isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.route(/^https?:/, route => route.abort());
  page.setDefaultTimeout(6000);
  const loc = s => page.locator(s);
  const click = s => mobile ? loc(s).tap() : loc(s).click();
  const nav = view => click("#" + (mobile ? "dock" : "nav") + "-" + view + "-btn");
  const trigger = loc("#report-restart");
  const dialog = loc("#report-restart-dialog");
  const focused = selector => page.waitForFunction(s => document.activeElement?.matches(s), selector);
  const report = () => page.evaluate(() => ({
    name: document.querySelector(".report-intro h1")?.textContent,
    scores: Array.from(document.querySelectorAll(".report-bars summary .tnum"), el => el.textContent),
    query: document.querySelector("#report-career-search")?.value,
    match: document.querySelector("#report-grid .match-banner")?.textContent,
  }));

  try {
    // Use a completed synthetic answer set and submit it via Edit answers.
    const url = new URL(base);
    url.search = new URLSearchParams({lang, sample: "tech"});
    await page.goto(url.href);
    await click("#story-skip");
    assert.equal(await trigger.innerText(), tc ? "自己試做" : "Take the test");
    await click("#report-restart");
    await loc("#hero-start-quiz-btn").waitFor();
    await page.reload();
    await click("#story-skip");
    await click("#report-edit");
    const answer = await loc(".feeling[aria-pressed=true]").getAttribute("id");
    await click(".edit-jumps button:last-child");
    await click("#story-skip");
    // The tech sample ties R and C. Resolve the tie before saving a
    // ranked card, then check that cancelling restart retains that choice.
    await click('[data-tie="R"]');
    await loc('.report-intro [data-character-code="IRC"]').waitFor();
    assert.equal(await loc("#similarity-list > li").count(),24);
    await click("#match-all");
    assert.equal(await loc("#similarity-list > li").count(),923);
    await click("#match-six");
    await loc("#report-career-search").fill("HKHC 001");
    await loc("#report-grid .serial-number b").filter({hasText:"001"}).waitFor();
    await click('#report-grid [id^="btn-save-"]');
    await click('#report-grid [id^="btn-compare-"]');
    const before = await report();
    assert.equal(before.scores.length, 6);
    assert(before.match);
    assert.equal(await trigger.innerText(), tc ? "重做測驗" : "New test");
    const kept = async () => {
      await dialog.waitFor({state:"hidden"});
      await focused("#report-restart");
      assert.equal(await loc('.report-intro [data-character-code="IRC"]').count(),1);
      assert.deepEqual(await report(), before);
    };
    await trigger.press("Enter");
    assert(await dialog.isVisible(), "New test must ask before discarding the report");
    await focused("#report-keep");
    assert.equal(await loc("#report-keep").innerText(), tc ? "保留報告" : "Keep report");
    assert.equal(await loc("#report-start-new").innerText(), tc ? "開始新測驗" : "Start new test");
    assert.match(await dialog.innerText(), tc ? /清除.*答案.*報告/ : /clear.*answers.*report/i);
    assert(await dialog.evaluate(el => [el, ...el.querySelectorAll("button")].every(node => {
      const r = node.getBoundingClientRect();
      return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth &&
        node.scrollWidth <= node.clientWidth + 1;
    })));
    if (process.env.CARD_SHOTS) await page.screenshot({
      path:path.join(process.env.CARD_SHOTS, "restart-" + engine.name() + "-" + lang + "-" + width + ".png"),
    });
    await page.keyboard.press("Shift+Tab");
    await focused("#report-start-new");
    await page.keyboard.press("Escape");
    await kept();
    await trigger.press("Space");
    await focused("#report-keep");
    await page.keyboard.press("Enter");
    await kept();
    await click("#report-restart");
    await click("#report-keep");
    await kept();
    await click("#report-edit");
    assert.equal(await loc(".feeling[aria-pressed=true]").getAttribute("id"), answer);
    await click(".edit-jumps button:last-child");
    await click("#story-skip");
    assert.equal(await loc("#tie-reset").count(),0);
    assert.equal(await loc(".tie-choice").count(),1);
    await trigger.press("Enter");
    await focused("#report-keep");
    await page.keyboard.press("Tab");
    await focused("#report-start-new");
    await page.keyboard.press("Tab");
    await focused("#report-keep");
    await page.keyboard.press("Tab");
    await focused("#report-start-new");
    if (mobile) await click("#report-start-new");
    else await page.keyboard.press("Enter");
    await loc("#hero-start-quiz-btn").waitFor();
    await focused("#hero-start-quiz-btn");
    assert.equal(await loc("#report-edit,dialog[open]").count(), 0);
    await nav("deck");
    await loc('#view-deck [data-slug="medical_doctor"]').waitFor();
    await nav("compare");
    assert.deepEqual(await loc(".cmp-slot-qf").allTextContents(), ["HKHC 001"]);
    await nav("quiz");
    await click("#hero-start-quiz-btn");
    await loc("#activity-0-0").waitFor();
    assert.equal(await loc(".feeling[aria-pressed=true]").count(), 0);
    assert.deepEqual(errors, []);
    console.log("PASS", engine.name(), lang, width, "sample, Escape, Keep, restart, saved and compared cards");
  } finally { await page.close(); }
}

async function main() {
  const browser = await engine.launch({executablePath: process.env.BROWSER_PATH});
  try {
    for (const width of [1280,390,320]) {
      await Promise.all(["en","tc"].map(lang => check(browser, lang, width)));
    }
  } finally { await browser.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
