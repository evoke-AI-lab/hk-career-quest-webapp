// Optional Playwright audit. Uses public character pages in an empty context.
const assert=require("node:assert/strict");
const {chromium,webkit}=require("playwright");
const {relatedCareers}=require("../../src/engine/hollandSearch.ts");
const {profiles}=require("../../src/engine/interestNames.ts");
const {lifeCases}=require("../../src/engine/lifeCases.copy.ts");
const {characterReading,portraitContrasts,portraitQuote}=require("../../src/engine/characterInsights.ts");
const {playbooks}=require("../../src/engine/characterPlaybooks.copy.ts");
const {cards}=require("../../src/data/careers_oss.json");
const {onetCode}=require("../../src/data/onetCode.ts");
const engine=process.env.BROWSER==="webkit"?webkit:chromium;
const base=process.env.CARD_APP_URL||"http://127.0.0.1:3005/";
const byID=new Map(cards.map(c=>[c.id,onetCode(c)]));

async function audit(browser,lang,width) {
  const p=await browser.newPage({viewport:{width,height:760},hasTouch:true,isMobile:true,reducedMotion:"reduce"});
  const errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  try {
    await p.goto(base+"?lang="+lang+"&view=characters");
    await p.waitForSelector("[data-library-code] .library-voice");
    const voices=await p.locator("[data-library-code] .library-voice").allTextContents();
    assert.deepEqual(voices,profiles.map(({code})=>portraitQuote(code,lang)));
    await p.locator('[data-library-code="'+profiles[0].code+'"]').tap();
    const visited=new Set();
    for (const {code,category,summary,title} of profiles) {
      await p.locator('[data-profile="'+code+'"] canvas[data-panels]').waitFor();
      const info=await p.evaluate(()=>{
        const q=sel=>document.querySelector(sel);
        const all=sel=>[...document.querySelectorAll(sel)];
        return {
          code:q("[data-development]").dataset.development,
          holland:q(".character-notes [data-holland-code] strong").textContent,
          rowLetters:all(".life-cases ol").map(ol=>[...ol.children].map(x=>x.dataset.interest).join("")),
          exactCount:Number(q("[data-exact-count]").dataset.exactCount),
          title:q("[data-development] h2").textContent,
          actions:all("#reading-letters [data-part]").map(li=>[li.dataset.part,li.querySelector(".code-action").lastChild.textContent.trim()]),
          question:q("#reading-letters .reflection-question p").textContent,
          environment:q("#reading-letters .code-caption p").textContent,
          project:q("#reading-ksao h3").textContent,
          tips:all("#reading-insight .practice-topics p").map(x=>x.textContent),
          practice:all("[data-practice] dd").map(x=>x.textContent),
          scenes:all(".life-cases article").map(x=>[
            x.dataset.topic,
            [...x.querySelectorAll(".case-action li span")].map(e=>e.textContent),x.querySelector(".case-follow").textContent,
            new URL(x.querySelector(".research-link").href).searchParams.get("topic"),
          ]),
          focus:q("#reading-letters .connection").textContent,
          jobsFor:q("[data-jobs-for]").dataset.jobsFor,
          jobs:all("[data-related-job]").map(x=>[Number(x.dataset.relatedJob),x.dataset.highPoint]),
          // The studio subset uses separate portrait and prop canvases.
          illustrated:all("[data-related-job] .tcg-card .tcg-art-window")
            .filter(x=>x.querySelector("img[src],.relief-subject[role=img] canvas")).length,
          pair:q("[data-category-key]").dataset.categoryKey,
          name:q("[data-category-key]").textContent,
          summary:q(".focus-summary").textContent,
          reward:q(".practice-heading .heart-quote").textContent,
          front:q(".portrait-label .profile-quote").textContent,
          essay:all("#reading-overview .heart-reading p").map(n=>n.textContent),
          others:all(".nearby [data-neighbour]").map(n=>[n.dataset.neighbour,n.querySelector("summary span span").textContent]),
          category:q(".name-family").value,
          categories:all(".name-family option").map(x=>x.value),
          published:all(".career-overlap .shared-code").map(x=>[...x.querySelectorAll("b")].map(b=>b.textContent).join("")),
          family:all("#series-cards [data-code]").map(x=>x.dataset.code),
          differences:all("#series-cards [data-third]").map(x=>[x.dataset.third,x.textContent]),
          face:all(".portrait-inner>div").map(n=>getComputedStyle(n).visibility),
          pickers:all(".career-picker select").filter(n=>n.options.length===10 &&
            n.getBoundingClientRect().width<=n.parentElement.getBoundingClientRect().width+1).length,
          outputs:all("[data-export]").map(x=>x.dataset.export),
          clipped:all(".life-cases *,.character-development *,.character-jobs button,.name-card button,.portrait-inner :is(h1,li,p,small),.character-tile strong,.nearby summary")
            .filter(x=>x.clientWidth>0&&x.scrollWidth>x.clientWidth+2).map(x=>x.className),
          overflow:document.documentElement.scrollWidth-innerWidth
        };
      });
      const notes=playbooks[code][lang];
      assert.equal(info.code,code);
      assert.equal(info.jobsFor,code);
      assert.deepEqual(info.scenes,["study","hobby","search","work"].map(topic=>
        [topic,...lifeCases[code][topic][lang],topic]),code);
      assert.equal(info.focus,notes.title,code);
      const reading=characterReading(code,lang);
      const {drive,fit,blindSpot,closing}=reading.portrait;
      assert.equal(info.reward,reading.portrait.reward);
      assert.equal(info.front,portraitQuote(code,lang));
      assert.deepEqual(info.essay,[drive,fit,blindSpot,closing]);
      assert.deepEqual(info.others,portraitContrasts(code,lang).slice(1).map(n=>[n.code,n.portrait.reward]));
      assert.equal(info.title,title[lang]);
      assert.equal(info.holland,code);
      assert.deepEqual(info.differences,info.family.map(id=>[id[2],id[2]+characterReading(id,lang).third]),code);
      assert.deepEqual(info.rowLetters,[code,code,code,code]);
      assert.equal(info.environment,reading.environment);
      assert.deepEqual(info.actions,reading.parts.map(({key,action})=>[key,action]));
      assert.equal(info.question,reading.question);
      assert.ok(info.project.includes(notes.title));
      assert.deepEqual(info.practice,notes.practice);
      assert.deepEqual(info.tips,[notes.strength,notes.caution,notes.planning]);
      assert.deepEqual(info.outputs,["card","back"]);
      assert.deepEqual(info.clipped,[],code);
      assert.ok(info.overflow<=1,code);
      assert.equal(info.jobs.length,10);
      assert.equal(info.illustrated,10,code);
      assert.equal(info.pickers,10,code);
      assert.deepEqual(info.face,["visible","hidden"],code);
      assert.equal(info.pair,code.slice(0,2));
      assert.equal(info.category,category.key);
      assert.ok(info.name.includes(category.name[lang]),code);
      assert.equal(info.summary,summary[lang]);
      assert.equal(new Set(info.categories).size,30);
      assert.equal(info.family.length,4);
      assert.ok(info.family.every(k=>k.startsWith(category.key)));
      assert.deepEqual(info.jobs.map(([id])=>id),relatedCareers(cards,code).map(j=>j.card.id));
      assert.deepEqual(info.published,info.jobs.map(([,hp])=>hp));
      assert.ok(info.family.includes(code));
      assert.equal(new Set(info.jobs.map(([id])=>id)).size,10);
      const exact=cards.filter(c=>onetCode(c)===code).length;
      assert.equal(info.exactCount,exact);
      for (const [idx,[id,hp]] of info.jobs.entries()) {
        assert.equal(hp,byID.get(id));
        assert.equal(hp===code,idx<exact,code);
        assert.equal(hp[0],code[0]);
      }
      visited.add(code);
      await p.locator("#character-next").click();
    }
    assert.equal(visited.size,120);
    assert.equal(await p.locator("[data-profile]").getAttribute("data-profile"),profiles[0].code);
    assert.deepEqual(errors,[]);
    console.log("PASS",lang,width,"120 portraits + playbooks, 480 choices and questions, 1200 illustrated career cards, PNG controls and wraparound");
  } finally {await p.close();}
}
(async()=>{
  const browser=await engine.launch({executablePath:process.env.TEST_BROWSER_PATH});
  try {
    await audit(browser,"tc",375);
    await audit(browser,"en",320);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
