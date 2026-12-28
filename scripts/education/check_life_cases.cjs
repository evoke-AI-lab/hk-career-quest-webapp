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
    assert.equal(await page.locator(selector).count(),4);
    assert.equal(await page.getAttribute(selector+"[aria-pressed=true]","data-topic"),"work");
    const prompts=[],followups=[];
    for (const topic of ["work","study","hobby","search"]) {
      await page.locator(selector+"[data-topic="+topic+"]").click();
      const prompt=await page.innerText(".story-case h1");
      assert.match(prompt,/[?？]$/u);
      prompts.push(prompt);
      followups.push(await page.innerText(".story-case .case-check p"));
      assert.ok((await page.innerText(".story-case .case-action")).length>14);
      if(topic==="work") {
        assert.match(prompt,tc?/後排/:/back row/);
        await page.evaluate(()=>document.fonts.ready);
        await snap("story");
      }
      await fit();
      const url=new URL(await page.getAttribute(".story-case .research-link","href"));
      assert.equal(url.searchParams.get("topic"),topic);
      assert.equal(url.searchParams.has("sample"),false);
    }
    assert.equal(new Set(prompts).size,4);
    assert.equal(new Set(followups).size,4);
    assert.match(followups[0],tc?/最後一排/:/back row/);
    assert.match(followups[1],tc?/第二聲部/:/part/);
    assert.match(followups[2],tc?/雙人舞/:/duet/);
    assert.match(followups[3],tc?/十秒/:/ten seconds/);
    const [popup]=await Promise.all([page.waitForEvent("popup"),page.locator(".story-case .research-link").click()]);
    await popup.waitForSelector(".research-grid article");
    assert.equal(await popup.locator(".research-grid article").count(),3);
    assert.equal(await popup.evaluate(()=>window.opener===null),true);
    await popup.close();
    assert.equal(await page.innerText(".story-case h1"),prompts[3]);
    await page.locator("#story-next").click();
    assert.equal(await page.getAttribute(".career-story","data-chapter"),"7");
    await go(sample+"report#self-discovery");
    const grid=page.locator("#self-discovery .life-cases");
    await grid.waitFor();
    assert.equal(await grid.getAttribute("data-code"),"AES");
    assert.deepEqual(new Set(await grid.locator(".case-prompt").allTextContents()),new Set(prompts));
    assert.deepEqual(new Set(await grid.locator("article .case-follow").allTextContents()),new Set(followups));
    assert.equal(await grid.locator("article .research-link[target=_blank]").count(),4);
    assert.equal(await grid.locator(".case-role a[href*=onetonline]").count(),1);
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
    await go("profile=AES");
    const gallery=page.locator(".name-gallery .life-cases");
    await gallery.waitFor();
    assert.equal(await gallery.getAttribute("data-code"),"AES");
    assert.deepEqual(new Set(await gallery.locator(".case-prompt").allTextContents()),new Set(prompts));
    await fit();
    await page.locator(".profile-pager button").last().click();
    await page.waitForSelector(".name-gallery .life-cases:not([data-code=AES])");
    assert.ok(!(await gallery.innerText()).includes(prompts[0]));
    await fit();
    await go("sample=creative&format=ratings&stage=university&chapter=reflection");
    assert.equal(await page.getAttribute(selector+"[aria-pressed=true]","data-topic"),"study");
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
