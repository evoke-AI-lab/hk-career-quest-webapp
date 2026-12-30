// Local production preview only. Run on both revisions with the same browser,
// machine, window size and number of repetitions. No telemetry in the app.
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const url = new URL(process.env.CARD_APP_URL);
assert.ok(["127.0.0.1","localhost","[::1]"].includes(url.hostname));
const engines = {chromium, webkit};
const engine = process.env.BROWSER || "webkit";
const width = Number(process.env.WIDTH || 407);
const height = Number(process.env.HEIGHT || (width < 600 ? 620 : 800));
const repeats = Number(process.env.REPEATS || 7);
const delay = Number(process.env.DELAY_MS || 0);
assert(Number.isInteger(repeats) && repeats>0 && Number.isFinite(delay) && delay>=0);
const full = process.env.FULL==="1";
const query = "graphic designer";
const percentile = (xs,p) => Math.round([...xs].sort((a,b)=>a-b)[Math.ceil(p*xs.length)-1]);

async function measure(page, ranking) {
  const input = page.locator(ranking ? "#report-career-search" : "#gallery-search-input");
  await page.goto(url.href+(ranking?"?sample=mixed&chapter=report&lang=en":"?view=cards&lang=en"));
  await input.waitFor();
  if (ranking) await page.locator("#report-jump").click();
  if (ranking && full) await page.locator("#match-all").click();
  // Warm the lazy library, fonts and search data. Explicitly measure restoring
  // the full list too, so moving the cost to Clear can't hide a regression.
  await input.fill(query);
  const count = page.locator(ranking?".lookup-state [role=status]":"#gallery-results-count");
  await count.filter({hasText:/^56\b/}).waitFor();
  await input.fill("");
  await page.waitForFunction(rank => rank
    ? !document.querySelector(".lookup-state") && !!document.querySelector("#similarity-list > li")
    : document.querySelector("#gallery-results-count")?.textContent.startsWith("923"), ranking);
  await page.evaluate(()=>document.fonts.ready);
  await input.focus();
  const rows = await page.locator(ranking?"#similarity-list > li":"#gallery-grid .tcg-card").count();
  if (ranking && full) assert.equal(rows,923);
  const times=[];
  for (let i=0;i<repeats;i++) {
    await input.evaluate((field,{ranking,query})=>{
      const data = window.bench = {frames:[]};
      const ready = value => {
        const count = document.querySelector(ranking?".lookup-state [role=status]":"#gallery-results-count");
        const rows = document.querySelector(ranking?"#similarity-list > li":"#gallery-grid .tcg-card");
        if (field.value!==value || !rows || field.getAttribute("aria-busy")==="true") return false;
        if (value) return /^56\b/.test(count?.textContent) && !!document.querySelector(ranking
          ? "#similarity-list [data-career=landscape_architects]" : "#gallery-grid [data-slug=graphic_designer]");
        return ranking ? !count : count?.textContent.startsWith("923");
      };
      const onInput = () => {
        const now = performance.now();
        const value = field.value;
        if (value) {
          data.start ??= now;
          requestAnimationFrame(()=>requestAnimationFrame(()=>data.frames.push(performance.now()-now)));
        }
        if (value===query || !value) {
          const check = () => {
            if (!ready(value)) return requestAnimationFrame(check);
            requestAnimationFrame(()=>{
              const t=performance.now();
              if(value) {
                data.burst=t-data.start;
                data.last=t-now;
              } else {
                data.clear=t-now;
                field.removeEventListener("input",onInput,true);
              }
            });
          };
          requestAnimationFrame(check);
        }
      };
      field.addEventListener("input",onInput,true);
    }, {ranking,query});
    await page.keyboard.type(query,{delay});
    await page.waitForFunction(()=>window.bench.burst>0);
    assert.equal(await input.inputValue(),query);
    await input.fill("");
    await page.waitForFunction(()=>window.bench.clear>0);
    const record = await page.evaluate(()=>window.bench);
    assert.equal(record.frames.length,query.length);
    times.push(record);
  }
  await input.fill(query);
  await count.filter({hasText:/^56\b/}).waitFor();
  if (!ranking) {
    await page.locator("#gallery-toggle-filters-btn").click();
    await page.locator("[data-code-filter=include-A]").click();
    await count.filter({hasText:/^23\b/}).waitFor();
    await page.locator("[data-code-filter=include-A]").click();
    await page.locator("#gallery-interest-select").selectOption("A");
    await count.filter({hasText:/^14\b/}).waitFor();
  }
  return {surface:ranking?"ranking":"cards",rows,
    burstMedianMs:percentile(times.map(v=>v.burst),.5),
    lastMedianMs:percentile(times.map(v=>v.last),.5),
    clearMedianMs:percentile(times.map(v=>v.clear),.5),
    inputFrameP95Ms:percentile(times.flatMap(v=>v.frames),.95),
    samples:times.map(t=>[t.burst,t.last,t.clear].map(Math.round))};
}

(async()=>{
  const browser=await engines[engine].launch();
  try {
    const results=[];
    for(const ranking of full ? [true] : [true,false]) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:"reduce"});
      const errors=[];
      page.on("pageerror",e=>errors.push(e.message));
      page.setDefaultTimeout(15000);
      results.push(await measure(page,ranking));
      assert.deepEqual(errors,[]);
      await page.close();
    }
    console.log(JSON.stringify({engine,version:browser.version(),width,height,repeats,query,delay,full,results},null,2));
  } finally {await browser.close();}
})();
