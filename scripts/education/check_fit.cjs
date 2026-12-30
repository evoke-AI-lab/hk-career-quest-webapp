const { chromium }=require("playwright")
const assert=require("node:assert/strict")
const fs=require("fs")
const url=process.env.CARD_APP_URL||"http://127.0.0.1:4179/"
const folder=process.env.CARD_SHOTS
;(async()=>{
 if(folder)fs.mkdirSync(folder,{recursive:true})
 const browser=await chromium.launch(process.env.CHROME_CHANNEL ? {channel:process.env.CHROME_CHANNEL} : {})
 try{
  const fails=[],all=new Set()
  const p=await browser.newPage({viewport:{width:320,height:720},hasTouch:true,isMobile:true,reducedMotion:"reduce",locale:"zh-HK"})
  p.on("pageerror",e=>console.warn(e.message.slice(0,150)))
  p.setDefaultTimeout(15000)
  for(let base=1;base<924;base+=24){
   const nums=Array.from({length:Math.min(24,924-base)},(_,i)=>base+i)
   await p.goto(url+"?lang=tc&cards="+nums.join(","),{waitUntil:"domcontentloaded"})
   await p.locator("#gallery-grid article").nth(nums.length-1).waitFor({state:"attached"})
   await p.waitForFunction(count=>document.querySelectorAll("#gallery-grid .tcg-quest-list").length===count, nums.length)
   for(const lang of ["tc","en"]){
    if(lang==="en"){await p.locator("#topbar-lang-btn").click();await p.waitForFunction(()=>document.documentElement.lang==="en")}
    const d=await p.evaluate(async (lang)=>{
      await document.fonts.ready
      const list=[...document.querySelectorAll("#gallery-grid article")]
      const images=[...document.querySelectorAll("#gallery-grid .tcg-art-window img")]
      await Promise.all(images.map(async el=>{el.loading='eager';await el.decode()}))
      let out=[],ids=[]
      for(const card of list) ids.push(+card.querySelector(".serial-number b").textContent)
      for(const width of [300,360,425]){
        const style=document.createElement('style')
        style.textContent='#gallery-grid article.tcg-card{width:'+width+'px !important}'
        document.head.append(style)
        for(const [i,card] of list.entries()){
          const bar=card.querySelector(".card-actions")
          const row=(e,kind,delta)=>out.push([lang,ids[i],width,kind,Math.round(delta),e.textContent.trim().slice(0,34)])
          for(const e of card.querySelectorAll(".tcg-plate,.tcg-title-stack,.tcg-nameplate,.tcg-textbox,.tcg-back-scroll,.tcg-lore-hook,.tcg-interests,.tcg-ability-list,.tcg-ability-name span,.tcg-ability-gauge,.tcg-riasec-hex-row,.tcg-interest-list,.tcg-card-name,.tcg-card-sub,.card-actions button,.tcg-code-label,.tcg-ability-row,.tcg-quest-list,.tcg-rune-list,.tcg-hex-cell,.tcg-back-panel,.hk-strip,.hk-group")){
            if (!e.clientWidth)continue
            const kind=(e.closest(".flip-front")?"F.":"B.")+(e.classList[0]||e.parentElement.classList[0])
            if (e.scrollWidth-e.clientWidth>1)row(e,kind+".x",e.scrollWidth-e.clientWidth)
            if (e.scrollHeight-e.clientHeight>1)row(e,kind+".y",e.scrollHeight-e.clientHeight)
          }
          if(card.querySelector(".tcg-ability-list").getBoundingClientRect().bottom>bar.getBoundingClientRect().top+1)row(bar,"overlap",1)
        }
        style.remove()
      }
      // The mobile back grows with the occupation's tasks and local figures.
      // Turn the actual cards over, then measure the visible face separately.
      const turn=async()=>{
        for(const card of list) card.querySelector(".card-turn").click()
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      }
      await turn()
      for(const width of [300,360,425]){
        const style=document.createElement("style")
        style.textContent='#gallery-grid article.tcg-card{width:'+width+'px !important}'
        document.head.append(style)
        for(const [i,card] of list.entries()){
          const bar=card.querySelector(".card-actions")
          const back=card.querySelector(".is-flipped .flip-back:not([inert])")
          if(!back)throw Error("Card did not flip "+ids[i])
          const issue=(kind,detail)=>out.push([lang,ids[i],width,"open."+kind,detail])
          const bottom=bar.getBoundingClientRect().top
          for(const el of back.querySelectorAll(".tcg-nameplate,.tcg-card-name,.tcg-back-panel,.tcg-quest-list,.tcg-rune-list,.tcg-hex-cell,.hk-strip,.hk-group")){
            if(!el.clientWidth)continue
            if(el.scrollWidth>el.clientWidth+1)issue("width",el.className)
            if(el.scrollHeight>el.clientHeight+1)issue("height",el.className)
            if(el.getBoundingClientRect().bottom>bottom+1)issue("overlap",el.className)
          }
          if(parseFloat(getComputedStyle(back.querySelector(".tcg-quest-list li")).fontSize)<16)issue("small","tasks")
          for(const button of bar.querySelectorAll("button")){
            const r=button.getBoundingClientRect()
            if(r.width<44 || r.height<44 || button.scrollWidth>button.clientWidth+1)issue("action",button.id)
          }
        }
        style.remove()
      }
      await turn()
      return {ids,out,count:images.filter(x=>x.naturalWidth>100).length+list.filter(x=>x.querySelectorAll(".tcg-art-window canvas").length===2).length}
    },lang)
    assert.deepEqual(d.ids,nums)
    assert.equal(d.count,nums.length)
    fails.push(...d.out)
    d.ids.forEach(n=>all.add(n))
   }
   if(base%120===1)console.log("Cards",all.size,"issues",fails.length)
   if(folder)fs.writeFileSync(folder+"/fit.json",JSON.stringify(fails))
  }
  console.log("Checked both faces of",all.size,"careers in English and Traditional Chinese at 3 widths.",fails.length,"potential issues")
  assert.equal(all.size,923)
  assert.equal(fails.length,0,JSON.stringify(fails.slice(0,5)))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
