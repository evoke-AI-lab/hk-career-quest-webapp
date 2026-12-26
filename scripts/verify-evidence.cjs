// Fast, offline checks for the published card data and both source downloads.
// The independent source-file audit is in scripts/evidence.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { cards, meta } = require("../src/data/careers_oss.json");
const hk = require("../src/data/hk.json");
const files = require("./evidence/source-files.json");
const dir = path.join(__dirname, "../public/education");

// The downloadable workbook is an edition of the two CSVs, not a live data feed.
const { createHash } = require("node:crypto");
for (const [file, checksum] of Object.entries(require("./evidence/reference-edition.json"))) {
  const digest = createHash("sha256").update(fs.readFileSync(path.join(dir, file))).digest("hex");
  assert.equal(digest, checksum, `Check the reference workbook against ${file} before releasing this edition`);
}

function readLedger(lang) {
  const csv = fs.readFileSync(path.join(dir, `HKHC-sources-${lang}.csv`), "utf8");
  // One physical line per record in these files. Protect literal commas and escaped quotes.
  assert.equal(csv[0], "\uFEFF");
  const lines = csv.slice(1).trimEnd().split(/\r?\n/).map((line) => {
    const fields = [];
    const regex = /(?:^|,)(?:"((?:""|[^"])*)"|([^",]*))(?=,|$)/gy;
    let match;
    do {
      match = regex.exec(line);
      assert.ok(match?.[0].length, "Malformed CSV");
      const val = match[2] ?? match[1].replaceAll('""','"');
      assert.doesNotMatch(val.trim(), /^(?:[+=@]|-(?!\d+(?:\.\d+)?$))/);
      if (val.startsWith("http")) assert.equal(new URL(val).protocol, "https:");
      fields.push(val);
    } while (regex.lastIndex < line.length);
    return fields;
  });
  const header = lines.shift();
  assert.equal(new Set(header).size, header.length);
  assert.equal(lines.length, cards.length);
  for (const line of lines) assert.equal(line.length, header.length, line[0]);
  return lines;
}

function checkGroup(group) {
  const change = (oldValue, newValue) => Math.round((newValue / oldValue - 1) * 1000) / 10;
  assert.equal(group.change, change(group.previous, group.amount));
  assert.equal(group.employmentChange, change(group.previousK, group.employedK));
  assert.ok(group.hours > 0 && group.hours <= 168);
  if (group.range) {
    const [q1,q2,q3] = hk.ranges[group.range].quartiles;
    assert.ok(0 < q1 && q1 <= q2 && q2 <= q3);
  }
}
for (const group of [...Object.values(hk.groups), hk.overall]) checkGroup(group);
for (const row of hk.ugc) assert.equal(row.monthly, Math.round(row.annualK * 10 / 12) * 100);
for (const row of Object.values(hk.examples)) {
  assert.ok(hk.surveys[row.sector]?.reportTc && row.staff > 0);
  if (row.band) {
    assert.ok(row.staff >= 20 && row.band.share > 0 && row.band.share <= 100);
    assert.ok(row.band.pdfPage && row.band.pdfPageTc);
    if (row.band.direct) assert.ok(row.band.direct >= 20 && row.band.direct <= row.staff);
  }
  if (row.vacancies === null) {
    assert.equal(row.rate, undefined);
  } else {
    const digits = (row.rate.split(".")[1] || "").length;
    const scale = 10 ** digits;
    const rate = (100 * row.vacancies * scale) / (row.base + row.vacancies);
    assert.equal(Number(row.rate), Math.round(rate) / scale);
  }
}

const ledgers = { en:readLedger("en"), tc:readLedger("tc") };
const archives = new Set(Object.values(files).map(file => file.url));
const keys = [..."RIASEC"];
assert.equal(new Set(cards.map(c=>c.soc)).size, cards.length);
for (const [i,c] of cards.entries()) {
  const h = c.hk;
  const family = hk.family[h.family], group = hk.groups[family?.group];
  const salary = hk.monthly[h.monthly], daily = hk.daily[h.daily], ad = hk.posts[h.post];
  const job = hk.examples[h.survey], band = job?.band, survey = hk.surveys[job?.sector];
  const population = hk.counts[h.count], place = hk.workplaces[h.workplace];
  assert.equal(c.urls.onet, "https://www.onetonline.org/link/summary/" + c.soc);
  assert.deepEqual(Object.keys(c.riasec), keys);
  assert.deepEqual([...c.riasec_top3].map(k=>c.riasec[k]), Object.values(c.riasec).sort((a,b)=>b-a).slice(0,3));
  assert.equal(new Set(c.tasks.map(t=>t.id)).size, 3);
  assert.equal(c.tasks.length, 3);
  for (const key of ["salary","salary_hkd","hk_salary","growth","qf","shortage","ai_risk","rarity"]) {
    assert.ok(!(key in c), `${key} reintroduced on ${c.slug}`);
  }
  for (const [key,value] of Object.entries({family, monthly:salary, daily, post:ad, survey:job, count:population, workplace:place})) {
    assert.equal(!!value, !!h[key], `Unknown ${key} for ${c.id}`);
  }
  assert.ok(!(daily && salary));
  assert.ok(h.guides?.length || h.area || h.dictionary || h.edb || h.esls ||
    job || ad || daily || salary || population || h.rank, `No local reading or role reference on ${c.id}`);
  if (!group) {
    assert.ok(!h.family && !salary && !daily && !ad && !job && !population && !place && !h.rank);
    assert.ok(h.guides?.length, "Supply local context for an overseas role");
  } else {
    assert.equal(family.group, "123459678"[Number(h.family[0])-1]);
  }
  if (ad) {
    assert.ok(archives.has(ad.archiveEn) && archives.has(ad.archiveTc));
    assert.ok(ad.date <= meta.checked && ad.amount > 0);
  }
  for (const [l, rows] of Object.entries(ledgers)) {
    const r = rows[i], cap = l === "en" ? "En" : "Tc";
    const check = (col, ...expected) => {
      for (const [j,val] of expected.entries()) assert.equal(typeof val === "number" && r[col+j] !== "" ? Number(r[col+j]) : r[col+j], val ?? "", `${l} card ${c.id}, CSV col ${col+j}`);
    };
    check(0, "HKHC " + String(c.id).padStart(3,"0"), c.title_en, c.title_tc, c.soc, c.onet_title, c.urls.onet,
      c.riasec_top3,...keys.map(k=>c.riasec[k]));
    check(15,h.family,family?.[l]);
    check(18,family?.group,group?.[l],group?.amount,group?.previous,group?.change,group?.hours,group?.employedK,group?.previousK,group?.employmentChange);
    const table = id => `https://www.censtatd.gov.hk/${l}/web_table.html?id=${id}`;
    check(27,...["210-06317A","210-06312A","210-06308A"].map(t=>group && table(t)));
    check(31,...(hk.ranges[group?.range]?.quartiles ?? ["","",""]));
    check(35,h.monthly ?? h.daily,(daily || salary)?.[l]);
    check(38, salary ? "2026-06" : daily ? "2026-09" : "",salary?.amount,daily?.amount,
      salary ? table("220-19013") : daily ? table("220-20001") : "");
    check(42,h.post,ad?.date,ad?.[l],ad?.["dept"+cap],ad?.amount,ad?.["archive"+cap],population?.[l]);
    check(50,population?.count,h.count);
    check(57,h.survey,survey?.[l],job?.["sub"+cap],survey?.date,job?.[l],job?.staff,job?.vacancies,band?.low,band?.high,band?.share);
    check(68, survey && survey.report+(band ? "#page="+band.pdfPage : ""));
    check(70, meta.checked,c["hook_"+l],...c.tasks.flatMap((task,j)=>[c["quests_"+l][j],task.id]));
    check(80,place?.[l]);
    check(85,place?.people,place && (place.vacancies ?? (l==="en" ? "Withheld" : "保密")),place && table(place.table));
    check(90,salary?.hours,salary?.days,band && (band.unit==="day" ? l==="en" ? "day" : "日薪" : l==="en" ? "month" : "月薪"),
      band && (band.direct ?? job.staff));
    check(99,job?.other,job?.base,job?.rate,survey && survey.reportTc+(band ? "#page="+band.pdfPageTc : ""));
    check(112, hk.profiles[h.edb]?.[l], hk.profiles[h.dictionary]?.[l],
      h.dictionary && `https://occupation-dictionary.vtc.edu.hk/${l==="tc"?"tc/":""}occupation/${h.dictionary}`);
    assert.equal(!!h.area, !!hk.areas[h.area]);
    check(127, hk.areas[h.area]?.[l], h.area && `https://www.hkqf.gov.hk/${h.area}/${l}/scs`);
    const specialist = hk.specialists[h.specialist];
    assert.equal(!!h.specialist, !!specialist);
    if (specialist) {
      check(129,specialist.board,specialist[l],specialist.year+"-12-31",specialist.count,specialist["url"+cap]);
      assert.equal(h.count,specialist.board === "MCHK" ? "DOCTORS" : "DENTIST");
      assert.ok(archives.has(specialist["url"+cap].split("#")[0]));
    } else check(129, ...Array(5).fill(""));
    const rank = hk.ranks[h.rank];
    assert.equal(!!h.rank, !!rank);
    if (rank) {
      check(115,rank[l],rank.scale,...rank.points,...rank.amounts,"2026-04-01");
      assert.ok(r[125].endsWith("#page="+rank.page) && archives.has(r[126]));
    } else check(115, ...Array(12).fill(""));
    for (let j=0;j<2;j++) {
      const note = hk.guides[h.guides?.[j]];
      check(106+3*j,note?.[l],note?.["note"+cap],note?.["url"+cap]);
    }
  }
}

const total = f => cards.filter(c=>f(c.hk)).length;
console.log(`Verified ${cards.length} card records and both CSV files. ${total(h=>h.family)} HK comparisons, ${total(h=>h.monthly || h.daily || h.post || h.rank || hk.examples[h.survey]?.band)} with a named pay reference, ${total(h=>!h.family)} without a local group.`);
