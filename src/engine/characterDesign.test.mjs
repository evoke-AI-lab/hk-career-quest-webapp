import { test } from "node:test";
import assert from "node:assert/strict";
import { profiles } from "./interestNames.ts";
import { readFileSync } from "node:fs";

test("each paper costume uses its ordered HK colours, preserving skin, hair, shadows and alpha", async () => {
  const { costume, paintPaper } = await import("./characterDesign.ts");
  const css = readFileSync(new URL("../components/hkacmgm.css", import.meta.url), "utf8");
  assert.equal(profiles.length, 120);
  for (const {code} of profiles) {
    const parts = costume(code);
    assert.deepEqual(parts.map(p=>p.letter), Array.from(code));
    assert.deepEqual(parts.map(p=>p.percent), [50,30,20]);
    for (const {letter, colour} of parts) {
      assert.ok(css.includes("--hk-"+letter.toLowerCase()+": "+colour+";"), code);
    }
    const data = new Uint8ClampedArray(20 * 20 * 4);
    for (let i=0; i<370; i++) data.set([93,45,180,255], i*4);
    data.set([255,199,155,255, 41,34,34,255, 248,245,240,255, 255,50,40,0],370*4);
    const neutral = data.slice(370*4);
    const counts = paintPaper(data,20,code);
    assert.deepEqual(counts,[185,111,74],code);
    assert.deepEqual(data.slice(370*4),neutral);
    assert.equal(new Set(Array.from({length:370},(_,i)=>data.slice(i*4,i*4+3).join())).size,3);
  }
});

test("all 120 characters have distinct bilingual interest combinations and reflection questions", async () => {
  const { characterInsights } = await import("./characterInsights.ts");
  for (const lang of ["en","tc"]) {
    for (const field of ["interest","focus","question"]) {
      const values=profiles.map(p=>{
        const value=characterInsights(p.code,lang)[field];
        if (field!=="focus") return value;
        assert.equal(value.map(row=>row[0]).join(""),p.code);
        return value.join(" ");
      });
      assert.equal(new Set(values).size,120);
      assert.ok(values.every(v=>v.length>=(lang==="tc"?9:20) && v.trim()===v));
      if (field==="question") assert.ok(values.every(v=>v.endsWith(lang==="tc"?"？":"?")));
    }
  }
});

test("all 120 codes allocate each visible paper pixel once, even for an odd shape", async () => {
  const { costume, paintPaper } = await import("./characterDesign.ts");
  for (const {code} of profiles) {
    const data = new Uint8ClampedArray(17 * 17 * 4);
    for (let i=0; i<277; i++) data.set([244,50,24,255],i*4);
    const shares=paintPaper(data,17,code);
    const pixels=Array.from({length:277},(_,i)=>Array.from(data.slice(i*4,i*4+3)).join());
    for (const [i,{percent,colour}] of costume(code).entries()) {
      const ink=colour.slice(1).match(/../g).map(ch=>parseInt(ch,16)).join();
      assert.equal(pixels.filter(p=>p===ink).length,shares[i],code);
      assert.ok(Math.abs(shares[i]-277*percent/100)<1,code);
    }
    assert.ok(data.slice(277*4).every(x=>x===0));
  }
});

test("every character has its own bilingual strengths, cautions, career trial and four KSAO practices", async () => {
  const { playbooks } = await import("./characterPlaybooks.copy.ts");
  assert.deepEqual(Object.keys(playbooks).sort(),profiles.map(p=>p.code).sort());
  for (const lang of ["tc","en"]) {
    const unique = Array.from({length:8},()=>new Set());
    for (const {code} of profiles) {
      const { title, strength, caution, planning, practice } = playbooks[code][lang];
      assert.equal(practice.length,4);
      [title,strength,caution,planning,...practice].forEach((s,i)=>{
        assert.match(s,lang==="tc"?/[一-龥]/:/^[^一-龥]+$/,code);
        assert.ok(s.length>=5 && s.trim()===s,code);
        assert.ok(!unique[i].has(s),code+" repeats "+s);
        unique[i].add(s);
      });
    }
  }
});

test("each character has transferable development advice and invites a career decision", async () => {
  const {playbooks}=await import("./characterPlaybooks.copy.ts");
  const {characterReading}=await import("./characterInsights.ts");
  for (const lang of ["tc","en"]) {
    const tc=lang==="tc";
    for (const {code} of profiles) {
      const book=playbooks[code][lang];
      const fields=[book.strength,book.caution,book.planning,...book.practice];
      assert.match(book.planning,tc?/？$/:/\?$/,code);
      assert.doesNotMatch(fields.join(" "),/你天生|你就是|你一定|你總是|你適合|你屬於|you are (?:an? |naturally)|you always|your personality/i);
      for (const line of fields) assert.ok(line.length<=(tc?56:119),code+" "+line);
      for (const line of book.practice) assert.ok(line.length<=(tc?41:90),code+" "+line);
      assert.equal(characterReading(code,lang).parts[2].key,code[2]);
    }
    const aes=playbooks.AES[lang];
    const all=[aes.title,aes.strength,aes.caution,aes.planning,...aes.practice].join(" ");
    assert.match(all,/創作|creat/i);
    assert.match(all,/參與|particip|involv|inclu|join|voice/i);
    assert.doesNotMatch(all,/放映|義工|絲帶|film night|screening|volunteer|ribbon/i);
    assert.match(playbooks.RSC[lang].practice.join(" "),/支援|跟進|support|follow/i);
  }
});
