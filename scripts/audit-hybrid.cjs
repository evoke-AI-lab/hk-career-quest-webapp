// Run with Node 24. No browser, network requests, student data or external packages.
// Exhaustive only for strong A/B choices with all six warm-ups neutral.
'use strict'
const assert = require('node:assert/strict')
const {warmUps, roundRobin, newScenes} = require('../src/engine/choiceBank.ts')
const {followUps, scaleAnswer, choiceProfile} = require('../src/engine/choiceScoring.ts')
const {createDefaultQuizInput, analyzeStudent} = require('../src/engine/aiEngine.ts')
const careers = require('../src/data/careers_oss.json')

const areas = 'RIASEC'
const neutral = Object.fromEntries(warmUps.map(q=>[q.id,2]))
function binaryPaths() {
  let paths = 0, threshold = 0, ranked = 0, pending = 0, probability = 0
  const exposure = newScenes.map(()=>0)
  for(let mask=0; mask<2**15; mask++) {
    const input = {riasecAnswers:neutral, pairs:{}}
    let left = 0
    const net = Array(6).fill(0)
    roundRobin.forEach((scene,i)=>{
      const sign = mask & (1<<i) ? -1 : 1
      if(sign>0) left++
      input.pairs[scene.id] = scaleAnswer(scene,false,sign>0 ? 0 : 4)
      net[areas.indexOf(scene.a.area)] += sign
      net[areas.indexOf(scene.b.area)] -= sign
    })
    const route=followUps(input)
    const indices=route.map(q=>newScenes.indexOf(q))
    indices.forEach(i=>exposure[i]++)
    assert.equal(new Set(route.slice(0,3).flatMap(q=>[q.a.area,q.b.area])).size,6)
    for(let bits=0;bits<2**route.length;bits++) {
      paths++
      let reversals=0
      const sums=net.slice()
      route.forEach((scene,j)=>{
        const initial=input.pairs[roundRobin[indices[j]].id]
        const pick=bits & (1<<j) ? scene.b.area : scene.a.area
        input.pairs[scene.id]={pick,strength:2}
        if(pick!==initial.pick) {
          // An opposite full-strength response cancels the first contrast.
          sums[areas.indexOf(pick)]++
          sums[areas.indexOf(initial.pick)]--
          reversals++
        }
      })
      const p=choiceProfile(input)
      // All 15 pairs contribute unit energy. Expanding the squared
      // residual on the complete graph gives G = sum(net_i^2)/90.
      const numerator=sums.reduce((a,x)=>a+x*x,0)
      const eligible=left>=2 && left<=13 && reversals<2
      assert(Math.abs(p.evidence.agreement - numerator/90)<1e-12)
      assert.equal(p.evidence.reversals,reversals)
      assert.equal(p.signal>0, eligible && numerator>=54)
      if(eligible && numerator===54) threshold++
      if(p.signal>0) {
        // With neutral warm-ups each net step is eight displayed points.
        // An unresolved tie affecting the top three pauses a ranking.
        const order=sums.slice().sort((a,b)=>b-a)
        if (order.slice(0,3).some((v,i)=>v===order[i+1])) {
          pending++
          continue
        }
        ranked++
        // A particular route can have 8, 16 or 32 continuations.
        probability+=2**(-15-route.length)
      }
    }
  }
  assert(threshold>0)
  assert(Math.max(...exposure)/Math.min(...exposure)<1.1, 'file order biased follow-up exposure')
  return {paths,threshold,ranked,pending,probability,exposure}
}

function randomResponses(seed,n=20000) {
  let state=seed
  function draw() {
    state=(Math.imul(1664525,state)+1013904223)>>>0
    return Math.floor(5*state/2**32)
  }
  const high=[]
  let pending=0
  for(let i=0;i<n;i++) {
    const input=createDefaultQuizInput()
    for(const w of warmUps) input.riasecAnswers[w.id]=draw()
    for(const group of [roundRobin, null]) {
      for(const s of group ?? followUps(input)) input.pairs[s.id]=scaleAnswer(s,false,draw())
    }
    if(!choiceProfile(input).evidence.reason) {
      const result=analyzeStudent(careers,input)
      if(result.archetype.options.length>1) {
        assert(!result.showMatches)
        assert(result.allScored.every(m=>!m.totalPct))
        const resolved=analyzeStudent(careers,input,result.archetype.options[0])
        assert(resolved.showMatches)
        assert.deepEqual(resolved.studentRiasec,result.studentRiasec)
        pending++
        continue
      }
      assert(result.showMatches)
      high.push(result.allScored[0].totalPct)
    }
  }
  return {seed,n,ranked:high.length,pending,atLeast70:high.filter(n=>n>=70).length,
    atLeast80:high.filter(n=>n>=80).length,maximum:Math.max(...high)}
}

// Cross-check every selectable style and skill combination against integer
// arithmetic. The published ratings have two decimal places.
function optionalContexts() {
  const {skillAreas} = require('../src/engine/pathways.ts')
  const input={...createDefaultQuizInput(),form:'adult',riasecAnswers:neutral}
  const answer=s=>{input.pairs[s.id]={pick:areas.indexOf(s.a.area)<areas.indexOf(s.b.area)?s.a.area:s.b.area,strength:2}}
  roundRobin.forEach(answer)
  followUps(input).forEach(answer)
  const fields=['handsDigital','soloPeople','structCreative','fastAcademic']
  let workStyle=0,skills=0
  const combinations=fields.reduce(acc=>acc.flatMap(a=>[15,50,85].map(v=>a.concat(v))),[[]])
  for(const values of combinations) {
    const sliders=Object.fromEntries(fields.map((field,i)=>[field,values[i]]))
    const {allScored}=analyzeStudent(careers,{...input,sliders})
    for(const {card,breakdown} of allScored) {
      const deltas=card.style.flatMap((v,i)=>v===null||values[i]===50?[]:
        [Math.abs(Math.round(100*v)-100-4*values[i])])
      const n=deltas.length
      const expected=n?Math.round((400*n-deltas.reduce((a,b)=>a+b))/(4*n)):null
      assert.equal(breakdown.styleNlpPct,expected,'work style '+values.join('/')+' card '+card.id)
      workStyle++
    }
  }
  for(let mask=0;mask<2**skillAreas.length;mask++) {
    const selected=skillAreas.filter((_,i)=>(mask>>i)&1)
    if(selected.length>3)continue
    const skillFocus=selected.map(area=>area.id)
    const {allScored}=analyzeStudent(careers,{...input,skillFocus})
    for(const {card,breakdown} of allScored) {
      const table=[...card.skills,...card.tskills]
      const scores=selected.map(a=>Math.max(0,...table.filter(s=>a.skills.includes(s.name))
        .map(s=>Math.round(100*s.score)))).filter(Boolean)
      const n=scores.length
      const expected=n?Math.round((scores.reduce((a,b)=>a+b)-100*n)/(4*n)):null
      assert.equal(breakdown.skillPct,expected,'skills '+skillFocus.join('/')+' card '+card.id)
      skills++
    }
  }
  assert.equal(workStyle,81*923)
  assert.equal(skills,176*923)
  return {workStyle,skills}
}


// Optional longer test. For every strict order of the six areas, soften
// one of 15 core choices. All other choices retain their original order.
function stability() {
  const permutations=s=>s.length===1?[s]:[...s].flatMap(a=>permutations(s.replace(a,'')).map(t=>a+t))
  let edits=0, largestChange=0, reversed=0
  for (const order of permutations(areas)) {
    const make=(soften,reverse=false)=>{
      const input={...createDefaultQuizInput(),riasecAnswers:neutral}
      function ask(q,i){
        const aPreferred=order.indexOf(q.a.area)<order.indexOf(q.b.area)
        const pick=aPreferred !== (reverse && q.revisit) ? q.a.area : q.b.area
        input.pairs[q.id]={pick,strength:!q.revisit && i===soften?1:2}
      }
      roundRobin.forEach(ask)
      followUps(input).forEach(ask)
      return input
    }
    const initial=analyzeStudent(careers,make(-1))
    assert.equal(initial.archetype.topCode,order.slice(0,3))
    assert.equal(choiceProfile(make(-1,true)).evidence.reason,'mixed')
    reversed++
    for (let i=0;i<roundRobin.length;i++) {
      const now=analyzeStudent(careers,make(i))
      assert.equal(now.archetype.topCode,initial.archetype.topCode)
      assert.equal(now.allScored[0].card.id,initial.allScored[0].card.id)
      largestChange=Math.max(largestChange,Math.abs(now.allScored[0].totalPct-initial.allScored[0].totalPct))
      edits++
    }
  }
  return {edits,largestChange,reversed}
}


const optional=optionalContexts()
const binary=binaryPaths()
const random=[20261226,365808,923017].map(seed=>randomResponses(seed))
const edits=process.argv.includes('--stability')?stability():undefined
console.log(JSON.stringify({binary,random,optional,edits},null,2))
