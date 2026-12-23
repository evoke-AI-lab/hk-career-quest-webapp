import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pack, unpack } from './columns.ts'

const back = (values) => unpack(JSON.parse(JSON.stringify(pack(values))))
const same = (values) => assert.equal(JSON.stringify(back(values)), JSON.stringify(values))

test('every kind of value comes back as it was, in the same order', () => {
  same([])
  same([1, 2.35, -4, 0, 6.08])
  same(['醫生', 'Doctor', '', 'Doctor', '“a”\n'])
  same([null, 'a', null, 'a', 1, true])
  same([{ name: 'a', score: 1.5 }, { name: 'b', score: null }, { name: 'a', score: 1.5 }])
  same([[1, 2], [3, 4], [5, 6]])
  same([['a', 'b'], [], ['c'], ['a', 'b', 'c']])
  same([[], [], []])
  same([[{ n: 'x', hot: true }], [{ n: 'y', hot: false }, { n: 'x', hot: true }]])
  same([{ a: 1 }, { b: 1 }, { a: 1, b: 2 }, { b: 2, a: 1 }, {}])
  same([{}, {}, {}])
  same([{ a: 'x', b: 'x' }, { a: 'y', b: 'z' }, { a: 'w', b: 'w' }, { a: 'v', b: 'v' }])
  same([{ a: 'x', b: 'x' }, { a: 'y', b: null }, { a: 'w', b: 'w' }])
  same([{ deep: { list: [[1], [2, 3]] } }, { deep: { list: [] } }])
})

test('a value that is repeated is written once', () => {
  const pay = { group: 'Professionals', median: 47600 }
  const text = JSON.stringify(pack(Array.from({ length: 100 }, () => pay)))
  assert.equal(text.split('Professionals').length - 1, 1)
})
