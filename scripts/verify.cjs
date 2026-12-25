// Runs with stock Node.js. No installed dependencies, network or credentials required.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { createHash } = require('node:crypto')
const { cards, meta } = require('../src/data/careers_oss.json')
const cartoons = require('../src/data/cartoonKeys.json')
const alternates = require('../src/data/alternateArt.json')
const resources = require('../public/education/downloads.json')
assert.deepEqual(resources, require('../src/data/downloads.json'))
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file))
const hashSet = new Set()
const cartoonSet = new Set(cartoons)

assert.equal(read('public/education/LICENSE.txt').toString(), read('LICENSE').toString())
assert.equal(read('public/education/DATA_LICENSE.md').toString(), read('DATA_LICENSE.md').toString().replaceAll('(LICENSE)', '(LICENSE.txt)').replaceAll('(public/education/', '('))
assert.equal(read('public/education/THIRD_PARTY_NOTICES.txt').toString(), read('THIRD_PARTY_NOTICES.txt').toString())
assert.equal(cards.length, 923)
assert.equal(meta.card_count, cards.length)
assert.equal(new Set(cards.map(c => c.slug)).size, cards.length)
assert.equal(cartoons.length, 903)
assert.equal(cartoonSet.size, cartoons.length)
const checkWebP = file => {
  const image = read(file)
  assert.equal(image.toString('ascii', 0, 4), 'RIFF', file)
  assert.equal(image.toString('ascii', 8, 12), 'WEBP', file)
  assert.equal(image.readUInt32LE(4) + 8, image.length, file)
  return createHash('sha256').update(image).digest('hex')
}
for (const [index, card] of cards.entries()) {
  const key = card.art_key || card.slug
  assert.equal(card.id, index + 1, key)
  assert.match(key, /^[\w-]+$/)
  for (const field of ['title_en', 'title_tc', 'hook_en', 'hook_tc']) {
    assert.ok(card[field]?.trim(), key + ' missing ' + field)
  }
  assert.match(card.riasec_top3, /^[RIASEC]{3}$/)
  assert.equal(new Set(card.riasec_top3).size, 3, key)
  const hash = checkWebP('public/cards/' + key + '.webp')
  assert.ok(!hashSet.has(hash), 'Duplicate artwork for ' + key)
  hashSet.add(hash)
}
for (const key of cartoons) assert.ok(cards.some(c => c.art_key === key), key)
for (const key of alternates) checkWebP('public/cards/alternate/' + key + '.webp')
for (const [file, bytes] of Object.entries(resources)) {
  assert.equal(read('public/education/' + file).length, bytes, file)
}
assert.match(read('src/engine/miniIp.ts').toString(), /MINI_IP_ITEMS: QuizSpark\[\] = \[\];/)
console.log('Verified ' + cards.length + ' bilingual cards, ' + hashSet.size +
  ' distinct primary images, ' + alternates.length + ' alternate images and ' +
  Object.keys(resources).length + ' classroom downloads.')
