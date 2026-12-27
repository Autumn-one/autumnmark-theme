import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'

const desktop = resolve(process.argv[2] ?? '../autumnmark', 'packages/desktop/package.json')
const { chromium } = createRequire(desktop)('playwright')
const read = file => readFileSync(resolve(import.meta.dirname, '..', file))
const entry = JSON.parse(read('plugins.json')).plugins.find(item => item.id === 'xianni-yao-bingyun')
const { files, options } = JSON.parse(read(entry.manifest.path))
const crest = 'assets/themes/yao-bingyun/crest.webp'
const media = { [crest]: 'data:image/webp;base64,' + read(files[crest].path).toString('base64') }
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN, timeout: 120000 })
try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 700 } })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  assert.equal(options.cover.slots.length, 5)
  const covers = Object.keys(files).filter(name => name.endsWith('.webp') && name !== crest)
  assert.equal(new Set(covers.map(name => files[name].sha256)).size, 5)
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
  await page.evaluate(media => {
    const settings = { level: 'full', click: true, charge: true, middle: true, circle: true, wheel: true,
      hover: true, flick: true, arrival: true, departure: true }
    window.themePlugin = { media, layer: 'interaction', settings,
      listen: fn => { window.dispatch = fn }, send: () => {} }
    window.fire = (name, other = {}) => window.dispatch({ type: 'event', value: {
      x: 512, y: 350, name, active: true, button: 0, buttons: 0, device: 'mouse', ...other
    } })
  }, media)
  await page.addScriptTag({ content: read(files['main.js'].path).toString() })
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme), 'dark')
  const fire = (name, other) => page.evaluate(([name, other]) => window.fire(name, other), [name, other])
  async function visible(name, time, spin) {
    await page.clock.fastForward(time)
    const painted = await page.evaluate(({ name, spin }) => {
      const canvas = document.querySelector('canvas[data-response="' + name + '"]')
      if (!canvas || (spin && canvas.dataset.spin !== spin)) return false
      const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
      return pixels.some((value, i) => i % 4 === 3 && value > 70)
    }, { name, spin })
    assert(painted, spin ?? name)
  }

  await fire('pointerenter')
  await fire('pointermove', { x: 20 })
  await fire('pointermove', { x: 320 })
  await visible('arrival', 180)
  await visible('flick', 30)
  await fire('pointerleave')
  await visible('departure', 240)
  await page.clock.fastForward(2000)
  await fire('pointermove')
  await fire('pointermove', { x: 550 })
  await visible('hover', 40)
  await fire('pointerdown', { buttons: 1 })
  await fire('pointerup')
  await fire('click')
  await visible('click', 200)
  await fire('pointerdown', { buttons: 1 })
  await fire('pointerup')
  await fire('click', { detail: 2 })
  await fire('dblclick', { detail: 2 })
  await visible('double', 270)
  await fire('contextmenu', { button: 2 })
  await visible('context', 300)
  await fire('pointerdown', { buttons: 1 })
  await page.clock.fastForward(430)
  await visible('charge', 610)
  await fire('pointerup')
  await fire('click')
  await visible('release', 310)
  await fire('pointerdown', { button: 1, buttons: 4 })
  await fire('pointercancel')
  await visible('middle', 720)
  await page.clock.fastForward(2500)
  for (const direction of [1, -1]) {
    await page.evaluate(sign => {
      for (let i = 0; i <= 48; i++) {
        const theta = sign * Math.PI * i / 24
        window.fire('pointermove', { x: 512 + 110 * Math.cos(theta), y: 350 + 110 * Math.sin(theta) })
      }
    }, direction)
    await visible('circle', 920, direction > 0 ? 'clockwise' : 'counterclockwise')
  }
  for (const dy of [120, -120]) {
    await fire('wheel', { dy })
    await page.evaluate(() => window.dispatch({ type: 'scroll' }))
    await visible('wheel', 140)
  }
  await page.evaluate(() => window.dispatch({ type: 'document', value: { previous: true, slot: 2 } }))
  await visible('departure', 340)
  await visible('arrival', 800)
  await page.evaluate(() => window.dispatch({ type: 'active', value: 'hidden' }))
  assert.equal(await page.locator('canvas').count(), 0)
  assert.deepEqual(errors, [])
  console.log(entry.id, 'covers, gestures and document transitions verified')
} finally {
  await browser.close()
}
