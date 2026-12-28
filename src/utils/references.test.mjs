import test from "node:test";
import assert from "node:assert/strict";
import { libraryUrl, libraryTopic } from "./references.ts";
import { entryParams } from "./entry.ts";

test("a new research tab never inherits a quiz, report, search, fragment or character selection",()=>{
  for (const route of ["file:///app/quest.html","https://example.test/hk-career-quest-webapp/"]) {
    const original = new URL(route+"?lang=en&sample=test&profile=AES&practice=1&chapter=report&other=x#self-discovery");
    const url = libraryUrl(original,"tc","work");
    assert.equal(url.pathname,original.pathname);
    assert.deepEqual(Object.fromEntries(entryParams(url)),{view:"references",lang:"tc",topic:"work"});
    assert.equal(url.hash,"");
    assert.equal(original.hash,"#self-discovery");
    assert.equal(libraryTopic("work"),"work");
    assert.equal(libraryTopic("unknown"),"all");
    assert.equal(libraryTopic("constructor"),"all");
    assert.equal(libraryUrl(original,"en").search,"?view=references&lang=en");
  }
});
