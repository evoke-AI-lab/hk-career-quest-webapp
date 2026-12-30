// Local, synthetic browser checks for the December review. Each journey has
// its own in-memory context. Never open a user's report or a remote service.
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const pw = require("playwright");
const { activityAt } = require("./quizControls.cjs");
const { warmUps } = require("../../src/engine/choiceBank.ts");
const { journeyFor } = require("../../src/engine/quizJourney.ts");
const { onRoute, scaleAnswer, visiblePair } = require("../../src/engine/choiceScoring.ts");
const shots = process.env.REVIEW_SHOTS;
if (shots) require("node:fs").mkdirSync(shots,{recursive:true});
const offline = !process.env.CARD_APP_URL;
const app = offline ? pathToFileURL("dist-single/index.html") : new URL(process.env.CARD_APP_URL);
if (!offline) assert(["127.0.0.1","localhost","[::1]"].includes(app.hostname));
const engine = pw[process.env.BROWSER || "webkit"];
const cases = [
  ["neutral","en",407,620,false], ["pairs","tc",407,560,true],
  ["designer","en",1280,800,false], ["designer","tc",390,844,true],
  ["neutral","tc",320,568,true], ["pairs","en",1280,720,false],
];

async function journey(browser,[name,lang,width,height,touch]) {
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,
    reducedMotion:"reduce",acceptDownloads:true,serviceWorkers:"block"});
  const errors=[];
  const writes=[];
  await context.route("**/*",route=>{
    const req=route.request(), url=new URL(req.url());
    if (url.protocol==="blob:" || url.protocol==="data:") return route.continue();
    const local=offline ? url.href.startsWith(new URL(".",app).href) : url.origin===app.origin;
    if(!local || !["GET","HEAD"].includes(req.method())) {
      writes.push([req.method(),url.pathname]);
      return route.abort();
    }
    return route.continue();
  });
  const page=await context.newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror",e=>errors.push(e.message));
  page.on("dialog",d=>{if(d.type()!=="beforeunload") errors.push(d.type());return d.accept();});
  const q=selector=>page.locator(selector);
  const wait=selector=>q(selector).waitFor();
  const shot=async label=>{
    if (!shots) return;
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:shots+"/"+[engine.name(),name,lang,width,label].join("-")+".png",animations:"disabled"});
  };
  const select=async selector=>{
    const el=typeof selector==="string"?q(selector):selector;
    if(touch) await el.tap(); else await el.press("Enter");
  };
  const answer=async selector=>{
    await select(selector);
    await wait(".journey-column:not([data-busy])");
  };
  const fit=async label=>{
    const excess=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert(excess<=1,label+" page overflows by "+excess);
  };
  const pressed=async id=>assert.equal(await q(id).getAttribute("aria-pressed"),"true",id);
  const save=async()=>{
    await select("#progress-save");
    const disclosure=await q(".progress-file").innerText();
    assert.match(disclosure,/Anyone with the file|沒有加密/);
    assert.match(disclosure,/Downloads and Trash|垃圾桶/);
    const [download]=await Promise.all([page.waitForEvent("download"),select("#progress-download")]);
    assert.match(download.suggestedFilename(),/progress\.json$/);
    const pieces=[];
    for await(const bytes of await download.createReadStream()) pieces.push(bytes);
    const raw=Buffer.concat(pieces);
    const payload=JSON.parse(raw.toString());
    assert(raw.length<16384);
    assert.doesNotMatch(raw.toString(),/freeText|apiKey|externalPrompt|bySlug|correlation|coach|messages/i);
    assert.equal(typeof payload.questionSeed,"number");
    return {raw,payload};
  };
  const restore=async(raw,home=false)=>{
    if (home) await page.goto(app.href+"?lang="+lang);
    else await page.reload();
    await wait("#progress-open");
    assert.equal(await q("#report-cover-title,#quest-prompt,#review-answers,#progress-save").count(),0);
    const file=buffer=>q("#progress-file-input").setInputFiles({name:"synthetic.json",mimeType:"application/json",buffer});
    await file(Buffer.from("{}"));
    await wait(".progress-file [role=status]:not(:empty)");
    await q(".progress-file [role=status]").filter({hasText:/valid|無法讀取/}).waitFor();
    assert.equal(await q("#progress-restore").count(),0);
    await file(raw);
    await wait("#progress-restore");
    assert.equal(await q("#quest-prompt,#report-cover-title").count(),0);
    await select(".progress-actions button:last-child");
    assert.equal(await q("#progress-restore").count(),0);
    await file(raw);
    await select("#progress-restore");
    await q("#quest-prompt,#report-cover-title").first().waitFor();
    assert.equal(await q("#progress-open").count(),0);
  };
  const flat=async pairs=>{
    await wait("#report-cover-title");
    assert.match(await q("#report-cover-title").innerText(),/No character match|暫未配對到角色/);
    assert.match(await q(".report-summary .profile-sentence").innerText(),pairs?/close|接近/:/0\.75/);
    assert.equal(await q(".report-intro [data-character-code],.overview-jobs,.ranked-entry").count(),0);
    const n=await q(".profile-list .report-small").innerText();
    assert.deepEqual(n.match(/\d+/g),pairs?["6","19","1"]:["30","0"]);
    await shot("no-match");
    if (!pairs) {
      assert.deepEqual(await q(".report-bars summary .tnum").allTextContents(),Array(6).fill("50"));
      await select("#interest-R summary");
      const answers=await q("#interest-R li strong").allTextContents();
      assert.equal(answers.length,5);
      assert(answers.every(a=>a.endsWith("4/7")));
    } else {
      assert.equal(await q(".report-bars[data-unranked] details").count(),6);
    }
    await fit("flat report");
  };
  try {
    await page.goto(app.href+"?lang="+lang);
    await wait("#entry-start");
    assert.match(await q(".entry-private").innerText(),/clears|清除/);
    assert.equal(await q("#progress-download").count(),0);
    await select(name==="designer"?"#stage-adult":"#stage-school");
    if(name==="pairs") {
      await select("#entry-settings");
      await select("#entry-mode-hybrid");
    }
    await select("#entry-start");
    await wait("#activity-0-0");
    await fit("start");
    if (name==="neutral") {
      const first=await activityAt(page,0,lang);
      await answer("#activity-0-3");
      const second=await activityAt(page,1,lang);
      await select("#quiz-prev-btn");
      assert.equal(await activityAt(page,0,lang),first);
      await pressed("#activity-0-3");
      await answer("#activity-0-3");
      assert.equal(await activityAt(page,1,lang),second);
      await answer("#rate-skip");
      const third=await activityAt(page,2,lang);
      await select("#quiz-pause-btn");
      assert.equal(await q("#progress-open").count(),0);
      await select("#review-answers");
      await select("#review-skipped");
      assert.deepEqual(await q("[data-review-position] strong").allTextContents(),[second[lang]]);
      await select('[data-review-position="2"]');
      await pressed("#rate-skip");
      await select("#quiz-pause-btn");
      const {raw,payload}=await save();
      assert.equal(payload.reviewReturn,3);
      assert.equal(payload.riasecAnswers[second.id],-1);
      await restore(raw);
      await pressed("#rate-skip");
      assert.equal(await activityAt(page,1,lang),second);
      await answer("#activity-1-3");
      assert.equal(await activityAt(page,2,lang),third);
      await select("#topbar-lang-btn");
      const other=lang==="en"?"tc":"en";
      assert.equal(await activityAt(page,2,other),third);
      const known=new Set([first,second]);
      for (let i=2;i<30;i++) {
        known.add(await activityAt(page,i,other));
        await answer("#activity-"+i+"-3");
      }
      assert.equal(known.size,30);
      await select("#quiz-full-report");
      await flat(false);
      const report=await save();
      await restore(report.raw,true);
      await flat(false);
      await select("#report-restart");
      await select("#report-keep");
      await wait("#report-cover-title");
      await select("#report-restart");
      await select("#report-start-new");
      await wait("#progress-open");
      assert.equal(await q("#report-cover-title,#review-answers").count(),0);
    } else if(name==="pairs") {
      for(let i=0;i<6;i++) {
        await activityAt(page,i,lang,warmUps);
        await answer("#activity-"+i+"-2");
      }
      const texts=()=>q(".action-text span").allTextContents();
      const first=await texts();
      await answer("#prefer-3");
      const second=await texts();
      await select("#quiz-prev-btn");
      await pressed("#prefer-3");
      assert.deepEqual(await texts(),first);
      await answer("#prefer-3");
      assert.deepEqual(await texts(),second);
      await answer("#pair-unsure");
      const third=await texts();
      await select("#quiz-pause-btn");
      const {raw,payload}=await save();
      assert.deepEqual(Object.values(payload.pairs),["equal","skip"]);
      await restore(raw,true);
      assert.deepEqual(await texts(),third);
      await fit("pair three");
      for (let i=2;i<20;i++) {
        await wait(i<15?'[data-quiz-phase="choice"]':'[data-quiz-phase="refine"]');
        if (i===17) {
          const followUp=await texts();
          await select("#quiz-pause-btn");
          const file=await save();
          await restore(file.raw,true);
          assert.deepEqual(await texts(),followUp);
          await wait('[data-quiz-phase="refine"]');
        }
        await answer("#prefer-3");
      }
      const reviewSkip=async()=>{
        const summary=q("#skipped-pair-list summary");
        assert.match(await summary.innerText(),/1/);
        await select(summary);
        const skipped=q("#skipped-pair-list button");
        assert.equal(await skipped.count(),1);
        assert.deepEqual(await q("#skipped-pair-list button span").allTextContents(),second);
        await shot("skipped");
        await select(skipped);
        assert.deepEqual(await texts(),second);
        await pressed("#pair-unsure");
      };
      await reviewSkip();
      await select("#quiz-prev-btn");
      await wait("#quiz-full-report");
      await reviewSkip();
      await select("#quiz-pause-btn");
      const revisiting=await save();
      await restore(revisiting.raw);
      assert.deepEqual(await texts(),second);
      await pressed("#pair-unsure");
      await answer("#pair-unsure");
      await wait("#quiz-full-report");
      await select("#quiz-full-report");
      await flat(true);
      const report=await save();
      assert.equal(Object.values(report.payload.pairs).filter(v=>v==="equal").length,19);
      await restore(report.raw);
      await flat(true);
      await select("#report-edit");
      await select(".edit-jumps button:first-child");
      assert.deepEqual(await texts(),first);
      await pressed("#prefer-3");
      await answer("#prefer-3");
      assert.deepEqual(await texts(),second);
      await pressed("#pair-unsure");
      await select(".edit-jumps button:first-child");
      await wait('[data-quiz-phase="style"]');
      const style=await q("#quest-prompt").innerText();
      await select("#quiz-pause-btn");
      const editing=await save();
      assert.equal(editing.payload.skippedChoiceAt,8);
      await restore(editing.raw);
      assert.equal(await q("#quest-prompt").innerText(),style);
      await select("#quiz-prev-btn");
      assert.deepEqual(await texts(),second);
      await pressed("#pair-unsure");
      await answer("#prefer-3");
      await select("#quiz-prev-btn");
      await pressed("#prefer-3");
      // Reopen the untouched synthetic copy and now replace the skip. Reuse
      // every retained answer and ask only about newly selected follow-ups.
      await restore(revisiting.raw,true);
      await pressed("#pair-unsure");
      const before=revisiting.payload;
      const skipped=journeyFor(before).pairs[1];
      const revised=onRoute({...before,pairs:{...before.pairs,[skipped.id]:scaleAnswer(skipped,before.mirror,0)}});
      const route=journeyFor(revised);
      const pending=route.pairs.filter(pair=>revised.pairs[pair.id]===undefined);
      await answer("#prefer-1");
      for (const item of pending) {
        assert(item.revisit);
        assert.deepEqual(await texts(),visiblePair(item,before.mirror).map(task=>task[lang]));
        await answer("#prefer-3");
        revised.pairs[item.id]="equal";
      }
      assert.equal(await q("#quiz-full-report").count(),1,"An already answered pair was repeated");
      assert.equal(await q("#skipped-pair-list").count(),0);
      await select("#quiz-pause-btn");
      const updated=await save();
      assert.equal(updated.payload.questionSeed,before.questionSeed);
      assert.deepEqual(updated.payload.pairs,revised.pairs);
      assert.equal(updated.payload.step,route.firstPreference);
    } else {
      for (let i=0;i<30;i++) {
        const item=await activityAt(page,i,lang);
        const v=({R:1,I:5,A:6,S:4,E:3,C:Number(item.id==="rate-C1")})[item.dim];
        if(touch) await answer("#activity-"+i+"-"+v);
        else {
          await q("#quest-prompt").press(String(v+1));
          await wait(".journey-column:not([data-busy])");
        }
      }
      await select("#quiz-full-report");
      await wait('.report-intro [data-character-code="AIS"]');
      const first=q(".overview-jobs button").first();
      assert.match(await first.textContent(),/65%/);
      assert.match(await first.textContent(),/Creative Writer|創意寫作人/);
      await shot("report");
      assert.match(await q(".match-overview p").innerText(),/ability.*hiring|能力.*受聘/);
      const above=await q(".match-overview").boundingBox();
      assert(above.y+above.height<=(await q(".report-intro>.paper-scene").boundingBox()).y);
      await select(first);
      await wait(".modal-sheet .match-reason");
      await page.keyboard.press("Escape");
      await select("#report-jump");
      await pressed("#index-mode");
      assert.equal(await q("#similarity-list>li").count(),24);
      await q("#report-career-search").fill("HKHC 047");
      await q("#report-career-search").press("Enter");
      const job='li[data-career="graphic_designer"]';
      await wait(job+'[data-rank="49"]');
      assert.equal(await q(job+" .match-value").textContent(),"43%");
      assert.equal(await q(job+" .match-job small").textContent(),"AC");
      await select(job+" summary");
      await wait(job+" .match-reason");
      assert.match(await q(job+" .match-reason").innerText(),/\(A\)[\s\S]*\(C\)/);
      const table=await q(job+" table").boundingBox();
      assert(table.y+table.height<=(await q(job+" article").boundingBox()).y);
      assert.deepEqual(await q(job+" tbody td:nth-child(2)").allTextContents(),["17","83","100","67","50","3"]);
      assert.deepEqual(await q(job+" tbody td:nth-child(3)").allTextContents(),["3.38","2.86","7.00","2.16","3.43","3.92"]);
      await q(job).evaluate(el=>el.scrollIntoView({block:"start",behavior:"instant"}));
      await shot("reason");
      await fit("designer");
      const {raw,payload}=await save();
      assert.equal(payload.form,"adult");
      await restore(raw,true);
      await wait('.report-intro [data-character-code="AIS"]');
      assert.match(await first.textContent(),/65%/);
    }
    assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
    assert.deepEqual(await context.cookies(),[]);
    assert.doesNotMatch(page.url(),/progress|questionSeed|answers|rate-|AIS/);
    assert.deepEqual(errors,[]);
    assert.deepEqual(writes,[]);
  } finally {await context.close();}
}

(async()=>{
  const browser=await engine.launch();
  const failures=[];
  try {
    for (const c of cases) {
      if (process.env.ONLY_CASE && process.env.ONLY_CASE!==c[0]) continue;
      try {await journey(browser,c);console.log("PASS",engine.name(),...c);}
      catch (e) {console.error("FAIL",engine.name(),...c,e);failures.push(c[0]);}
    }
  } finally {await browser.close();}
  assert.deepEqual(failures,[]);
})().catch(e=>{console.error(e);process.exitCode=1;});
