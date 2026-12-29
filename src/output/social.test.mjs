import test from 'node:test'
import assert from 'node:assert/strict'
import {profiles} from '../engine/interestNames.ts'
import {formats,shareContent,duration,fps} from './social.ts'

test('post, square and story exports have stable sizes and whole video frames',()=>{
  assert.deepEqual(Object.values(formats).map(f=>[f.width,f.height]),[[1080,1350],[1080,1080],[1080,1920]])
  assert.ok(fps>=24 && duration>=4 && Number.isInteger(duration*fps))
})

test('all 120 bilingual shares retain the ordered Holland code and 50/30/20 art, without a private payload',()=>{
  for(const lang of ['tc','en']){
    const quotes=new Set()
    for(const item of profiles){
      const message=shareContent({...item,answers:'PRIVATE',extra:'NOT FOR SHARING'},lang,'standard','result')
      assert.equal(message.code,item.code)
      assert.equal(message.title,item.title[lang])
      assert.ok(message.caption.includes(item.code)&&message.caption.includes(message.title))
      assert.equal(message.letters.map(l=>l.letter).join(''),item.code)
      assert.deepEqual(message.letters.map(l=>l.percent),[50,30,20])
      assert.ok(message.letters.every(l=>l.name.length>1))
      assert.doesNotMatch(JSON.stringify(message),/PRIVATE|NOT FOR SHARING|https?:|@|\d+%/)
      quotes.add(message.quote)
    }
    assert.equal(quotes.size,120)
  }
})

test('samples, gallery entries, provisional and selected ties remain labelled on the artwork and in the caption',()=>{
  for(const lang of ['tc','en']){
    const labels=new Set()
    for(const context of ['sample','gallery','result']){
      for(const kind of ['standard','provisional','chosen','chosen-provisional']){
        const item=shareContent(profiles[0],lang,kind,context)
        assert.ok(item.badge && item.caption.includes(item.badge))
        labels.add(item.badge)
      }
    }
    assert.equal(labels.size,9)
  }
})
