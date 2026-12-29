// With Playwright installed, run after npm run build:singlefile.
// CARD_APP_URL can point to a local copy of the offline app (not its iframe wrapper).
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");
const base = new URL(process.env.CARD_APP_URL || pathToFileURL(path.resolve("dist-single/index.html")));
const shots = process.env.CARD_SHOTS;

async function check(browser, lang, width, tableOnly) {
  const mobile = width < 769;
  const page = await browser.newPage({
    viewport: { width, height: mobile ? 844 : 900 }, hasTouch: mobile, isMobile: mobile, reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.route(/^https?:/, route => route.abort());
  page.setDefaultTimeout(5000);
  const loc = s => page.locator(s);
  const press = async s => {
    const button = typeof s === "string" ? loc(s) : s;
    if (mobile) await button.tap();
    else await button.click();
  };
  const nav = view => press("#" + (mobile ? "dock" : "nav") + "-" + view + "-btn");
  const card = n => loc("#gallery-grid article").nth(n - 1);
  const compare = n => card(n).locator('[id^="btn-compare-"]');
  const selected = () => loc('.cmp-slot-qf').allTextContents();
  const original = ["HKHC 001", "HKHC 002", "HKHC 003"];
  const shot = async name => {
    if (shots) await page.screenshot({path: path.join(shots, [name, lang, width].join("-") + ".png")});
  };
  const warning = async (preset = false) => {
    const alert = loc('[role="alert"]').filter({hasText: /3/});
    await alert.waitFor();
    assert.match(await alert.innerText(), lang === "tc" ? (preset ? /清空/ : /先移除/) : (preset ? /clear/i : /remove one/i));
    assert(await alert.evaluate(el => {
      const r = el.getBoundingClientRect();
      return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth;
    }));
  };
  try {
    await page.goto(base.href + "?lang=" + lang + (tableOnly ? "" : "&sample=tech"));
    if (!tableOnly) await press("#story-skip");
    else await loc("#entry-start").waitFor();
    await nav("cards");
    for (const n of [1, 2, 3]) {
      assert.equal(await card(n).locator(".serial-number b").innerText(), "00" + n);
      await press(compare(n));
    }
    if (tableOnly) {
      await nav("compare");
      await loc(".cmp-ksa-row").first().waitFor();
      const wrap = loc(".compare-table-wrap");
      await wrap.evaluate(el => el.scrollIntoView({block:"start"}));
      await wrap.focus();
      for (const column of [1, 2, 3]) {
        const geometry = await wrap.evaluate(async (el, index) => {
          const rows = [...el.querySelectorAll("tr")];
          const left = el.getBoundingClientRect().left + el.clientLeft;
          const rect = cell => cell.getBoundingClientRect();
          const label = rows[0].cells[0];
          el.scrollLeft = el.scrollLeft + rect(rows[0].cells[index]).left - left - label.offsetWidth;
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          const fits = rows.every(row => {
            const [header, value] = [row.cells[0], row.cells[index]];
            return Math.abs(rect(header).left-left) <= 1 &&
              rect(header).right <= rect(value).left+1 && rect(value).right <= left+el.clientWidth+1 &&
              [header, value].every(cell => cell.scrollWidth <= cell.clientWidth+1);
          });
          return {fits, scroll:el.scrollLeft, labelX:rect(label).left, pageOverflow:document.documentElement.scrollWidth-innerWidth};
        }, column);
        assert(geometry.fits && geometry.pageOverflow <= 1, "column " + column + " " + JSON.stringify(geometry));
        if (mobile && column === 3) assert(geometry.scroll > 0);
      }
      await shot("last-column");
    } else {
      await press(compare(4));
      assert.deepEqual(await loc('#gallery-grid [id^="btn-compare-"]').evaluateAll(
        all => all.slice(0,4).map(b => b.ariaPressed)), ["true", "true", "true", "false"]);
      await warning();
      await shot("limit");
      await compare(4).press("Space");
      await warning();
      const opener = card(4).locator('[id^="btn-detail-"]');
      await opener.press("Enter");
      await loc("#modal-cmp-btn").waitFor();
      const inDialog = () => loc("#card-detail-modal").evaluate(el => el.contains(document.activeElement));
      assert(await inDialog(), "Keyboard focus stayed behind the detail dialog");
      await page.keyboard.press("Tab");
      assert(await inDialog());
      await loc("#modal-tab-0").press("ArrowRight");
      assert.equal(await loc("#modal-tab-1").getAttribute("aria-selected"), "true");
      await loc("#modal-cmp-btn").press("Enter");
      await warning();
      assert.equal(await loc("#modal-cmp-btn").getAttribute("aria-pressed"), "false");
      await shot("detail-limit");
      await press("#modal-save-btn");
      await page.keyboard.press("Escape");
      await loc("#card-detail-modal").waitFor({state:"detached"});
      assert(await opener.evaluate(el => el === document.activeElement), "Restore keyboard focus");
      await nav("deck");
      await press('#view-deck [id^="btn-compare-"]');
      await warning();
      await nav("quiz");
      await press("#match-six");
      await loc("#report-career-search").fill("HKHC 004");
      await loc("#report-grid .serial-number b").filter({hasText:"004"}).waitFor();
      await press('#report-grid [id^="btn-compare-"]');
      await warning();
      await nav("compare");
      await loc("#cmp-search-input").fill("HKHC 004");
      await loc(".cmp-search-hit").press("Enter");
      await warning();
      assert.deepEqual(await selected(), original);
      assert.equal(await loc("#cmp-search-input").inputValue(), "HKHC 004");
      assert(await loc(".cmp-search-hit").evaluate(el => el === document.activeElement), "Keep focus on rejected result");
      await press("#cmp-preset-tech");
      await warning(true);
      assert.deepEqual(await selected(), original);
      await press(loc(".cmp-slot-remove").nth(1));
      assert.deepEqual(await selected(), [original[0], original[2]]);
      // Retry the same search without typing it again.
      await press(".cmp-search-hit");
      assert.deepEqual(await selected(), [original[0], original[2], "HKHC 004"]);
      assert.equal(await loc(".compare-notice").count(), 0);
      await press("#cmp-clear-btn");
      assert.equal(await loc(".cmp-slot-card.is-empty").count(), 3);
      await press("#cmp-preset-tech");
      assert.equal((await selected()).length, 3);
    }
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
}

async function main() {
  const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
  const browser = await engine.launch({executablePath:process.env.BROWSER_PATH});
  try {
    for (const lang of ["en", "tc"]) for (const width of [1280, 390, 320]) {
      for (const table of [false, true]) {
        const name = [engine.name(), lang, width, table ? "table" : "selection"].join(" ");
        try { await check(browser, lang, width, table); console.log("PASS", name); }
        catch (e) { console.error("FAIL", name, e.stack.slice(0,550)); process.exitCode = 1; }
      }
    }
  } finally { await browser.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
