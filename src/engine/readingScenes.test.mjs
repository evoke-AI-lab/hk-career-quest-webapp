import assert from "node:assert/strict"
import { test } from "node:test"
import { readFileSync } from "node:fs"
import { handbook } from "./handbook.ts"
import { sourceList } from "./practiceSources.ts"
import { articles } from "./practiceArticles.ts"
import { combinations } from "./interestNames.copy.ts"
import { concertScenes } from "./concertScenes.ts"
import { articleScenes, chapterScenes, sourceScenes, libraryScene, guideScenes } from "./readingScenes.ts"

test("illustrations match stable research IDs, blog authors’ chosen characters and all six concert roles",()=>{
  assert.deepEqual(Object.keys(sourceScenes).sort(),sourceList.map(x=>x.id).sort())
  assert.deepEqual(Object.keys(articleScenes).sort(),articles.map(x=>x.slug).sort())
  for(const a of articles) assert.equal(articleScenes[a.slug].code,a.code)
  assert.deepEqual(Object.keys(chapterScenes),handbook("en").chapters.map(ch=>ch.id))
  for (const lang of ["tc","en"]){
    const teasers=sourceList.map(s=>sourceScenes[s.id].intro[lang])
    assert.ok(teasers.every(s=>s.length>=15))
    assert.equal(new Set(teasers).size,sourceList.length)
  }
  assert.deepEqual(Object.keys(concertScenes),[..."RIASEC"])
  for(const [letter,entry] of Object.entries(concertScenes)) assert.equal(entry.code[0],letter)
})

test("every scene has distinct local artwork, a recognised character and descriptions in both languages",()=>{
  const list=[...Object.values(sourceScenes),...Object.values(concertScenes),...Object.values(articleScenes),...Object.values(guideScenes),libraryScene]
  const files=new Set()
  const images=new Set()
  for (const scene of list) {
    assert.ok(combinations.some(item=>item.code===scene.code),scene.code)
    assert.match(scene.id,/^[a-z0-9-]+$/)
    assert.match(scene.tc,/[一-龥]/u)
    assert.ok(scene.en.split(" ").length>=6)
    const data=readFileSync(new URL("../../public/reading/"+scene.id+".webp",import.meta.url))
    assert.equal(data.toString("ascii",8,12),"WEBP")
    assert.ok(data.byteLength>8000 && data.byteLength<250000,scene.id)
    files.add(scene.id)
    images.add(data.toString("base64"))
  }
  assert.equal(files.size,list.length)
  assert.equal(images.size,list.length)
})
