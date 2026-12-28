import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzeStudent, createDefaultQuizInput, RIASEC_KEYS } from "./aiEngine.ts";
import { roundRobin, warmUps } from "./choiceBank.ts";
import { followUps } from "./choiceScoring.ts";
import { series, interestName, profiles, describeInterests, charactersFor } from "./interestNames.ts";

const codes = RIASEC_KEYS.flatMap(a => RIASEC_KEYS.flatMap(b => RIASEC_KEYS.map(c => a+b+c)))
  .filter(code => new Set(code).size === 3);
const rank = (order, pct) => [...order].map((key, i) => ({key, pct: pct[i]}));

test("15 shared surnames preserve all 120 original names and illustrations across 30 categories", () => {
  assert.equal(series.length, 15);
  assert.deepEqual(profiles.map(p => p.code).sort(), [...codes].sort());
  for (const lang of ["en","tc"]) {
    assert.equal(new Set(series.map(f => f.noun[lang])).size, 15);
    assert.equal(new Set(profiles.map(p => p.title[lang])).size, 120);
    assert.equal(new Set(profiles.map(p => p.question[lang])).size, 120);
    for (const f of series) {
      const members = profiles.filter(p => p.series === f);
      assert.equal(members.length, 8);
      for (const p of members) {
        assert.ok(p.title[lang].endsWith(f.noun[lang]));
        assert.ok(p.title[lang] !== f.noun[lang]);
        assert.match(p.title.tc, /^[\p{Script=Han}]{4}[家者]$/u, p.code);
        assert.ok(p.title.en.length <= 26, p.code);
        assert.ok(p.category.tagline[lang].length && p.summary[lang].length && p.question[lang].length);
        assert.equal(interestName(p.code), p);
        assert.deepEqual([...p.code.slice(0,2)].sort(), [...f.key].sort());
        assert.doesNotMatch(p.summary.tc+p.question.tc, /嘅|冇|唔|畀|咗|睇|啲|喺|諗|咁|佢/);
      }
    }
  }
  for (const key of ["","RA","RRA","ACEI","XYZ","__proto__","toString"]) assert.equal(interestName(key), undefined);
  assert.deepEqual(interestName("RCI").title, { tc: "現實策略家", en: "Practical Strategist" });
  assert.equal(interestName("AER").title.tc, "創意先行者");
  assert.equal(interestName("EAR").title.tc, "實幹先行者");
  assert.equal(interestName("AER").category.tagline.tc, "我有新構思，一起試吧！");
  assert.notEqual(interestName("AER").summary.tc,interestName("EAR").summary.tc);
});

test("a ranked third can sit below the midpoint, but a tied third cannot decide a name", () => {
  const clear = describeInterests(rank("AERSIC",[90,70,49,41,33,17]),false);
  assert.equal(clear.topCode, "AER");
  assert.equal(clear.title_tc, "創意先行者");
  const third = describeInterests(rank("AERSIC",[90,70,49,49,25,17]),false);
  assert.equal(third.title_tc,"創意推動者");
  assert.deepEqual([...third.options].sort(),["AER","AES"]);
  const first = describeInterests(rank("EARISC",[85,85,60,35,20,15]),false);
  assert.deepEqual([...first.options].sort(),["AER","EAR"]);
  assert.equal(first.title_tc, "先行者");
  const second = describeInterests(rank("RISACE",[85,65,65,35,30,20]),false);
  assert.deepEqual([...second.options].sort(),["RIS","RSI"]);
  assert.equal(second.tagline, undefined);
  const flat = describeInterests(rank("RIASEC",Array(6).fill(50)),true);
  assert.deepEqual(flat.options,[]);
  assert.equal(flat.topCode,"");
  assert.equal(flat.tagline,undefined);
});

test("the portrait group keeps all small ties equal, and leaves large ties for the picker", () => {
  for (const [scores, count] of [
    [[90,70,49,49,25,17], 2],
    [[90,70,49,49,49,17], 3],
    [[90,70,49,49,49,49], 4],
    [[90,90,90,49,25,17], 6],
    [[90,90,90,90,25,17], 24],
  ]) {
    const profile = describeInterests(rank("AERSIC", scores), false);
    assert.equal(profile.options.length, count);
    assert.deepEqual(charactersFor(profile).map(p => p.code), count <= 6 ? profile.options : []);
  }
  const flat = describeInterests(rank("AERSIC",Array(6).fill(50)),true);
  assert.deepEqual(charactersFor(flat), []);
});

function answer(order) {
  const input = createDefaultQuizInput();
  warmUps.forEach(q => {input.riasecAnswers[q.id] = 2;});
  const pick = q => {input.pairs[q.id] = {pick: order.indexOf(q.a.area)<order.indexOf(q.b.area) ? q.a.area : q.b.area, strength:2};};
  roundRobin.forEach(pick);
  followUps(input).forEach(pick);
  return input;
}
test("all 120 clear hybrid patterns carry the same top three from scoring to both report languages", () => {
  for (const code of codes) {
    const order = code + RIASEC_KEYS.filter(k => !code.includes(k)).join("");
    const result = analyzeStudent({cards:[],electives:[]}, answer(order));
    assert.equal(result.archetype.topCode,code);
    assert.deepEqual(result.archetype.options,[code]);
    assert.deepEqual(charactersFor(result.archetype),[interestName(code)]);
    assert.equal(result.archetype.title_tc,interestName(code).title.tc);
    assert.equal(result.archetype.title_en,interestName(code).title.en);
    assert.equal(result.archetype.tagline, interestName(code).category.tagline);
    assert.equal(result.traitBreakdown.length,6);
  }
});

test("the same character name and top three never replace the other three interests in career matching", () => {
  const scores = order => {
    const result = analyzeStudent(dataset, answer(order));
    assert.equal(result.archetype.title_tc, "創意先行者");
    assert.equal(result.archetype.topCode, "AER");
    assert.equal(result.allScored.length,923);
    return result.allScored.map(m => [m.card.id, m.breakdown.riasecPct, m.totalPct]);
  };
  const dataset = JSON.parse(readFileSync(new URL("../data/careers_oss.json",import.meta.url)));
  assert.notDeepEqual(scores("AERISC"),scores("AERCSI"));
});

test("names avoid doubled words", () => {
  for (const p of profiles) {
    const modifier = p.title.tc.slice(0,-p.series.noun.tc.length);
    assert.ok(![...modifier].some(c=>p.series.noun.tc.includes(c)),p.title.tc);
  }
});

test("each ordered profile has its own bilingual paper character in the approved artwork order", () => {
  const sheet = [
    "ASR ECA SIA RAI IAS CRE ACI RIE EAI SRA",
    "IEA CIA ERC AIS REA SEA IRC CSA RSE AEC",
    "RIA RIS RIC REI RES REC RSI RSA RSC RAS",
    "RAE RAC RCI RCA RCS RCE ISR ISA ISE ISC",
    "IRA IRS IRE IAR IAE IAC ICR ICA ICS ICE",
    "IER IES IEC AER AEI AES AIR AIE AIC ASI",
    "ASE ASC ARI ARS ARE ARC ACR ACS ACE SIR",
    "SIE SIC SER SEI SEC SAR SAI SAE SAC SRI",
    "SRE SRC SCR SCI SCA SCE EAR EAS EAC ESR",
    "ESI ESA ESC ERI ERA ERS EIR EIA EIS EIC",
    "ECR ECI ECS CIR CIS CIE CSR CSI CSE CRI",
    "CRA CRS CAR CAI CAS CAE CER CEI CEA CES",
  ].join(" ").split(" ");
  assert.deepEqual([...sheet].sort(), [...codes].sort());
  const files = new Set();
  for (const [i, code] of sheet.entries()) {
    const p = interestName(code);
    const id = String(i + 1).padStart(2, "0");
    assert.equal(p.character, id, code);
    assert.ok(p.motif.en.trim() && p.motif.tc.trim(), code);
    const image = readFileSync(new URL("../../public/characters/" + id + ".webp", import.meta.url));
    assert.equal(image.toString("ascii", 0, 4), "RIFF");
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
    files.add(image.toString("base64"));
  }
  assert.equal(files.size, 120);
});
