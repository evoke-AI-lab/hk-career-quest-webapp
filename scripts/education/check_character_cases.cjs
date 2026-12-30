// Drive the quiz through its visible controls in fresh, ephemeral contexts.
// Run with CARD_APP_URL set to a local build. Use --baseline on the illustrated release.
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { mkdirSync } = require("node:fs");
const { activityAt, stylePages } = require("./quizControls.cjs");
const { warmUps } = require("../../src/engine/choiceBank.ts");
const { cases, replay } = require("./characterCases.cjs");
const { interestName } = require("../../src/engine/interestNames.ts");
const { chromium, webkit } = require("playwright");
const baseline = process.argv.includes("--baseline");
const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
const base = process.env.CARD_APP_URL || pathToFileURL("dist-single/index.html").href;
const shots = process.env.QUIZ_SHOTS;
if (shots) mkdirSync(shots,{ recursive:true });

async function check(browser,c,lang) {
  const tc = lang === "tc";
  const { quiz, steps } = replay(c);
  const code = c.id === "mixed" ? (baseline ? "" : "RSC") : c.reason ? "" : c.id;
  const page = await browser.newPage({ viewport:{width:390,height:844}, hasTouch:true, isMobile:true,
    reducedMotion: c.id === "mixed" ? "no-preference" : "reduce" });
  page.setDefaultTimeout(process.env.SERIAL_QA ? 45000 : 9000);
  const errors=[];
  page.on("pageerror",e => errors.push(e.message));
  const tap = async sel => page.locator(sel).tap();
  const next = async sel => {
    await tap(sel);
    await page.locator(".journey-column:not([data-busy])").waitFor();
  };
  const photo = async (panel,part) => {
    const image = page.locator(panel + (code ? ' [data-character-code="' + code + '"] img' : " .guide-figure"));
    await image.waitFor();
    if (!baseline) assert.ok(await image.evaluate(el=>{
      const subject = el.closest(".profile-figure") ?? el;
      return subject.getAnimations().every(animation => animation.effect.getKeyframes()
        .every(frame=>frame.opacity === undefined || Number(frame.opacity)>0));
    }),"The illustration should be visible as soon as it decodes.");
    assert.ok(await image.evaluate(async el => {
      await el.decode();
      await Promise.all(el.closest(".paper-scene")?.getAnimations({subtree:true})
        .filter(a=>Number.isFinite(a.effect.getTiming().iterations)).map(a=>a.finished.catch(()=>{})) ?? []);
      const rect = el.getBoundingClientRect();
      return el.naturalWidth>100 && rect.width>30 && rect.height>60 && rect.bottom>0 && rect.top<innerHeight;
    }),c.id + " " + part);
    assert.equal(await page.locator(panel+" [data-character-code]").count(),code ? 1 : 0);
    const heading = await page.locator(panel+" h1").textContent();
    if (code) assert.equal(heading,interestName(code).title[lang]);
    const overflow = await page.evaluate(async()=>{
      await document.fonts.ready;
      return document.documentElement.scrollWidth - innerWidth;
    });
    assert.ok(overflow<=1,c.id+" horizontal overflow");
    if (shots) await page.screenshot({path:shots+"/"+c.id+"-"+lang+"-"+part+".png"});
  };
  try {
    const url = new URL(base);
    url.search = new URLSearchParams({view:"quiz",lang});
    // Make the side assignment and shuffle reproducible in this synthetic browser.
    await page.addInitScript(mirror => { Math.random = () => mirror ? .25 : .75; }, quiz.mirror);
    await page.goto(url.href);
    if (!baseline) await tap("#quiz-mode-hybrid");
    await tap("#stage-"+c.stage);
    await next("#hero-start-quiz-btn");
    for (let i=0;i<warmUps.length;i++) {
      const item = baseline ? warmUps[i] : await activityAt(page,i,lang,warmUps);
      await next("#activity-"+i+"-"+quiz.riasecAnswers[item.id]);
    }
    const remaining=steps.slice();
    while (remaining.length) {
      const shown = await page.locator(".action-text span").allTextContents();
      const at=remaining.findIndex(({scene})=>(quiz.mirror ? scene.b : scene.a)[lang]===shown[0]);
      assert.ok(at>=0,"Unexpected or repeated pair");
      const [{scene,button}]=remaining.splice(at,1);
      const expected = (quiz.mirror ? [scene.b,scene.a] : [scene.a,scene.b]).map(t=>t[lang]);
      assert.deepEqual(shown,expected,c.id+" "+scene.id);
      if (!baseline) {
        const order=quiz.mirror ? [scene.b,scene.a] : [scene.a,scene.b];
        assert.deepEqual(await page.locator(".action-image [data-picture]").evaluateAll(ns=>ns.map(n=>n.dataset.picture)),order.map(t=>t.art));
      }
      await next(button===5?"#pair-unsure":"#prefer-"+(button+1));
    }
    if (c.style) {
      for await (const id of stylePages(page)) await next("#quiz-style-"+id+"-2");
      await tap("#view-story");
    } else await tap("#quiz-skip-preferences");
    await page.locator('[data-chapter="1"]').waitFor();
    if (!baseline) {
      assert.equal(Number(await page.textContent("[data-answered]")),c.answered??18);
      assert.equal(Number(await page.textContent("[data-skipped]")),c.skipped??0);
      for(let i=0;i<3;i++){
        await tap("#story-next");
        await page.locator('[data-chapter="'+(i+2)+'"]').waitFor();
        assert.equal(await page.locator(".story-copy").getAttribute("data-assigned"),code?code[i]:null);
        assert.equal(await page.locator("[data-character-code]").count(),0);
      }
    }
    await tap("#story-next");
    await page.locator(baseline ? '[data-chapter="2"]' : '[data-chapter="5"]').waitFor();
    await photo(".career-story","story");
    if (code === "RSC") assert.match(await page.innerText(".story-label"),/暫定|provisional/i);
    await tap("#story-next");
    if(!baseline) {
      await page.locator('[data-chapter="6"]').waitFor();
      assert.equal(await page.locator(".story-contexts button").count(),code?3:0);
      if (code) {
        // The reading opens first. Review the actual choices before moving on.
        const active=page.locator('.story-contexts button[aria-pressed="true"]');
        assert.equal(await active.getAttribute("data-topic"),"voice");
        assert.equal(await page.locator(".story-case .heart-reading").getAttribute("data-portrait"),code);
        await tap('.story-contexts button[data-topic="portrait"]');
        assert.equal(await active.getAttribute("data-topic"),"portrait");
        assert.equal(await page.locator(".story-case").getAttribute("data-code"),code);
        assert.equal(await page.locator(".reading-letter-order b").evaluateAll(nodes=>nodes.map(n=>n.textContent).join("")),code);
        assert.equal(await page.locator(".story-insights dd").count(),2);
        await tap('.story-contexts button[data-topic="answers"]');
        assert.equal(await active.getAttribute("data-topic"),"answers");
      }
      assert.equal(await page.locator(".story-case [data-part]").evaluateAll(nodes=>nodes.map(n=>n.dataset.part).join("")),code || "");
      if (code) {
        await tap('.story-contexts button[data-topic="portrait"]');
        assert.ok(await page.locator(".story-insights .reflection-question").isVisible());
      }
      assert.equal(await page.locator(".reflection-open li").count(),code?0:6);
      await tap("#story-next");
    }
    await page.locator(baseline ? '[data-chapter="3"]' : '[data-chapter="7"]').waitFor();
    assert.equal(await page.locator(".story-meter").count(),code ? (baseline ? 1 : 3) : 0);
    const trio=await page.locator(".finale-jobs li").evaluateAll(list=>list.map(li=>[li.dataset.job,li.dataset.rank,li.querySelector(".tnum")?.textContent]));
    await tap("#story-skip");
    if(code && !baseline) assert.deepEqual(trio,await page.locator(".ranked-entry").evaluateAll(list=>list.slice(0,3).map(li=>[li.dataset.career,li.dataset.rank,li.querySelector(".match-value").textContent])));
    await photo(".report-intro","report");
    const counts = (await page.innerText(".profile-list .report-small")).match(/\d+/g).map(Number);
    assert.deepEqual(counts,[6,c.answered ?? 18,c.skipped ?? 0]);
    assert.equal(await page.locator(".report-bars details").count(),6);
    assert.equal(await page.locator(".profile-radar").count(),code ? 1 : 0);
    assert.equal(await page.locator(".score-notice").count(),code ? 1 : 0);
    assert.equal(await page.locator(".report-bars .interest-bar").count(),code ? 6 : 0);
    if (!baseline) {
      assert.equal(await page.locator("#similarity-list > li").count(),code ? 24 : 0);
      if(code) await tap("#match-all");
      assert.equal(await page.locator("#similarity-list > li").count(),code ? 923 : 0);
      if (code) await tap("#match-six");
      assert.equal(await page.locator("#report-grid .match-value").count(),code ? 6 : 0);
      assert.equal(await page.locator("#report-grid .match-rank").count(),code ? 6 : 0);
      assert.equal(await page.locator(".match-banner[data-tentative]").count(),code === "RSC" ? 6 : 0);
    }
    if (code) {
      const letters = await page.locator(".report-intro [data-letter]").allTextContents();
      assert.equal(letters.join(""),code);
    } else {
      const reasons = {equal:/接近|close/i,skip:/足夠|enough/i,side:/同一邊|same side/i,mixed:/情境|situation/i};
      assert.match(await page.innerText(".report-intro .profile-sentence"),reasons[c.id]);
    }
    if (c.reason) assert.equal(await page.locator("#review-pairs").count(),1);
    if (code === "RSC") {
      assert.match(await page.innerText(".report-intro"),/暫定|provisional/i);
      assert.deepEqual(await page.locator(".report-bars summary .tnum").allTextContents(),["72","55","51","45","42","36"]);
      assert.doesNotMatch(await page.innerText(".report-intro"),/未.*角色|no character match/i);
      assert.equal(await page.locator(".overview-jobs li").count(),3);
      assert.match(await page.innerText(".match-overview h2"),/暫供參考|tentative/i);
      await tap("#topbar-lang-btn");
      assert.equal(await page.innerText(".report-intro h1"),interestName(code).title[tc ? "en" : "tc"]);
      await tap("#review-pairs");
      await page.locator("#action-0").waitFor();
    }
    assert.deepEqual(errors,[]);
    console.log("PASS",lang,c.id,counts.slice(1).join("/"),code||c.reason,!code?"guide":c.reason?"tentative":"ranked");
  } finally { await page.close(); }
}
(async()=>{
  const browser = await engine.launch({executablePath: process.env.TEST_BROWSER_PATH || undefined});
  try {
    const runs = (process.env.LANGS || "en,tc").split(",").flatMap(lang => cases.map(c=>[c,lang]));
    const failures=[];
    async function worker() {
      while (runs.length) {
        const [c,lang] = runs.shift();
        try { await check(browser,c,lang); } catch(error) { failures.push(c.id+" "+lang); console.error("FAIL",c.id,lang,error); }
      }
    }
    await Promise.all(Array.from({length:process.env.SERIAL_QA ? 1 : 3},worker));
    assert.deepEqual(failures,[]);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
