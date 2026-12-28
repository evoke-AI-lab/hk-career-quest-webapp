import test from "node:test";
import assert from "node:assert/strict";
import { lines, balancedLines } from "./lines.ts";

const measure=s=>s.length;

test("a short last line in an exercise is rebalanced without losing punctuation or adding a row",()=>{
  for(const [phrase,width] of [
    ["Would you show the next part of the interview or move on?",53],
    ["重奏同一句，請後排指出哪一刻看清楚。",16],
  ]) {
    const original=lines(phrase,width,measure);
    const balanced=balancedLines(phrase,width,measure);
    assert.equal(balanced.length,original.length);
    assert.equal(balanced.join("").replaceAll(" ",""),phrase.replaceAll(" ",""));
    assert.ok(balanced.every(row=>row.length<=width&&row.length>=6));
    assert.ok(balanced.at(-1).length>original.at(-1).length);
  }
});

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
