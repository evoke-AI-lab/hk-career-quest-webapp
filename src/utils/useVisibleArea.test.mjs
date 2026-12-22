// A browser gives the height of what can be seen in the px of the zoomed page: zoomed in twice, half as many.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { visibleArea } from './useVisibleArea.ts'

const PAGE = 844
const KEYBOARD = 424
const view = (seen, scale, offsetTop) => ({ height: seen / scale, scale, offsetTop })
const area = (...seen) => {
  const { top, height } = visibleArea(view(...seen), PAGE)
  return { top: Math.round(top), height: Math.round(height) }
}
const full = { top: 0, height: PAGE }
const aboveKeyboard = PAGE - KEYBOARD

test('the panel fills what the keyboard leaves of the screen, also on a zoomed page', () => {
  assert.deepEqual(area(PAGE, 1, 0), full)
  assert.deepEqual(area(aboveKeyboard, 1, 0), { top: 0, height: aboveKeyboard })
  assert.deepEqual(area(aboveKeyboard, 1, 120), { top: 120, height: aboveKeyboard })
  // The page is moved as far as it goes, so that the field at its end can be seen: the panel ends there too
  const zoomed = aboveKeyboard / 1.25
  assert.deepEqual(area(aboveKeyboard, 1.25, PAGE - zoomed), { top: PAGE - aboveKeyboard, height: aboveKeyboard })
})

test('without the keyboard the panel has its full height, however the page is zoomed and moved', () => {
  for (const scale of [1.15, 1.25, 2]) {
    for (const offsetTop of [0, 40, PAGE - PAGE / scale]) assert.deepEqual(area(PAGE, scale, offsetTop), full)
  }
})
