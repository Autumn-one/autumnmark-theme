import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const require = createRequire(
  resolve(process.argv[2] ?? '../autumnmark', 'packages/desktop/package.json')
)
require('tsx/cjs')
const { launchWithMarkdown } = require('./test/e2e/helpers.ts')
const { expect } = require('@playwright/test')
const entry = JSON.parse(readFileSync(join(root, 'plugins.json'))).plugins.find(
  (plugin) => plugin.id === 'xianni-sun-tai'
)
const manifest = JSON.parse(readFileSync(join(root, entry.manifest.path)))
const originalFiles = JSON.parse(
  readFileSync(join(root, 'plugins', entry.id, '1/manifest.json'))
).files
for (const key of [
  'preview.png',
  'assets/themes/xianni-sun-tai.webp',
  'themeCovers/art/xianni-sun-tai-4.webp',
  'themeCovers/art/xianni-sun-tai-5.webp'
]) {
  const original = originalFiles[key]
  const bytes = readFileSync(join(root, original.path))
  assert.equal(createHash('sha256').update(bytes).digest('hex'), original.sha256, original.path)
  assert.notEqual(manifest.files[key].sha256, original.sha256, key)
}
const files = { 'theme-plugins/installed.json': JSON.stringify([entry]) }
for (const { path, sha256 } of [entry.manifest, ...Object.values(manifest.files)]) {
  files['theme-plugins/files/' + sha256] = readFileSync(join(root, path))
}

const source =
  '# 孙泰\n\n雨之仙界\n\n# 本命魂血\n\n# 第四魂\n\n# 雷之意境\n\n# 落月村\n\n# 再入仙界'
const { app, page } = await launchWithMarkdown(source, {
  userDataFiles: files,
  extraArgs: [
    '--disable-backgrounding-occluded-windows',
    '--disable-renderer-backgrounding',
    '--disable-gpu'
  ],
  suppressErrorDialog: true,
  preferences: {
    language: 'zh-CN',
    theme: entry.id,
    followSystemTheme: false,
    themeMotion: 'full',
    themeMotionReduce: false,
    themeMotionPauseTyping: false
  }
})
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
const layer = (name) => page.frameLocator('iframe[data-plugin-layer="' + name + '"]')
const effect = (name) => layer('interaction').locator('canvas[data-response="' + name + '"]')
const paper = page.locator('.editor-wrapper').first()
const pen = page.locator('.mu-container p').first()

try {
  await page.bringToFront()
  const win = await app.browserWindow(page)
  await win.evaluate((editor) => {
    editor.setIgnoreMouseEvents(true)
    editor.webContents.setBackgroundThrottling(false)
    editor.blur()
  })
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await expect(layer('interaction').locator('#pane')).toBeAttached({ timeout: 15000 })
  await expect(layer('motion').locator('.theme-motion-scene')).toBeAttached()
  for (const name of ['interaction', 'motion', 'background']) {
    await expect(layer(name).locator('html')).toHaveCSS('color-scheme', 'dark')
  }
  const headings = page.locator('.mu-container > h1')
  await expect(headings).toHaveCount(6)
  await expect(headings.nth(4)).toHaveCSS('--am-slot', '5')
  const pictures = await headings.evaluateAll((nodes) =>
    nodes.map((node) => {
      const bg = getComputedStyle(node, '::before').backgroundImage
      return [
        getComputedStyle(node).getPropertyValue('--am-slot'),
        bg.includes('data:image/webp'),
        bg.length
      ]
    })
  )
  assert.deepEqual(
    pictures.map(([slot]) => slot),
    ['1', '2', '3', '4', '5', '1']
  )
  assert(pictures.every(([, valid]) => valid))
  assert.equal(new Set(pictures.map(([, , length]) => length)).size, 5)
  assert.deepEqual(pictures[0], pictures[5])
  console.log('Verified five illustrated headings and rotation')
  const original = await page.locator('.mu-container').first().textContent()

  async function pointer(name, button = 0) {
    await pen.evaluate(
      (el, { name, button }) => {
        const { left, top } = el.getBoundingClientRect()
        const init = {
          clientX: left + 80,
          clientY: top + 4,
          bubbles: true,
          button,
          buttons: name === 'pointerdown' ? (button === 1 ? 4 : 1) : 0,
          pointerType: 'mouse',
          isPrimary: true
        }
        const Event = name.startsWith('pointer') ? PointerEvent : MouseEvent
        el.dispatchEvent(new Event(name, init))
      },
      { name, button }
    )
  }
  await pointer('click')
  await expect(effect('click')).toBeAttached()
  await pointer('contextmenu', 2)
  await expect(effect('context')).toBeAttached()
  await pointer('pointerdown', 0)
  await expect(effect('charge')).toBeAttached()
  await pointer('pointerup', 0)
  await pointer('click')
  await expect(effect('release')).toBeAttached()
  await pointer('pointerdown', 1)
  await pointer('pointerup', 1)
  await expect(effect('middle')).toBeAttached()
  console.log('Verified click, right-click, charge, release and middle-click')

  await expect(effect('middle')).toHaveCount(0)
  for (const edge of ['leave', 'enter']) {
    await paper.evaluate(
      (el, edge) =>
        el.dispatchEvent(new PointerEvent('pointer' + edge, { pointerType: 'mouse', buttons: 0 })),
      edge
    )
    await expect(effect(edge === 'leave' ? 'departure' : 'arrival')).toBeAttached()
  }
  for (const direction of [1, -1]) {
    await pen.evaluate((el, direction) => {
      const { x, y, width } = el.getBoundingClientRect()
      for (let i = 0; i <= 64; i++) {
        const angle = (direction * i * Math.PI) / 32
        el.dispatchEvent(
          new PointerEvent('pointermove', {
            clientX: x + width / 2 + 96 * Math.cos(angle),
            clientY: y + 88 * Math.sin(angle),
            bubbles: true,
            pointerType: 'mouse',
            isPrimary: true
          })
        )
      }
    }, direction)
    const cast = effect(direction === 1 ? 'clockwise' : 'counterclockwise')
    await expect(cast).toBeAttached()
    await expect
      .poll(() =>
        cast.evaluate((canvas) => {
          const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
          return data.some((v, i) => i % 4 === 3 && v > 40)
        })
      )
      .toBe(true)
    console.log(
      direction === 1 ? 'Clockwise formation painted' : 'Counterclockwise formation painted'
    )
  }
  assert.equal(await page.locator('.mu-container').first().textContent(), original)
  await page.locator('.covers-trigger').first().click()
  await expect(page.locator('.covers-list [data-cover]')).toHaveCount(5)
  await page.locator('.covers-menu .effects-trigger').click()
  const gallery = layer('gallery')
  await expect(gallery.locator('dialog[open] nav button')).toHaveCount(19)
  await expect(gallery.locator('button[data-effect="clockwise"]')).toHaveAttribute(
    'aria-pressed',
    'true'
  )
  await gallery.locator('button[data-effect="counterclockwise"]').click()
  await expect(gallery.locator('button[aria-pressed="true"]')).toHaveAttribute(
    'data-effect',
    'counterclockwise'
  )
  assert.deepEqual(errors, [])
  console.log('Verified Sun Tai cover rotation, mouse events, both formations and the gallery')
} catch (error) {
  console.error(error)
  throw error
} finally {
  await app.close()
}
