import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '../..')
const desktop = resolve(process.argv[2] ?? '../autumnmark', 'packages/desktop')
const require = createRequire(join(desktop, 'package.json'))
require('tsx/cjs')
const { launchWithMarkdown, getRendererErrors } = require('./test/e2e/helpers.ts')
const { expect } = require('@playwright/test')
const id = 'kuja-reverie'
const read = file => readFileSync(join(root, file))
const entry = JSON.parse(read('plugins.json')).plugins.find(item => item.id === id)
const manifest = JSON.parse(read(entry.manifest.path))
const userDataFiles = { 'theme-plugins/installed.json': JSON.stringify([entry]) }
for (const file of [entry.manifest, ...Object.values(manifest.files)]) {
  const data = read(file.path)
  assert.equal(data.length, file.bytes)
  assert.equal(createHash('sha256').update(data).digest('hex'), file.sha256)
  userDataFiles['theme-plugins/files/' + file.sha256] = data
}
const longTitle = '九蛇海贼团穿越无风带的航海日志与远方来信'
const sample = manifest.options.samples.zh
const fixture = sample.slice(0, sample.indexOf('###')) +
  sample.match(/^# .+$/gm).slice(1).join('\n\n') + '\n\n' + longTitle + '\n========\n'
const { page, app } = await launchWithMarkdown(fixture, {
  suppressErrorDialog: true,
  userDataFiles,
  preferences: {
    language: 'zh-CN',
    theme: id,
    followSystemTheme: false,
    themeMotion: 'full',
    themeMotionReduce: false,
    themeMotionPauseTyping: false,
    themeExperiences: [{ id, level: 'full' }]
  }
})
const errors = []
page.on('pageerror', error => errors.push(error.message))
const host = page.locator('.editor-wrapper').first()
const layer = name => page.frameLocator('iframe[data-plugin-layer="' + name + '"]')
const canvas = layer('interaction').locator('#pane')
const effect = name => layer('interaction').locator('canvas[data-effects~="' + name + '"]')
const seen = async name => {
  await expect(effect(name)).toBeAttached({ timeout: 2500 })
  console.log(name, 'ok')
}
const capture = async name => {
  if (process.env.KUJA_PREVIEWS) await page.screenshot({ path: join(process.env.KUJA_PREVIEWS, name + '.png') })
}
const send = (name, button = 0, buttons = 0) => host.evaluate((el, input) => {
  const b = el.getBoundingClientRect()
  const event = { clientX: b.x + b.width * 0.47, clientY: b.y + b.height * 0.64, pointerType: 'mouse', isPrimary: true, ...input }
  if (input.name === 'contextmenu') el.addEventListener(input.name, e => e.preventDefault(), { once: true })
  el.dispatchEvent(new window.PointerEvent(input.name, event))
}, { name, button, buttons })

try {
  const win = await app.browserWindow(page)
  await win.evaluate(window => {
    window.webContents.setBackgroundThrottling(false)
    window.setIgnoreMouseEvents(true)
    window.blur()
  })
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await expect(canvas).toBeAttached({ timeout: 16000 })
  for (const name of ['background', 'motion', 'interaction']) {
    await expect(layer(name).locator('html')).toHaveCSS('color-scheme', 'dark')
  }
  const headings = host.locator('.mu-container > h1')
  await expect(headings).toHaveCount(6)
  const covers = await headings.evaluateAll(nodes => Promise.all(nodes.map(async node => {
    const style = window.getComputedStyle(node, '::before')
    const image = new window.Image()
    image.src = style.backgroundImage.match(/data:image\/webp;base64,[a-zA-Z0-9+/=]+/)[0]
    await image.decode()
    return {
      slot: Number(style.getPropertyValue('--am-slot')),
      aspect: image.naturalWidth / image.naturalHeight,
      data: image.src.slice(-90),
      fits: node.scrollWidth <= node.clientWidth + 1
    }
  })))
  assert.deepEqual(covers.map(item => item.slot), [1, 2, 3, 4, 5, 1])
  assert(covers.every(item => item.aspect === 3 && item.fits))
  assert.equal(new Set(covers.map(item => item.data)).size, 5)
  await expect(effect('arrival').or(effect('departure'))).toHaveCount(0)
  await capture('editor')
  const paragraph = host.locator('.mu-container > p').first()
  const original = await paragraph.innerText()
  await paragraph.click()
  await page.keyboard.insertText('海风')
  await expect(paragraph).toContainText('海风')
  await page.keyboard.press('ControlOrMeta+z')
  await expect(paragraph).toHaveText(original)
  await send('pointerenter')
  await seen('arrival')
  await send('pointermove')
  await seen('hover')
  await send('pointerleave')
  await seen('departure')
  await send('click')
  await seen('click')
  await send('contextmenu', 2)
  await seen('context')
  await send('pointerdown', 1, 4)
  await send('pointercancel')
  await seen('middle')
  await send('pointerdown', 0, 1)
  await seen('charge')
  await send('pointerup')
  await send('click')
  await seen('release')
  await expect(effect('click')).toHaveCount(0)
  await expect(effect('charge')).toHaveCount(0)
  await send('pointerdown', 0, 1)
  await paragraph.evaluate(el => window.getSelection().selectAllChildren(el))
  await seen('selection')
  await send('pointerup')
  await send('click')
  await expect(effect('click')).toHaveCount(0)
  await paragraph.evaluate(() => window.getSelection().removeAllRanges())
  await send('click')
  await send('click')
  await send('click')
  await seen('combo')

  for (const spin of [1, -1]) {
    await host.evaluate((host, sign) => {
      const b = host.getBoundingClientRect()
      for (let i = 0; i <= 48; i++) {
        const a = sign * Math.PI * i / 24
        host.dispatchEvent(new window.PointerEvent('pointermove', {
          pointerType: 'mouse',
          isPrimary: true,
          clientX: b.left + b.width / 2 + Math.cos(a) * 90,
          clientY: b.top + b.height / 2 + Math.sin(a) * 90
        }))
      }
    }, spin)
    await seen(spin > 0 ? 'clockwise' : 'counterclockwise')
  }

  for (const [i, name] of ['throne', 'moon', 'rain', 'smash', 'dawn'].entries()) {
    const item = headings.nth(i)
    await item.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await expect.poll(() => item.evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0)
    await item.evaluate(el => {
      const r = el.getBoundingClientRect()
      el.dispatchEvent(new window.MouseEvent('click', {
        bubbles: true, detail: 1, clientX: r.x + r.width * 0.72, clientY: r.y + r.height * 0.5
      }))
    })
    await seen(name)
    if (process.env.KUJA_PREVIEWS) {
      await expect(effect(name)).toHaveCount(0)
      await capture('cover-' + (i + 1))
    }
  }
  const open = page.locator('.covers-trigger').first()
  await open.click()
  const menu = page.locator('.covers-menu:popover-open')
  await menu.locator('select').selectOption({ index: 1 })
  await menu.locator('button[data-cover="5"]').click()
  await expect(headings.first()).toHaveCSS('--am-slot', '5')
  await menu.locator('.effects-trigger').click()
  const dialog = layer('gallery').locator('dialog[open]')
  const buttons = dialog.locator('nav button')
  await expect(buttons).toHaveCount(25)
  const signatures = new Set()
  for (const button of await buttons.all()) {
    const key = await button.getAttribute('data-effect')
    await button.click()
    const replay = dialog.locator('canvas')
    await expect(replay).toHaveAttribute('data-response', key)
    await dialog.locator('input').evaluate((el, progress) => {
      el.value = progress
      el.dispatchEvent(new Event('input'))
    }, key === 'counterclockwise' ? '310' : '410')
    const signature = await replay.evaluate(el => {
      const pixels = el.getContext('2d').getImageData(0, 0, el.width, el.height).data
      let visible = 0
      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] > 145) visible++
      }
      return visible
    })
    assert(signature > 50, key + ' is empty')
    signatures.add(signature)
    if (['clockwise', 'counterclockwise', 'middle', 'release', 'context', 'throne'].includes(key)) await capture(key)
  }
  assert(signatures.size > 20)
  await dialog.locator('footer button').first().click()
  await expect(dialog.locator('footer button').last()).toHaveText('暂停')
  await dialog.locator('header button').click()
  await expect(page.locator('dialog.plugin-gallery[open]')).toHaveCount(0)
  const long = headings.last()
  await host.locator('.mu-container').first().evaluate(el => {
    el.style.setProperty('max-width', '330px', 'important')
  })
  await long.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(long).toHaveText(longTitle)
  const bounds = await long.evaluate(el => [el.clientWidth, el.scrollWidth])
  assert(bounds[0] <= 330 && bounds[1] <= bounds[0] + 1)
  await capture('narrow')
  assert.deepEqual(await getRendererErrors(app), [])
  assert.deepEqual(errors, [])
  console.log('Verified five illustrations, cover pinning, editing and 25 replays')
} finally {
  if (errors.length) console.error(errors)
  await app.close()
}
