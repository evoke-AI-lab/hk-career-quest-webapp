// Replay synthetic answers by the visible prompt, independent of display order.
const assert = require("node:assert/strict");
const { individualItems } = require("../../src/engine/individualRatings.ts");

async function activityAt(page, i, lang, bank = individualItems) {
  await page.locator("#activity-"+i+"-0").waitFor();
  const prompt = await page.locator("#quest-prompt").textContent();
  const matches = bank.filter(item => prompt.trim().endsWith(item[lang]));
  assert.equal(matches.length, 1, "Unknown or ambiguous activity at position "+(i+1));
  return matches[0];
}

async function* stylePages(page) {
  const remaining = new Set(["handsDigital","soloPeople","structCreative","fastAcademic"]);
  while (remaining.size) {
    const pageId = await page.locator(".journey-preference").getAttribute("data-page");
    assert.ok(remaining.delete(pageId), "Unexpected or repeated work preference "+pageId);
    yield pageId;
  }
}

module.exports = {activityAt, stylePages};
