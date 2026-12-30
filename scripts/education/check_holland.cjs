// Optional Playwright QA. Synthetic report only. Nothing is stored on the site.
const assert=require("node:assert/strict");
const {readFileSync,mkdirSync}=require("node:fs");
const {chromium,webkit}=require("playwright");
const engine=process.env.BROWSER==="webkit"?webkit:chromium;
const base=process.env.CARD_APP_URL||"http://127.0.0.1:3005/";
const {cards}=JSON.parse(readFileSync(require.resolve("../../src/data/careers_oss.json")));
const {onetCode}=require("../../src/data/onetCode.ts");
const codes=new Map(cards.map(c=>[c.slug,onetCode(c)]));
const shots=process.env.HOLLAND_SHOTS;

async function scenario(browser,width,lang) {
  const phone=width<=768;
  const p=await browser.newPage({viewport:{width,height:width<=360?630:width===375?812:844},hasTouch:phone,isMobile:phone,reducedMotion:"reduce"});
  p.setDefaultTimeout(18000);
  const errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  const loc=sel=>p.locator(sel);
  const nav=s=>"#"+(phone?"dock":"nav")+"-"+s+"-btn";
  const press=async s=>phone?loc(s).tap():loc(s).click();
  const snap=async name=>{
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+" overflow "+width+" "+lang);
    if(shots && [390,1280].includes(width)) {
      mkdirSync(shots,{recursive:true});
      await p.screenshot({path:shots+"/"+lang+"-"+width+"-"+name+".png"});
    }
  };
  try {
    await p.goto(base+"?lang="+lang+"&view=characters");
    await press(nav("riasec"));
    await loc("#view-riasec").waitFor();
    assert.equal(await loc("#guide-ksao article").count(),4);
    const sources=await loc(".guide-note a").evaluateAll(links=>links.map(a=>a.href));
    assert.equal(new Set(sources).size,8);
    assert.ok(sources.includes("https://www.onetcenter.org/dl_tools/ipsf/IP_Score_Report.pdf"));
    assert.equal(await p.getAttribute(nav("riasec"),"aria-current"),"page");
    await snap("guide");
    const select=loc("#try-code select").first();
    await select.selectOption("R");
    assert.equal(await loc("#try-code [data-character-code]").getAttribute("data-character-code"),"RAE");
    await select.selectOption("A");
    await loc("#try-code").scrollIntoViewIfNeeded();
    await snap("builder");
    await press("#code-to-profile");
    await loc("#profile-jobs-jump").waitFor();
    await loc(".name-card canvas[data-panels]").first().waitFor();
    await snap("portrait");
    await press("#profile-jobs-jump");
    const topTen=loc('[data-jobs-for="ARE"] [data-related-job]');
    assert.equal(await topTen.count(),10);
    const ids=await topTen.evaluateAll(list=>list.map(n=>+n.dataset.relatedJob));
    assert.deepEqual(ids.slice(0,3).sort((a,b)=>a-b),[48,373,589]);
    await topTen.locator("img").first().evaluate(img=>img.decode());
    await snap("ten");
    // The first row should be usable immediately after the jump on both
    // portrait touch layouts. A tap on the dock can look like a missed click.
    async function checkVisibleActions() {
      if (!phone || width<375) return;
      const obscured=await topTen.first().evaluate(card=>{
        const dock=document.querySelector(".mobile-dock").getBoundingClientRect();
        const title=document.querySelector("#jobs-title").getBoundingClientRect();
        const header=document.querySelector(".topbar").getBoundingClientRect();
        const row=card.getBoundingClientRect().top;
        const buttons=Array.from(document.querySelectorAll("[data-related-job] .card-actions button"));
        return [
          ...(title.top < header.bottom ? ["section heading"] : []),
          ...buttons.filter(button=>{
            if(Math.abs(button.closest("[data-related-job]").getBoundingClientRect().top-row)>1) return false;
            const rect=button.getBoundingClientRect();
            return rect.bottom>dock.top || !button.contains(document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2));
          }).map(button=>button.id)
        ];
      });
      assert.deepEqual(obscured,[],"First-row career controls must clear the fixed bars at "+width);
    }
    await checkVisibleActions();
    await press('[data-related-job="'+ids[0]+'"] [id^="btn-detail-"]');
    await loc("#card-detail-modal").waitFor();
    await press("#modal-close-btn");
    await press("#character-next");
    assert.notEqual(await loc("#character-jobs").getAttribute("data-jobs-for"),"ARE");
    await press("#character-prev");
    await press("#browse-code");
    await loc("#gallery-grid article").first().waitFor();
    assert.equal(await loc("#gallery-search-input").inputValue(),"ARE");
    assert.deepEqual(await loc("#gallery-grid article").evaluateAll(els=>els.slice(0,10).map(el=>el.dataset.slug)),ids.map(id=>cards.find(c=>c.id===id).slug));
    await snap("search");
    await loc("#gallery-search-input").fill("");
    await press("#gallery-toggle-filters-btn");
    await press('[data-code-filter=include-R]');
    await press('[data-code-filter=exclude-A]');
    await snap("filters");
    await press("#gallery-apply-btn");
    const compatible=k=>k.includes("R")&&!k.includes("A");
    const keep=cards.filter(c=>compatible(onetCode(c)));
    const slugs=()=>loc("#gallery-grid article").evaluateAll(list=>list.map(c=>c.dataset.slug));
    assert.equal(+(await loc("#gallery-results-count").textContent()).match(/\d+/)[0],keep.length);
    assert.ok((await slugs()).every(k=>compatible(codes.get(k))));
    await press("#gallery-reset-btn");
    await loc("#gallery-search-input").fill("r -a");
    await loc('#gallery-search-input[aria-busy="false"]').waitFor();
    assert.ok((await slugs()).every(k=>compatible(codes.get(k))));
    await p.goto(base+"?lang="+lang+"&sample=varied&chapter=report");
    await loc("#report-career-search").waitFor();
    await press("#match-all");
    const before=await loc(".ranked-entry").evaluateAll(list=>list.map(el=>[el.dataset.career,el.dataset.rank,el.querySelector(".match-value").textContent]));
    assert.equal(before.length,923);
    await loc("#report-career-search").fill("are");
    await loc("#report-rankings .code-summary").waitFor();
    const inReport=await loc(".ranked-entry").evaluateAll(list=>list.slice(0,10).map(el=>[el.dataset.career,el.dataset.rank,el.querySelector(".match-value").textContent]));
    assert.deepEqual(inReport,ids.map(id=>before.find(row=>row[0]===cards.find(c=>c.id===id).slug)));
    await press("#report-rankings .report-filters summary");
    await press('[data-code-filter=exclude-R]');
    assert.ok(await loc(".ranked-entry").count()>0);
    const rest=await loc(".ranked-entry").evaluateAll(list=>list.map(n=>n.dataset.career));
    assert.ok(rest.every(slug=>!codes.get(slug).includes("R")));
    await snap("report-filters");
    await press("#match-all");
    assert.equal(await loc(".ranked-entry").count(),923);
    await press(nav("characters"));
    await press('[data-library-code="ARE"]');
    await press("#profile-jobs-jump");
    await loc(".personal-note").waitFor();
    const individual=await topTen.evaluateAll(list=>list.map(n=>{
      const score=n.querySelector(".inline-similarity");
      return [n.querySelector("article").dataset.slug,score?.dataset.career,score?.querySelector("strong").textContent];
    }));
    assert.deepEqual(individual,inReport.map(([slug,,score])=>[slug,slug,score]));
    await snap("ten-personal");
    await checkVisibleActions();
    await press(nav("riasec"));await press("#guide-start");
    await loc(".report-intro").waitFor();
    assert.equal(await loc(".report-intro [data-character-code]").getAttribute("data-character-code"),"RSC");
    assert.deepEqual(errors,[]);
    console.log("PASS",width,lang,"RIASEC guide, code swap, top ten, detail, ordered code search, strict filters and unchanged report");
  } finally {await p.close();}
}
(async()=>{
 const browser=await engine.launch({executablePath:process.env.TEST_BROWSER_PATH});
 try {
   for(const [width,lang] of [[390,"tc"],[390,"en"],[375,"en"],[320,"en"],[1280,"en"],[768,"tc"],[768,"en"],[1024,"en"]]) await scenario(browser,width,lang);
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
