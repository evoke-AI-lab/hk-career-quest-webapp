// Exercise only the built-in examples, in a fresh context for each size.
const {chromium,webkit}=require("playwright");
const assert=require("node:assert/strict");
const base=process.env.CARD_APP_URL || "http://127.0.0.1:3198/";
const engine=process.env.BROWSER==="webkit"?webkit:chromium;
const shots=process.env.CHARACTER_SHOTS;
async function check(browser,lang,width,height) {
  const tc=lang==="tc", mobile=width<769;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.setDefaultTimeout(5500);
  const go=q=>page.goto(base+"?lang="+lang+"&"+q);
  const sample="sample=creative&format=ratings&stage=adult&chapter=";
  const snap=async key=>{
    if(shots) await page.screenshot({path:shots+"/cases-"+key+"-"+lang+"-"+width+".png"});
  };
  const fit=async()=>{
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert.ok(overflow<=1,lang+" "+width+" horizontal "+overflow);
  };
  try {
    await go(sample+"reflection");
    const selector=".story-contexts button";
    await page.waitForSelector(selector);
    assert.equal(await page.locator(selector).count(),2);
    assert.equal(await page.getAttribute(selector+"[aria-pressed=true]","data-topic"),"example");
    const actions=page.locator(".story-case .code-action");
    const example=await actions.allTextContents();
    assert.deepEqual(await page.locator(".story-case [data-part]").evaluateAll(nodes=>nodes.map(n=>n.dataset.part)),["A","E","S"]);
    assert.match(example[0],tc?/海報/:/poster/i);
    assert.match(example[1],tc?/伙伴/:/team/i);
    assert.match(example[2],tc?/新義工/:/volunteer/i);
    const question=await page.innerText(".story-case .reflection-question p");
    assert.match(question,tc?/義工/:/volunteer/i);
    await page.evaluate(()=>document.fonts.ready);
    await snap("story");
    await fit();
    await page.locator(selector+"[data-topic=answers]").click();
    const answers=await page.locator(".story-case [data-part]").allTextContents();
    assert.match(answers[0],/7\/7/);
    assert.match(answers[1],/7\/7/);
    assert.match(answers[2],/4\/7/);
    assert.match(answers[2],tc?/一般/:/Neutral/i);
    assert.match(await page.innerText(".story-case"),/43/);
    assert.match(await page.innerText(".story-case [data-part=S]"),/3\.6/);
    assert.match(await page.innerText(".story-case [data-part=E]"),tc?/平均 5\s*\/\s*7/:/Mean 5\s*\/\s*7/);
    await fit();
    await snap("answers");
    await page.locator(selector+"[data-topic=example]").click();
    assert.deepEqual(await actions.allTextContents(),example);
    await page.locator("#story-next").click();
    assert.equal(await page.getAttribute(".career-story","data-chapter"),"7");
    await go(sample+"report#self-discovery");
    const grid=page.locator("#self-discovery .life-cases");
    await grid.waitFor({state:"attached"});
    assert.equal(await grid.getAttribute("data-code"),"AES");
    const reading=page.locator("#self-discovery .code-guide");
    assert.deepEqual(await reading.locator(".code-action").allTextContents(),example);
    assert.equal(await reading.locator(".reflection-question p").innerText(),question);
    assert.match(await page.innerText("#self-discovery header"),/43/);
    assert.match(await page.innerText("#self-discovery header"),tc?/最高.*一般/:/highest.*Neutral/i);
    assert.deepEqual(await reading.locator(".code-score").allTextContents(),["100","67","43"]);
    assert.equal(await page.locator(".ranked-entry").count(),923);
    await fit();
    await page.evaluate(()=>document.fonts.ready);
    const visibleHeading=await page.evaluate(()=>{
      const title=document.querySelector("#reflection-heading").getBoundingClientRect();
      const bar=document.querySelector(".topbar").getBoundingClientRect();
      return title.top>=bar.bottom-1 && title.bottom<innerHeight;
    });
    assert.ok(visibleHeading,"The direct report link should reveal the whole section heading");
    await snap("report");
    const application=page.locator(".reflection-report .reflection-lines dd");
    const tips=await application.allTextContents();
    assert.equal(tips.length,3);
    assert.match(tips[0],/義工|volunteer/i);
    assert.match(tips[1],/座位|seat/i);
    assert.match(tips[2],/？$|\?$/);
    assert.doesNotMatch(tips.join(" "),/跳舞|絲帶|ribbon|danc/i);
    await page.locator(".practice-fold summary").click();
    assert.match(await page.innerText(".practice-fold .practice-panel"),tc?/放映會/:/film night/);
    await page.locator(".practice-fold summary").click();
    await page.locator("#self-discovery .everyday-practice > summary").click();
    await grid.waitFor();
    const prompts=await grid.locator(".case-action").allTextContents();
    const followups=await grid.locator("article .case-follow").allTextContents();
    assert.equal(new Set(prompts).size,4);
    assert.equal(new Set(followups).size,4);
    assert.equal(await grid.locator("article .research-link[target=_blank]").count(),4);
    assert.equal(await grid.locator(".case-role a[href*=onetonline]").count(),1);
    for(const topic of ["study","hobby","search","work"]) {
      const row=grid.locator("article[data-topic="+topic+"]");
      assert.match(await row.locator(".case-follow").innerText(),/[?？]$/u);
      assert.equal(await row.locator(".case-setting").count(),["search","work"].includes(topic)?1:0);
      assert.doesNotMatch(await row.locator(".case-action").innerText(),/[?？]/u);
      assert.ok((await row.locator(".case-action").innerText()).length>14);
      const url=new URL(await row.locator(".research-link").getAttribute("href"));
      assert.equal(url.searchParams.get("topic"),topic);
      assert.equal(url.searchParams.has("sample"),false);
    }
    const [popup]=await Promise.all([page.waitForEvent("popup"),grid.locator("[data-topic=search] .research-link").click()]);
    await popup.waitForSelector(".research-grid article");
    assert.equal(await popup.locator(".research-grid article").count(),3);
    assert.equal(await popup.evaluate(()=>window.opener===null),true);
    await popup.close();
    await go("profile=AES");
    await page.waitForSelector("#reading-overview .code-action");
    assert.deepEqual(await page.locator("#reading-overview .code-action").allTextContents(),example);
    assert.equal(await page.locator("#reading-overview .reflection-question p").innerText(),question);
    assert.equal(await page.locator("#reading-overview .code-score").count(),0);
    const gallery=page.locator(".name-gallery .life-cases");
    await gallery.waitFor();
    await page.locator("#profile-insight").click();
    assert.deepEqual(await page.locator("#reading-insight .practice-topics p").allTextContents(),tips);
    await page.locator("#profile-ksao").click();
    assert.match(await page.innerText("#reading-ksao"),/義工|volunteer/i);
    await page.locator("#profile-overview").click();
    assert.equal(await gallery.getAttribute("data-code"),"AES");
    assert.deepEqual(new Set(await gallery.locator(".case-action").allTextContents()),new Set(prompts));
    await fit();
    await page.locator(".profile-pager button").last().click();
    await page.waitForSelector(".name-gallery .life-cases:not([data-code=AES])");
    assert.ok(!(await gallery.innerText()).includes(prompts[0]));
    await fit();
    await go("sample=creative&format=ratings&stage=university&chapter=reflection");
    assert.equal(await page.getAttribute(selector+"[aria-pressed=true]","data-topic"),"example");
    assert.deepEqual(errors,[]);
    console.log(lang,width,height,"passed");
  } finally { await page.close(); }
}
(async()=>{
  const browser=await engine.launch({executablePath:process.env.TEST_BROWSER_PATH});
  try {
    for(const lang of ["tc","en"]) for(const size of [[390,844],[320,568],[844,390],[1280,900]]) await check(browser,lang,...size);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
