// Run with the offline build or a local server. All demonstrations are synthetic.
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const base = process.env.CARD_APP_URL || pathToFileURL("dist-single/index.html").href;
const engine = process.env.BROWSER === "webkit" ? webkit : chromium;

async function check(browser, width, height, lang, sample) {
  const mobile = width <= 768;
  const tc = lang === "tc";
  const page = await browser.newPage({
    viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.setDefaultTimeout(12000);
  const click = sel => mobile ? page.locator(sel).tap() : page.locator(sel).click();
  const fit = async () => {
    const dims = await page.evaluate(async () => {
      await document.fonts.ready;
      const next = document.querySelector("#story-next")?.getBoundingClientRect();
      const dock = document.querySelector(".mobile-dock")?.getBoundingClientRect();
      return [document.documentElement.scrollWidth - innerWidth, next ? next.bottom - (dock?.top || innerHeight) : 0];
    });
    assert.ok(dims[0] <= 1 && dims[1] <= 2, JSON.stringify({width, height, lang, sample, dims}));
  };
  const checkGuide = async (selector, prop) => {
    const panel = page.locator(selector);
    await panel.waitFor();
    assert.equal(await panel.locator("[data-character-code], .story-score, .profile-quote").count(), 0);
    const guide = panel.locator(".exploration-guide");
    assert.equal(await guide.getAttribute("data-prop"), prop);
    assert.equal(await guide.locator("figcaption").textContent(), tc ? "探索嚮導" : "Your guide");
    assert.ok((await guide.locator(".guide-figure").boundingBox()).height >= 60);
    for (const image of ["guide", prop]) {
      const img = guide.locator('img[src$="/' + image + '.webp"]');
      assert.ok(await img.evaluate(async el => {
        await el.decode();
        return el.naturalWidth > 0 && el.getBoundingClientRect().width > 0;
      }));
    }
    await fit();
  };
  try {
    const url = new URL(base);
    url.search = new URLSearchParams({sample, lang, chapter:"report"});
    await page.goto(url.href);
    await checkGuide(".report-intro", "balloon");
    const body = await page.innerText(".report-intro .profile-sentence");
    assert.match(body, tc ? /三/ : /three/i);
    assert.match(await page.innerText(".report-intro h1"), tc ? /未.*角色/ : /no character match/i);
    assert.equal(await page.locator(".report-bars details").count(),6);
    assert.equal(await page.locator(".report-bars .interest-bar, .name-notes, .story-meter").count(),0);
    await click("#report-replay");
    await checkGuide('[data-chapter="1"]',"map");
    assert.ok((await page.innerText(".story-tip")).length > 10);
    for(let i=2;i<=4;i++){
      await click("#story-next");
      await page.locator('[data-chapter="'+i+'"]').waitFor();
      assert.equal(await page.locator(".letter-options li").count(),2);
      assert.equal(await page.locator("[data-assigned]").count(),0);
      await fit();
    }
    await click("#story-next");
    await checkGuide('[data-chapter="5"]',"balloon");
    assert.equal(await page.locator(".story-copy p").textContent(), body);
    assert.equal(await page.locator(".trail-tag").count(), 6);
    const tabs = page.locator(".story-interests button");
    if (await tabs.count()) {
      await tabs.first().click();
      await page.locator(".choice-peek").waitFor();
      await fit();
      await tabs.first().click();
      assert.ok(await page.locator(".story-copy p").isVisible());
    }
    await click("#story-next");
    await page.locator('[data-chapter="6"]').waitFor();
    assert.equal(await page.locator(".reflection-open li").count(),6);
    assert.equal(await page.locator(".reflection-lines").count(),0);
    await fit();
    await click("#story-next");
    await page.locator('[data-chapter="7"]').waitFor();
    assert.equal(await page.locator(".story-meter").count(), 0);
    assert.equal(await page.locator(".finale-jobs [data-job]").count(),3);
    await fit();
    await click("#story-next");
    await checkGuide(".report-intro","balloon");
    await click("#topbar-lang-btn");
    assert.equal(await page.locator(".report-intro figcaption").textContent(), tc ? "Your guide" : "探索嚮導");
    assert.deepEqual(errors, []);
    console.log("PASS", sample, lang, width, height);
  } finally { await page.close(); }
}

(async () => {
  const browser = await engine.launch({ executablePath: process.env.TEST_BROWSER_PATH || undefined });
  try {
    for (const [width,height,lang,sample] of [
      [1112,922,"tc","oneSide"], [390,844,"tc","insufficient"], [375,667,"en","oneSide"],
      [320,568,"en","lowInterest"], [390,844,"en","insufficient"], [320,568,"tc","similar"],
      [1280,740,"en","similar"], [1280,740,"tc","lowInterest"],
    ]) await check(browser,width,height,lang,sample);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
