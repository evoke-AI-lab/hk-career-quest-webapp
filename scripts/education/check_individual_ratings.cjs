// Isolated, synthetic browser journeys only. No live answers, services or storage.
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { mkdirSync } = require("node:fs");
const pw = require("playwright");
const engine = pw[process.env.BROWSER || "chromium"];
const data = require("../../src/data/careers_oss.json");
const { activityAt } = require("./quizControls.cjs");
const { individualItems } = require("../../src/engine/individualRatings.ts");
const base = process.env.CARD_APP_URL || pathToFileURL("dist-single/index.html").href;
const shots = process.env.RATING_SHOTS;
if (shots) mkdirSync(shots, {recursive:true});

function unit(profile) {
  const v = [..."RIASEC"].map(k=>profile[k]);
  const centre = v.reduce((a,b)=>a+b)/v.length;
  const d = v.map(x=>x-centre);
  return d.map(x=>x/Math.hypot(...d));
}
function expected(scores) {
  const u=unit(scores);
  return data.cards.map(card=>{
    const distance=Math.hypot(...unit(card.riasec).map((v,i)=>u[i]-v));
    return {slug:card.slug, id:card.id, distance, pct:Math.round(100*(1-distance/2))+"%"};
  }).sort((a,b)=>a.distance-b.distance || a.id-b.id);
}

const scenarios = [
  {lang:"en", width:390, height:844, type:"audit", stage:"adult"},
  {lang:"tc", width:320, height:568, type:"edit", stage:"adult"},
  {lang:"tc", width:393, height:852, type:"tie", stage:"university"},
  {lang:"en", width:375, height:667, type:"flat", stage:"school"},
  {lang:"tc", width:1280, height:800, type:"missing", stage:"adult"},
  {lang:"en", width:1280, height:860, type:"partial", stage:"university"},
];

async function run(browser,{lang,width,height,type,stage}) {
  const tc=lang==="tc", phone=width<700;
  const page=await browser.newPage({viewport:{width,height},hasTouch:phone,isMobile:phone,reducedMotion:"reduce"});
  page.setDefaultTimeout(45000);
  const errors=[];
  const loc=s=>page.locator(s);
  page.on("pageerror",e=>errors.push(e.message));
  const tap=async s=>{
    const node=typeof s==="string"?loc(s):s;
    if(phone) await node.tap();
    else await node.click();
  };
  const advance=async s=>{await tap(s);await loc(".journey-column:not([data-busy])").waitFor();};
  const inspect=async name=>{
    await page.evaluate(()=>document.fonts.ready);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert(overflow<=1,type+" "+name+" overflow "+overflow);
    if (shots) await page.screenshot({path:shots+"/"+[engine.name(),type,name].join("-")+".png", animations:"disabled"});
  };
  const verifySix=async scores=>{
    if (await loc("#index-mode[aria-pressed=true]").count()) {
      assert.equal(await loc("#similarity-list > li").count(),24);
      await tap("#match-all");
    }
    if (await loc("#match-all[aria-pressed=true]").count()) {
      const rows=await loc("#similarity-list > li").evaluateAll(nodes=>nodes.map(n=>[n.dataset.career,n.querySelector(".match-value").textContent]));
      assert.deepEqual(rows,expected(scores).map(x=>[x.slug,x.pct]));
      await tap("#match-six");
    }
    await loc("#report-grid .match-value").first().waitFor();
    const values=await loc("#report-grid .match-banner").evaluateAll(nodes=>nodes.map(n=>[n.dataset.career,n.querySelector(".match-value").textContent]));
    assert.deepEqual(values,expected(scores).slice(0,6).map(x=>[x.slug,x.pct]));
    for (const [key,v] of Object.entries(scores)) {
      assert.equal(await loc("#interest-"+key+" summary .tnum").textContent(),String(v),key);
    }
  };
  const nav=key=>tap("#"+(phone?"dock":"nav")+"-"+key+"-btn");
  try {
    const url=new URL(base);
    url.search=new URLSearchParams({view:"quiz",lang,stage});
    await page.goto(url.href,{waitUntil:"domcontentloaded"});
    const modes=loc(".quiz-formats button");
    await modes.first().waitFor();
    assert.deepEqual(await modes.evaluateAll(ns=>ns.map(n=>[n.id,n.ariaPressed||n.getAttribute("aria-pressed")])),
      [["quiz-mode-ratings","true"],["quiz-mode-hybrid","false"]]);
    if (type==="audit" || type==="edit") {
      const guide=await browser.newPage({viewport:{width,height},hasTouch:phone,isMobile:phone});
      guide.setDefaultTimeout(45000);
      try{
        await guide.goto(new URL(await loc("a.format-link").getAttribute("href"),url).href);
        await guide.locator(tc?"#chinese[aria-current=true]":"#english[aria-current=true]").waitFor();
        assert.equal(await guide.locator("html").getAttribute("lang"),tc?"zh-HK":"en");
        const links=guide.locator(".formats:visible a");
        assert.equal(await links.count(),2);
        for(const [index,format] of ["ratings","pairs"].entries()){
          const target=new URL(await links.nth(index).getAttribute("href"),guide.url());
          assert.equal(target.searchParams.get("format"),format);
          assert.equal(target.searchParams.get("lang"),lang);
        }
        assert(await guide.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        if(shots) await guide.screenshot({path:shots+"/"+engine.name()+"-"+lang+"-guide.png"});
        await guide.locator(tc?"#english":"#chinese").click();
        await guide.locator(tc?"#english[aria-current=true]":"#chinese[aria-current=true]").waitFor();
        assert(await guide.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        const popup=guide.waitForEvent("popup");
        await links.nth(tc?0:1).click();
        const launched=await popup;
        try{
          await launched.locator((tc?"#quiz-mode-ratings":"#quiz-mode-hybrid")+"[aria-pressed=true]").waitFor();
        } finally { await launched.close(); }
      } finally { await guide.close(); }
    }
    await tap("#quiz-mode-hybrid");
    assert.equal(await loc("#practice-pair").count(),1);
    await tap("#quiz-mode-ratings");
    assert.equal(await loc("#stage-"+stage).getAttribute("aria-pressed"),"true");
    await inspect("start");
    await tap("#hero-start-quiz-btn");
    const ratings={R:0,I:6,A:5,S:type==="tie"?5:3,E:2,C:1};
    const captions=tc ? ["很不喜歡","不喜歡","有點不喜歡","一般","有點喜歡","喜歡","很喜歡"]
      : ["Dislike a lot","Dislike","Slightly dislike","Neutral","Slightly like","Like","Like a lot"];
    const seen=[];
    for (let i=0;i<individualItems.length;i++) {
      const item=await activityAt(page,i,lang);
      assert.ok(!seen.includes(item),"repeated activity "+item.id);
      seen.push(item);
      const q="#activity-"+i+"-";
      assert.equal(await loc(".choice-scale,.choice-stage").count(),0);
      assert.ok((await loc("#quest-prompt").innerText()).includes(item[lang]),"question "+i);
      const options=await loc(".feeling").evaluateAll(nodes=>nodes.map(n=>[
        n.querySelector(".level-value").textContent, n.getAttribute("aria-keyshortcuts"), n.querySelector(".level-label").textContent,
      ]));
      assert.deepEqual(options,captions.map((label,k)=>[String(k+1),String(k+1),label]));
      await loc(".activity-scene img").first().evaluate(x=>x.decode());
      assert.equal(await loc(".activity-scene [data-picture]").getAttribute("data-picture"),item.art);
      assert.ok((await loc(".activity-scene img").getAttribute("src")).endsWith("activities/"+item.art.split("/")[0]+".webp"));
      if (i===0) {
        await inspect("first");
        await tap("#topbar-license-btn");
        await tap("#quiz-words-only");
        await tap("#lic-close-btn");
        assert.equal(await loc(".activity-scene").isVisible(),false);
        await tap("#topbar-license-btn");
        await tap("#quiz-words-only");
        await tap("#lic-close-btn");
        assert.equal(await loc(".activity-scene").isVisible(),true);
        if (type==="edit") {
          await loc("#quest-prompt").press("8");
          assert.equal(await loc(".feeling[aria-pressed=true]").count(),0);
          for(let n=1;n<=7;n++){
            await loc("#quest-prompt").press(String(n));
            await loc("#activity-1-0").waitFor();
            await tap("#quiz-prev-btn");
            await loc(q+(n-1)+"[aria-pressed=true]").waitFor();
          }
        }
      }
      if (i===4 && type==="audit") {
        await tap("#quiz-pause-btn"); await tap("#hero-start-quiz-btn"); await loc(q+"0").waitFor();
        await tap("#quiz-prev-btn");
        assert.equal(await activityAt(page,3,lang),seen[3]);
        const previous="#activity-3-"+ratings[seen[3].dim];
        assert.equal(await loc(previous).getAttribute("aria-pressed"),"true");
        await advance(previous);
        assert.equal(await activityAt(page,4,lang),item);
      }
      if (phone) {
        const fit=await loc(".feelings").evaluate(el=>[document.documentElement.scrollWidth-innerWidth,el.getBoundingClientRect().bottom-innerHeight]);
        assert(fit[0]<=1 && fit[1]<=2,lang+" "+i+" "+fit);
      }
      const skip=type==="missing" || type==="partial" && item.id==="rate-R1";
      const value=type==="flat"?3:ratings[item.dim];
      if (skip) await advance("#rate-skip");
      else if (type==="audit" && i<7) {
        await loc("#quest-prompt").press(String(value+1));
        await loc(".journey-column:not([data-busy])").waitFor();
      } else await advance(q+value);
    }
    await loc(".journey-preference").waitFor();
    await inspect("preferences");
    await tap("#quiz-skip-preferences");
    await loc('[data-chapter="1"]').waitFor();
    await tap("#story-next");
    await loc('[data-chapter="2"]').waitFor();
    for(let i=0;i<3;i++) await tap("#story-next");
    await loc('[data-chapter="5"]').waitFor();
    await inspect("character");
    await tap("#story-skip");
    await loc("#report-edit").waitFor();
    await inspect("report");
    assert.equal(await loc(".rating-record li").count(),30);
    assert.equal(await loc(".report-method[data-edition=individual]").count(),1);
    assert.equal(new URL(page.url()).search,url.search);
    if (["missing","flat"].includes(type)) {
      assert.equal(await loc(".match-value,#report-compare,#review-pairs,.profile-radar").count(),0);
      assert.equal(await loc(".report-bars .interest-bar").count(),type==="flat"?6:0);
      await loc(".report-intro .guide-figure").evaluate(x=>x.decode());
      assert.match(await loc(".report-intro h1").innerText(),tc?/未.*角色/:/no character match/i);
      await tap("#report-library");
      await loc("#gallery-grid article").first().waitFor();
      assert.equal(await loc("#gallery-grid .match-banner,#gallery-order-match").count(),0);
      return;
    }
    const scores=Object.fromEntries(Object.entries(ratings).map(([k,v])=>[k,Math.round(v*100/6)]));
    await verifySix(scores);
    if (type==="tie") {
      await tap('[data-tie="S"]');
      await loc('.report-intro [data-character-code="ISA"]').waitFor();
      await verifySix(scores);
      await tap("#tie-reset");
      await tap('[data-tie="A"]');
      await loc('.report-intro [data-character-code="IAS"]').waitFor();
      await verifySix(scores);
      return;
    }
    if (type==="partial") {
      await tap("#interest-R summary");
      assert.match(await loc("#interest-R .rating-record").innerText(),/Skipped/);
      return;
    }
    await loc('.report-intro [data-character-code="IAS"]').waitFor();
    await tap('.report-intro .trail-tag[aria-label^="I "]');
    assert.equal(await loc("#interest-I[open] li").count(),5);
    assert.equal(await loc("#interest-I li strong").first().textContent(),captions[6]+" · 7/7");
    assert.match(await loc("#interest-I .rating-record p").innerText(),/\(35 ÷ 5 − 1\) ÷ 6 × 100 ≈ 100/);
    await inspect("evidence");
    if (type==="audit") {
      const list=expected(scores);
      const promise=page.waitForEvent("popup");
      await tap("#other-format");
      const alternate=await promise;
      await alternate.locator('#quiz-mode-hybrid[aria-pressed=true]').waitFor();
      assert.equal(await alternate.locator("#report-edit").count(),0);
      await alternate.close();
      await verifySix(scores);
      await tap("#report-jump");
      await tap("#match-all");
      await loc("#similarity-list > li").first().waitFor();
      await inspect("all");
      assert.equal(await loc("#similarity-list > li").count(),923);
      await tap("#index-mode");
      const seen=new Map();
      const pages=Math.ceil(list.length/24);
      assert.equal(await loc("#index-page-top option").count(),pages);
      for(let i=0;i<pages;i++){
        if (i===1) await tap("#index-next-bottom");
        else if(i) await loc("#index-page-top").selectOption(String(i));
        await page.waitForFunction(n=>document.querySelector("#index-page-top")?.value===n,String(i));
        // A distant card mounts on focus. Check all 923 real faces after
        // bringing each one into the keyboard interaction path.
        const rows=await loc("#similarity-list > li").evaluateAll(async ns=>{
          const results=[];
          for (const n of ns) {
            n.focus({preventScroll:true});
            await Promise.resolve();
            if (!n.querySelector(".tcg-card")) await new Promise(requestAnimationFrame);
            results.push({
              slug:n.dataset.career, pct:n.querySelector(".match-value").textContent,
              face:n.querySelector(".tcg-card")?.dataset.slug,
              number:Number(n.querySelector(".serial-number b")?.textContent),
              artwork:n.querySelector(".tcg-art-window")?.dataset.riasecArt,
              controls:n.querySelectorAll(".card-actions button").length,
            });
          }
          return results;
        });
        assert.equal(rows.length,Math.min(24,list.length-24*i));
        for(const {slug,pct,face,number,artwork,controls} of rows){
          assert(!seen.has(slug),slug);
          const expectedCard=list[seen.size];
          assert.equal(slug,expectedCard.slug);
          assert.equal(face,slug);
          assert.equal(number,expectedCard.id);
          assert.equal(controls,4);
          assert.equal(artwork,data.cards.find(card=>card.slug===slug).art_key || slug);
          assert.equal(pct,expectedCard.pct,slug);
          seen.set(slug,pct);
        }
      }
      assert.equal(seen.size,923);
      assert.equal(await loc("#index-next-top").isDisabled(),true);
      for (const card of list) assert.equal(seen.get(card.slug),card.pct,card.slug);
      await loc("#report-career-search").fill("HKHC 777");
      await loc("#similarity-list > li[data-career=bakers]").waitFor();
      assert.equal(await loc("#similarity-list > li").count(),1);
      assert.equal(await loc("#index-summary").count(),0);
      assert.equal(await loc(".lookup-state [role=status]").textContent(),"1 career found");
      await tap("#similarity-list summary");
      // The native toggle event mounts the comparison table after the tap.
      await loc("#similarity-list .match-more[open] tbody tr").nth(5).waitFor();
      const baker=await loc("#similarity-list .match-more tbody tr").evaluateAll(ns=>ns.map(n=>n.cells[2].textContent));
      assert.deepEqual(baker,["6.29","1.66","2.39","1.73","2.10","4.20"]);
      await tap("#similarity-list [id^='btn-detail-']");
      await loc("#modal-close-btn").waitFor();
      assert.equal(await loc(".modal-sheet .inline-similarity strong").textContent(),seen.get("bakers"));
      await tap("#modal-close-btn");
      await tap("#match-six");
      await verifySix(scores);
      const top=loc("#report-grid .ranked-entry").first();
      await tap(top.locator('[id^="btn-save-"]'));
      await tap(top.locator('[id^="btn-compare-"]'));
      await tap("#report-library");
      await loc("#gallery-order-match").waitFor();
      await tap("#gallery-order-match");
      await loc('#gallery-grid .match-banner[data-career="'+list[0].slug+'"]').first().waitFor();
      const badges=await loc("#gallery-grid .match-banner").evaluateAll(ns=>ns.map(n=>[n.dataset.career,n.querySelector(".match-value").textContent]));
      assert.deepEqual(badges,list.slice(0,badges.length).map(x=>[x.slug,x.pct]));
      await inspect("library");
      await nav("deck");
      assert.equal(await loc("#view-deck .match-value").first().textContent(),list[0].pct);
      await nav("compare");
      assert.equal(await loc(".inline-similarity strong").first().textContent(),list[0].pct);
      await inspect("compare");
      await nav("quiz");
      await verifySix(scores);
      await nav("characters");
      await loc("#view-characters").waitFor();
      assert.equal(await loc("[data-library-code]").count(),120);
      await nav("quiz");
      await verifySix(scores);
      await tap("#interest-I summary");
    }
    await tap("#interest-I .rating-record li:first-child button");
    const firstI=seen.findIndex(q=>q.dim==="I");
    assert.equal(await activityAt(page,firstI,lang),seen[firstI]);
    await loc("#activity-"+firstI+"-6[aria-pressed=true]").waitFor();
    await advance("#activity-"+firstI+"-3");
    await tap(".edit-jumps button:last-child");
    await tap("#story-skip");
    await verifySix({...scores,I:90});
    assert.equal(await loc("#interest-I li strong").first().textContent(),captions[3]+" · 4/7");
    await inspect("revised");
    if (type==="audit"){
      await nav("deck");
      const slug=await loc("#view-deck .match-banner").getAttribute("data-career");
      const pct=expected({...scores,I:90}).find(x=>x.slug===slug).pct;
      assert.equal(await loc("#view-deck .match-value").textContent(),pct);
    }
  } finally {
    await page.close();
    assert.deepEqual(errors,[]);
  }
}
(async()=>{
  const browser=await engine.launch({executablePath:process.env.TEST_BROWSER_PATH||undefined,timeout:90000});
  try{
    const pending=scenarios.filter(s=>!process.env.ONLY_CASE||process.env.ONLY_CASE===s.type);
    const failures=[];
    async function check(){
      while(pending.length){
        const s=pending.shift();
        try {await run(browser,s);console.log("PASS",engine.name(),s.type,s.lang,s.width);}
        catch(e){console.error("FAIL",engine.name(),s.type,e);failures.push(s.type);}
      }
    }
    await Promise.all(Array.from({length:process.env.SERIAL_QA ? 1 : 2},check));
    assert.deepEqual(failures,[]);
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
