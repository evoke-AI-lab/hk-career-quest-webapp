// Local browser exercise. All activity choices are synthetic. Never open an actual share sheet.
const { chromium,webkit }=require("playwright")
const assert=require("node:assert/strict")
const { mkdirSync,readFileSync }=require("node:fs")
const { join }=require("node:path")
const { pathToFileURL }=require("node:url")
const { PDFDocument,PDFName }=require("pdf-lib")
const { activityAt }=require("./quizControls.cjs")
const { individualItems }=require("../../src/engine/individualRatings.ts")
const { articles }=require("../../src/engine/practiceArticles.ts")
const { sourceList }=require("../../src/engine/practiceSources.ts")
const { formats }=require("../../src/output/social.ts")
const base=process.env.CARD_APP_URL||pathToFileURL("dist-single/index.html").href
const engine=process.env.BROWSER==="webkit"?webkit:chromium
const out=process.env.SHARE_OUTPUT
if(out) mkdirSync(out,{recursive:true})

async function check(browser,lang,width) {
  const mobile=width<=768, tc=lang==="tc"
  const page=await browser.newPage({viewport:{width,height:mobile?844:920},isMobile:mobile,hasTouch:mobile,
    reducedMotion:"reduce",serviceWorkers:"block"})
  const errors=[]
  page.on("pageerror",e=>errors.push(e.message))
  page.on("request",r=>{
    const u=new URL(r.url())
    if(/^https?:/.test(u.protocol) && u.origin!==new URL(base).origin) errors.push("Unexpected request outside the app")
  })
  page.setDefaultTimeout(18000)
  await page.addInitScript(offerFiles=>{
    // One run has a native file handoff. The other only has downloads.
    Object.defineProperty(navigator,"canShare",{value:data=>offerFiles&&data.files?.[0] instanceof File})
    Object.defineProperty(navigator,"share",{value:async data=>{
      window.shared=[Object.keys(data),data.files.map(f=>[f.type,f.name])]
      throw new DOMException("Dismissed by user","AbortError")
    }})
    Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>{window.copied=text}}})
  },tc)
  const loc=s=>page.locator(s)
  const tap=async s=>loc(s).click()
  const open=async query=>page.goto(base+"?lang="+lang+(query?"&"+query:""),{waitUntil:"domcontentloaded"})
  async function fit() {
    await page.evaluate(()=>document.fonts.ready)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    assert.ok(await page.evaluate(()=>Array.from(document.querySelectorAll("dialog[open]")).every(d=>d.scrollWidth<=d.clientWidth+1)))
  }
  const download=async (selector,name)=>{
    const [d]=await Promise.all([page.waitForEvent("download",{timeout:45000}),tap(selector)])
    assert.equal(await d.failure(),null)
    if(out)await d.saveAs(join(out,name||d.suggestedFilename()))
    return readFileSync(await d.path())
  }
  const shot=async name=>{if(out)await page.screenshot({path:join(out,name+"-"+lang+"-"+width+".png")})}
  try {
    await open("")
    await loc("#entry-start").waitFor()
    assert.equal(await loc(".entry-reading img[data-scene]").count(),3)
    await fit()
    for(const k of "RIASEC"){
      await tap('.entry-six [data-interest="'+k+'"]')
      assert.equal(await loc("#entry-area-detail").getAttribute("data-interest"),k)
      assert.equal(await loc("#entry-area-detail img[data-scene]").getAttribute("data-scene"),"concert-"+k.toLowerCase())
    }
    assert.doesNotMatch(await loc("#entry-blog").getAttribute("href"),/sample|profile|chapter/)
    await tap("#stage-adult")
    await tap("#entry-start")
    await tap("#activity-0-6")
    await loc("#activity-1-6").waitFor()
    await tap("#app-home")
    await loc("#entry-start").waitFor()
    assert.match(await loc("#entry-start").innerText(),tc?/繼續/:/Resume/)
    await tap("#entry-start")
    await loc("#activity-1-6").waitFor()
    await tap("#quiz-prev-btn")
    await loc('#activity-0-6[aria-pressed=true]').waitFor()
    const ratings={I:6,A:5,S:4,E:2,R:1,C:0}
    for(let i=0;i<individualItems.length;i++){
      const item=await activityAt(page,i,lang)
      await tap("#activity-"+i+"-"+ratings[item.dim])
    }
    await tap("#quiz-skip-preferences")
    await loc(".story-top [data-export=report]").waitFor()
    assert.equal(await loc("[data-open-studio]").count(),0)
    const data=await download("[data-export=report]","synthetic-"+lang+".pdf")
    assert.ok((await PDFDocument.load(data)).getPageCount()>30)
    assert.equal(await loc(".career-story").getAttribute("data-chapter"),"1")
    for(let i=1;i<=4;i++) await tap("#story-next")
    await loc("[data-open-studio]").waitFor()
    await fit()
    await tap("[data-open-studio]")
    await loc("[data-download=png]").waitFor()
    assert.match(await loc("#studio-copy").inputValue(),/IAS/)
    await tap("[data-media=mp4]")
    await page.keyboard.press("Escape")
    await loc(".share-studio").waitFor({state:"detached"})
    assert.equal(await loc(".career-story").getAttribute("data-chapter"),"5")
    await tap("#story-skip")
    await loc(".report-intro [data-export=report]").waitFor()
    await fit()
    assert.equal(await loc(".report-intro [data-holland-code]").getAttribute("data-holland-code"),"IAS")
    const downloadPosition=(await loc(".report-intro [data-export=report]").boundingBox()).y
    assert.ok((await loc(".match-overview").boundingBox()).y<downloadPosition)
    assert.ok(downloadPosition<(await loc(".report-intro>.paper-scene").boundingBox()).y)
    for(const url of await loc(".report-reading a").evaluateAll(links=>links.map(a=>a.href))){
      assert.doesNotMatch(url,/IAS|activity|sample|answers|profile|chapter/)
    }
    assert.doesNotMatch(page.url(),/IAS|activity|sample|answers/)
    await open("sample=creative&format=ratings&chapter=report")
    await loc(".report-intro [data-open-studio]").waitFor()
    await shot("cover")
    await download("[data-export=report]","AES-"+lang+".pdf")
    await tap("[data-open-studio]")
    for(const [shape,spec] of Object.entries(formats)){
      await tap("[data-format="+shape+"]")
      for(const media of ["png","mp4"]){
        await tap("[data-media="+media+"]")
        const selector="[data-download="+media+"]"
        await loc(selector).waitFor({timeout:45000})
        await fit()
        assert.equal(await loc(".studio-shapes [aria-pressed=true]").getAttribute("data-format"),shape)
        const caption=await loc("#studio-copy").inputValue()
        assert.match(caption,tc?/示範/:/Sample/)
        assert.match(caption,/AES/)
        assert.doesNotMatch(caption,/https?:|\d+%|activities|答案/)
        await tap(".studio-caption button")
        assert.equal(await page.evaluate(()=>window.copied),caption)
        assert.equal(await loc("[data-share]").count(),tc?1:0)
        if(tc){
          await tap("[data-share="+media+"]")
          const [keys,files]=await page.evaluate(()=>window.shared)
          assert.deepEqual(keys,["files"])
          assert.equal(files.length,1)
          assert.equal(files[0][0],media==="png"?"image/png":"video/mp4")
          assert.equal(files[0][1],"HK-Career-Quest-AES-"+lang+"-"+shape+"."+media)
        }
        if(shape==="story"&&media==="mp4")await shot("share")
        const bytes=await download(selector)
        if(media==="png") {
          assert.equal(bytes.toString("ascii",1,4),"PNG")
          assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[spec.width,spec.height])
        } else {
          assert.equal(bytes.toString("ascii",4,8),"ftyp")
          assert.ok(bytes.includes(Buffer.from("avc1")))
          assert.ok(bytes.length>10000)
        }
      }
    }
    await tap(".studio-shell header button")
    await loc(".share-studio").waitFor({state:"detached"})
    await tap("#app-home")
    await tap("#entry-start")
    await loc("#activity-0-0").waitFor()
    assert.equal(await loc(".feeling[aria-pressed=true]").count(),0)
    await open("sample=tech&chapter=report")
    await loc(".report-intro [data-export=report]").waitFor()
    assert.equal(await loc("[data-open-studio]").count(),0)
    await tap('[data-tie="R"]')
    await tap("[data-open-studio]")
    assert.match(await loc("#studio-copy").inputValue(),tc?/同分/:/tie/)
    await page.keyboard.press("Escape")
    await open("profile=SIA")
    await tap(".name-card [data-open-studio]")
    await loc("[data-download=png]").waitFor()
    assert.match(await loc("#studio-copy").inputValue(),tc?/圖鑑/:/gallery/)
    await page.keyboard.press("Escape")
    await open("view=riasec")
    await loc("#download-concert").waitFor()
    const poster=await PDFDocument.load(await download("#download-concert","HK-Career-Quest-Concert-"+lang+".pdf"))
    assert.equal(poster.getPageCount(),1)
    assert.equal(poster.getPage(0).node.Resources().lookup(PDFName.of("XObject")).keys().length,6)
    await open("view=learn")
    await loc(".handbook").waitFor()
    assert.equal(await loc(".handbook nav img[data-scene]").count(),6)
    assert.deepEqual(await loc(".book-examples img").evaluateAll(els=>els.map(e=>e.dataset.actor)),["AES","EAS"])
    await fit()
    const retryArt=new URL(base).protocol!=="file:"&&tc
    let attempts=0
    if(retryArt)await page.route("**/reading/source-29.webp*",route=>++attempts===1?route.abort():route.continue())
    const guide=await PDFDocument.load(await download("#download-handbook","HK-Career-Quest-RIASEC-"+lang+".pdf"))
    if(retryArt){
      assert.equal(attempts,2)
      await page.unroute("**/reading/source-29.webp*")
    }
    assert.equal(guide.getPageCount(),10+articles.length+Math.ceil(sourceList.length/2))
    assert.ok(guide.getTitle().includes("RIASEC"))
    const imageCount=p=>p.node.Resources().lookup(PDFName.of("XObject")).keys().length
    assert.equal(imageCount(guide.getPage(0)),1)
    for(const i of [3,4])assert.equal(imageCount(guide.getPage(i)),3)
    for(const pg of guide.getPages().slice(10,10+articles.length))assert.equal(imageCount(pg),1)
    for(const pg of guide.getPages().slice(10+articles.length))assert.equal(imageCount(pg),2)
    assert.equal(guide.getPage(0).node.Annots().size(),8+articles.length)
    const sourceLinks=guide.getPages().slice(10+articles.length).flatMap(p=>{
      const annotations=p.node.Annots()
      return Array.from({length:annotations.size()},(_,i)=>annotations.lookup(i))
    }).filter(a=>a.has(PDFName.of("A"))).map(a=>a.lookup(PDFName.of("A")).lookup(PDFName.of("URI")).decodeText())
    assert.deepEqual(sourceLinks,sourceList.map(source=>source.url))
    assert.ok(await loc(".book-download a[download]").isVisible())
    for(const k of "RIASEC"){
      await tap('.book-dial button[data-interest="'+k+'"]')
      await loc("#book-theme-"+k+":visible").waitFor()
      const active=loc(".book-hex img")
      assert.equal(await active.getAttribute("data-scene"),"concert-"+k.toLowerCase())
      await active.evaluate(el=>{el.loading="eager";return el.decode()})
    }
    await tap(".read-nav button")
    assert.equal(await page.getAttribute("html","lang"),tc?"en":"zh-HK")
    await loc("#download-handbook").waitFor()
    await open("view=blog")
    await loc(".read-index").waitFor()
    assert.equal(await loc(".read-index a").count(),articles.length)
    for(const a of articles){
      await open("view=blog&article="+a.slug)
      await loc(".read-essay").waitFor()
      assert.equal(await loc("h1").innerText(),a[lang].title)
      const cover=loc(".read-essay .read-cover img")
      assert.equal(await cover.getAttribute("data-scene"),"blog-"+a.slug)
      assert.equal(await cover.getAttribute("data-actor"),a.code)
      await cover.evaluate(el=>el.decode())
      assert.equal(await loc(".read-evidence img[data-scene]").count(),a.sources.length)
      assert.equal(await loc(".read-evidence li a").count(),a.sources.length)
      await fit()
    }
    await open("view=references")
    await loc(".research-grid").waitFor()
    assert.equal(await loc("[data-source]").count(),sourceList.length)
    assert.deepEqual(errors,[])
    console.log("PASS",engine.name(),lang,width,"start, resume, story PDF, sharing, ties, sample reset, handbook, articles and sources")
  } finally {await page.close()}
}
;(async()=>{
  const b=await engine.launch({executablePath:process.env.TEST_BROWSER_PATH})
  try{
    for(const [lang,w] of [["tc",390],["en",1280]])await check(b,lang,w)
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
