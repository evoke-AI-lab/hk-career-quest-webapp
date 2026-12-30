// Exercise the report's optional comparisons in fresh browser sessions.
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { mkdirSync } = require("node:fs");
const { chromium, webkit } = require("playwright");
const { interestName } = require("../../src/engine/interestNames.ts");
const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
const base = process.env.CARD_APP_URL || pathToFileURL("dist-single/index.html").href;
const shots = process.env.QUIZ_SHOTS;
if (shots) mkdirSync(shots,{recursive:true});

async function check(browser,sample,lang,width,height) {
  const touch=width<768, mixed=sample==="mixed";
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:"reduce"});
  page.setDefaultTimeout(8500);
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const click = sel => touch ? page.locator(sel).tap() : page.locator(sel).click();
  const values = () => page.locator(".report-bars summary .tnum").allTextContents();
  const code = sel => page.locator(sel+" [data-character-code]").evaluateAll(els=>els.map(el=>el.dataset.characterCode));
  const tie = k => click('[data-tie="'+k+'"]');
  let initial;
  const rank = async () => {
    if (await page.locator("#index-mode[aria-pressed=true]").count()) await click("#match-all");
    const rows=await page.locator("#similarity-list > li").evaluateAll(ns=>ns.map(n=>
      [n.dataset.career,n.dataset.rank,n.querySelector(".match-value").textContent]));
    assert.equal(rows.length,923);
    if (initial) assert.deepEqual(rows,initial);
    else initial=rows;
    assert.equal(await page.locator(".match-banner[data-tentative]").count(),mixed ? 923 : 0);
    assert.equal(await page.locator(".profile-radar").count(),1);
    assert.equal(await page.locator(".score-notice").count(),1);
  };
  // The question and its answer take turns. Neither stays behind.
  const blocks = async (question,answer) => assert.deepEqual(
    [await page.locator(".tie-choice").count(),await page.locator(".tie-reset").count(),await page.locator(".name-notes").count()],
    [question,answer,1]);
  const fit = async suffix => {
    const overflow=await page.evaluate(async()=>{
      await document.fonts.ready;
      return document.documentElement.scrollWidth-innerWidth;
    });
    assert.ok(overflow<=1, [suffix,overflow].join(" "));
    if(shots) await page.screenshot({path:shots+"/choice-"+[sample,lang,width,suffix].join("-")+".png"});
  };
  const portrait = async (selector,id) => {
    const pic = page.locator(selector + ' [data-character-code="'+id+'"] img');
    await pic.waitFor();
    assert.ok(await pic.evaluate(async el=>{
      await el.decode();
      const r=el.getBoundingClientRect();
      return el.naturalWidth>100 && r.width>24 && r.height>30;
    }));
  };
  try {
    const url=new URL(base);
    url.search=new URLSearchParams({sample,lang,chapter:"report"});
    await page.goto(url.href);
    await page.locator(".report-intro").waitFor();
    const original=await values();
    assert.equal(original.length,6);
    await fit("intro");
    if(sample==="nearby") {
      assert.equal(await page.locator(".tie-choice").count(),0);
      await rank();
      assert.deepEqual(await code(".report-intro"),["ASR"]);
      await page.locator(".name-notes").evaluate(el=>el.scrollIntoView({block:"center"}));
      await click(".name-ties button:nth-child(2)");
      await portrait(".name-scene","ASI");
      assert.deepEqual(await code(".report-intro"),["ASR"]);
      await fit("alternative");
      await rank();
    } else {
      const ids=mixed ? ["IRA","IRS","RIA","RIS"] : ["AEI","AES"];
      assert.deepEqual((await code(".report-intro")).sort(),ids);
      assert.equal(await page.locator(".report-intro [data-letter],.report-intro .provisional-label").count(),0);
      await rank();
      await click(".tie-jump");
      assert.equal(await page.evaluate(()=>document.activeElement.id),"tie-title");
      await fit("before");
      await click(".name-ties button:first-child");
      assert.equal(await page.locator(".tie-choice").count(),1);
      assert.equal(await page.locator(".name-scene [data-character-code]").count(),1);
      await rank();
      if(mixed) {
        await tie("R");
        await page.locator('[data-tie="S"]').waitFor();
        await click(".tie-choice .report-btn");
        await tie("I");
        await tie("S");
      } else await tie("I");
      const id=mixed ? "IRS" : "AEI";
      await portrait(".report-intro",id);
      await page.locator("#tie-reset").waitFor();
      await blocks(0,1);
      assert.deepEqual(await code(".report-intro"),[id]);
      assert.equal(await page.innerText(".report-intro h1"),interestName(id).title[lang]);
      assert.equal(await page.locator(".provisional-label").count(),Number(mixed));
      assert.equal((await page.locator(".report-intro [data-letter]").allTextContents()).join(""),id);
      await rank();
      await fit("after");
      // On the same page, without leaving the report in between.
      await click("#tie-reset");
      await page.locator("#tie-title").waitFor();
      await blocks(1,0);
      if(mixed) await tie("I");
      await tie(mixed ? "S" : "I");
      await page.locator("#tie-reset").waitFor();
      await blocks(0,1);
      await click("#topbar-lang-btn");
      assert.equal(await page.innerText(".report-intro h1"),interestName(id).title[lang==="en"?"tc":"en"]);
      await click("#report-replay");
      for(let i=0;i<3;i++){
        await click("#story-next");
        assert.equal(await page.getAttribute(".story-copy","data-assigned"),id[i]);
      }
      await click("#story-next");
      await portrait(".career-story",id);
      await fit("replay");
      await click("#story-next");
      assert.equal(await page.locator('.reflection-story[data-reflection="chosen"],.reflection-story[data-reflection="provisional"]').count(),1);
      await click("#story-next");
      assert.equal(await page.locator(".story-meter").count(),3);
      await click("#story-skip");
      await click("#tie-reset");
      await page.locator(".tie-choice").waitFor();
      await rank();
      assert.deepEqual((await code(".report-intro")).sort(),ids);
      assert.equal(await page.locator(".report-intro [data-letter]").count(),0);
    }
    assert.deepEqual(await values(),original);
    assert.deepEqual(errors,[]);
    console.log("PASS",engine.name(),sample,lang,width);
  } finally {await page.close();}
}
(async()=>{
  const browser=await engine.launch({executablePath:process.env.TEST_BROWSER_PATH || undefined});
  try {
    for(const [width,height] of [[320,568],[390,844],[1280,740]]) {
      for(const sample of ["mixed","creative","nearby"]) {
        for(const lang of ["en","tc"]) {
          try {await check(browser,sample,lang,width,height);}
          catch(e) {console.error("FAIL",sample,lang,width,e);process.exitCode=1;}
        }
      }
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
