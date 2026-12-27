import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdtempSync, readFileSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const desktop = resolve(process.argv[2] ?? '../autumnmark', 'packages/desktop')
const require = createRequire(join(desktop, 'package.json'))
require('tsx/cjs')
const { launchElectron, waitForEditor, getRendererErrors } = require('./test/e2e/helpers.ts')
const { expect } = require('@playwright/test')
const release = JSON.parse(readFileSync(join(root, 'plugins.json'))).plugins.find(p => p.id === 'qingyi')
const manifest = JSON.parse(readFileSync(join(root, release.manifest.path)))
const userDataFiles = { 'theme-plugins/installed.json': JSON.stringify([release]) }
for (const file of [release.manifest, ...Object.values(manifest.files)]) {
  userDataFiles['theme-plugins/files/' + file.sha256] = readFileSync(join(root, file.path))
}

const extra = '\n\nA long title that wraps across several lines in a narrow editor without hiding the portrait\n==='
const folder = mkdtempSync(join(tmpdir(), 'am-qingyi-'))
const sample = join(folder, '清漪.md')
writeFileSync(sample, manifest.options.samples.zh + extra)
const { app, page } = await launchElectron([sample], {
  userDataFiles,
  extraArgs: ['--force-device-scale-factor=1'],
  suppressErrorDialog: true,
  preferences: {
    language: 'zh-CN',
    theme: release.id,
    followSystemTheme: false,
    themeMotion: 'full',
    themeMotionPauseTyping: false,
    themeMotionReduce: false,
    themeExperiences: [{ id: release.id, level: 'full' }]
  }
})
const errors = []
page.on('pageerror', error => errors.push(error.message))
const shot = async name => {
  if (!process.env.QINGYI_REVIEW) return
  const clip = await page.locator('.editor-wrapper').first().boundingBox({ timeout: 1500 }).catch(() => null)
  await page.screenshot({ path: join(process.env.QINGYI_REVIEW, name + '.png'), scale: 'css', clip: clip ?? undefined })
}
try {
  await waitForEditor(page, 60000)
  await page.bringToFront()
  const chooseSize = width => app.evaluate(({ BrowserWindow }, width) => {
    const win = BrowserWindow.getAllWindows().find(win => win.isVisible())
    win.unmaximize()
    win.setContentSize(width, 880)
  }, width)
  await chooseSize(1160)
  await app.evaluate(({ BrowserWindow }) => {
    const win = BrowserWindow.getAllWindows()[0]
    win.webContents.setBackgroundThrottling(false)
    win.setIgnoreMouseEvents(true)
    win.blur()
  })
  const frames = layer => 'iframe[data-plugin-layer="' + layer + '"][src^="am-theme://effects/qingyi/"]'
  const response = page.frameLocator(frames('interaction')).locator('canvas.theme-response')
  await expect(response).toBeAttached()
  const scheme = await response.evaluate(node => globalThis.getComputedStyle(node.ownerDocument.documentElement).colorScheme)
  assert.equal(scheme, 'dark')
  const expectCast = async kind => {
    const target = page.frameLocator(frames('interaction')).locator('canvas[data-response="' + kind + '"]')
    await expect(target).toBeAttached({ timeout: 3000 })
    console.log(kind, 'ok')
  }
  const headings = page.locator('.mu-container > h1')
  // The editor mounts only the first slice of a longer sample until the reader scrolls.
  const editor = page.locator('.editor-component')
  await editor.hover()
  await page.mouse.wheel(0, 1400)
  await expect(headings).toHaveCount(11)
  await page.mouse.wheel(0, -3000)
  await expect(editor).toHaveJSProperty('scrollTop', 0)
  await page.evaluate(() => globalThis.dispatchEvent(new globalThis.Event('focus')))
  await expect(headings.last()).toHaveCSS('--am-slot', '1')
  const covers = await headings.evaluateAll(els => els.map(el => {
    const style = globalThis.getComputedStyle(el)
    const before = globalThis.getComputedStyle(el, '::before')
    return {
      slot: Number(style.getPropertyValue('--am-slot')),
      width: el.clientWidth,
      artwork: parseFloat(before.width),
      picture: before.backgroundImage,
      overflow: el.scrollWidth - el.clientWidth
    }
  }))
  assert.deepEqual(covers.map(h => h.slot), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1])
  assert.equal(new Set(covers.map(h => h.picture)).size, 10)
  assert(covers.every(h => h.picture.includes('data:image/webp') && Math.abs(h.width - h.artwork) < 2 && h.overflow < 2))
  await page.waitForTimeout(1950)
  await shot('editor')
  const box = await page.locator(frames('interaction')).boundingBox()
  const x = Math.round(box.x + box.width / 2)
  const y = Math.round(box.y + box.height * 0.57)
  const mouse = page.mouse
  const boundary = name => page.locator('.editor-wrapper').evaluate((el, name) => {
    const box = el.getBoundingClientRect()
    const mouse = { pointerType: 'mouse', isPrimary: true, clientX: box.left, clientY: box.top + box.height / 2 }
    el.dispatchEvent(new globalThis.PointerEvent(name, mouse))
  }, name)
  await boundary('pointerleave')
  await expectCast('departure')
  await boundary('pointerenter')
  await expectCast('arrival')
  await mouse.move(x, y)
  await mouse.click(x, y)
  await expectCast('click')
  await page.locator('.editor-wrapper').dispatchEvent('contextmenu', { button: 2, clientX: x, clientY: y })
  await expectCast('context')
  await mouse.move(x, y)
  await mouse.down()
  await expectCast('charge')
  await page.waitForTimeout(640)
  await mouse.up()
  await expectCast('release')
  await page.waitForTimeout(140)
  await mouse.click(x, y, { button: 'middle' })
  await expectCast('middle')
  await page.keyboard.press('Escape')
  for (const spin of [1, -1]) {
    await page.waitForTimeout(440)
    const r = Math.min(115, box.width / 6, box.height / 6)
    await page.locator('.editor-component').evaluate((el, { x, y, r, spin }) => {
      for (let i = 0; i <= 40; i++) {
        const angle = spin * 2 * Math.PI * i / 40
        el.dispatchEvent(new globalThis.PointerEvent('pointermove', {
          bubbles: true,
          pointerType: 'mouse',
          isPrimary: true,
          clientX: x + r * Math.cos(angle),
          clientY: y + r * Math.sin(angle)
        }))
      }
    }, { x, y, r, spin })
    await expectCast(spin === 1 ? 'circle' : 'reverseCircle')
    await page.waitForTimeout(965)
    await shot(spin === 1 ? 'moon' : 'rewind')
  }
  await mouse.wheel(0, 200)
  await expectCast('wheel')
  await mouse.wheel(0, -600)
  await expect(editor).toHaveJSProperty('scrollTop', 0)
  await page.locator('.covers-trigger').first().evaluate(button => button.click())
  await expect(page.locator('.covers-menu .effects-trigger')).toBeVisible()
  const picker = page.locator('.covers-menu')
  await expect(picker.locator('[data-cover][aria-pressed="true"]')).toHaveCount(10)
  if (process.env.QINGYI_REVIEW) {
    await expect(response).not.toHaveAttribute('data-response', 'reverseCircle')
    await page.waitForTimeout(2200)
    await shot('covers')
  }
  await picker.locator('select').selectOption({ index: 1 })
  await picker.locator('[data-cover="10"]').click()
  await expect(headings.first()).toHaveCSS('--am-slot', '10')
  await expect(headings.nth(1)).toHaveCSS('--am-slot', '2')
  await picker.locator('footer button:not(.effects-trigger):not(.done)').click()
  await expect(headings.first()).toHaveCSS('--am-slot', '1')
  await page.locator('.covers-menu .effects-trigger').click()
  const gallery = page.frameLocator(frames('gallery'))
  const menu = gallery.locator('nav button')
  await expect(menu).toHaveCount(20)
  for (const [index, label] of [[0, 'circle'], [1, 'reverseCircle'], [2, 'gate'], [6, 'mantle']]) {
    await menu.nth(index).click()
    await expect(menu.nth(index)).toHaveAttribute('aria-pressed', 'true')
    const painted = () => gallery.locator('canvas').evaluate(canvas => {
      const { width, height } = canvas
      const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data
      let hits = 0
      for (let i = 3; i < pixels.length; i += 64) if (pixels[i] > 80) hits++
      return hits / (pixels.length / 64)
    })
    await expect.poll(painted, { message: label + ' did not paint', timeout: 12000 }).toBeGreaterThan(0.015)
    await page.waitForTimeout(index === 2 ? 860 : index === 6 ? 290 : 550)
    await shot(label)
  }
  await gallery.locator('header button').click()
  await expect(page.locator(frames('gallery'))).toHaveCount(0)
  if (process.env.QINGYI_REVIEW) {
    await mouse.move(5, 8)
    await page.waitForTimeout(1600)
    for (let slot = 6; slot <= 10; slot++) {
      const heading = headings.nth(slot - 1)
      await heading.evaluate(el => el.scrollIntoView({ block: 'center' }))
      await page.waitForTimeout(320)
      const clip = await heading.boundingBox()
      await page.screenshot({ path: join(process.env.QINGYI_REVIEW, 'heading-' + slot + '.png'), clip, scale: 'css' })
    }
  }
  await chooseSize(720)
  await headings.last().scrollIntoViewIfNeeded()
  await page.waitForTimeout(350)
  const overflow = await headings.last().evaluate(el => el.scrollWidth - el.clientWidth)
  assert(overflow < 2)
  await shot('narrow')
  const rendererErrors = await getRendererErrors(app)
  assert.deepEqual([...errors, ...rendererErrors], [])
  console.log('Qing Yi covers, gestures and gallery passed')
} catch (error) {
  console.error(error.message)
  await shot('failure')
  throw error
} finally {
  await app.close()
  unlinkSync(sample)
  rmdirSync(folder)
}
