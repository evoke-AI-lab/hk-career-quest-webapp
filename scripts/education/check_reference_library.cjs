// Uses synthetic navigation only. No quiz responses or external requests are required.
const { chromium, webkit }=require("playwright");
const assert=require("node:assert/strict");
const base=process.env.CARD_APP_URL||"http://127.0.0.1:3198/";
const engine=process.env.BROWSER==="webkit"?webkit:chromium;
const shots=process.env.CHARACTER_SHOTS;

async function check(browser,lang,width) {
  const page=await browser.newPage({viewport:{width,height:850},isMobile:width<769,hasTouch:width<769,reducedMotion:"reduce"});
  const errors=[];
  page.setDefaultTimeout(15000);
  page.on("pageerror",e=>errors.push(e.message));
  try {
    await page.goto(base+"?view=riasec&lang="+lang);
    await page.waitForSelector(".guide-intro .research-link");
    await page.evaluate(()=>document.fonts.ready);
    for (const w of width<769?[320,350,360,390,430,436,455,540,580,600,750,768,width]:[769,785,820,875,925,1030,1050,1110,1181,1251,1280,1331,width]) {
      await page.setViewportSize({width:w,height:850});
      const info=await page.evaluate(()=>{
        const bar=document.querySelector(".topbar-inner");
        return {overflow:document.documentElement.scrollWidth-innerWidth,height:bar.offsetHeight,width:innerWidth};
      });
      assert.ok(info.overflow<=1&&info.height<85,lang+" "+JSON.stringify(info));
      if((w>=350 && w<=768)||w>=1251) {
        assert.match(await page.locator("#open-references").innerText(),lang==="tc"?/資料庫/:/library/i,lang+" "+w);
      }
    }
    const initial=page.url();
    const [library]=await Promise.all([page.waitForEvent("popup"),page.locator("#open-references").click()]);
    library.on("pageerror",e=>errors.push(e.message));
    await library.waitForSelector(".research-grid");
    assert.equal(await library.locator("article").count(),30);
    assert.ok((await library.locator("article h2").allTextContents()).every(t=>/[?？]$/.test(t)));
    assert.equal(await library.evaluate(()=>window.opener===null),true);
    assert.equal(await library.locator("article a[target=_blank][rel~=noreferrer][href^='https://']").count(),30);
    const overflow=()=>library.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert.ok(await overflow()<=1);
    const pictures=library.locator(".source-picture img");
    assert.equal(await pictures.count(),30);
    assert.equal(await library.locator(".library-cover img[data-scene=library]").count(),1);
    assert.ok(await pictures.evaluateAll(els=>els.every(el=>el.loading==="lazy"&&el.alt.includes(el.dataset.actor)&&el.dataset.scene==="source-"+el.closest("article").dataset.source)));
    if(shots) await library.screenshot({path:shots+"/references-"+lang+"-"+width+".png"});
    for(const [key,count] of Object.entries({method:13,study:3,hobby:3,search:5,work:6})) {
      await library.locator("button[data-topic="+key+"]").click();
      assert.equal(await library.locator("article").count(),count);
      assert.equal(await pictures.count(),count);
      assert.ok(await pictures.evaluateAll(els=>els.every(el=>el.dataset.scene==="source-"+el.closest("article").dataset.source)));
      assert.ok(await overflow()<=1);
    }
    await library.locator("input").fill("23516804");
    assert.equal(await library.locator("article").count(),1);
    await library.locator("input").fill("ZZZ-no-source");
    await library.locator(".research-empty button").click();
    assert.equal(await library.locator("article").count(),30);
    const input=library.locator("input");
    await input.fill(" ｒＡｃ ");
    assert.equal(await library.locator("article").count(),1);
    const clay=library.locator("article[data-source='03']");
    const openButton=clay.locator(".source-picture");
    await openButton.focus();
    await openButton.press("Enter");
    const modal=library.locator("dialog[open]");
    await modal.waitFor();
    assert.equal(await modal.locator("img").getAttribute("data-scene"),"source-03");
    await modal.locator("img").evaluate(el=>el.decode());
    assert.ok(await modal.locator("a[href*='profile=RAC']").isVisible());
    assert.ok(await overflow()<=1);
    await library.keyboard.press("Escape");
    await modal.waitFor({state:"detached"});
    assert.ok(await openButton.evaluate(el=>el===document.activeElement));
    await openButton.click();
    if(width<769){
      const zoom=modal.locator(".scene-zoom");
      await zoom.click();
      assert.equal(await zoom.getAttribute("aria-pressed"),"true");
      assert.ok(await modal.locator(".scene-pane").evaluate(el=>el.scrollWidth>el.clientWidth&&el.scrollLeft>0));
      await zoom.click();
      assert.equal(await zoom.getAttribute("aria-pressed"),"false");
    }
    await modal.locator(".source-viewer-head button").click();
    await modal.waitFor({state:"detached"});
    await clay.locator("summary").click();
    assert.equal(await clay.locator("details dd:visible").count(),3);
    assert.ok(await clay.locator(".source-title").isVisible());
    await input.fill("陶杯");
    assert.equal(await pictures.count(),1);
    await library.locator("input").fill("MBTI");
    assert.ok(await library.locator("article[data-source='19']").isVisible());
    await library.locator("input").fill("SDS");
    assert.ok(await library.locator("article[data-source='15']").isVisible());
    await library.locator("input").fill("職位要求");
    assert.ok(await library.locator("article").count()>0);
    await library.locator(".research-top button").click();
    assert.equal(await library.locator("h1").textContent(),lang==="tc"?"Research library":"研究資料庫");
    assert.equal(await library.locator("input").inputValue(),"職位要求");
    await library.close();
    assert.equal(page.url(),initial);
    assert.deepEqual(errors,[]);
  } finally { await page.close() }
}
(async()=>{
  const browser=await engine.launch({executablePath:process.env.TEST_BROWSER_PATH});
  try {
    for (const lang of ["tc","en"]) for(const w of [390,1440]) await check(browser,lang,w);
    console.log("Research scenes, zoom, focus, sources, search, filters, language and navigation passed.");
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
