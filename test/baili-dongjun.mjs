import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const require = createRequire(resolve(process.argv[2] ?? '../autumnmark', 'packages/desktop/package.json'))
require('tsx/cjs')
const { clickMenuById, isolateGestureInput, launchWithMarkdown, sendIpcToRenderer } = require('./test/e2e/helpers.ts')
const { mockStargazer, stargazerEnv } = require('./test/e2e/stargazer.ts')
const { expect } = require('@playwright/test')
const read = file => JSON.parse(readFileSync(join(root, file), 'utf8'))
const entry = read('plugins.json').plugins.find(p => p.id === 'baili-dongjun')
const pack = read(entry.manifest.path)
const fixture = [
  pack.options.samples.zh.split('# 柴桑东归')[0].trim(),
  '# 柴桑东归', '<!-- tabs -->', '## | 酿酒', '温一壶酒。', '## | 试剑', '剑尖挑破檐下的一滴水。等水落进杯子，剑已经归鞘。', '<!-- /tabs -->',
  '[TOC]', '# 桃林听风', '# 不染尘', '# 西楚剑歌', '黄粱醉梦\n======='
].join('\n\n')
const extensions = [
  '---\ntitle: 东归酒肆\n---',
  '# 一壶风花雪月与一句藏在桃花林里的少年旧约',
  '### 酒剑', '#### 柴桑', '##### 春风', '###### 桃花',
  '**酒仙** *秋水* ==不染尘== ~~旧酒~~ [-旧-] {+新+} H~2~O x^2^ `酒` <kbd>Esc</kbd>',
  '[东归](https://example.org) $x^2$ [^1]', '- [x] 开坛\n- [ ] 封酒', '1. 举杯\n2. 试剑',
  ...['NOTE', 'TIP', 'WARNING', 'IMPORTANT', 'CAUTION'].map(type => '> [!' + type + ']\n> 春风拂酒'),
  '```ts title="tavern.ts" {1}\nconst cups = 3\n```', '$$\nx^2\n$$', '```input\n酒名\n```',
  '<!-- fold open -->', '**东归旧事**', '再来一杯。', '<!-- /fold -->', '[^1]: 桃花酿'
].join('\n\n')
const { app, page } = await launchWithMarkdown(fixture, {
  env: stargazerEnv,
  preferences: {
    language: 'zh-CN',
    theme: 'light',
    superSubScript: true,
    highlightSyntax: true,
    footnote: true,
    inlineDiff: true,
    githubAlerts: true,
    followSystemTheme: false,
    themeMotion: 'full',
    themeMotionReduce: false,
    themeMotionPauseTyping: false,
    themeMotionPauseBackground: false,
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
    const end = performance.now() + 2500
    while (canvas.isConnected && performance.now() < end) {
      await new Promise(resolve => window.requestAnimationFrame(resolve))
      c.drawImage(canvas, 0, 0, 144, 108)
      const bytes = c.getImageData(0, 0, 144, 108).data
      if (bytes.some((v, i) => i % 4 === 3 && v > 25)) return true
    }
    return false
  }, undefined, { timeout: 6000 })
  assert(visible, name + ' left a blank canvas')
}

async function checkWaterDragon (gallery) {
  // The sword and the currents can still render when the dragon image is missing.
  const coverage = await response('clockwise', gallery).evaluate(canvas => {
    const scale = canvas.width / canvas.clientWidth
    const radius = Math.min(canvas.clientWidth * .304, canvas.clientHeight * .226, 248) * scale
    const sample = document.createElement('canvas')
    sample.width = sample.height = 24
    const pen = sample.getContext('2d', { willReadFrequently: true })
    function darkPixels (x, y) {
      pen.clearRect(0, 0, 24, 24)
      pen.drawImage(canvas, canvas.width / 2 + (x - .14) * radius, canvas.height * .439 + (y - .14) * radius,
        .28 * radius, .28 * radius, 0, 0, 24, 24)
      const pixels = pen.getImageData(0, 0, 24, 24).data
      let count = 0
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] > 200 && pixels[i] < 145 && pixels[i + 1] < 155 && pixels[i + 2] < 165) count++
      }
      return count / (24 * 24)
    }
    return { head: darkPixels(.78, -.4), body: darkPixels(-.84, .08) }
  })
  assert(coverage.head > .35 && coverage.body > .35, 'Expected the illustrated water dragon at 48%: ' + JSON.stringify(coverage))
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
  if (!process.argv.includes('--live')) await useFixture()
  await page.bringToFront()
  const picker = page.locator('.theme-picker')
  await clickMenuById(app, 'previewThemes')
  await picker.locator('.theme-sources button').last().click()
  await picker.getByRole('searchbox').fill('酒剑成仙')
  const row = picker.locator('[data-theme-key="plugin:baili-dongjun"]')
  await row.locator('.download-theme').click()
  await row.locator('[data-theme-id="baili-dongjun"]').waitFor({ timeout: 90000 })
  await row.locator('.theme-option').click()
  await checkCovers(page.frameLocator('.theme-sample iframe').locator('.mu-container > h1'))
  await row.locator('.apply-theme').click()
  await expect.poll(() => page.evaluate(async () => (await window.electron.ipcRenderer.invoke('mt::preferences::get')).theme)).toBe(entry.id)
  await picker.locator('.close-picker').click()
  await expect(picker).toBeHidden()
  await isolateGestureInput(app, page)
  await checkCovers(host.locator('.mu-container > h1'))
  await expect(host.locator('.mu-container > h1').last()).toHaveClass(/mu-setext-heading/)
  await expect(layer.locator('html')).toHaveCSS('color-scheme', 'light')
  const ornament = (selector, pseudo = null) => host.locator(selector).first().evaluate((el, p) =>
    window.getComputedStyle(el, p).backgroundImage.includes('data:image'), pseudo)
  assert(await ornament('.mu-thematic-break:not(.mu-active)', '::before'))
  assert(await ornament('.mu-table-inner tr:first-child > :first-child'))
  assert(await ornament('.mu-content-tab[aria-selected="true"]'))
  assert(await ornament('.toc-container .toc-title'))
  await expect(page.locator('iframe[data-plugin-layer="motion"]').first()).toBeAttached()
  await expect(page.locator('iframe[data-plugin-layer="background"]').first()).toBeAttached()
  const editor = host.locator('.mu-container').first()
  await expect(response('arrival')).toHaveCount(0)
  await isolateGestureInput(app, page)
  await host.evaluate(el => el.dispatchEvent(new window.CompositionEvent('compositionstart', { bubbles: true })))
  await pointer('click')
  await host.evaluate(el => el.dispatchEvent(new window.CompositionEvent('compositionend', { bubbles: true })))
  await expect(response('click')).toHaveCount(0)
  await pointer('click')
  await painted('click')
  await pointer('pointerdown', 0, 1)
  await painted('charge')
  await pointer('pointerup')
  await pointer('click')
  await painted('release')
  await expect(response('charge')).toHaveCount(0)
  await expect(response('click')).toHaveCount(0)
  const shortCast = await response('release').evaluate(el => el.clientWidth)
  await pointer('pointerdown', 0, 1)
  await painted('charge')
  await page.waitForTimeout(1480)
  await pointer('pointerup')
  await painted('release')
  assert(await response('release').evaluate(el => el.clientWidth) > shortCast)
  await pointer('pointerdown', 0, 1)
  await painted('charge')
  await pointer('pointercancel')
  await expect(response('charge')).toHaveCount(0)
  await expect(response('release')).toHaveCount(0)
  await pointer('pointerdown', 0, 1)
  await painted('charge')
  await host.evaluate(el => {
    el.dispatchEvent(new window.PointerEvent('pointermove', {
      bubbles: true, buttons: 1, clientX: 56, clientY: 120, pointerType: 'mouse'
    }))
  })
  await expect(response('charge')).toHaveCount(0)
  await pointer('pointerup')
  await expect(response('release')).toHaveCount(0)
  for (let i = 0; i < 2; i++) {
    await pointer('pointerdown', 0, 1)
    await pointer('pointerup')
    await pointer('click')
  }
  await pointer('dblclick')
  await painted('double')
  await pointer('pointerdown', 2, 2)
  await pointer('contextmenu', 2)
  await painted('context')
  await page.keyboard.press('Escape')
  await pointer('pointerdown', 1, 4)
  await pointer('pointerup', 1)
  await painted('middle')
  await host.evaluate(el => el.dispatchEvent(new window.WheelEvent('wheel', {
    bubbles: true, clientX: 200, clientY: 300, deltaY: 88
  })))
  await painted('wheel')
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
  }
  await pointer('pointerleave')
  await painted('departure')
  await pointer('pointerenter')
  await painted('arrival')
  await expect(response('arrival')).toHaveCount(0)
  await expect(response('departure')).toHaveCount(0)
  for (const [index, name] of ['steed', 'market', 'garden', 'blade', 'dragon', 'dream'].entries()) {
    const h = editor.locator(':scope > h1').nth(index)
    await h.scrollIntoViewIfNeeded()
    await h.evaluate(async el => {
      await new Promise(resolve => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve)))
      const r = el.getBoundingClientRect()
      el.dispatchEvent(new window.MouseEvent('click', {
        bubbles: true, detail: 1, clientX: r.left + r.width * 0.78, clientY: r.top + r.height / 2
      }))
    })
    await painted(name)
  }
  const tabs = editor.locator('.mu-content-tab')
  await tabs.nth(1).click()
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await expect(editor.getByText('剑尖挑破檐下的一滴水。等水落进杯子，剑已经归鞘。', { exact: true })).toBeVisible()
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, extensions)
  await expect(editor.locator('.mu-github-alert')).toHaveCount(5)
  const title = editor.locator('h1').first()
  await expect(title).toHaveCSS('--am-slot', '1')
  assert(await title.evaluate(el => el.clientWidth >= el.scrollWidth - 1))
  await expect(editor.locator('mark')).toHaveCSS('background-image', /linear-gradient/)
  await expect(editor.locator('.mu-code-block').first()).toHaveCSS('box-shadow', /inset/)
  await expect(editor.locator('.mu-frontmatter')).toHaveCSS('box-shadow', /inset/)
  await expect(editor.locator('.mu-math-preview')).toHaveCSS('box-shadow', /inset/)
  await expect(editor.locator('kbd')).toHaveCSS('border-bottom-width', '2px')
  await expect(editor.locator('.mu-input-box [data-input-box]')).toHaveCSS('border-top-style', 'dashed')
  await expect(editor.locator('.mu-inline-diff-addition')).toHaveCSS('color', 'rgb(20, 83, 65)')
  const colors = await editor.locator('.mu-github-alert').evaluateAll(alerts =>
    new Set(alerts.map(alert => window.getComputedStyle(alert).borderInlineStartColor)).size)
  assert.equal(colors, 5)
  const toggle = editor.locator('.mu-fold-block-toggle')
  await toggle.click()
  await expect(editor.locator('.mu-fold-block-open')).toHaveCount(0)
  await toggle.click()
  await expect(editor.locator('.mu-fold-block-open')).toBeVisible()
  await isolateGestureInput(app, page)
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, '# 东归酒肆\n\n春风入酒。\n\n```mermaid\nflowchart LR\nA --> B\n```\n')
  await painted('departure')
  await painted('arrival')
  await expect(response('departure')).toHaveCount(0)
  await expect(page.locator('.tabs-container > li')).toHaveCount(3)
  await expect(editor.locator('.mu-diagram-card')).toHaveCSS('border-top-color', 'rgb(179, 209, 201)')
  await page.locator('.covers-trigger').first().evaluate(el => el.click())
  await expect(page.locator('.covers-list button')).toHaveCount(6)
  await page.locator('.covers-menu .effects-trigger').click()
  const gallery = page.frameLocator('iframe[data-plugin-layer="gallery"]')
  await expect(gallery.locator('nav button')).toHaveCount(6)
  const effects = gallery.locator('.effects button')
  await expect(effects).toHaveCount(24)
  const slider = gallery.locator('input[type=range]')
  const frames = new Set()
  for (const btn of await gallery.locator('[data-art]').all()) {
    const kind = await btn.getAttribute('data-art')
    await btn.click()
    await slider.evaluate(el => {
      for (const tick of [0, 35, 760, 950, 480]) {
        el.value = String(tick)
        el.dispatchEvent(new Event('input'))
      }
    })
    await painted(kind, gallery)
    if (kind === 'clockwise') await checkWaterDragon(gallery)
    const image = await response(kind, gallery).evaluate(el => {
      const sample = document.createElement('canvas')
      sample.width = sample.height = 64
      sample.getContext('2d').drawImage(el, 0, 0, 64, 64)
      return sample.toDataURL()
    })
    assert(!frames.has(image), kind + ' duplicated another scene')
    frames.add(image)
  }
  assert.equal(frames.size, 30)
  await gallery.locator('.speed').click()
  await expect(gallery.locator('.speed')).toHaveText('0.5×')
  await gallery.locator('.play').click()
  await expect.poll(() => slider.inputValue()).not.toBe('480')
  assert.deepEqual(errors, [])
  console.log('Verified Baili Dongjun installation, six covers, extended Markdown, gestures, tab changes and 30 distinct gallery effects')
} finally {
  await app.close()
}
