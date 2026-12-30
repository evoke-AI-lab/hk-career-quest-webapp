// Local, synthetic layout, input and focus regressions. A touch-enabled engine
// is an emulation, not a physical phone, a screen reader or branded Safari.
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const engine = { chromium, webkit }[process.env.BROWSER || "webkit"];
const app = new URL(process.env.CARD_APP_URL);
assert(["127.0.0.1", "localhost", "[::1]"].includes(app.hostname));

const windows = [
  [407,620,"desktop"], [407,390,"short"], [407,760,"story"],
  [320,375,"home"], [375,390,"home"], [568,320,"home"],
  [320,568,"touch"], [390,844,"touch"], [667,375,"touch"],
  [1280,800,"desktop"], [640,400,"reflow"], [407,620,"text"],
];
if (engine === chromium) windows.push([390,844,"inset"], [844,390,"inset"], [667,375,"inset"]);

async function inspect(browser, lang, [width,height,mode]) {
  const tc=lang==="tc";
  const touch=["touch","inset"].includes(mode);
  const context=await browser.newContext({
    viewport:{width,height},deviceScaleFactor:mode==="reflow"?2:1,
    reducedMotion:"reduce",hasTouch:touch,isMobile:touch,serviceWorkers:"block",
  });
  const errors=[];
  await context.route("**/*", route=>{
    const req=route.request(), u=new URL(req.url());
    if (u.protocol==="data:" || u.protocol==="blob:") return route.continue();
    if (u.origin===app.origin && ["GET","HEAD"].includes(req.method())) return route.continue();
    errors.push([req.method(),u.pathname]);
    return route.abort();
  });
  const page=await context.newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror", e=>errors.push(e.message));
  page.on("dialog", d=>{if(d.type()!=="beforeunload") errors.push(d.type());return d.accept();});
  const q=sel=>page.locator(sel);
  // WebKit on macOS uses Option+Tab to include buttons without changing
  // the machine's keyboard navigation setting.
  const tab=()=>page.keyboard.press(engine===webkit && process.platform==="darwin"?"Alt+Tab":"Tab");
  const wait=sel=>q(sel).first().waitFor();
  const idle=()=>page.evaluate(async()=>{
    await document.fonts.ready;
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  });
  async function open(params,ready) {
    await page.goto(app.href+"?lang="+lang+"&"+params);
    if(mode==="text") await page.addStyleTag({content:"html{font-size:200%!important}"});
    await wait(ready);
    await idle();
  }
  const go=async sel=>{
    if(touch) await q(sel).tap();
    else await q(sel).press("Enter");
  };
  const active=async sel=>assert(await q(sel).evaluate(el=>el===document.activeElement),
    sel+" focus is on "+await page.evaluate(()=>document.activeElement.id));
  const inset={top:0,bottom:0,left:0,right:0};
  let cdp;
  if(mode==="inset") {
    if(width>height) Object.assign(inset,{left:44,right:44,bottom:21});
    else Object.assign(inset,{top:38,bottom:34});
    cdp=await context.newCDPSession(page);
    await cdp.send("Emulation.setSafeAreaInsetsOverride",{insets:inset});
  }
  async function fit(label) {
    await idle();
    const w=await page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
    assert(w[0]===width && w[1]<=width+1,label+" viewport / page "+w);
    if(mode==="text") assert.equal(await q("html").evaluate(el=>getComputedStyle(el).fontSize),"32px");
  }
  async function targets(sel,minimum=44) {
    const boxes=await q(sel).evaluateAll(els=>els.map(el=>{
      const r=el.getBoundingClientRect();
      return {id:el.id||el.className,x:r.x,right:r.right,w:r.width,h:r.height};
    }).filter(b=>b.w && b.h));
    assert(boxes.length,sel+" missing");
    for(const b of boxes) {
      assert(b.w>=minimum-.1 && b.h>=minimum-.1,b.id+" too small "+b.w+" × "+b.h);
      assert(b.x>=inset.left-1 && b.right<=width-inset.right+1,b.id+" outside side insets "+JSON.stringify(b));
    }
  }
  async function clearOfNav(sel) {
    await idle();
    const rect=await q(sel).evaluate((el,safe)=>{
      const {top,bottom,x,width,height}=el.getBoundingClientRect();
      const under=document.elementFromPoint(x+width/2,top+height/2);
      const dock=el.closest(".mobile-dock") ? null : document.querySelector(".mobile-dock")?.getBoundingClientRect();
      return {top,bottom,free:Math.min(innerHeight-safe,dock?.height?dock.y:innerHeight),
        hit:el.contains(under),obstruction:under?.id||under?.className};
    },inset.bottom);
    assert(rect.top>=inset.top-1 && rect.bottom<=rect.free+1 && rect.hit,sel+" obscured "+JSON.stringify(rect));
  }
  async function readable(sel) {
    const font=await q(sel).first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
    assert(font>=16,sel+" text "+font);
  }
  async function cards() {
    await open("view=cards","#gallery-results-count");
    await fit("gallery");
    const build=await q(".site-footer .build-label").textContent();
    assert.match(build,/(?:[0-9a-f]{10}(?:\+local)?|archive) · \d{4}-\d\d-\d\d \d\d:\d\d:\d\d UTC/);
    await targets("#app-home,#topbar-lang-btn,#topbar-license-btn,#gallery-search-input,#gallery-toggle-filters-btn");
    if(width<=768) await targets(".mobile-dock button");
    await clearOfNav("#topbar-license-btn");
    if(cdp) {
      if (await q(".portal-bar a").count()) assert((await q(".portal-bar a").boundingBox()).y>=inset.top);
      if(width<=768) await clearOfNav("#dock-cards-btn");
      await cdp.send("Emulation.setPageScaleFactor",{pageScaleFactor:2});
      await idle();
      assert.equal(await page.evaluate(()=>visualViewport.scale),2);
      await cdp.send("Emulation.setPageScaleFactor",{pageScaleFactor:1});
      await idle();
    }
    await go("#topbar-license-btn");
    await wait("#license-privacy-modal[open] .build-label");
    assert.equal(await q("#license-privacy-modal .build-label").textContent(),build);
    await page.keyboard.press("Escape");
    await q("#license-privacy-modal[open]").waitFor({state:"hidden"});
    const search=page.getByRole("searchbox",{name:/./}).first();
    assert.equal(await search.getAttribute("id"),"gallery-search-input");
    const count=n=>q('#gallery-results-count[role="status"]').filter({hasText:new RegExp("^"+n+"(?![0-9])")}).waitFor();
    await count(923);
    if(mode==="desktop") {
      // Synthetic composition events check the debounce guard, not a native IME.
      await search.focus();
      await search.dispatchEvent("compositionstart");
      await page.keyboard.insertText("平面");
      await page.waitForTimeout(250);
      await count(923);
      await search.dispatchEvent("compositionend");
      await count(6);
      await search.fill("graphic designer");
      await tab();
      await count(56);
      assert.equal(await search.getAttribute("aria-busy"),"false");
      await search.fill("");
      await count(923);
    }
    await search.fill("graphic designer");
    await count(56);
    await go("#gallery-toggle-filters-btn");
    await go("[data-code-filter=include-A]");
    await count(23);
    await go("#gallery-apply-btn");
    await wait("#btn-flip-graphic_designer");
    const card="#career-card-graphic_designer";
    const title=tc?"平面設計師":"Graphic Designer";
    assert.equal(await q(card+" .card-actions").getByRole("button",{name:new RegExp(title)}).count(),4);
    if(touch) await go(card+" .tcg-art-window");
    else await go("#btn-flip-graphic_designer");
    await wait(card+" .is-flipped .tcg-quest-list li");
    await fit("back");
    await targets(card+" .card-actions button");
    if(width<=768 || (width<=960 && height<=520)) await readable(card+" .tcg-quest-list li");
    if(!touch) {
      await active("#btn-flip-graphic_designer");
      await page.keyboard.press("Escape");
      await wait(card+" .flip-inner:not(.is-flipped)");
      await go("#btn-flip-graphic_designer");
      await wait(card+" .is-flipped");
      if (width===407 && mode==="desktop") {
        for(const slug of ["graphic_designer","game_animator"]) {
          if(slug==="game_animator") {
            await tab();
            await active("#btn-flip-game_animator");
          }
          for(const action of ["save","compare","askai","detail"]) {
            const button="#btn-"+action+"-"+slug;
            await tab();
            await active(button);
            await clearOfNav(button);
          }
        }
      }
    }
    await go("#btn-detail-graphic_designer");
    await wait(".modal-stack .clean-bullet-list li");
    await fit("detail");
    await targets(".modal-top-bar button,.modal-tab,.modal-body .hk-open");
    await readable(".modal-body .clean-bullet-list li");
    assert.equal(await page.getByRole("dialog",{name:new RegExp(title)}).count(),1);
    assert.equal(await page.getByRole("tab").count(),3);
    await q("#modal-tab-0").press("ArrowRight");
    await wait("#modal-tabpanel .hk-panel");
    await active("#modal-tab-1");
    assert.equal(await q("#modal-tab-1").getAttribute("aria-selected"),"true");
    assert.equal(await q("#modal-tabpanel").getAttribute("aria-labelledby"),"modal-tab-1");
    await fit("HK data");
    await page.keyboard.press("End");
    await active("#modal-tab-2");
    await page.keyboard.press("ArrowLeft");
    await active("#modal-tab-1");
    await page.keyboard.press("Home");
    await active("#modal-tab-0");
    await page.keyboard.press("Escape");
    await q(".modal-sheet").waitFor({state:"hidden"});
    await active("#btn-detail-graphic_designer");
    if(mode==="desktop") {
      // A Safari click followed by Escape must return to the trigger too.
      await search.focus();
      await q("#btn-detail-graphic_designer").click();
      await wait("#card-detail-modal[open]");
      await page.keyboard.press("Escape");
      await q(".modal-sheet").waitFor({state:"hidden"});
      await active("#btn-detail-graphic_designer");
    }
    await go("#btn-compare-graphic_designer");
    await go("#btn-compare-game_animator");
    await go(width<=768?"#dock-compare-btn":"#nav-compare-btn");
    await wait(".cmp-winners-grid");
    await fit("compare");
    await targets(".cmp-contrast button,.cmp-slot-remove");
    const analysis=await q(".cmp-winners-grid").boundingBox();
    const art=await q(".cmp-slot-art").first().boundingBox();
    assert(analysis.y+analysis.height<=art.y+1);
    if(mode!=="text") assert(analysis.y<height-inset.bottom-60,"analysis below viewport");
    assert.match(await q(".cmp-contrast h3").innerText(),/\(E\)/);
    assert.deepEqual(await q(".cmp-contrast button b").allInnerTexts(),["3.43","2.62"]);
    assert.match(await q(".cmp-winners-grid").innerText(),/\(A\)/);
    assert.equal(await page.getByRole("region").locator(".compare-table").count(),1);
    if(width<=450) {
      const region=q(".compare-table-wrap");
      await region.focus();
      await page.keyboard.press("ArrowRight");
      await idle();
      assert(await region.evaluate(el=>el.scrollLeft>0 && el.scrollWidth-el.scrollLeft-el.clientWidth<=1));
      await page.keyboard.press("ArrowLeft");
      await idle();
      assert.equal(await region.evaluate(el=>el.scrollLeft),0);
      await active(".compare-table-wrap");
    }
  }
  async function report() {
    await open("sample=mixed&chapter=report","#report-cover-title");
    await fit("report");
    assert.deepEqual((await q(".overview-rank").allTextContents()).map(t=>Number(t.match(/\d+/)[0])),[1,1,3]);
    await targets(".overview-jobs button");
    const top=await q(".match-overview").boundingBox();
    assert(top.y+top.height<=(await q(".report-intro>.paper-scene").boundingBox()).y);
    assert.match(await q(".match-overview p").innerText(),/ability.*hiring|能力.*受聘/);
    await go("#report-jump");
    await targets(".match-view button,#report-career-search");
    await fit("rankings");
    if(mode==="desktop"||mode==="text") {
      await go("#index-next-top");
      await active("#index-summary");
      assert.deepEqual((await q("#index-summary").textContent()).match(/\d+/g),["25","48","923"]);
      await q("#index-page-top").selectOption("38");
      assert.equal(await q("#similarity-list>li").count(),11);
      assert.equal(await q("#index-next-top").isDisabled(),true);
      const input=q("#report-career-search");
      await input.fill("graphic designer");
      await input.press("Enter");
      await q(".lookup-state [role=status]").filter({hasText:"56"}).waitFor();
      assert.equal(await q("#index-page-top").inputValue(),"0");
      await go(".lookup-state button");
      await active("#report-career-search");
      await q(".ranked-entry summary").first().press("Enter");
      await wait(".ranked-entry .match-reason");
      await fit("expanded ranking");
      if (mode==="desktop") {
        assert.equal(await q("#similarity-list summary").count(),24);
        await go("#match-all");
        await wait("#job-position-922");
        assert.equal(await q("#similarity-list .match-job").count(),923);
        assert.equal(await q("#similarity-list .match-value").count(),923);
        assert(await q("#similarity-list summary").count()<50);
        // Keep the full list readable and reveal even a distant explanation
        // on keyboard focus before the observer has scrolled it into view.
        const far="#job-position-750";
        await q(far).evaluate(el=>el.focus({preventScroll:true}));
        await active(far);
        await tab();
        await active(far+" summary");
        await page.keyboard.press("Enter");
        await wait(far+" details[open] .match-reason");
        await go(".index-shortcuts button:first-of-type");
        await q(far+" article").waitFor({state:"detached"});
        assert.equal(await q(far+" details[open]").count(),1);
        await q("#index-jump").selectOption("750");
        await active(far);
        await wait(far+" article");
        await wait(far+" details[open] .match-reason");
      }
    }
    await go("#report-replay");
    for(let i=1;i<=7;i++) {
      await wait('.career-story[data-chapter="'+i+'"]');
      await fit("story "+i);
      await targets("#story-next");
      await clearOfNav("#story-next");
      const heading=await q(".career-story h1").boundingBox();
      const header=await q(".topbar").boundingBox();
      const nav=await q(".story-navigation").boundingBox();
      assert(heading.y>=header.y+header.height-1 && heading.y+heading.height<=nav.y+1,
        "Story "+i+" heading obscured "+JSON.stringify({heading,header,nav}));
      if(i===7) {
        assert.match(await q(".story-finale .story-copy p").innerText(),/ability.*hiring|能力.*受聘/);
        if(width>760) assert((await q(".job-name").first().boundingBox()).y < (await q(".job-portrait").first().boundingBox()).y);
        if(mode==="desktop" && width===407) {
          for(const id of ["story-detail","story-save","story-detail-2","story-save-2","story-detail-3","story-save-3","story-back","story-next"]) {
            await tab();
            await active("#"+id);
            await clearOfNav("#"+id);
          }
        }
      }
      if(i<7) {
        if(touch) await go("#story-next");
        else await page.keyboard.press("ArrowRight");
      }
    }
    await page.keyboard.press("ArrowLeft");
    await wait('.career-story[data-chapter="6"]');
    await clearOfNav("#story-next");
  }
  async function quiz(pairs) {
    await open("view=quiz&format="+(pairs?"pairs":"ratings"),"#hero-start-quiz-btn");
    await fit("setup");
    await go("#hero-start-quiz-btn");
    await wait("#activity-0-0");
    if (pairs) {
      for(let i=0;i<6;i++) {
        await go("#activity-"+i+"-2");
        await wait(".journey-column:not([data-busy])");
      }
    }
    const skip=pairs?"#pair-unsure":"#rate-skip";
    const choices=pairs?".scale-tap":".feeling";
    await wait(skip);
    await fit(pairs?"pair":"rating");
    await targets(skip+",#quiz-prev-btn,#quiz-pause-btn");
    assert.equal(await q(choices).count(),pairs?5:7);
    // At 320px the seven equal columns can be slightly under 44px.
    await targets(choices, width<=320 ? 40 : 44);
    const overlap=await q(choices).evaluateAll(buttons=>buttons.some((a,i)=>{
      const b=buttons[i+1];
      if(!b) return false;
      const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();
      return x.right>y.left+1 && x.bottom>y.top+1;
    }));
    assert(!overlap,choices+" overlap");
    if(mode==="text") {
      for(const button of await q(choices).all()) {
        await button.focus();
        await button.evaluate(el=>el.scrollIntoView({block:"center"}));
        await active(choices+":focus");
        await clearOfNav(choices+":focus");
      }
    }
    // Tiny heights, safe-area reserves and large print allow vertical scrolling.
    if(mode==="text"||mode==="inset"||mode==="reflow")
      await q(skip).evaluate(el=>el.scrollIntoView({block:"center"}));
    await clearOfNav(skip);
  }
  try {
    await open("","#entry-start");
    await fit("home");
    assert.equal(await q("#entry-start").getAttribute("aria-describedby"),"entry-privacy");
    assert.match(await q("#entry-privacy").innerText(),/clears.*Pause|清除.*暫停/);
    if (mode!=="text") {
      await clearOfNav("#entry-start");
      await clearOfNav("#entry-privacy");
    }
    if(mode==="home") {
      await targets("#entry-start,#entry-sample,.stage-options button");
      assert.deepEqual(errors,[]);
      return;
    }
    if(mode!=="story") await cards();
    await report();
    if(mode!=="story") {
      await quiz(false);
      await quiz(true);
    }
    assert.deepEqual(errors,[]);
  } finally {await context.close();}
}

(async()=>{
  const browser=await engine.launch();
  const failures=[];
  try {
    for (const window of windows) {
      if(process.env.ONLY_MODE && process.env.ONLY_MODE!==window[2]) continue;
      for(const lang of ["en","tc"]) {
        const label=[engine.name(),lang,...window].join(" ");
        try {
          await inspect(browser,lang,window);
          console.log("PASS",label);
        } catch(e) {
          console.error("FAIL",label,e);
          failures.push(label);
        }
      }
    }
  } finally {await browser.close();}
  assert.deepEqual(failures,[]);
})().catch(e=>{console.error(e);process.exitCode=1;});
