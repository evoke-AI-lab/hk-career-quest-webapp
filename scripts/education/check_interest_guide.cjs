// Optional browser QA for the two bilingual resources. Use only synthetic sample data.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.CARD_APP_URL || "http://127.0.0.1:3198/";
const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
const { profiles } = require("../../src/engine/interestNames.ts");
async function test(browser, width, height, lang) {
  const mobile = width<=768;
  const tc = lang==="tc";
  const page = await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,reducedMotion:"reduce"});
  const errors = [];
  page.setDefaultTimeout(8500);
  page.on("pageerror",e=>errors.push(e.message));
  const click = s => mobile ? page.locator(s).tap() : page.locator(s).click();
  const charactersTab = mobile ? "#dock-characters-btn" : "#nav-characters-btn";
  const checkWidth = async () => assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  try {
    await page.goto(base+"?view=quiz&lang="+lang);
    await page.waitForSelector("#hero-start-quiz-btn");
    if (tc && width === 390) {
      const lastLine = await page.locator(".cover-copy p").evaluate(async p => {
        await document.fonts.ready;
        const range = document.createRange();
        range.selectNodeContents(p);
        return [...range.getClientRects()].at(-1).width / parseFloat(getComputedStyle(p).fontSize);
      });
      assert.ok(lastLine >= 5, "avoid leaving a word on the last line of the opening instructions");
    }
    assert.equal(await page.locator(".journey-harbour,.journey-sparks,.start-ticket").count(),0);
    assert.ok(await page.locator("#quiz-guide").isVisible());
    assert.ok(await page.locator("#quiz-characters").isVisible());
    assert.ok(await page.locator(charactersTab).isVisible());
    await click(charactersTab);
    await page.waitForSelector("#view-characters");
    assert.equal(await page.getAttribute(charactersTab,"aria-current"),"page");
    assert.equal(await page.locator("[data-library-code]").count(),120);
    await page.goBack();
    await page.waitForSelector("#hero-start-quiz-btn");
    if (width<=500) {
      const bottom = await page.locator("#quiz-characters").evaluate(n => n.getBoundingClientRect().bottom);
      const dock = await page.locator(".mobile-dock").evaluate(n => n.getBoundingClientRect().top);
      assert.ok(bottom <= dock, "Keep both guide links above the phone dock");
    }
    await checkWidth();
    await click("#quiz-guide");
    await page.waitForSelector("#view-riasec");
    assert.deepEqual(await page.locator("[data-guide-area]").evaluateAll(list=>list.map(el=>el.dataset.guideArea)),[..."RIASEC"]);
    await checkWidth();
    await page.reload();
    await page.waitForSelector("#view-riasec");
    assert.equal(await page.locator("[data-guide-area] button").count(),6);
    await click('[data-guide-area="I"] button');
    await page.waitForSelector("#view-characters");
    assert.equal(await page.locator("[data-library-code]").count(), 20);
    assert.equal(await page.getAttribute("#filter-I","aria-pressed"), "true");
    await page.goBack();
    await click("#guide-characters");
    await page.waitForSelector("#view-characters");
    await checkWidth();
    const tiles=page.locator("[data-library-code]");
    assert.equal(await tiles.count(),120);
    assert.deepEqual((await tiles.evaluateAll(list=>list.map(el=>el.dataset.libraryCode))).sort(),profiles.map(p=>p.code).sort());
    // A directory entry alone cannot prove that the portrait reached the
    // browser. Decode the same files used by stories and full reports.
    if (width===390 || width===1280) {
      const decoded=await tiles.evaluateAll(async list=>{
        const rows=[];
        // Follow the lazy-loading path instead of forcing 120 simultaneous decodes.
        const start=window.scrollY;
        for (const el of list) {
          const img=el.querySelector(".paper-character img");
          if(!img) throw new Error("No portrait for "+el.dataset.libraryCode);
          img.scrollIntoView({block:"center",behavior:"instant"});
          if(!img.complete) await new Promise((resolve,reject)=>{
            img.addEventListener("load",resolve,{once:true});
            img.addEventListener("error",()=>reject(new Error("Failed portrait "+el.dataset.libraryCode)),{once:true});
          });
          await img.decode();
          const paper=el.querySelector("canvas");
          const limit=performance.now()+3000;
          while(!paper?.dataset.panels && !img.classList.contains("paper-original") && performance.now()<limit) {
            await new Promise(resolve=>requestAnimationFrame(resolve));
          }
          const shares=paper?.dataset.panels?.split(",").map(Number);
          const pixels=shares?.reduce((a,b)=>a+b);
          if(!pixels || ![.5,.3,.2].every((ratio,i)=>Math.abs(shares[i]-pixels*ratio)<1)) {
            throw new Error("Incorrect costume colours for "+el.dataset.libraryCode);
          }
          rows.push([el.dataset.libraryCode,img.src.split("/").pop(),img.alt,img.naturalWidth]);
        }
        window.scrollTo({top:start,behavior:"instant"});
        return rows;
      });
      for (const [code,file,alt,naturalWidth] of decoded) {
        const item=profiles.find(p=>p.code===code);
        assert.equal(file,item.character+".webp");
        assert.ok(alt.startsWith(item.title[lang]) && naturalWidth>100,code);
      }
    }
    for (const key of "RIASEC") {
      await click("#filter-"+key);
      assert.equal(await tiles.count(),20);
      assert.ok(await tiles.evaluateAll((list,k)=>list.every(el=>el.dataset.libraryCode.startsWith(k)),key));
    }
    await click("#filter-all");
    const find=page.locator("#character-search");
    await find.fill("zzzzz");
    assert.equal(await tiles.count(),0);
    await click("#characters-reset");
    assert.equal(await tiles.count(),120);
    await find.fill(tc ? "現實策略家" : "practical strategist");
    assert.equal(await tiles.count(),1);
    await find.fill("rci");
    const swatch='[data-library-code="RCI"] canvas[data-panels]';
    await page.locator(swatch).waitFor();
    const shares=await page.getAttribute(swatch,"data-panels");
    await click('[data-library-code="RCI"]');
    await page.waitForSelector('.name-card[data-profile="RCI"]');
    const full='.name-card[data-profile="RCI"] canvas[data-panels]';
    await page.locator(full).first().waitFor();
    assert.equal(await page.locator(full).first().getAttribute("data-panels"),shares,"Use one allocation for the directory and full portrait");
    assert.ok(await page.locator(charactersTab+".active[aria-current]").isVisible());
    await click(charactersTab);
    await find.waitFor();
    assert.equal(await find.inputValue(),"rci");
    await click('[data-library-code="RCI"]');
    await page.waitForSelector('.name-card[data-profile="RCI"]');
    await checkWidth();
    assert.equal(await page.textContent(".name-card h1"),tc ? "現實策略家" : "Practical Strategist");
    assert.ok(await page.locator(".name-card h1").evaluate(el => el.getBoundingClientRect().bottom < innerHeight-65));
    await click("#character-next");
    assert.notEqual(await page.getAttribute(".name-card","data-profile"),"RCI");
    await click("#character-prev");
    assert.equal(await page.getAttribute(".name-card","data-profile"),"RCI");
    await page.goBack();
    await find.waitFor();
    assert.equal(await find.inputValue(),"rci");
    await click('[data-library-code="RCI"]');
    await page.reload();
    await page.waitForSelector('.name-card[data-profile="RCI"]');
    await click("#topbar-lang-btn");
    assert.equal(await page.textContent(".name-card h1"),tc ? "Practical Strategist" : "現實策略家");
    await click("#profile-library");
    await page.waitForSelector("#view-characters");
    await click("#app-home");
    await page.waitForSelector("#view-cards");
    await click("#library-guide");
    await page.waitForSelector("#view-riasec");
    await click("#guide-start");
    await click("#hero-start-quiz-btn");
    await page.waitForSelector("#activity-0-2");
    assert.equal(await page.locator(charactersTab).isVisible(),false);
    assert.equal(await page.locator("#library-guide,#quiz-guide,#view-riasec,#view-characters,.profile-cast").count(),0);
    await click("#activity-0-2");
    await click("#app-home");
    await click(mobile?"#dock-quiz-btn":"#nav-quiz-btn");
    await click("#hero-start-quiz-btn");
    await page.waitForSelector("#activity-1-2");
    assert.deepEqual(errors,[]);
    console.log("PASS",width,height,lang,"start, six areas, 120 individual characters, search, navigation, hidden clues and resume");
  } finally {await page.close();}
}
(async()=>{
  const browser=await engine.launch({executablePath:process.env.TEST_BROWSER_PATH || undefined});
  try {
    for(const row of [[390,844,"tc"],[320,568,"en"],[414,749,"en"],[768,950,"tc"],[1280,800,"en"]]) await test(browser,...row);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
