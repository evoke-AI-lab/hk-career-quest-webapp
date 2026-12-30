import test from "node:test";
import assert from "node:assert/strict";
import { colourTextures } from "./interestPatterns.ts";

test("each repeating card background reuses one SVG tile with room for overlapping rows",()=>{
  assert.equal(new Set(Object.values(colourTextures).map(t=>t.src)).size,6);
  for (const [key,texture] of Object.entries(colourTextures)) {
    const svg=decodeURIComponent(texture.src.split(",",2)[1]);
    assert.match(svg,/viewBox="0 0 432 324"/);
    for (const [,name] of svg.matchAll(/(?:href="|url\()#([\w-]+)/g)) {
      assert(svg.includes('id="'+name+'"'),key+" missing "+name);
    }
    // The Artistic ribbons are continuous across the card.
    if (key==="A") {
      assert(!svg.includes("<pattern"));
      continue;
    }
    assert.equal(svg.match(/<pattern\b/g)?.length,1,key);
    assert.equal(svg.match(/href="#unit"/g)?.length,3,key);
    assert.equal(svg.match(/href="#row"/g)?.length,key==="E" ? 4 : 3,key);
  }
});
