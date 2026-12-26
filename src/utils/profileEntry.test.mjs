import assert from "node:assert/strict";
import { test } from "node:test";
import { entryView } from "./entry.ts";

test("only an explicit, valid profile link opens the name gallery, never during a quiz or report", () => {
  const view = (query, sample = false) => entryView(new URLSearchParams(query), sample);
  assert.equal(view("profile=AER&lang=en"), "profiles");
  assert.equal(view("profile=ear&lang=tc"), "profiles");
  for (const code of ["", "R", "AE", "ABC", "RIR", "RIES", "null", "constructor"]) {
    assert.equal(view("profile="+code), "cards");
  }
  assert.equal(view("view=quiz&profile=REA"),"quiz");
  assert.equal(view("profile=SEA",true),"quiz");
});
