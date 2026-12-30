// Run against a test build with Playwright available. The offline index also accepts file://.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.CARD_APP_URL || "http://127.0.0.1:3198/";
const engine = process.env.BROWSER === "webkit" ? webkit : chromium;

async function testStory(browser, width, height, lang, motion) {
  const mobile = width <= 768;
  const tc = lang === "tc";
  const page = await browser.newPage({
    viewport: { width, height }, hasTouch: mobile, isMobile: mobile, reducedMotion: motion,
  });
  page.setDefaultTimeout(8500);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const nav = "#" + (mobile ? "dock" : "nav") + "-quiz-btn";
  const home = page.getByRole("button", { name: tc ? "返回首頁" : "Home", exact: true });
  const click = sel => mobile ? page.locator(sel).tap() : page.locator(sel).click();
  const fit = async () => {
    const layout = await page.evaluate(() => {
      const next = document.querySelector("#story-next");
      const dock = document.querySelector(".mobile-dock");
      return [document.documentElement.scrollWidth - innerWidth,
        next.getBoundingClientRect().bottom - (dock.getBoundingClientRect().top || innerHeight)];
    });
    assert.ok(layout[0] <= 1 && layout[1] <= 2, JSON.stringify({width, height, layout}));
  };
  try {
    await page.goto(base + "?sample=applied&chapter=profile&lang=" + lang);
    await page.waitForSelector(".career-story");
    assert.equal(await home.count(), 1, "the story needs a labelled Home button");
    assert.ok(await home.isVisible());
    const title = tc ? "現實策略家" : "Practical Strategist";
    assert.equal(await page.locator("main h1").textContent(), title);
    assert.equal(await page.locator(".story-label").textContent(),tc ? "你的興趣角色" : "Meet your character");
    assert.equal(await page.locator(".story-portrait [data-character-code]").getAttribute("data-character-code"), "RCI");
    assert.equal(await page.locator(".story-copy [data-holland-code]").getAttribute("data-holland-code"),"RCI");
    assert.match(await page.locator(".story-copy [data-holland-code]").innerText(),/霍蘭德代碼|Holland code/);
    await fit();
    const choices = page.locator(".story-interests button");
    assert.equal(await choices.count(), 3, "each leading interest should explain one choice");
    for (const [index, text] of (tc ? ["竹條","存貨","薄荷"] : ["bamboo","stock","mint"]).entries()) {
      await choices.nth(index).click();
      assert.ok((await page.innerText(".choice-peek")).includes(text));
      assert.equal(await choices.nth(index).getAttribute("aria-expanded"), "true");
    }
    await fit();
    await choices.last().click();
    assert.equal(await page.locator(".choice-peek").count(),0);
    const animating = () => page.locator("main").evaluate(el => el.getAnimations({subtree:true})
      .some(animation => animation.effect.getTiming().duration > 20));
    await click("#story-back");
    assert.equal(await animating(), motion !== "reduce");
    for (const key of ["I","C"]) {
      assert.equal(await page.getAttribute(".story-copy","data-assigned"),key);
      await click("#story-back");
    }
    assert.equal(await page.getAttribute(".story-copy","data-assigned"),"R");
    if (tc && width === 390) {
      const lines = await page.locator(".story-copy .letter-answer p").evaluate(p => {
        const nodes = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
        const phrase = "燈籠骨架";
        for (let n = nodes.nextNode(); n; n = nodes.nextNode()) {
          const offset = n.data.indexOf(phrase);
          if (offset < 0) continue;
          const range = new Range();
          range.setStart(n, offset);
          range.setEnd(n, offset + phrase.length);
          return range.getClientRects().length;
        }
        return 0;
      });
      assert.equal(lines, 1, "keep the selected activity together on a phone");
    }
    await click("#story-back");
    assert.ok(await page.locator(".recap-answers li").count()>=1);
    for (let i = 1; i <= 7; i++) {
      assert.equal(await page.getAttribute(".career-story", "data-chapter"), String(i));
      await fit();
      if (i === 6) {
        assert.equal(await page.locator(".reflection-story .story-contexts button").count(),3);
        const {characterReading}=require("../../src/engine/characterInsights.ts");
        const portrait=characterReading("RCI",lang).portrait;
        assert.equal(await page.innerText(".reflection-story .heart-reading>p:first-child"),portrait.drive);
        await click('.story-contexts button[data-topic="portrait"]');
        assert.equal(await page.innerText(".reflection-story .reflection-question p"),characterReading("RCI",lang).question);
        assert.equal(await page.locator(".story-meter").count(),0);
        const clearance=await page.evaluate(()=>document.querySelector(".story-navigation").getBoundingClientRect().top
          -document.querySelector(".reflection-story .reflection-question p").getBoundingClientRect().bottom);
        assert.ok(clearance>=-1,JSON.stringify({lang,width,height,clearance}));
      }
      if (i === 7) await click("#story-save");
      await home.click();
      await page.waitForSelector("#view-home[data-state=finished]");
      assert.equal(await page.evaluate(() => scrollY), 0);
      await click(nav);
      assert.equal(await page.getAttribute(".career-story", "data-chapter"), String(i));
      if (i === 7) assert.equal(await page.getAttribute("#story-save","aria-pressed"),"true");
      await click("#story-next");
    }
    assert.equal(await page.locator(".report-intro h1").textContent(), title);
    assert.equal(await page.locator(".report-bars details").count(),6);
    await click("#report-reflect");
    assert.equal(await page.locator("#reflection-heading:focus").count(),1);
    assert.deepEqual(await page.locator("[data-clue]").evaluateAll(nodes=>nodes.map(n=>n.dataset.clue)),["R","C","I"]);
    const angles=await page.locator(".reflection-evidence .activity-angles").allTextContents();
    assert.ok(angles.length===3 && angles.every(s=>s.split(" · ").length===2));
    assert.match(angles[0],tc?/竹條的彈性/:/bamboo flex/);
    const prompt=page.locator(".reflection-starts"), roles=prompt.getByRole("button");
    const ranks=()=>page.locator(".ranked-entry").evaluateAll(nodes=>nodes.map(n=>[n.dataset.career,n.dataset.rank,n.querySelector(".match-value").textContent]));
    await click("#match-all");
    const before=await ranks();
    assert.equal(before.length,923);
    const followUps=new Set();
    for(const button of await roles.all()){
      await button.click();
      assert.equal(await button.getAttribute("aria-pressed"),"true");
      followUps.add(await prompt.getByRole("status").innerText());
    }
    assert.equal(followUps.size,4);
    assert.deepEqual(await ranks(),before);
    assert.equal(await page.textContent(".report-intro h1"),title);
    const research=page.locator(".reflection-research");
    await research.locator("summary").click();
    assert.equal(await research.locator("a").count(),5);
    assert.match(await research.innerText(),/60/);
    await research.locator("summary").click();
    assert.equal(await page.locator(".report-code [data-letter]").count(), 3);
    assert.equal(await page.locator(".report-cover [data-holland-code] strong").textContent(),"RCI");
    assert.match(await page.locator(".report-cover [data-holland-code]").innerText(),/霍蘭德代碼|Holland code/);
    await click(".report-code button:first-child");
    assert.ok((await page.innerText(".choice-peek")).includes(tc ? "竹條" : "bamboo"));
    await click(".report-code button:first-child");
    assert.ok(await home.isVisible());
    await click("#report-guide");
    await page.waitForSelector("#view-riasec");
    await click("#guide-start");
    assert.equal(await page.textContent(".report-intro h1"),title);
    await click("#report-characters");
    await page.waitForSelector("#view-characters");
    await click('[data-library-code="AER"]');
    await click("#profile-resume");
    assert.equal(await page.textContent(".report-intro h1"),title);
    await home.click();
    await page.waitForSelector("#view-home[data-state=finished]");
    await page.goBack();
    await page.waitForSelector(".report-intro");
    await page.goForward();
    await page.waitForSelector("#view-home[data-state=finished]");
    await click(nav);
    await page.waitForSelector(".report-intro");
    await click("#topbar-lang-btn");
    await click(".brand-btn");
    await page.waitForSelector("#view-home[data-state=finished]");
    await page.reload();
    await page.waitForSelector("#view-home[data-state=new]");
    assert.equal(await page.getAttribute("html","lang"), tc ? "en" : "zh-HK");
    assert.equal(await page.locator("#view-quiz").count(), 0);
    assert.deepEqual(errors, []);
    console.log("PASS", lang, width, height, motion, "Home, seven chapters, evidence, reflection, full report, back, forward and refresh");
  } finally { await page.close(); }
}

(async () => {
  const browser = await engine.launch({executablePath:process.env.TEST_BROWSER_PATH || undefined});
  try {
    for (const row of [[320,568,"en","reduce"],[390,844,"tc","no-preference"],[390,844,"en","reduce"],[375,667,"en","reduce"],[1112,920,"tc","reduce"],[1280,800,"en","no-preference"]]) {
      await testStory(browser,...row);
    }
  } finally { await browser.close(); }
})().catch(error => {console.error(error);process.exitCode = 1;});
