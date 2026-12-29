import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const require = createRequire(resolve(process.argv[2] ?? '../autumnmark', 'packages/desktop/package.json'))
require('tsx/cjs')
const { clickMenuById, launchWithMarkdown, sendIpcToRenderer } = require('./test/e2e/helpers.ts')
const { mockStargazer, stargazerEnv } = require('./test/e2e/stargazer.ts')
const { expect } = require('@playwright/test')
const read = file => JSON.parse(readFileSync(join(root, file), 'utf8'))
const entry = read('plugins.json').plugins.find(p => p.id === 'fang-tian')
const pack = read(entry.manifest.path)
const names = Object.values(pack.options.labels.zh.names)
const fixture = [
  '# 青绫问剑', '长街上只余下风声。', '---', '| 剑势 | 落点 |\n| --- | --- |\n| 横掠 | 檐下 |',
  '<!-- tabs -->', '## | 起剑', '月下', '## | 收锋', '绫光', '<!-- /tabs -->', '[TOC]',
  ...names.slice(1, -1).map(title => '# ' + title), '人剑合一\n======='
].join('\n\n')
const { app, page } = await launchWithMarkdown(fixture, {
  env: stargazerEnv,
  preferences: {
    language: 'zh-CN',
    theme: 'light',
    followSystemTheme: false,
    themeMotion: 'full',
    themeMotionReduce: false,
    themeMotionPauseTyping: false,
    themeExperiences: [{ id: entry.id, level: 'full' }]
  }
})
page.setDefaultTimeout(30000)
const errors = []
page.on('pageerror', error => errors.push(error.message))
page.on('console', msg => {
  if (msg.type() === 'error' && /am-theme:|Content Security Policy/.test(msg.text())) errors.push(msg.text().slice(0, 200))
})

async function checkCovers (headings) {
  await expect(headings).toHaveCount(6, { timeout: 20000 })
  await expect(headings.last()).toHaveCSS('--am-slot', '6')
  const count = await headings.evaluateAll(nodes => {
    const pictures = nodes.map(node => window.getComputedStyle(node, '::before').backgroundImage)
    return new Set(pictures.filter(picture => picture.includes('data:image/webp'))).size
  })
  assert.equal(count, 6)
}

async function useFixture () {
  const paths = Object.fromEntries([entry.manifest, ...Object.values(pack.files)].map(file => [file.path, join(root, file.path)]))
  await app.evaluate(({ net }, { entry, paths }) => {
    const original = net.fetch.bind(net)
    const fs = process.getBuiltinModule('fs')
    net.fetch = async (url, options) => {
      const file = String(url).split('/autumnmark-theme/main/')[1]
      if (!file) return original(url, options)
      if (file === 'plugins.json') return Response.json({ version: 1, plugins: [entry] })
      if (file === 'catalog.json') return Response.json({ version: 1, themes: [] })
      return paths[file] ? new Response(fs.readFileSync(paths[file])) : new Response(null, { status: 404 })
    }
  }, { entry, paths })
}

const host = page.locator('.editor-wrapper').first()
const layer = page.frameLocator('iframe[data-plugin-layer="interaction"]').first()
const response = (name, frame = layer) => frame.locator('canvas[data-response="' + name + '"]')
async function painted (name, frame) {
  const visible = await response(name, frame).evaluate(async canvas => {
    const sample = document.createElement('canvas')
    sample.width = 144
    sample.height = 108
    const c = sample.getContext('2d', { willReadFrequently: true })
    while (canvas.isConnected) {
      await new Promise(resolve => window.requestAnimationFrame(resolve))
      c.drawImage(canvas, 0, 0, 144, 108)
      const bytes = c.getImageData(0, 0, 144, 108).data
      if (bytes.some((v, i) => i % 4 === 3 && v > 25)) return true
    }
    return false
  }, undefined, { timeout: 6000 })
  assert(visible, name + ' left a blank canvas')
}

async function pointer (type, button = 0, buttons = 0) {
  await host.evaluate((el, { type, button, buttons }) => {
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new window.PointerEvent(type, {
      pointerType: 'mouse',
      isPrimary: true,
      bubbles: true,
      button,
      buttons,
      detail: 1,
      clientX: r.left + r.width * 0.39,
      clientY: r.top + r.height * 0.47
    }))
  }, { type, button, buttons })
}

try {
  await mockStargazer(app, page)
  await useFixture()
  await page.bringToFront()
  const picker = page.locator('.theme-picker')
  await clickMenuById(app, 'previewThemes')
  await picker.locator('.theme-sources button').last().click()
  await picker.getByRole('searchbox').fill('一斩苍穹')
  const row = picker.locator('[data-theme-key="plugin:fang-tian"]')
  await row.locator('.download-theme').click()
  await row.locator('[data-theme-id="fang-tian"]').waitFor({ timeout: 90000 })
  await row.locator('.theme-option').click()
  await checkCovers(page.frameLocator('.theme-sample iframe').locator('.mu-container > h1'))
  await row.locator('.apply-theme').click()
  await expect.poll(() => page.evaluate(async () => (await window.electron.ipcRenderer.invoke('mt::preferences::get')).theme)).toBe(entry.id)
  await picker.locator('.close-picker').click()
  await expect(picker).toBeHidden()
  const editor = await app.browserWindow(page)
  await editor.evaluate(win => {
    win.setIgnoreMouseEvents(true)
    win.webContents.setBackgroundThrottling(false)
    win.blur()
  })
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await checkCovers(host.locator('.mu-container > h1'))
  await expect(layer.locator('html')).toHaveCSS('color-scheme', 'light')
  for (const name of ['motion', 'background']) {
    const canvas = page.frameLocator('iframe[data-plugin-layer="' + name + '"]').first().locator('canvas')
    await expect.poll(() => canvas.evaluate(node => {
      const c = node.getContext('2d')
      return c.getImageData(0, 0, node.width, node.height).data.some((v, i) => i % 4 === 3 && v > 10)
    })).toBe(true)
  }
  const ornament = (selector, pseudo = null) => host.locator(selector).first().evaluate((el, p) =>
    window.getComputedStyle(el, p).backgroundImage.includes('data:image'), pseudo)
  assert(await ornament('.mu-thematic-break:not(.mu-active)', '::before'))
  assert(await ornament('.mu-table-inner tr:first-child > :first-child'))
  assert(await ornament('.mu-content-tab[aria-selected="true"]'))
  assert(await ornament('.toc-container .toc-title'))
  await pointer('click')
  await painted('click')
  await pointer('pointerdown', 0, 1)
  await painted('charge')
  await pointer('pointercancel')
  await pointer('pointerup')
  await expect(response('charge')).toHaveCount(0)
  await expect(response('release')).toHaveCount(0)
  await pointer('pointerdown', 0, 1)
  await painted('charge')
  await host.evaluate(el => {
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new window.PointerEvent('pointermove', {
      bubbles: true, buttons: 1, pointerType: 'mouse', clientX: r.left + r.width * 0.75, clientY: r.top + r.height * 0.47
    }))
  })
  await pointer('pointerup')
  await expect(response('charge')).toHaveCount(0)
  await expect(response('release')).toHaveCount(0)
  await pointer('pointerdown', 0, 1)
  await painted('charge')
  await pointer('pointerup')
  await pointer('click')
  await painted('release')
  await expect(response('charge')).toHaveCount(0)
  await expect(response('click')).toHaveCount(0)
  await pointer('contextmenu', 2)
  await painted('context')
  await page.keyboard.press('Escape')
  await pointer('pointerdown', 1, 4)
  await pointer('pointerup', 1)
  await painted('middle')
  await host.evaluate(el => {
    const r = el.getBoundingClientRect()
    for (let i = 0; i < 10; i++) {
      el.dispatchEvent(new window.PointerEvent('pointermove', {
        pointerType: 'mouse',
        isPrimary: true,
        bubbles: true,
        clientX: r.left + r.width * 0.4 + i * 9,
        clientY: r.top + r.height * 0.5 + 5 * Math.sin(i)
      }))
    }
  })
  await painted('move')
  await host.evaluate(el => {
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new window.WheelEvent('wheel', {
      bubbles: true, deltaY: 104, clientX: r.left + r.width * 0.47, clientY: r.top + r.height * 0.6
    }))
  })
  await painted('wheel')
  for (const sign of [1, -1]) {
    await host.evaluate((el, sign) => {
      const r = el.getBoundingClientRect()
      for (let i = 0; i <= 48; i++) {
        const angle = sign * i * Math.PI / 24
        el.dispatchEvent(new window.PointerEvent('pointermove', {
          pointerType: 'mouse',
          isPrimary: true,
          bubbles: true,
          clientX: r.left + r.width / 2 + 95 * Math.cos(angle),
          clientY: r.top + r.height / 2 + 95 * Math.sin(angle)
        }))
      }
    }, sign)
    await painted(sign > 0 ? 'clockwise' : 'counterclockwise')
    await expect(response(sign > 0 ? 'counterclockwise' : 'clockwise')).toHaveCount(0)
    await page.waitForTimeout(350)
  }
  await pointer('pointerleave')
  await painted('departure')
  await page.waitForTimeout(320)
  await pointer('pointerenter')
  await painted('arrival')
  await expect(response('arrival')).toHaveCount(0)
  await expect(response('departure')).toHaveCount(0)
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, '# 青绫问剑\n\n月下剑鸣。\n')
  await painted('departure')
  await painted('arrival')
  await expect(page.locator('.tabs-container > li')).toHaveCount(2)
  await host.locator('.mu-container > h1').first().evaluate(el => {
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new window.MouseEvent('click', {
      bubbles: true, detail: 1, clientX: r.left + r.width * 0.82, clientY: r.top + r.height / 2
    }))
  })
  await painted('vow')
  await page.locator('.covers-trigger').first().evaluate(el => el.click())
  await expect(page.locator('.covers-list button')).toHaveCount(6)
  const choices = page.locator('.covers-list')
  await choices.locator('[data-cover="1"]').click()
  await expect(host.locator('.mu-container > h1').first()).toHaveCSS('--am-slot', '2')
  await choices.locator('[data-cover="1"]').click()
  await page.locator('.covers-menu footer button').filter({ hasText: '恢复默认顺序' }).click()
  await expect(host.locator('.mu-container > h1').first()).toHaveCSS('--am-slot', '1')
  await page.locator('.covers-menu .effects-trigger').click()
  const gallery = page.frameLocator('iframe[data-plugin-layer="gallery"]')
  await expect(gallery.locator('nav button')).toHaveCount(6)
  const effects = gallery.locator('.effects button')
  await expect(effects).toHaveCount(23)
  await effects.nth(1).click()
  await painted('counterclockwise', gallery)
  await gallery.locator('nav button').last().click()
  await painted('union', gallery)
  for (const btn of await effects.all()) {
    const kind = await btn.getAttribute('data-art')
    await btn.click()
    await painted(kind, gallery)
  }
  for (const [i, kind] of ['vow', 'listen', 'cut', 'moon', 'reveal', 'union'].entries()) {
    await gallery.locator('nav button').nth(i).click()
    await painted(kind, gallery)
  }
  await gallery.locator('nav button').first().press('Escape')
  await expect(page.locator('iframe[data-plugin-layer="gallery"]')).toHaveCount(0)
  assert.deepEqual(errors, [])
  console.log('Verified fang-tian installation, six covers, document styles, gestures and replay')
} finally {
  await app.close()
}
