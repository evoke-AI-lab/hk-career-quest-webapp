import test from "node:test";
import assert from "node:assert/strict";
import { lines } from "./lines.ts";

const measure=s=>s.length;

test("report comparisons keep quotation marks with whole words and ratings",()=>{
  const phrase='Compare "Build props (7/7)" with "Check tickets (4/7)".';
  for(let width=10;width<=phrase.length;width++){
    const rows=lines(phrase,width,measure);
    assert.equal(rows.join(" "),phrase);
    assert.ok(rows.every(line=>line.length<=width));
  }
});

test("a Chinese activity keeps its score and closing punctuation on the same line",()=>{
  const phrase="你選擇了「設計海報 (7/7)」。";
  for(let width=7;width<=phrase.length;width++){
    const rows=lines(phrase,width,measure);
    assert.ok(rows.some(s=>s.endsWith("(7/7)」。")));
    assert.ok(!rows.some(s=>s.endsWith("「")));
  }
});
