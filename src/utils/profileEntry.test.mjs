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

test("home clears deep links, keeps the language, and never puts answers in the URL", async () => {
  const { homeUrl, entryParams } = await import("./entry.ts");
  for (const base of ["https://example.org/hk-career-quest-webapp/", "file:///example/index.html"]) {
    for (const query of ["sample=applied&chapter=profile", "profile=AER", "view=quiz&practice=1&stage=adult", "hk=72", "cards=1,2"]) {
      const url = new URL(base + "?" + query + "&lang=tc&from=school");
      const next = homeUrl(url, "en");
      const params = entryParams(next);
      assert.equal(entryView(params, params.has("sample")), "cards");
      assert.equal(params.get("lang"), "en");
      assert.equal(params.get("from"), "school");
      for (const key of ["hk","sample","chapter","profile","cards","view","stage","practice"]) assert.equal(params.has(key), false);
      assert.equal(next.pathname, url.pathname);
      if (url.protocol === "file:") assert.equal(url.search, next.search);
      else assert.equal(next.hash, "");
    }
  }
});

test("guide, collection and individual profiles work on the portal and in the offline folder", async () => {
  const { guideUrl, entryParams } = await import("./entry.ts");
  assert.equal(entryView(new URLSearchParams("view=characters"), false), "characters");
  assert.equal(entryView(new URLSearchParams("view=riasec"), false), "riasec");
  for (const base of ["https://example.org/hk-career-quest-webapp/", "file:///example/index.html"]) {
    const current = new URL(base + "?sample=applied&chapter=profile&lang=tc");
    for (const view of ["riasec","characters","profiles"]) {
      const url = guideUrl(current, "en", view, view === "profiles" ? "SIR" : undefined);
      const params = entryParams(url);
      assert.equal(entryView(params, params.has("sample")), view);
      assert.equal(params.get("profile"), view === "profiles" ? "SIR" : null);
      assert.equal(params.get("lang"),"en");
      assert.equal(params.has("chapter"), false);
      if (url.protocol === "file:") assert.equal(url.search, current.search);
    }
  }
});
