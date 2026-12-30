// Exercise the visible numbers and source links with isolated synthetic reports.
// Set CARD_APP_URL to the build under test. No live quiz or AI service is used.
const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { pathToFileURL } = require("node:url");
const engine = require("playwright")[process.env.BROWSER || "chromium"];
const deck = require("../../src/data/careers_oss.json").cards;
const base = process.env.CARD_APP_URL || pathToFileURL("dist-single/index.html").href;
const shots = process.env.MATCH_SHOTS;
if (shots) mkdirSync(shots, {recursive:true});
const letters = [..."RIASEC"];
const interests = [72,45,36,55,42,51];
const known = [[777,"RC",66],[240,"IR",44],[46,"AR",17]];

async function check(browser, lang, width, sample) {
  const tc = lang === "tc", phone = width < 700;
  const page = await browser.newPage({
    viewport:{width,height:phone?844:920},hasTouch:phone,isMobile:phone,reducedMotion:"reduce",
  });
  page.setDefaultTimeout(45000);
  const errors = [];
  page.on("pageerror",e=>errors.push(e.message));
  const loc = selector=>page.locator(selector);
  const tap = async target=>{
    const item = typeof target==="string" ? loc(target) : target;
    if (phone) await item.tap(); else await item.click();
  };
  const snap = async name=>{
    await page.evaluate(()=>document.fonts.ready);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),name+" overflow");
    if (shots) await page.screenshot({path:shots+"/"+[sample,lang,width,name].join("-")+".png",animations:"disabled"});
  };
  const scores = async ()=>loc("#report-grid .match-value").allTextContents();
  const first = loc("#report-grid .ranked-entry").first();
  const grid = loc("#report-grid");
  try {
    const url = new URL(base);
    url.search = new URLSearchParams({sample,lang,chapter:"report"});
    if (sample==="mixed") url.hash = "similarity-list";
    await page.goto(url.href, {waitUntil:"domcontentloaded"});
    await loc("#report-jump").waitFor();
    if (url.hash) {
      await page.waitForFunction(()=>document.activeElement?.id==="job-position-0");
      const firstY = await loc("#job-position-0").evaluate(el=>el.getBoundingClientRect().top);
      assert.ok(firstY>=0 && firstY<page.viewportSize().height/2);
    }
    await tap("#report-jump");
    if (!["varied","applied","mixed","creative"].includes(sample)) {
      assert.equal(await loc("#report-grid, .match-value, .match-rank, .profile-radar, .score-notice").count(),0);
      assert.equal(await loc(".open-ideas button").count(),6);
      assert.equal(await loc("#report-library").count(),1);
      await snap("guide");
      return;
    }
    const tentative = sample==="varied" || sample==="mixed";
    assert.equal(await page.evaluate(()=>document.activeElement.id),"ranked-heading");
    // A completed report puts the three actionable choices between the
    // score breakdown and the long ranking. Limited results omit the plan.
    assert.ok(await loc("#report-rankings").evaluate(el=>{
      const plan=document.querySelector(".discovery-section");
      return (plan ?? el).previousElementSibling.contains(document.querySelector(".report-bars"))
        && (!plan || (plan.nextElementSibling===el && plan.querySelectorAll(".plan-card").length===3));
    }));
    assert.equal(await loc("#index-mode").getAttribute("aria-pressed"),"true");
    assert.equal(await loc("#similarity-list > li").count(),24);
    assert.equal(await loc("#index-page-top option").count(),39);
    await tap("#match-all");
    assert.equal(await loc("#match-all").getAttribute("aria-pressed"),"true");
    const cards = loc("#similarity-list > li");
    assert.equal(await cards.locator(".match-banner").count(),923,"Every result needs its own card score");
    assert.equal(await cards.locator(".match-rank").count(),923);
    const full = await cards.evaluateAll(ns=>ns.map(n=>[
      n.dataset.career,Number(n.dataset.rank),parseInt(n.querySelector(".match-value").textContent),
      n.querySelector(".match-banner").hasAttribute("data-tentative")
    ]));
    assert.equal(full.length,923);
    assert.equal(new Set(full.map(r=>r[0])).size,923);
    let rank=0;
    for(const [i,row] of full.entries()){
      if(i) assert.ok(row[2]<=full[i-1][2]);
      if(!i || full[i-1][2]!==row[2])rank=i+1;
      assert.equal(row[1],rank);
      assert.equal(row[3],tentative);
    }
    const checkCard = async position => {
      const card = loc("#job-position-"+position);
      const [slug,rank,percent] = full[position];
      const face = card.locator(".tcg-card");
      await face.waitFor();
      assert.equal(await face.getAttribute("data-slug"),slug);
      assert.equal(await card.locator(".matched-card").getAttribute("data-rank"),String(rank));
      assert.equal(await card.locator(".match-value").textContent(),percent+"%");
      assert.equal(await card.locator(".match-meter > span").evaluate(el=>el.style.width),percent+"%");
      assert.equal(await face.locator(".card-actions button").count(),4);
      assert.equal(await face.locator(".card-turn").count(),1);
      await face.locator(".tcg-art-window img").first().evaluate(img=>img.decode());
      assert.ok(await face.evaluate(el=>el.clientWidth>230 && el.clientHeight>el.clientWidth));
    };
    await checkCard(0);
    await snap("complete");
    await loc("#index-jump").selectOption("900");
    assert.equal(await page.evaluate(()=>document.activeElement.id),"job-position-900");
    await checkCard(900);
    const last = cards.last();
    const heightBefore = await page.evaluate(()=>document.documentElement.scrollHeight);
    await last.scrollIntoViewIfNeeded();
    await checkCard(922);
    assert.ok(await last.locator(".match-banner").evaluate(el=>el.getBoundingClientRect().top < innerHeight));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight),heightBefore);
    assert.ok(await cards.locator(".tcg-card").count()<50,"Limit offscreen images and 3D controls");
    await tap(last.locator(".tcg-art-window").first());
    await last.locator(".is-flipped").waitFor();
    await tap(last.locator("[id^=btn-save-]"));
    await tap(".index-shortcuts button:first-of-type");
    await checkCard(0);
    await last.scrollIntoViewIfNeeded();
    await last.locator(".is-flipped").waitFor();
    assert.equal(await last.locator("[id^=btn-save-]").getAttribute("aria-pressed"),"true");
    await tap(last.locator("[id^=btn-save-]"));
    await tap(".index-shortcuts button:first-of-type");
    await tap("#match-six");
    await first.waitFor();
    const initial = await scores();
    assert.equal(initial.length,6);
    assert.ok(initial.every(s=>/^(100|[1-9]?\d)%$/.test(s)));
    assert.equal(await grid.locator(".match-rank").count(),6);
    assert.equal(await grid.locator("[data-tentative]").count(),tentative ? 6 : 0);
    assert.equal(await loc("#report-load-more").count(),0);
    assert.equal(await loc("#report-library").count(),1);
    assert.deepEqual((await loc("#report-compare option").allTextContents()).map(t=>t.split(" ")[0]),initial);
    assert.deepEqual(initial,full.slice(0,6).map(row=>row[2]+"%"));
    await page.evaluate(()=>document.fonts.ready);
    await snap("shortlist");
    await tap(".similarity-method summary");
    assert.match(await loc(".similarity-method").innerText(),/1 − √/);
    assert.match(await loc(".similarity-method a").getAttribute("href"),/onetcenter\.org\/dictionary\/31\.1/);
    await tap(".similarity-method summary");
    if (sample==="varied") {
      assert.equal(initial[0],"91%");
      assert.equal(await first.locator(".serial-number b").innerText(),"546");
      await tap("#match-all");
      const rows = loc("#similarity-list > li");
      await rows.first().waitFor();
      const order = await rows.evaluateAll(nodes => nodes.slice(0,2).map(n=>n.dataset.career));
      assert.deepEqual(order,full.slice(0,2).map(row=>row[0]));
      await tap(rows.first().locator("[id^='btn-detail-']"));
      await tap("#modal-next-btn");
      const second=deck.find(card=>card.slug===order[1]);
      await loc("#modal-career-title").filter({hasText:tc?second.title_tc:second.title_en}).waitFor({timeout:6000});
      await tap("#modal-close-btn");
      await loc("#report-career-search").fill("HKHC 777");
      await loc("#similarity-list > li[data-career=bakers]").waitFor();
      assert.equal(await loc("#index-summary").count(),0);
      assert.equal(await loc(".lookup-state [role=status]").textContent(),tc?"找到 1 個職業":"1 career found");
      await snap("one-result");
      await tap(".lookup-state button");
      assert.equal(await rows.count(),923);
      await tap("#index-mode");
      await loc("#index-summary").waitFor();
      assert.equal(await rows.count(),24);
      await checkCard(0);
      await loc("#index-page-top").selectOption("38");
      assert.equal(await rows.count(),11);
      await rows.last().scrollIntoViewIfNeeded();
      await checkCard(922);
      await tap("#match-six");
      for (const [id,code,pct] of known) {
        const number = String(id).padStart(3,"0");
        const card = deck.find(c=>c.id===id);
        await loc("#report-career-search").fill("HKHC "+number);
        await first.locator(".serial-number b").filter({hasText:number}).waitFor();
        assert.deepEqual(await scores(),[pct+"%"]);
        assert.equal(await first.getAttribute("aria-label"),tc ? card.title_tc : card.title_en);
        assert.equal((await first.locator(".tcg-mana-pip").allTextContents()).join(""),code);
        assert.equal(await first.locator(".match-meter > span").evaluate(el=>el.style.width),pct+"%");
        assert.equal(await first.locator(".match-label").innerText(),tc?"興趣相似度":"Interest similarity");
        await grid.evaluate(el=>scrollTo({top:el.getBoundingClientRect().top+scrollY-82,behavior:"instant"}));
        await snap("card-"+number);
        await tap(first.locator(".match-more summary"));
        const details=first.locator(".match-more");
        await details.locator("tbody").waitFor();
        assert.equal(await details.locator(".match-source").getAttribute("href"),card.urls.onet);
        assert.ok(card.urls.onet.includes(card.soc));
        assert.equal(await details.locator("caption b").innerText(),code);
        const rows=await details.locator("tbody tr").evaluateAll(els=>els.map(el=>[
          el.querySelector("th span").innerText, ...[...el.querySelectorAll("td")].map(td=>td.innerText),
        ]));
        assert.deepEqual(rows,letters.map((k,i)=>[k,String(interests[i]),card.riasec[k].toFixed(2)]));
        assert.ok(await details.locator(".interest-coin").evaluateAll(els=>els.length===6 && els.every(el=>{
          const css=getComputedStyle(el);
          return el.offsetWidth>0 && css.backgroundColor!=="rgba(0, 0, 0, 0)" && css.color!==css.backgroundColor;
        })));
        await details.evaluate(el=>scrollTo({top:el.getBoundingClientRect().top+scrollY-82,behavior:"instant"}));
        await snap("ratings-"+number);
        await tap(first.locator(".match-more summary"));
        await tap(first.locator(".tcg-art-window").first());
        await first.locator(".flip-back:not([inert])").waitFor();
        assert.deepEqual(await scores(),[pct+"%"]);
        const chart = first.locator(".flip-back .tcg-hex-cell");
        assert.deepEqual(await chart.locator("strong").allTextContents(),letters.map(k=>card.riasec[k].toFixed(2)));
        const bars=await chart.locator(".quest-graph span").evaluateAll(els=>els.map(el=>parseFloat(el.style.width)));
        assert.equal(bars.length,6);
        for(const [i,k] of letters.entries()) assert.ok(Math.abs(bars[i] - (card.riasec[k]-1)*100/6)<.001);
        await snap("back-"+number);
      }
      await loc("#report-career-search").fill("zzzznonexistent");
      await loc('#report-career-search[aria-busy="false"]').waitFor();
      await loc(".lookup-state").waitFor();
      assert.deepEqual(await scores(),[]);
      await tap(".lookup-state button");
      assert.deepEqual(await scores(),initial);
      await loc("#report-career-search").fill(tc ? "工程" : "engineer");
      await tap("#report-load-more");
      assert.equal((await scores()).length,12);
      await tap(".lookup-state button");
      assert.deepEqual(await scores(),initial);
      await tap("#report-replay");
      for(let i=0;i<6;i++) await tap("#story-next");
      await loc(".story-meter").first().waitFor();
      assert.deepEqual(await loc(".story-meter strong").allTextContents(),initial.slice(0,3));
      await snap("story");
      await tap("#story-skip");
      await tap("#match-six");
      await first.waitFor();
      assert.deepEqual(await scores(),initial);
    } else {
      assert.equal(await first.locator(".matched-card").getAttribute("data-rank"),"1");
      await loc("#report-career-search").fill("HKHC 777");
      await first.locator(".serial-number b").filter({hasText:"777"}).waitFor();
      assert.equal((await scores()).length,1);
      assert.equal(await grid.locator(".match-rank").count(),1);
      await tap(".lookup-state button");
      assert.deepEqual(await scores(),initial);
    }
    await tap("#report-library");
    await loc("#gallery-grid article").first().waitFor();
    const badges = loc("#gallery-grid .match-banner");
    await badges.first().waitFor();
    assert.equal(await badges.count(),await loc("#gallery-grid article").count());
    assert.equal(await loc("#gallery-order-match").count(),1);
    assert.ok((await loc("#gallery-grid .match-value").allTextContents()).every(v=>/^\d+%$/.test(v)));
  } finally {
    await page.close();
    assert.deepEqual(errors,[]);
  }
}

(async()=>{
  const browser = await engine.launch({executablePath:process.env.TEST_BROWSER_PATH || undefined,timeout:120000});
  try {
    for (const [sample,width,lang] of [
      ["varied",390,"en"],["varied",320,"tc"],["varied",1128,"tc"],["varied",1280,"en"],
      ["applied",390,"tc"],["applied",1280,"en"],["similar",320,"en"],
      ["oneSide",390,"tc"],["insufficient",390,"en"],["lowInterest",390,"tc"],["mixed",390,"en"],["mixed",1128,"tc"],["creative",390,"tc"],
    ]) {
      await check(browser,lang,width,sample);
      console.log("PASS",engine.name(),sample,lang,width);
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
