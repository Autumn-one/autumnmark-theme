import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '../..')
const desktop = resolve(process.argv[2] ?? '../autumnmark', 'packages/desktop')
const require = createRequire(join(desktop, 'package.json'))
require('tsx/cjs')
const { launchWithMarkdown, getRendererErrors, isolateGestureInput } = require('./test/e2e/helpers.ts')
const { mockStargazer, stargazerEnv } = require('./test/e2e/stargazer.ts')
const { expect } = require('@playwright/test')
const id = 'xianni-zhou-yi'
const read = file => readFileSync(join(root, file))
const entry = JSON.parse(read('plugins.json')).plugins.find(item => item.id === id)
const manifest = JSON.parse(read(entry.manifest.path))
const source = JSON.parse(read('collection/' + id + '/plugin.json'))
for (const [key, path] of Object.entries(source.assetOverrides)) {
  assert.equal(manifest.files[key].path, 'collection/' + id + '/' + path)
}
assert.deepEqual(entry.preview, manifest.files['preview.png'])
const userDataFiles = { 'theme-plugins/installed.json': JSON.stringify([entry]) }
for (const file of [entry.manifest, ...Object.values(manifest.files)]) {
  const data = read(file.path)
  assert.equal(createHash('sha256').update(data).digest('hex'), file.sha256)
  userDataFiles['theme-plugins/files/' + file.sha256] = data
}
const { app, page } = await launchWithMarkdown(manifest.options.samples.zh, {
  suppressErrorDialog: true, userDataFiles, env: stargazerEnv,
  preferences: {
    language: 'zh-CN', theme: 'light', followSystemTheme: false, themeMotion: 'full',
    themeMotionReduce: false, themeMotionPauseTyping: false, themeExperiences: [{ id, level: 'full' }]
  }
})
try {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await mockStargazer(app, page)
  const update = await page.evaluate(theme => window.electron.ipcRenderer.invoke('mt::preferences::update', { theme }), id)
  assert.equal(update.status, 'persisted')
  await isolateGestureInput(app, page)
  const host = page.locator('.editor-wrapper').first()
  const interaction = host.frameLocator('iframe[data-plugin-layer="interaction"]')
  await expect(interaction.locator('#pane')).toBeAttached({ timeout: 30000 })
  const scheme = await page.locator('html').evaluate(el => getComputedStyle(el).colorScheme)
  assert.equal(scheme, 'dark')
  for (const layer of ['interaction', 'motion', 'background']) {
    const frame = host.frameLocator('iframe[data-plugin-layer="' + layer + '"]')
    await expect(frame.locator('html')).toHaveCSS('color-scheme', scheme)
  }
  const headings = host.locator('.mu-container > h1')
  await expect(headings).toHaveCount(5)
  const covers = await headings.evaluateAll(async items => Promise.all(items.map(async item => {
    const css = getComputedStyle(item, '::before')
    const image = new Image()
    image.src = css.backgroundImage.match(/data:image\/webp;base64,[a-zA-Z0-9+/=]+/)[0]
    await image.decode()
    return [Number(css.getPropertyValue('--am-slot')), image.naturalWidth / image.naturalHeight, image.src.slice(-80)]
  })))
  assert.deepEqual(covers.map(row => row[0]), [1, 2, 3, 4, 5])
  assert(covers.every(row => row[1] === 3))
  assert.equal(new Set(covers.map(row => row[2])).size, 5)
  const capture = async name => {
    if (process.env.RAIN_SWORD_PREVIEWS) {
      await page.screenshot({ path: join(process.env.RAIN_SWORD_PREVIEWS, name + '.png') })
    }
  }
  await expect(interaction.locator('canvas[data-response="arrival"]')).toHaveCount(0)
  await capture('editor')
  const paragraph = host.locator('.mu-container > p').first()
  const original = await paragraph.innerText()
  await paragraph.click()
  await page.keyboard.insertText('落雨')
  await expect(paragraph).toContainText('落雨')
  await page.keyboard.press('ControlOrMeta+z')
  await expect(paragraph).toHaveText(original)
  const send = async (name, button = 0, buttons = 0) => host.evaluate((el, { name, button, buttons }) => {
    const rect = el.getBoundingClientRect()
    const opts = { clientX: rect.x + rect.width / 2, clientY: rect.y + rect.height * .68,
      button, buttons, bubbles: true, pointerType: 'mouse', isPrimary: true }
    if (name === 'contextmenu') el.addEventListener(name, event => event.preventDefault(), { once: true })
    el.dispatchEvent(new PointerEvent(name, opts))
  }, { name, button, buttons })
  const canvas = name => interaction.locator('canvas[data-response="' + name + '"]').first()
  const check = async name => {
    await expect(canvas(name)).toBeAttached({ timeout: 3000 })
    console.log(name, 'ok')
  }
  // The native blur can arrive after the simulated focus while the editor processes undo.
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await send('pointerenter')
  await check('arrival')
  await send('pointermove')
  await check('hover')
  await send('pointerleave')
  await check('departure')
  await send('click')
  await check('click')
  await send('contextmenu', 2)
  await check('context')
  await send('pointerdown', 1, 4)
  await send('pointerup', 1)
  await check('middle')
  await send('pointerdown', 0, 1)
  await check('charge')
  await send('pointerup')
  await send('click')
  await check('release')
  await expect(canvas('charge')).toHaveCount(0)

  for (const direction of [1, -1]) {
    const kind = direction === 1 ? 'clockwise' : 'counterclockwise'
    await host.evaluate((el, spin) => {
      const box = el.getBoundingClientRect()
      for (let i = 0; i <= 48; i++) {
        const angle = spin * i * Math.PI / 24
        el.dispatchEvent(new PointerEvent('pointermove', {
          bubbles: true, pointerType: 'mouse', isPrimary: true,
          clientX: box.x + box.width / 2 + 93 * Math.cos(angle),
          clientY: box.y + box.height / 2 + 93 * Math.sin(angle)
        }))
      }
    }, direction)
    const loop = interaction.locator('canvas[data-direction="' + kind + '"]')
    await expect(loop).toBeAttached()
    await expect.poll(() => loop.evaluate(c => {
      const pixels = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
      let count = 0
      for (let i = 3; i < pixels.length; i += 16) {
        if (pixels[i] > 40) count++
      }
      return count
    })).toBeGreaterThan(100)
    console.log(kind, 'ok')
  }
  await page.locator('.covers-trigger').first().click()
  await page.locator('.covers-menu .effects-trigger').click()
  const dialog = page.frameLocator('iframe[data-plugin-layer="gallery"]').locator('dialog[open]')
  await expect(dialog.locator('nav button')).toHaveCount(19)
  for (const kind of ['clockwise', 'counterclockwise', 'release', 'middle']) {
    await dialog.locator('button[data-effect="' + kind + '"]').click()
    await expect(dialog.locator('canvas')).toHaveAttribute('data-response', kind)
    if (process.env.RAIN_SWORD_PREVIEWS) {
      await page.waitForTimeout(kind === 'counterclockwise' ? 1750 : 610)
      await dialog.locator('footer button').nth(1).click()
      await capture(kind)
    }
  }
  await dialog.locator('footer button').last().click()
  await expect(page.locator('dialog.plugin-gallery[open]')).toHaveCount(0)
  assert.deepEqual(await getRendererErrors(app), [])
  assert.deepEqual(errors, [])
  console.log('Verified five chapter covers, gestures and effect gallery')
} finally {
  await app.close()
}
