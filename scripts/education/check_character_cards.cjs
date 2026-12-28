// Optional Playwright check of the character deck, real career cards and their session state.
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const { mkdirSync } = require("node:fs");
const { join } = require("node:path");
const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
const base = process.env.CARD_APP_URL || "http://127.0.0.1:3005/";
const out = process.env.CHARACTER_SHOTS;
if (out) mkdirSync(out, { recursive:true });

async function check(browser, width, height, lang) {
  const touch = width <= 768;
  const page = await browser.newPage({viewport:{ width, height }, isMobile:touch, hasTouch:touch, reducedMotion:"reduce"});
  const errors = [];
  page.on("pageerror", e=>errors.push(e.message));
  page.setDefaultTimeout(10000);
  const el = sel=>page.locator(sel).first();
  const press = async sel=>touch ? el(sel).tap() : el(sel).click();
  async function inspect(label) {
    await page.evaluate(()=>document.fonts.ready);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),label+" overflow");
    if (out) await page.screenshot({path:join(out,lang+"-"+width+"-"+label+".png")});
  }
  try {
    await page.goto(base+"?lang="+lang+"&profile=AER");
    await el(".name-card canvas[data-panels]").waitFor();
    await inspect("front");
    assert.equal(await page.locator("#character-jobs .tcg-card").count(),10,"Each suggestion must be the illustrated two-sided career card");
    assert.equal(await page.locator(".name-options .paper-character").count(),4);
    assert.equal(await page.locator(".name-options [aria-pressed=true]").count(),1);
    assert.equal(await page.locator("#character-jobs :is(.inline-similarity,.match-value)").count(),0);
    const flip = ".name-card .portrait-turn";
    const faces=()=>page.locator(".portrait-inner>div").evaluateAll(cards=>cards.map(card=>getComputedStyle(card).visibility));
    assert.deepEqual(await faces(),["visible","hidden"]);
    // Hit the actual drawing, not just the footer button.
    await press(".name-card .portrait-sleeve");
    assert.equal(await el(flip).getAttribute("aria-pressed"),"true");
    assert.deepEqual(await faces(),["hidden","visible"]);
    assert(await el(".portrait-reverse .paper-colours").isVisible());
    await inspect("reverse");
    await el(flip).press("Escape");
    assert.deepEqual(await faces(),["visible","hidden"]);
    await el(flip).press("Enter");
    assert.deepEqual(await faces(),["hidden","visible"]);
    await press("#character-next");
    assert.equal(await el(flip).getAttribute("aria-pressed"),"false");
    await press("#character-prev");
    await press("#profile-ksao");
    const practice = page.locator(".name-stage [data-practice]:visible");
    assert.equal(await practice.count(),4);
    await inspect("practice");
    await press("#profile-insight");
    assert(await el(".name-stage [data-insights]").isVisible());
    await press("#profile-overview");
    await press("#profile-jobs-jump");
    const panel = "#character-jobs ";
    const first = panel+"[data-related-job]:first-child ";
    const art = el(first+".tcg-art-window img");
    await art.evaluate(img=>img.decode());
    assert(await page.evaluate(()=>document.getElementById("jobs-title").getBoundingClientRect().top>=document.querySelector(".topbar").getBoundingClientRect().bottom-1),"job heading below sticky navigation");
    await inspect("jobs");
    const firstSlug = await el(first+"article").getAttribute("data-slug");
    const picker = panel+".career-picker select";
    assert.equal(await page.locator(picker).count(),10);
    const last=page.locator(picker).last();
    const onScreen=async item=>item.evaluate(input=>{
      const bounds=input.getBoundingClientRect();
      return bounds.top>=document.querySelector(".topbar").getBoundingClientRect().bottom-1 && bounds.bottom<innerHeight-65;
    });
    await el(picker).selectOption({index:9});
    assert(await onScreen(last),"jump directly to career ten");
    await last.selectOption({index:0});
    assert(await onScreen(el(picker)),"return to career one");
    await press(first+".tcg-art-window");
    await el(first+".is-flipped").waitFor();
    await el(first+".tcg-interest-name").waitFor({state:"attached"});
    await inspect("career-back");
    await press(first+"[id^=btn-save-]");
    await press(first+"[id^=btn-compare-]");
    for (const action of ["save","compare"]) assert.equal(await el(first+"[id^=btn-"+action+"-]").getAttribute("aria-pressed"),"true");
    await press(first+"[id^=btn-detail-]");
    await el("#card-detail-modal").waitFor();
    await press("#modal-close-btn");
    await press(first+"[id^=btn-askai-]");
    await el(".coach-refs > .coach-selections button").waitFor();
    await press("#drawer-close-btn");
    await press("#profile-return");
    await press("#profile-siblings");
    await inspect("siblings");
    if (width<600) {
      const shelf = page.locator("#series-cards");
      const pages=await shelf.evaluate(row=>Math.round(row.scrollWidth/row.clientWidth));
      assert.equal(pages,2);
      for (const side of ["last","first"]) {
        const move = ".family-arrows button:"+side+"-child";
        for (let count=1;count<pages;count++) {
          await el(move+'[aria-disabled="false"]').waitFor();
          await press(move);
          await page.waitForFunction(index=>{
            const row=document.querySelector("#series-cards");
            return Math.abs(row.scrollLeft-index*row.clientWidth)<2;
          },side==="last"?count:pages-1-count);
        }
        await el(move+'[aria-disabled="true"]').waitFor();
        const inside=await el("#series-cards button:"+side+"-child").evaluate(n=>{
          const card=n.getBoundingClientRect(), parent=n.parentElement.getBoundingClientRect();
          return card.left>=parent.left && card.right<=parent.right;
        });
        assert(inside);
      }
    } else {
      assert(await el("#series-cards").evaluate(row=>row.scrollWidth<=row.clientWidth+1));
    }
    assert.equal(await el(".name-family").inputValue(),"AE");
    assert.equal(await page.locator('.name-options [data-code^="AE"]').count(),4);
    const artistic = await page.locator("[data-related-job]").evaluateAll(nodes=>nodes.map(n=>n.dataset.relatedJob));
    await el(".name-family").selectOption("EA");
    await el('.name-card[data-profile="EAR"] canvas[data-panels]').waitFor();
    assert.equal(await el("#character-jobs").getAttribute("data-jobs-for"),"EAR");
    assert(await page.evaluate(()=>document.querySelector(".name-card").getBoundingClientRect().top>=document.querySelector(".topbar").getBoundingClientRect().bottom-1));
    assert.equal(await page.locator('.name-options [data-code^="EA"]').count(),4);
    const enterprising = await page.locator("[data-related-job]").evaluateAll(nodes=>nodes.map(n=>n.dataset.relatedJob));
    assert.equal(enterprising.some(id=>artistic.includes(id)),false);
    await press(".name-swap");
    await el('.name-card[data-profile="AER"]').waitFor();
    assert.equal(await el(first+"article").getAttribute("data-slug"),firstSlug);
    assert.equal(await page.locator(first+".is-flipped").count(),0);
    await press("#browse-code");
    await el("#gallery-grid article").waitFor();
    assert.equal(await el("#gallery-grid article").getAttribute("data-slug"),firstSlug);
    assert.equal(await page.locator("#gallery-grid article:first-child .is-flipped").count(),0);
    for (const action of ["save","compare"]) assert.equal(await el("#gallery-grid [id^=btn-"+action+"-]").getAttribute("aria-pressed"),"true");
    await page.goBack();
    await el('.name-card[data-profile="AER"]').waitFor();
    await press(panel+'[data-related-job]:nth-child(2) [id^=btn-compare-]');
    assert.equal(await page.locator("#profile-compare").count(),1);
    await el(".job-exits").scrollIntoViewIfNeeded();
    await inspect("compare");
    await press("#profile-compare");
    await el("#view-compare .compare-table").waitFor();
    await page.goBack();
    await press("#profile-library");
    await el("[data-library-code] canvas[data-panels]").waitFor();
    assert.equal(await page.locator("[data-library-code] .mini-scene").count(),120);
    await inspect("directory");
    if (width===390) {
      await page.goto(base+"?lang="+lang+"&profile=AER#character-jobs");
      await el(picker).waitFor();
      await page.waitForFunction(()=>document.getElementById("jobs-title").getBoundingClientRect().bottom<innerHeight-65);
      assert(await onScreen(el(picker)));
    }
    assert.deepEqual(errors,[]);
    console.log("PASS",width,lang,"character flip, insight, KSAO, ten career cards, shared saves, compare and return");
  } finally {await page.close();}
}
(async()=>{
  const browser=await engine.launch({executablePath:process.env.TEST_BROWSER_PATH});
  try {
    for (const [width,height,lang] of [[952,922,"tc"],[390,844,"tc"],[320,600,"en"],[1280,884,"en"],[768,900,"tc"]]) {
      await check(browser,width,height,lang);
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
