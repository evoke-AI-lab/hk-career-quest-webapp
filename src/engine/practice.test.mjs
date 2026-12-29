import {test} from "node:test"
import assert from "node:assert/strict"
import {areas} from "./interestAreas.ts"
import {practiceSources, sourceList} from "./practiceSources.ts"
import {articles} from "./practiceArticles.ts"
import {references} from "./references.copy.ts"
import {interestName} from "./interestNames.ts"
import {handbook} from "./handbook.ts"

test("handbook chapters point to the same sources and stories in both languages",()=>{
  const map=lang=>handbook(lang).chapters.map(c=>{
    assert.ok(c.blocks.length>=4)
    assert.ok(c.sources.every(id=>sourceList.some(s=>s.id===id)))
    assert.ok(c.related.every(slug=>articles.some(a=>a.slug===slug)))
    return [c.id,c.related,c.sources,c.blocks.map(b=>b.kind)]
  })
  const chapters=map("tc")
  assert.deepEqual(chapters,map("en"))
  assert.deepEqual(chapters.map(c=>c[0]),["interests","hexagon","code","score","jobs","choices"])
  assert.deepEqual(new Set(chapters.flatMap(c=>c[1])),new Set(articles.map(a=>a.slug)))
})

test("new practice readings extend the library without renumbering the report bibliography",()=>{
  assert.equal(references.length,20)
  assert.ok(practiceSources.length>=6)
  assert.deepEqual(sourceList.slice(0,20), references)
  assert.equal(new Set(sourceList.map(x=>x.id)).size,sourceList.length)
  assert.equal(new Set(sourceList.map(x=>x.url)).size,sourceList.length)
  for(const source of practiceSources){
    assert.equal(new URL(source.url).protocol,"https:")
    assert.ok(articles.some(a=>a.sources.includes(source.id)))
    for(const lang of ["tc","en"]) for(const piece of ["question","finding","use","limit"])
      assert.ok(source[piece][lang].length>9,source.id+piece)
  }
})
test("all guide areas and articles offer actionable questions and identifiable research in both languages",()=>{
  assert.deepEqual(Object.keys(areas),[..."RIASEC"])
  assert.equal(new Set(articles.map(a=>a.slug)).size,articles.length)
  assert.ok(articles.length>=6)
  for(const a of articles){
    assert.match(a.slug,/^[a-z-]+$/)
    assert.ok(interestName(a.code))
    assert.ok(a.sources.length>=2 && a.sources.every(id=>sourceList.find(s=>s.id===id)))
    for(const lang of ["tc","en"]){
      const text=a[lang]
      assert.equal(text.sections.length,3)
      assert.match(text.question,/[？?]$/)
      assert.ok(text.sections.every(([title,body])=>title.length>2&&body.length>=40))
      assert.ok(text.evidence.length>16 && text.practice.length>22)
      assert.ok(Object.values(areas).every(x=>x[lang].tryIt.length>10))
    }
  }
})
