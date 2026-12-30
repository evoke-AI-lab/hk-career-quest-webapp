// Run against a local build with Node 24 and Playwright. No real answers,
// external requests, or private accounts are needed to complete this test.
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const {stylePages} = require("./quizControls.cjs");
const {roundRobin, newScenes} = require("../../src/engine/choiceBank.ts");
const base = process.env.CARD_APP_URL || "http://127.0.0.1:3651/";
const output = process.env.QUIZ_SHOTS;
const useWebkit = process.env.BROWSER === "webkit";
const hints = /\b(RIASEC|Holland|Realistic|Artistic|Investigative|Enterprising|Conventional)\b|霍蘭德|實務型|研究型|藝術型|企業型|常規型|社會型|\([RIASEC]\)/i;

async function testQuiz(browser, { lang, stage, width, height, touch=true, kind, extras=false }) {
  const errors = [];
  const page = await browser.newPage({
    viewport: {width,height}, hasTouch:touch, isMobile:touch, reducedMotion:"reduce",
  });
  const name = [useWebkit?"wk":"cr",stage,lang,width,kind].join("-");
  const shot = async suffix => {
    if (!output) return;
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:output+"/"+name+"-"+suffix+".png"});
  };
  const url = new URL(base);
  url.searchParams.set("view","quiz");
  url.searchParams.set("lang",lang);
  url.searchParams.set("practice","1");
  page.setDefaultTimeout(12000);
  page.on("pageerror", e=>errors.push(e.message));
  const pick = async sel => {
    const el = typeof sel==="string" ? page.locator(sel) : sel;
    if(touch) await el.tap(); else await el.click();
  };
  const waiting = () => page.waitForSelector(".journey-column:not([data-busy])");
  const press = async sel => { await pick(sel); await waiting(); };
  const phase = () => page.getAttribute("#view-quiz","data-quiz-phase");
  const confirm = async sel => assert.equal(await page.getAttribute(sel,"aria-pressed"),"true",sel);
  const fits = async (selector, v=true) => {
    const dims = await page.evaluate(async sel=>{
      await document.fonts.ready;
      const box=document.querySelector(sel).getBoundingClientRect();
      const dock=document.querySelector(".mobile-dock")?.getBoundingClientRect();
      return [document.documentElement.scrollWidth-innerWidth,Math.round(box.left),
        Math.round(box.bottom-(dock?.height ? dock.top : innerHeight))];
    },selector);
    assert(dims[0]<2 && dims[1]>=-1 && (!v||dims[2]<=2),name+" "+selector+" "+dims);
  };
  const neutral = async () => {
    const spoken = await page.locator(".journey-column").evaluate(el=>[el.textContent,
      ...Array.from(el.querySelectorAll("[aria-label], [alt], [title]"),n=>n.getAttribute("aria-label")||n.title||n.alt)].join(" "));
    assert.doesNotMatch(spoken,hints);
    assert.equal(await page.locator("#quest-prompt").count(),1);
  };
  try {
    await page.goto(url.href,{waitUntil:"domcontentloaded"});
    await page.waitForSelector("#practice-start");
    await fits("#practice-start");
    const assertLocale = async language => {
      const code = language === "tc" ? "zh-HK" : "en";
      const title = language === "tc" ? "香港職涯探索卡" : "HK Career Quest";
      await page.waitForFunction(({code,title}) => document.documentElement.lang===code && document.title.includes(title), {code,title});
      if (await page.locator('.foot').count()) assert((await page.textContent(".foot")).includes(language==="tc" ? "查看原始碼" : "View the source"));
      if (await page.locator(".bar-credit").count())
        assert((await page.textContent(".bar-credit")).includes(language==="tc" ? "額度" : "AI credit"));
    };
    await assertLocale(lang);
    await pick("#topbar-lang-btn"); await assertLocale(lang==="tc"?"en":"tc");
    await pick("#topbar-lang-btn"); await assertLocale(lang);
    await neutral();
    for(const show of [false,true]){
      await pick("#topbar-license-btn");
      assert.doesNotMatch(await page.innerText("#license-privacy-modal"),hints);
      await pick("#quiz-words-only");
      await pick("#lic-close-btn");
      assert.equal(await page.locator(".action-image").first().isVisible(),show);
      await fits("#practice-start");
    }
    for(const id of ["#prefer-4","#pair-unsure","#prefer-3"]){await pick(id);await confirm(id);}
    await pick("#pair-card-a"); await confirm("#prefer-3");
    await pick("#pair-card-b"); await confirm("#prefer-3");
    await pick("#prefer-1"); await confirm("#prefer-1");
    await pick("#practice-start");
    await page.waitForSelector("#hero-start-quiz-btn");
    assert.equal(await page.locator("#topbar-theme-btn").count(),0);
    await pick("#stage-"+stage);
    await confirm("#stage-"+stage);
    await fits("#hero-start-quiz-btn");
    await press("#hero-start-quiz-btn");
    for(let i=0;i<6;i++){
      assert.equal(await phase(),"ratings");
      assert.equal(await page.locator(".feeling").count(),5);
      assert.equal(await page.locator(".feeling[aria-pressed=true]").count(),0);
      await neutral();
      await fits(".feelings");
      if(i===1) {
        await press("#quiz-prev-btn"); await confirm(".feeling:last-child");
        await press(".feeling:last-child");
      }
      if(!touch && i===3) {await page.keyboard.press("5"); await waiting();}
      else await press(".feeling:last-child");
    }
    const seen=new Set();
    let core=0,extra=0;
    while(["choice","refine"].includes(await phase())){
      assert(core+extra<20);
      await neutral();
      await fits("#pair-unsure");
      const texts=await page.locator(".action-text span").allTextContents();
      const scene = [...roundRobin,...newScenes].find(s=>[s.a[lang],s.b[lang]].includes(texts[0]));
      assert(scene && !seen.has(scene.id),name+" "+texts.join("/"));
      seen.add(scene.id);
      if(scene.revisit) extra++; else core++;
      if (extra===1 || core===1) {
        assert.equal(await page.locator(".choice-art :is(button,[role=button],[tabindex])").count(),0);
        assert.equal(await page.locator(".choice-scale button").count(),5);
        await pick("#pair-card-a"); await pick("#pair-card-b");
        await waiting();
        assert.deepEqual(await page.locator(".action-text span").allTextContents(),texts);
      }
      const left=scene.a[lang]===texts[0]?scene.a:scene.b;
      const right=scene.a===left?scene.b:scene.a;
      assert.equal(texts[1],right[lang]);
      const panels=await page.locator(".action-image [data-picture]").evaluateAll(nodes=>nodes.map(n=>n.dataset.picture));
      assert.deepEqual(panels,[left.art,right.art]);
      for (const src of await page.locator(".action-image img").evaluateAll(imgs=>imgs.map(n=>n.src)))
        assert.ok(src.endsWith("/activities/"+scene.id+".webp"),src);
      assert(await page.locator(".action-image img").evaluateAll(async all=>{
        await Promise.all(all.map(i=>i.decode()));
        return all.length===2&&all.every(i=>i.naturalWidth>100);
      }));
      if(seen.size===1) {
        await pick("#topbar-lang-btn"); await neutral();
        assert.equal(await page.textContent("#action-0"),left[lang==="tc"?"en":"tc"]);
        await pick("#topbar-lang-btn");
        await pick("#quiz-pause-btn");
        await page.waitForSelector("#hero-start-quiz-btn");
        await pick("#hero-browse-cards-btn"); await page.waitForSelector("#gallery-grid article");
        await pick(width<=768?"#dock-quiz-btn":"#nav-quiz-btn");
        await press("#hero-start-quiz-btn");
        assert.equal(await page.textContent("#action-0"),left[lang]);
        await shot("pair");
        await press("#prefer-4");await press("#quiz-prev-btn");await confirm("#prefer-4");
      }
      const order="AISREC";
      const aFirst=order.indexOf(left.area)<order.indexOf(right.area);
      const choice=kind==="equal"?"#prefer-3":kind==="side"?"#prefer-1":kind==="skip"?"#pair-unsure":
        seen.size%4===0 ? (aFirst?"#prefer-2":"#prefer-4") : (aFirst?"#prefer-1":"#prefer-5");
      if(!touch && choice.startsWith("#prefer-")) {await page.keyboard.press(choice.at(-1));await waiting();}
      else await press(choice);
    }
    assert.equal(core,15);
    assert(extra>=3&&extra<=5);
    assert.equal(await phase(),"style");
    if(kind==="skip") await pick("#quiz-skip-preferences");
    else {
      for await(const key of stylePages(page)){
        await neutral();
        assert.equal(await page.locator(".preference-option[aria-pressed=true]").count(),0);
        await fits(".preference-options");
        await press("#quiz-style-"+key+"-2");
      }
      assert.equal(await phase(),"ready");
      await fits("#view-story");
      if(!extras) await pick("#view-story");
      else {
        await press("#add-context");
        await pick("#quiz-strength-0");await pick("#quiz-strength-1");
        assert(await page.isDisabled("#quiz-strength-2"));
        await press("#quiz-next-btn");
        if(stage==="school") {
          await press("#quiz-form-s45");
          await pick(page.locator("[id^=quiz-elec-]").first());
          await press("#quiz-next-btn");
          await press(page.locator("[id^=quiz-track-]").first());
        } else {
          await pick("#quiz-skill-digital");await press("#quiz-next-btn");
        }
        const note=lang==="tc"?"喜歡設計":"Love design";
        await page.fill("#quiz-freetext-input",note);
        await press("#quiz-prev-btn");
        if(stage==="school") await press(page.locator("[id^=quiz-track-]").first());
        else {await confirm("#quiz-skill-digital"); await press("#quiz-next-btn");}
        assert.equal(await page.inputValue("#quiz-freetext-input"),note);
        await pick("#quiz-next-btn");
      }
    }
    await page.waitForSelector("#story-next");
    const scored=kind==="clear";
    await pick("#story-next");await pick("#story-back");
    for(let i=1;i<=7;i++){
      assert.equal(await page.getAttribute(".career-story","data-chapter"),String(i));
      await fits("#story-next",height>580);
      assert.equal(await page.locator(".story-meter").count(),scored&&i===7?3:0);
      if(!scored)assert.doesNotMatch(await page.innerText(".career-story"),/\d+%/);
      if(!scored && [1,5].includes(i)) {
        await page.locator(".story-portrait .guide-figure").evaluate(img=>img.decode());
        assert.equal(await page.locator(".story-portrait [data-character-code]").count(),0);
      }
      if([1,2,3,6,7].includes(i))await shot("story"+i);
      if(i===7){await pick("#story-save");await confirm("#story-save");}
      await pick("#story-next");
    }
    await page.waitForSelector("#report-edit");
    await fits(".report-intro",false);
    await shot("report");
    assert.equal(await page.locator(".report-bars details").count(),6);
    assert.equal(await page.locator(".interest-bar").count(),scored?6:0);
    assert.equal(await page.locator(".open-ideas button").count(),scored?0:6);
    assert.equal(await page.locator(".profile-radar").count(),scored?1:0);
    if(scored){
      assert.equal(await page.locator(".report-bars summary b").first().textContent(),"A");
      assert.equal(await page.locator("#similarity-list > li").count(),24);
      assert.equal(await page.locator("#index-page-top option").count(),39);
    } else {
      await page.locator(".report-intro .guide-figure").evaluate(img=>img.decode());
      assert.match(await page.innerText(".report-intro h1"),lang==="tc"?/未.*角色/:/no character match/i);
      assert.equal(await page.locator(".match-banner,.match-more,.match-rank").count(),0);
      assert.equal(await page.locator("#review-pairs").count(),1);
    }
    await pick(page.locator(".report-bars summary").first());
    assert(await page.locator(".choice-record").first().isVisible());
    await fits(".choice-record",false);
    await page.locator(".report-bars").scrollIntoViewIfNeeded();
    await shot("choices");
    await pick(".report-method summary");
    assert((await page.getAttribute(".report-method a","href")).endsWith("hybrid.html#"+lang));
    await pick("#report-jump");
    if(scored) {
      await pick("#match-six");
      assert.equal(await page.locator("#report-grid .match-banner").count(),6);
      const card=page.locator("#report-grid article").first();
      await card.waitFor();
      await pick(card.locator(".flip-front .tcg-art-window").first());
      await card.locator(".is-flipped").waitFor();
      await pick(card.locator(".flip-back .tcg-card-name").first());
      assert.equal(await card.locator(".is-flipped").count(),0);
    } else {
      await page.locator("#interest-heading").waitFor();
      assert.equal(await page.locator("#report-grid").count(),0);
    }
    await pick(width<=768?"#dock-cards-btn":"#nav-cards-btn");
    await page.waitForSelector("#gallery-grid article");
    assert.equal(await page.locator("#gallery-grid article").first().getAttribute("data-slug"),"medical_doctor");
    assert.equal(await page.locator("#gallery-scope-select").count(),0);
    const count = scored ? await page.locator("#gallery-grid article").count() : 0;
    for (const selector of [".match-banner",".match-rank",".match-value"])
      assert.equal(await page.locator("#gallery-grid "+selector).count(),count);
    await pick(width<=768?"#dock-quiz-btn":"#nav-quiz-btn");
    await page.waitForSelector("#report-jump");
    if(scored) {
      assert.equal(await page.locator("#report-grid .match-banner").count(),6,"The shortlist stays selected");
      await pick("#match-all");
    }
    assert.equal(await page.locator("#similarity-list > li").count(),scored ? 923 : 0);
    assert.equal(await page.locator("#report-load-more").count(),0);
    if(scored) {await pick("#report-edit");await waiting();await confirm(".feeling:last-child");}
    else {await pick("#review-pairs");await waiting();assert.equal(await phase(),"choice");}
    await pick(".edit-jumps button:last-child");
    await page.waitForSelector("#story-next");
    await pick("#story-skip");
    await page.waitForSelector("#report-edit");
    assert.deepEqual(errors,[]);
    console.log("PASS",name,"6 warm-ups",core,"pairs",extra,"follow-ups");
  }catch(error){
    await shot("problem").catch(()=>{});
    console.error(name,errors,await phase().catch(()=>"unknown"),error.message.slice(0,380));
    throw error;
  }finally{await page.close();}
}
async function main(){
  const b=await (useWebkit?webkit:chromium).launch(process.env.TEST_BROWSER_PATH ? {executablePath:process.env.TEST_BROWSER_PATH}
    : !useWebkit&&process.env.CHROME_CHANNEL ? {channel:process.env.CHROME_CHANNEL} : {});
  const cases=[
    {stage:"school",lang:"tc",width:320,height:568,kind:"clear",extras:true},
    {stage:"university",lang:"en",width:390,height:844,kind:"equal"},
    {stage:"adult",lang:"tc",width:1366,height:769,touch:false,kind:"side"},
    {stage:"school",lang:"en",width:667,height:375,kind:"skip"},
    {stage:"university",lang:"tc",width:390,height:844,kind:"clear",extras:true},
    {stage:"adult",lang:"en",width:412,height:850,kind:"clear",extras:true},
  ];
  try{
    const rows=cases.filter(c=>!process.env.ONLY_WIDTH||c.width===Number(process.env.ONLY_WIDTH));
    for(let i=0;i<rows.length;i+=2){
      const runs=await Promise.allSettled(rows.slice(i,i+2).map(c=>testQuiz(b,c)));
      for(const r of runs)if(r.status==="rejected"){console.error(r.reason.stack.slice(0,550));process.exitCode=1;}
    }
  } finally {await b.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
