// Exercise a new visitor's whole session, using synthetic clicks in a fresh context.
const assert = require("node:assert/strict");
const {pathToFileURL} = require("node:url");
const {activityAt} = require("./quizControls.cjs");
const {individualItems} = require("../../src/engine/individualRatings.ts");
const engine = require("playwright")[process.env.BROWSER || "chromium"];
const base = process.env.CARD_APP_URL || pathToFileURL("dist-single/index.html").href;

async function check(browser, lang, width, height) {
  const mobile=width<680;
  const page=await browser.newPage({viewport:{width,height}, isMobile:mobile, hasTouch:mobile,
    reducedMotion:"reduce",serviceWorkers:"block"});
  const errors=[];
  page.setDefaultTimeout(12000);
  page.on("pageerror",e=>errors.push(e.message));
  const loc=s=>page.locator(s);
  const tap=s=>mobile?loc(s).tap():loc(s).click();
  const tab=name=>tap("#"+(mobile?"dock":"nav")+"-"+name+"-btn");
  const section=async id=>{
    await tap("#report-contents");
    await tap("[data-section="+id+"]");
    await page.waitForFunction(id=>document.activeElement.id===id,id);
    assert.ok(await loc("#"+id).evaluate(el=>el.getBoundingClientRect().top>=document.querySelector(".topbar").getBoundingClientRect().bottom-1));
  };
  const fits=async()=>{
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  };
  try {
    const url=new URL(base);
    url.searchParams.set("lang",lang);
    await page.goto(url.href,{waitUntil:"domcontentloaded"});
    await loc('#view-home[data-state=new]').waitFor();
    await fits();
    assert.ok(await loc("#entry-start").evaluate(el=>el.getBoundingClientRect().bottom<=
      (document.querySelector(".mobile-dock")?.getBoundingClientRect().top||innerHeight)));
    await tap("#stage-university");
    assert.equal(await loc(".example-matches button").count(),3);
    await tap(".example-matches button:first-of-type");
    assert.match(await loc("#modal-career-title").innerText(),/Actor|演員/);
    await tap("#modal-next-btn");
    assert.match(await loc("#modal-career-title").innerText(),/Music Director|音樂總監/);
    await tap("#modal-close-btn");
    assert.equal(await loc("#stage-university").getAttribute("aria-pressed"),"true");
    await tap("#entry-settings");
    await tap("#entry-mode-hybrid");
    await tab("quiz");
    await loc('#view-quiz[data-format=hybrid] #quest-prompt').waitFor();
    await page.goBack();
    await loc("#entry-start").waitFor();
    assert.equal(await loc("#view-home").getAttribute("data-state"),"new","An unanswered first question must not lock the format");
    assert.equal(await loc("#stage-university").getAttribute("aria-pressed"),"true");
    await tap("#entry-settings");
    await tap("#entry-mode-ratings");
    const sample=await loc("#entry-sample").getAttribute("href");
    assert.equal(new URL(sample).searchParams.get("stage"),"university");
    await tap("#entry-start");
    await loc("#activity-0-0").waitFor();
    const wouldWarn=()=>page.evaluate(()=>!window.dispatchEvent(new Event("beforeunload",{cancelable:true})));
    assert.equal(await wouldWarn(),false);
    const skipped=await activityAt(page,0,lang);
    await tap("#rate-skip");
    const levels={I:6,A:5,S:4,E:2,R:1,C:0};
    const rate=async i=>tap("#activity-"+i+"-"+levels[(await activityAt(page,i,lang)).dim]);
    const second=await activityAt(page,1,lang);
    await rate(1);
    await loc("#activity-2-0").waitFor();
    const third=await activityAt(page,2,lang);
    assert.equal(await wouldWarn(),true,"Warn on refresh when real answers would be lost");
    await tap("#quiz-pause-btn");
    await tap("#review-answers");
    assert.deepEqual(await loc("[data-review-position] strong").allTextContents(),[skipped[lang],second[lang]]);
    await tap("#review-skipped");
    assert.equal(await loc("[data-review-position]").count(),1);
    await tap("[data-review-position='1']");
    assert.equal(await activityAt(page,0,lang),skipped);
    await rate(0);
    assert.equal(await activityAt(page,2,lang),third);
    await tap("#app-home");
    await loc("#view-home[data-state=paused]").waitFor();
    await tap("#entry-review");
    await tap("#hero-start-quiz-btn");
    assert.equal(await activityAt(page,2,lang),third);
    for(let i=2;i<individualItems.length;i++) await rate(i);
    await tap("#quiz-full-report");
    await loc("#report-cover-title").waitFor();
    assert.match(await loc(".report-intro").innerText(),/IAS/);
    await section("plan-heading");
    assert.equal(await loc(".plan-card").count(),3);
    await tap(".plan-card:nth-child(2)");
    const title=await loc("#plan-action h3").textContent();
    await tap("#plan-save");
    await tap("#plan-compare");
    await loc("#view-compare").waitFor();
    await tab("quiz");
    assert.equal(await loc("#plan-action h3").textContent(),title,"Keep the chosen job when returning from comparison");
    assert.equal(await loc("#plan-save").getAttribute("aria-pressed"),"true");
    await page.waitForFunction(()=>document.querySelector("#plan-heading").getBoundingClientRect().top<innerHeight);
    await section("ranked-heading");
    await loc("#report-career-search").fill("ARE");
    await loc('#report-career-search[aria-busy="false"]').waitFor();
    await tap("#index-mode");
    await tap("#index-next-top");
    const chosenPage=await loc("#index-page-top").inputValue();
    await tab("deck");
    await loc("#report-cover-title").waitFor({state:"detached"});
    await page.goBack();
    assert.equal(await loc("#report-career-search").inputValue(),"ARE","Return to the same results");
    assert.equal(await loc("#index-page-top").inputValue(),chosenPage);
    await loc("#report-career-search").fill("IA");
    await loc('#report-career-search[aria-busy="false"]').waitFor();
    assert.notEqual(await loc("#index-page-top").inputValue(),chosenPage,"New searches start on the first page");
    for(const id of ["report-support","interest-heading","reflection-heading","report-cover-title"]) await section(id);
    await fits();
    await section("plan-heading");
    await tap("#app-home");
    await tap("#entry-start");
    await loc("#report-cover-title").waitFor();
    assert.ok(await page.evaluate(()=>scrollY<10),"Open my report should bring the cover and PDF back into reach");
    assert.equal(await loc("#plan-action h3").textContent(),title);
    await tap("#app-home");
    await loc("#view-home[data-state=finished]").waitFor();
    await tap("#entry-story");
    await loc('.career-story[data-chapter="1"]').waitFor();
    await tap("#story-next");
    await tap("#app-home");
    await tap("#entry-story");
    await loc('.career-story[data-chapter="2"]').waitFor();
    assert.doesNotMatch(page.url(),/rate-|IAS|ARE|riasecAnswers/);
    if(url.protocol!=="file:") {
      assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
    }
    await page.close();
    const demo=await browser.newPage({viewport:{width,height},reducedMotion:"reduce",serviceWorkers:"block"});
    try {
      await demo.goto(sample,{waitUntil:"domcontentloaded"});
      await demo.locator("#sample-start-own").click();
      await demo.locator("#activity-0-0").waitFor();
      assert.equal(await demo.locator(".feeling[aria-pressed=true]").count(),0);
      // A file: page can only change its fragment. The app ignores sample
      // parameters for this route, including on a full reload.
      if(url.protocol==="file:") {
        assert.equal(new URL(demo.url()).hash,"#quiz-"+lang);
        await demo.reload();
        await demo.locator("#hero-start-quiz-btn").waitFor();
        assert.equal(await demo.locator("#sample-start-own").count(),0);
      } else assert.doesNotMatch(demo.url(),/sample|chapter/);
    } finally {await demo.close();}
    assert.deepEqual(errors,[]);
    console.log("PASS",engine.name(),lang,width,"first visit, review, resume, choose, compare, return, story and sample isolation");
  } finally { if(!page.isClosed())await page.close(); }
}
async function checkNewOrder(browser) {
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,
    reducedMotion:"reduce",serviceWorkers:"block"});
  const tap=selector=>page.locator(selector).tap();
  try {
    const url=new URL(base);
    url.search=new URLSearchParams({view:"quiz",lang:"tc"});
    await page.goto(url.href,{waitUntil:"domcontentloaded"});
    const round=async seed=>{
      // Fixed draws for two genuine starts. Avoid a probabilistic comparison.
      await page.evaluate(value=>{Math.random=()=>value;},seed);
      await tap("#hero-start-quiz-btn");
      const items=[];
      for(let i=0;i<6;i++) {
        const item=await activityAt(page,i,"tc");
        items.push(item);
        assert.equal(await page.locator(".feeling[aria-pressed=true]").count(),0);
        if(i===2) {
          await tap("#topbar-lang-btn");
          assert.equal(await activityAt(page,i,"en"),item);
          await tap("#topbar-lang-btn");
          assert.equal(await activityAt(page,i,"tc"),item);
        }
        await tap("#activity-"+i+"-4");
      }
      await page.locator("#activity-6-0").waitFor();
      assert.equal(new Set(items.map(item=>item.dim)).size,6);
      return items.map(item=>item.id);
    };
    const first=await round(.125);
    await tap("#quiz-pause-btn");
    await tap(".start-secondary button:last-child");
    await tap(".launch-reset button:last-child");
    const second=await round(.817);
    assert.notDeepEqual(first,second);
    assert.doesNotMatch(page.url(),/questionSeed|rate-/);
    console.log("PASS",engine.name(),"new order after restarting, same activity across languages");
  } finally {await page.close();}
}

async function checkLandscape(browser,lang) {
  const page=await browser.newPage({viewport:{width:568,height:320},isMobile:true,hasTouch:true,
    reducedMotion:"reduce",serviceWorkers:"block"});
  page.setDefaultTimeout(12000);
  try {
    const url=new URL(base);
    url.searchParams.set("lang",lang);
    await page.goto(url.href,{waitUntil:"domcontentloaded"});
    await page.locator("#entry-start").waitFor();
    const gap=await page.evaluate(async()=>{
      await document.fonts.ready;
      const bounds=selector=>document.querySelector(selector).getBoundingClientRect();
      const hero=bounds(".entry-hero");
      return [bounds("#entry-title").left-hero.left,bounds(".mobile-dock").top-bounds("#entry-start").bottom];
    });
    assert.ok(gap[0]>=10 && gap[1]>=0,"Keep the heading inset and start button above the dock "+gap);
    await page.locator("#entry-start").tap();
    await page.locator("#activity-0-0").waitFor();
    const levels=await page.locator(".level-label").evaluateAll(labels=>labels.map(label=>{
      const range=document.createRange();
      range.selectNodeContents(label);
      const box=range.getBoundingClientRect();
      return box.left>=-1 && box.right<=innerWidth+1 && box.bottom<=innerHeight+1;
    }));
    assert.equal(levels.length,7);
    assert.ok(levels.every(Boolean),"Keep every rating label visible on a phone in landscape");
    console.log("PASS",engine.name(),lang,"landscape welcome and rating labels");
  } finally {await page.close();}
}

(async()=>{
  const browser=await engine.launch({executablePath:process.env.TEST_BROWSER_PATH||undefined});
  try {
    await checkNewOrder(browser);
    for(const lang of ["tc","en"])await checkLandscape(browser,lang);
    for(const viewport of [["tc",390,844],["en",1280,800],["en",320,568]])await check(browser,...viewport);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
