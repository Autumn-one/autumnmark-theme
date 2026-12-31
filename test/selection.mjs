import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { transform } from 'esbuild'

const source = readFileSync('src/selectionClip.ts', 'utf8')
const { code } = await transform(source, { loader: 'ts', format: 'iife' })
const selected = {
  type: 'selection',
  value: { collapsed: false, rows: [[12, 45, 140, 18], [12.5, 20.5, 80, 16], [13, 20, 35, 19], [92, 20, 40, 18]] }
}
const caret = { type: 'selection', value: { collapsed: true, rows: [[32, 20, 0, 18]] } }

function mount(layer = 'interaction', selection = true) {
  const style = { clipPath: '' }
  const messages = []
  const events = {}
  const api = { layer, settings: { selection }, listen(fn) { events.message = fn } }
  runInNewContext(code, {
    window: { themePlugin: api, addEventListener(name, fn) { events[name] = fn } },
    document: { documentElement: { style } },
    innerWidth: 640, innerHeight: 360
  })
  api.listen(message => messages.push(message))
  return { style, events, messages }
}

const { style, events, messages } = mount()
events.message(selected)
assert.equal(messages[0], selected)
assert.equal(style.clipPath, 'path(evenodd, "M0 0H640V360H0ZM12 20H132V39H12ZM12 45H152V63H12Z")')
events.message(caret)
assert.equal(style.clipPath, '')
assert.equal(messages.at(-1), caret)

for (const type of ['scroll', 'resize', 'document']) {
  events.message(selected)
  const start = messages.length
  if (type === 'resize') events.resize()
  else events.message({ type })
  assert.equal(style.clipPath, '')
  assert.equal(messages[start].type, 'selection')
  assert.equal(messages[start].value.collapsed, true)
  if (type !== 'resize') assert.equal(messages.at(-1).type, type)
}

for (const test of [mount('interaction', false), mount('gallery'), mount('motion'), mount('background')]) {
  test.events.message(selected)
  assert.equal(test.style.clipPath, '')
  assert.deepEqual(test.messages, [selected])
}
