import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const desktop = resolve(process.argv[2] ?? '../autumnmark', 'packages/desktop')
const require = createRequire(join(desktop, 'package.json'))
require('tsx/cjs')
const { clickMenuById, launchWithMarkdown } = require('./test/e2e/helpers.ts')
const { expect } = require('@playwright/test')
const read = path => readFileSync(join(root, path), 'utf8')
const entry = JSON.parse(read('plugins.json')).plugins.find(plugin => plugin.id === 'young-hao')
const manifest = JSON.parse(read(entry.manifest.path))
const { app, page } = await launchWithMarkdown(manifest.options.samples.zh, {
  preferences: {
    language: 'zh-CN',
    theme: 'light',
    followSystemTheme: false,
    themeMotion: 'full',
    themeMotionReduce: false,
    themeMotionPauseTyping: false
  }
})
page.setDefaultTimeout(45000)
const errors = []
page.on('pageerror', error => errors.push(error.message))

async function localCatalog () {
  const files = [entry.manifest, ...Object.values(manifest.files)]
  const paths = Object.fromEntries(files.map(file => [file.path, join(root, file.path)]))
  await app.evaluate(({ net }, { entry, paths }) => {
    const fetch = net.fetch.bind(net)
    const fs = process.getBuiltinModule('fs')
    net.fetch = async (url, options) => {
      const path = String(url).split('/autumnmark-theme/main/')[1]
      if (!path) return fetch(url, options)
      if (path === 'plugins.json') return Response.json({ version: 1, plugins: [entry] })
      if (path === 'catalog.json') return Response.json({ version: 1, themes: [] })
      return paths[path] ? new Response(fs.readFileSync(paths[path])) : new Response(null, { status: 404 })
    }
  }, { entry, paths })
}

async function checkCovers (headings) {
  await expect(headings).toHaveCount(5)
  await expect(headings.last()).toHaveCSS('--am-slot', '5')
  const distinct = await headings.evaluateAll(nodes => {
    const pictures = nodes.map(node => globalThis.getComputedStyle(node, '::before').backgroundImage)
    return new Set(pictures.filter(picture => picture.includes('data:image/webp'))).size
  })
  assert.equal(distinct, 5)
}

try {
  if (!process.argv.includes('--live')) await localCatalog()
  await page.bringToFront()
  const picker = page.locator('.theme-picker')
  await clickMenuById(app, 'previewThemes')
  await picker.locator('.theme-sources button').last().click()
  await picker.getByRole('searchbox').fill('小石昊')
  const item = picker.locator('[data-theme-key="plugin:young-hao"]')
  await item.locator('.download-theme').click({ timeout: 30000 })
  await item.locator('[data-theme-id="young-hao"]').waitFor({ timeout: 80000 })
  await item.locator('.theme-option').click()
  await checkCovers(page.frameLocator('.theme-sample iframe').locator('.mu-container > h1'))
  await item.locator('.apply-theme').click()
  await expect.poll(() => page.evaluate(async () => {
    const prefs = await window.electron.ipcRenderer.invoke('mt::preferences::get')
    return prefs.theme
  })).toBe(entry.id)
  await picker.locator('.close-picker').click()
  await expect(picker).toBeHidden()
  const editor = await app.browserWindow(page)
  await editor.evaluate(win => {
    win.setIgnoreMouseEvents(true)
    win.webContents.setBackgroundThrottling(false)
    win.blur()
  })
  await page.evaluate(() => globalThis.dispatchEvent(new globalThis.Event('focus')))
  await checkCovers(page.locator('.mu-container > h1'))
  const frame = page.frameLocator('iframe[data-plugin-layer="interaction"]')
  const effect = kind => frame.locator('canvas[data-response="' + kind + '"]')
  const visible = async kind => {
    const canvas = effect(kind)
    const painted = await canvas.evaluate(async el => {
      const sample = el.ownerDocument.createElement('canvas')
      sample.width = 160
      sample.height = 90
      const c = sample.getContext('2d')
      while (el.isConnected) {
        await new Promise(resolve => globalThis.requestAnimationFrame(resolve))
        c.drawImage(el, 0, 0, sample.width, sample.height)
        const pixels = c.getImageData(0, 0, sample.width, sample.height).data
        if (pixels.some((v, i) => i % 4 === 3 && v > 8)) return true
      }
      return false
    }, undefined, { timeout: 5000 })
    assert(painted, kind + ' did not draw any pixels')
  }
  await frame.locator('#pane').waitFor({ state: 'attached' })
  await expect(frame.locator('html')).toHaveCSS('color-scheme', 'dark')
  const line = page.locator('.mu-container > p').first()
  await line.scrollIntoViewIfNeeded()
  const box = await line.boundingBox()
  const x = box.x + 34
  const y = box.y + 12
  await page.mouse.click(x, y)
  await visible('click')
  await page.mouse.down()
  await visible('charge')
  await page.mouse.up()
  await visible('release')
  await expect(effect('charge')).toHaveCount(0)
  await expect(effect('click')).toHaveCount(0)
  await line.evaluate(el => {
    const { left, top } = el.getBoundingClientRect()
    el.dispatchEvent(new globalThis.MouseEvent('contextmenu', { bubbles: true, button: 2, clientX: left + 35, clientY: top + 12 }))
  })
  await visible('context')
  await page.keyboard.press('Escape')
  await line.evaluate(el => {
    const { left, top } = el.getBoundingClientRect()
    const mouse = { pointerType: 'mouse', isPrimary: true, bubbles: true, button: 1, clientX: left + 35, clientY: top + 12 }
    el.dispatchEvent(new globalThis.PointerEvent('pointerdown', { ...mouse, buttons: 4 }))
    el.dispatchEvent(new globalThis.PointerEvent('pointerup', mouse))
  })
  await visible('middle')
  const pane = page.locator('.editor-wrapper')
  for (const spin of [1, -1]) {
    await pane.evaluate((el, spin) => {
      const bounds = el.getBoundingClientRect()
      for (let i = 0; i <= 48; i++) {
        const a = i * Math.PI * spin / 24
        el.dispatchEvent(new globalThis.PointerEvent('pointermove', {
          pointerType: 'mouse',
          isPrimary: true,
          bubbles: true,
          clientX: bounds.x + bounds.width / 2 + 84 * Math.cos(a),
          clientY: bounds.y + bounds.height / 2 + 84 * Math.sin(a)
        }))
      }
    }, spin)
    await visible(spin > 0 ? 'circle' : 'reverseCircle')
    await expect(effect(spin > 0 ? 'reverseCircle' : 'circle')).toHaveCount(0)
  }
  await page.locator('.covers-trigger').first().evaluate(el => el.click())
  await expect(page.locator('.covers-list button')).toHaveCount(5)
  await page.locator('.covers-menu .effects-trigger').click()
  const gallery = page.frameLocator('iframe[data-plugin-layer="gallery"]')
  const choices = gallery.locator('dialog[open] .effects button')
  await expect(choices).toHaveCount(22)
  await expect(choices.first()).toContainText('顺时针')
  await expect(choices.nth(1)).toContainText('逆时针')
  await choices.nth(1).click()
  await expect(choices.nth(1)).toHaveAttribute('aria-pressed', 'true')
  assert.deepEqual(errors, [])
  console.log('Verified Young Hao installation, five covers, gestures and gallery')
} finally {
  await app.close()
}
