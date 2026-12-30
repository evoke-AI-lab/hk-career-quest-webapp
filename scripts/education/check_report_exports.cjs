// Run against a local build in a fresh context. No real learner records.
const assert = require("node:assert/strict");
const {mkdirSync, readFileSync, writeFileSync} = require("node:fs");
const {join} = require("node:path");
const {PDFDocument, PDFName} = require("pdf-lib");
const {costume} = require("../../src/engine/characterDesign.ts");
const {chromium,webkit}=require("playwright");
const engine=process.env.BROWSER==="webkit"?webkit:chromium;
const out = process.env.EXPORT_DIR;
const base = process.env.CARD_APP_URL || "http://127.0.0.1:3005/";
if(out) mkdirSync(out,{recursive:true});

async function run() {
  const browser = await engine.launch({executablePath:process.env.TEST_BROWSER_PATH});
  try {
    for (const lang of ["tc","en"]) {
      const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,
        acceptDownloads:true,reducedMotion:"reduce"});
      const errors=[];
      p.on("pageerror",e=>errors.push(e.message));
      p.setDefaultTimeout(30000);
      const go = async query=>{
        await p.goto(base+"?lang="+lang+"&"+query);
        await p.locator(".report-intro,[data-profile]").first().waitFor();
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      };
      const coverCode = async (code, chosen=false)=>{
        const label=p.locator(".report-intro [data-holland-code]");
        assert.equal(await label.count(),code ? 1 : 0);
        if (!code) return;
        assert.equal(await label.getAttribute("data-holland-code"),code);
        assert.equal(await label.locator("span").textContent(),lang==="tc"?"角色的霍蘭德代碼":"Character’s Holland code");
        assert.equal(await label.locator("strong").innerText(),code);
        assert.equal(await label.locator("small").count(),chosen ? 1 : 0);
      };
      const download = async (kind,key)=>{
        const selector="[data-export="+kind+"]";
        assert.equal(await p.locator(selector).count(),1,key);
        const [d]=await Promise.all([Promise.race([
          p.waitForEvent("download",{timeout:45000}),
          p.locator(".file-feedback[data-failed]").waitFor({timeout:45000}).then(()=>{throw Error("Failed to generate "+key);}),
        ]),p.locator(selector).tap()]);
        const name=d.suggestedFilename();
        const ext=kind==="report"?"pdf":"png";
        assert.ok(name.endsWith(lang+"."+ext),name);
        if (out) await d.saveAs(join(out,key+"-"+lang+"."+ext));
        const bytes=readFileSync(await d.path());
        if (kind==="report") {
          const pdf=await PDFDocument.load(bytes);
          const hasPortrait=["RSC","AES","chosen"].includes(key);
          assert.equal(pdf.getPageCount(),hasPortrait?37:36,"Include a portrait only with a selected code, followed by all 923 occupations");
          const annotations=pdf.getPage(hasPortrait?8:7).node.Annots();
          assert.equal(annotations?.size(),20,"Each entry links to its publication");
          for(let i=0;i<annotations.size();i++) {
            const action=annotations.lookup(i).lookup(PDFName.of("A"));
            assert.equal(action.get(PDFName.of("S")).toString(),"/URI");
            assert.equal(new URL(action.lookup(PDFName.of("URI")).decodeText()).protocol,"https:");
          }
          assert.ok(pdf.getPages().every(page=>Math.abs(page.getWidth()-595)<1));
          assert.ok(pdf.getPages().every(page=>page.node.normalizedEntries().Font.keys().length===1),
            "Reuse one reference to the same embedded font on each page");
        } else {
          assert.equal(bytes.toString("ascii",1,4),"PNG");
          assert.equal(bytes.readUInt32BE(16),1200);
          assert.equal(bytes.readUInt32BE(20),1600);
          if(kind==="back") assert.ok(name.includes("-back-"),name);
          const code=key.startsWith("chosen")?"IRC":key.split("-")[0];
          const strip=await p.locator(".file-feedback a").first().evaluate(async (a,back)=>{
            const img=new Image();
            img.src=a.href;
            await img.decode();
            const canvas=document.createElement("canvas");
            canvas.width=1200;
            canvas.height=1;
            const ctx=canvas.getContext("2d");
            ctx.drawImage(img,0,back?-280:-716);
            return [20,598,602,947,952,1178].map(x=>"#"+Array.from(ctx.getImageData(x,0,1,1).data).slice(0,3)
              .map(n=>n.toString(16).padStart(2,"0")).join(""));
          },kind==="back");
          assert.deepEqual(strip,costume(code).flatMap(p=>[p.colour,p.colour]),name);
        }
        console.log(key,name,bytes.length);
      };
      await go("sample=varied&chapter=report");
      await p.locator("#match-all").tap();
      const ranking=await p.locator(".ranked-entry").evaluateAll(rows=>rows.map(el=>[
        el.dataset.career,Number(el.dataset.rank),el.querySelector(".match-value").textContent
      ]));
      assert.equal(ranking.length,923);
      if(out) writeFileSync(join(out,"web-"+lang+".json"),JSON.stringify(ranking));
      await p.locator("#report-career-search").fill("546");
      await p.waitForFunction(()=>document.querySelectorAll(".ranked-entry").length===1);
      await coverCode("RSC");
      await download("report","RSC");
      await download("card","RSC");
      assert.equal(await p.locator('[data-development="RSC"] [data-practice]').count(),4);
      await download("back","RSC-back");
      if(out) await p.locator(".report-intro").screenshot({path:join(out,"report-"+lang+".png")});
      assert.equal(await p.locator(".report-intro [data-character-code]").getAttribute("data-character-code"),"RSC");
      await go("sample=creative&format=ratings&stage=adult&chapter=report#self-discovery");
      await p.locator("#reflection-heading:focus").waitFor({timeout:3500});
      const here=await p.locator("#reflection-heading").boundingBox();
      assert.ok(here.y>=50 && here.y<240,"Direct sample link lands below the header");
      assert.equal(await p.locator(".report-intro [data-character-code]").getAttribute("data-character-code"),"AES");
      const self=p.locator("#self-discovery");
      assert.equal(await self.locator("[data-clue]").count(),3);
      assert.match(await self.locator(".reflection-contrast").innerText(),/7\/7/);
      assert.match(await self.locator(".reflection-next").innerText(),lang==="tc"?/目前的職責/:/responsibilities/);
      await coverCode("AES");
      await download("report","AES");
      await go("sample=tech&format=ratings&chapter=report");
      await p.locator("#index-mode").tap();
      assert.equal(await p.locator(".ranked-entry").count(),24);
      await download("report","ratings");
      await go("sample=tech&chapter=report");
      assert.equal(await p.locator("[data-export=back]").count(),0);
      assert.equal(await p.locator("[data-export=card]").count(),0);
      await coverCode(null);
      const possible=p.locator(".report-intro .possible-codes");
      assert.match(await possible.innerText(),lang==="tc"?/可能的霍蘭德代碼/:/Possible Holland codes/);
      assert.match(await possible.innerText(),/IRC/);
      await download("report","tie");
      await p.locator('[data-tie="R"]').tap();
      await p.locator("[data-export=card]").waitFor();
      assert.equal(await p.locator(".file-feedback a").count(),0);
      await download("card","chosen");
      await download("back","chosen-back");
      await coverCode("IRC",true);
      assert.equal(await possible.count(),0);
      await download("report","chosen");
      await go("sample=insufficient&chapter=report");
      assert.equal(await p.locator("[data-development],[data-export=back]").count(),0);
      assert.equal(await p.locator("[data-export=card]").count(),0);
      await coverCode(null);
      assert.equal(await possible.count(),0);
      await download("report","insufficient");
      await go("profile=IAS");
      await download("card","IAS");
      await download("back","IAS-back");
      assert.equal(await p.locator('[data-development="IAS"] [data-practice]').count(),4);
      if(out) await p.locator("[data-development]").screenshot({path:join(out,"advice-"+lang+".png")});
      if(out) await p.locator(".name-card").screenshot({path:join(out,"profile-"+lang+".png")});
      assert.equal(await p.locator("[data-insights]").count(),1);
      await p.locator("#character-next").tap();
      assert.equal(await p.getAttribute("[data-development]","data-development"),await p.getAttribute("[data-profile]","data-profile"));
      assert.equal(await p.locator(".file-feedback a").count(),0);
      assert.deepEqual(errors,[]);
      await p.close();
    }
  } finally { await browser.close(); }
}
run().catch(e=>{ console.error(e);process.exitCode=1;});
