import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const require = createRequire(resolve(process.argv[2] ?? '../autumnmark', 'packages/desktop/package.json'))
require('tsx/cjs')
const { isolateGestureInput, clickMenuById, launchWithMarkdown, sendIpcToRenderer } = require('./test/e2e/helpers.ts')
const { mockStargazer, stargazerEnv } = require('./test/e2e/stargazer.ts')
const { expect } = require('@playwright/test')
const read = file => JSON.parse(readFileSync(join(root, file), 'utf8'))
const entry = read('plugins.json').plugins.find(p => p.id === 'hanya-sixfold')
const pack = read(entry.manifest.path)
const fixture = [
  '# 雀阴堂主', '卷起珠帘。', '---', '| 信物 | 光色 |\n| --- | --- |\n| 耳坠 | 湖蓝 |',
  '<!-- tabs -->', '## | 寒鸦', '执扇', '## | 谷安', '回望', '<!-- /tabs -->', '[TOC]',
  '# 玄扇敛光', '# 笑里藏锋', '# 六欲入梦', '# 赤羽临风', '碧幕护心\n======='
].join('\n\n')
const { app, page } = await launchWithMarkdown(fixture, {
  env: stargazerEnv,
  preferences: {
    language: 'zh-CN', theme: 'light', followSystemTheme: false,
    themeMotion: 'full', themeMotionReduce: true, themeMotionPauseTyping: false,
    themeExperiences: [{ id: entry.id, level: 'full' }]
  }
})
page.setDefaultTimeout(30000)
const errors = []
page.on('pageerror', error => errors.push(error.message))
page.on('console', msg => {
  if (msg.type() === 'error' && /am-theme:|Content Security Policy/.test(msg.text())) errors.push(msg.text().slice(0, 200))
})

async function checkCovers(headings) {
  await expect(headings).toHaveCount(6, { timeout: 20000 })
  await expect(headings.last()).toHaveCSS('--am-slot', '6')
  const count = await headings.evaluateAll(nodes => {
    const pictures = nodes.map(node => getComputedStyle(node, '::before').backgroundImage)
    return new Set(pictures.filter(picture => picture.includes('data:image/webp'))).size
  })
  assert.equal(count, 6)
}

async function useFixture() {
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
async function painted(name, frame) {
  const visible = await response(name, frame).evaluate(async canvas => {
    const sample = document.createElement('canvas')
    sample.width = 144
    sample.height = 108
    const c = sample.getContext('2d', { willReadFrequently: true })
    while (canvas.isConnected) {
      await new Promise(resolve => requestAnimationFrame(resolve))
      c.drawImage(canvas, 0, 0, 144, 108)
      const bytes = c.getImageData(0, 0, 144, 108).data
      if (bytes.some((v, i) => i % 4 === 3 && v > 25)) return true
    }
    return false
  }, undefined, { timeout: 6000 })
  assert(visible, name + ' left a blank canvas')
}

async function pointer(type, button = 0, buttons = 0) {
  await host.evaluate((el, { type, button, buttons }) => {
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new PointerEvent(type, {
      pointerType: 'mouse', isPrimary: true, bubbles: true, button, buttons, detail: 1,
      clientX: r.left + r.width * .39, clientY: r.top + r.height * .47
    }))
  }, { type, button, buttons })
}

try {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await mockStargazer(app, page)
  if (!process.argv.includes('--live')) await useFixture()
  await page.bringToFront()
  const picker = page.locator('.theme-picker')
  await clickMenuById(app, 'previewThemes')
  await picker.locator('.theme-sources button').last().click()
  await picker.getByRole('searchbox').fill('六欲浮光')
  const row = picker.locator('[data-theme-key="plugin:hanya-sixfold"]')
  await row.locator('.download-theme').click()
  await row.locator('[data-theme-id="hanya-sixfold"]').waitFor({ timeout: 90000 })
  await row.locator('.theme-option').click()
  await checkCovers(page.frameLocator('.theme-sample iframe').locator('.mu-container > h1'))
  await row.locator('.apply-theme').click()
  await expect.poll(() => page.evaluate(async () => (await window.electron.ipcRenderer.invoke('mt::preferences::get')).theme)).toBe(entry.id)
  await picker.locator('.close-picker').click()
  await expect(picker).toBeHidden()
  await isolateGestureInput(app, page)
  await checkCovers(host.locator('.mu-container > h1'))
  await expect(layer.locator('html')).toHaveCSS('color-scheme', 'light')
  const ornament = (selector, pseudo = null) => host.locator(selector).first().evaluate((el, p) =>
    getComputedStyle(el, p).backgroundImage.includes('data:image'), pseudo)
  assert(await ornament('.mu-thematic-break:not(.mu-active)', '::before'))
  assert(await ornament('.mu-table-inner tr:first-child > :first-child'))
  assert(await ornament('.mu-content-tab[aria-selected="true"]'))
  assert(await ornament('.toc-container .toc-title'))
  const motion = page.frameLocator('iframe[data-plugin-layer="motion"]').first()
  const sky = page.frameLocator('iframe[data-plugin-layer="background"]').first()
  await expect(motion.locator('canvas.theme-motion-scene')).toBeVisible()
  await expect(sky.locator('canvas.am-air')).toBeVisible()
  await expect(response('arrival')).toHaveCount(0)
  await pointer('click')
  await painted('click')
  await pointer('pointerdown', 0, 1)
  await painted('charge')
  await pointer('pointerup')
  await pointer('click')
  await painted('release')
  await expect(response('charge')).toHaveCount(0)
  await expect(response('click')).toHaveCount(0)
  await pointer('pointerdown', 0, 1)
  await painted('charge')
  await pointer('pointercancel')
  await expect(response('charge')).toHaveCount(0)
  await expect(response('release')).toHaveCount(0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('iframe[data-plugin-layer="motion"]')).toHaveCount(0)
  // The sandboxed plugin runs in a separate Chromium target with its own media emulation.
  const frame = await (await page.locator('iframe[data-plugin-layer="interaction"]').first().elementHandle()).contentFrame()
  const target = await page.context().newCDPSession(frame)
  await target.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await expect.poll(() => frame.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true)
  await pointer('click')
  await pointer('pointerdown', 0, 1)
  await page.waitForTimeout(490)
  await expect(layer.locator('canvas')).toHaveCount(0)
  await pointer('pointerup')
  await target.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] })
  await target.detach()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(motion.locator('canvas')).toBeVisible()
  await pointer('contextmenu', 2)
  await painted('context')
  await page.keyboard.press('Escape')
  await pointer('pointerdown', 1, 4)
  await pointer('pointerup', 1)
  await painted('middle')
  await host.evaluate(el => {
    const r = el.getBoundingClientRect()
    for (let i = 0; i < 10; i++) {
      el.dispatchEvent(new PointerEvent('pointermove', {
        pointerType: 'mouse', isPrimary: true, bubbles: true,
        clientX: r.left + r.width * .4 + i * 9, clientY: r.top + r.height * .5 + 5 * Math.sin(i)
      }))
    }
  })
  await painted('move')
  for (const sign of [1, -1]) {
    await host.evaluate((el, sign) => {
      const r = el.getBoundingClientRect()
      for (let i = 0; i <= 48; i++) {
        const angle = sign * i * Math.PI / 24
        el.dispatchEvent(new PointerEvent('pointermove', {
          pointerType: 'mouse', isPrimary: true, bubbles: true,
          clientX: r.left + r.width / 2 + 95 * Math.cos(angle), clientY: r.top + r.height / 2 + 95 * Math.sin(angle)
        }))
      }
    }, sign)
    await painted(sign > 0 ? 'clockwise' : 'counterclockwise')
    await expect(response(sign > 0 ? 'counterclockwise' : 'clockwise')).toHaveCount(0)
    const colors = await response(sign > 0 ? 'clockwise' : 'counterclockwise').evaluate(async canvas => {
      const sample = document.createElement('canvas')
      sample.width = sample.height = 140
      const c = sample.getContext('2d')
      await new Promise(resolve => setTimeout(resolve, 520))
      c.drawImage(canvas, 0, 0, 140, 140)
      const pixels = c.getImageData(0, 0, 140, 140).data
      let red = 0
      let blue = 0
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] < 50) continue
        if (pixels[i] - pixels[i + 2] > 34) red++
        if (pixels[i + 2] - pixels[i] > 34) blue++
      }
      return { red, blue }
    })
    if (sign === 1) assert(colors.red > 60 && colors.red > colors.blue)
    else assert(colors.blue > 60 && colors.blue > colors.red)
  }
  await host.evaluate(el => el.dispatchEvent(new WheelEvent('wheel', { bubbles: true, deltaY: 120, clientX: 400, clientY: 300 })))
  await painted('wheel')
  await expect(response('counterclockwise')).toHaveCount(0)
  await pointer('pointerleave')
  await painted('departure')
  await page.waitForTimeout(320)
  await pointer('pointerenter')
  await painted('arrival')
  await expect(response('arrival')).toHaveCount(0)
  await expect(response('departure')).toHaveCount(0)
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, '# 雀阴堂\n\n卷起珠帘。\n')
  await painted('departure')
  await painted('arrival')
  await expect(page.locator('.tabs-container > li')).toHaveCount(2)
  const titles = host.locator('.mu-container > h1')
  await titles.first().evaluate(el => {
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new MouseEvent('click', {
      bubbles: true, detail: 1, clientX: r.left + r.width * .82, clientY: r.top + r.height / 2
    }))
  })
  await painted('mistress')
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, pack.options.samples.zh)
  await expect(page.locator('.tabs-container > li')).toHaveCount(3)
  for (const [index, name] of Object.values(pack.options.labels.zh.names).entries()) {
    const title = titles.filter({ hasText: name })
    await title.evaluate(el => el.scrollIntoView({ block: 'center' }))
    await expect(title).toHaveCSS('--am-slot', String(index + 1))
    await expect(title).toBeInViewport()
  }
  await expect(titles.filter({ hasText: '碧幕护心' })).toBeInViewport()
  await page.locator('.covers-trigger').first().evaluate(el => el.click())
  await expect(page.locator('.covers-list button')).toHaveCount(6)
  await page.locator('.covers-menu .effects-trigger').click()
  const gallery = page.frameLocator('iframe[data-plugin-layer="gallery"]')
  await expect(gallery.locator('nav button')).toHaveCount(6)
  const effects = gallery.locator('.effects button')
  await expect(effects).toHaveCount(23)
  await effects.nth(1).click()
  await painted('counterclockwise', gallery)
  await gallery.locator('nav button').last().click()
  await painted('veil', gallery)
  for (const btn of await effects.all()) {
    const kind = await btn.getAttribute('data-art')
    await btn.click()
    await painted(kind, gallery)
  }
  for (const [i, kind] of ['mistress', 'fan', 'smile', 'dream', 'plumes', 'veil'].entries()) {
    await gallery.locator('nav button').nth(i).click()
    await painted(kind, gallery)
  }
  await gallery.locator('nav button').last().press('Escape')
  await expect(page.locator('iframe[data-plugin-layer="gallery"]')).toHaveCount(0)
  await page.evaluate(id => window.electron.ipcRenderer.invoke('mt::preferences::update', {
    themeMotion: 'off', themeExperiences: [{ id, level: 'off' }]
  }), entry.id)
  await expect(page.locator('iframe[data-plugin-layer]')).toHaveCount(0)
  await expect(titles.last()).toHaveCSS('--am-slot', '6')
  assert.deepEqual(errors, [])
  console.log('Verified hanya-sixfold installation, six covers, document styles, gestures and replay')
} finally {
  await app.close()
}
