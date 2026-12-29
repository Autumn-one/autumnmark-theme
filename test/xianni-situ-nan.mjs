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
const entry = read('plugins.json').plugins.find(p => p.id === 'xianni-situ-nan')
const pack = read(entry.manifest.path)
const fixture = [
  '# 朱雀归来', '> 红衣辞故人。', '---',
  '| 术 | 道 |\n|---|---|\n| 朱雀 | 天逆 |',
  '<!-- tabs -->', '## | 珠中', '故人', '## | 珠外', '长空', '<!-- /tabs -->',
  '[TOC]', '# 寂灭一指', '# 断臂护魂', '# 重塑肉身', '# 问鼎初醒', '并肩远行\n======='
].join('\n\n')
const extensions = [
  '---\ntitle: 朱雀\n---',
  '朱雀星\n---',
  '### 醉里乾坤',
  '#### 冰焰',
  '##### 醉剑',
  '###### 旧约',
  '**朱雀** *旧友* ~~尘封~~ ==归来== {+故人+} [-敌手-] H~2~O n^2^ `天逆` <kbd>Tab</kbd> :fire: [酒](#wine) <https://example.org>',
  '[旧约][seal]',
  '[seal]: https://example.org "seal"',
  '- 朱羽\n  - 炎翼',
  '1. 拭剑\n2. 饮酒',
  'a. 甲\nb. 乙',
  '三丹',
  'i. 丹田\nii. 气海',
  '>>>\n前尘\n\n旧事\n>>>',
].join('\n\n')
const blocks = [
  '> [!NOTE]\n> 传功',
  '> [!IMPORTANT]\n> 归来',
  '> [!TIP]\n> 聚灵',
  '> [!WARNING]\n> 冰裂',
  '> [!CAUTION]\n> 当心',
  '```mermaid\ngraph LR\nA --> B\n```',
  '<div>朱雀</div>',
  '    const pearl = true',
  '![失落的珠子](missing-image.png)',
  '一壶 <u data-blank="酒">＿＿</u>',
  '<!-- fold open -->', '**封印**', '双魂', '<!-- /fold -->'
].join('\n\n')
const { app, page } = await launchWithMarkdown(fixture, {
  env: stargazerEnv,
  preferences: {
    language: 'zh-CN',
    theme: 'light',
    superSubScript: true,
    texMathDollars: true,
    footnote: true,
    highlightSyntax: true,
    inlineDiff: true,
    multilineBlockquote: true,
    githubAlerts: true,
    fancyLists: true,
    enableHtml: true,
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
  await picker.getByRole('searchbox').fill('司徒南')
  const row = picker.locator('[data-theme-key="plugin:xianni-situ-nan"]')
  await row.locator('.download-theme').click()
  await row.locator('[data-theme-id="xianni-situ-nan"]').waitFor({ timeout: 90000 })
  await row.locator('.theme-option').click()
  const sample = page.frameLocator('.theme-sample iframe')
  await checkCovers(sample.locator('.mu-container > h1'))
  const reading = sample.locator('.mu-container')
  const skin = async (panel, rules) => {
    for (const [selector, property, expected] of rules) {
      const el = panel.locator(selector).first()
      const actual = await el.evaluate((node, key) => window.getComputedStyle(node).getPropertyValue(key), property, { timeout: 3000 }).catch(() => null)
      if (typeof expected === 'string' ? actual !== expected : !expected.test(actual)) {
        console.log('STYLE', selector, property, actual?.slice(0, 100), expected)
        errors.push(selector + ' ' + property)
      }
    }
  }
  await skin(reading, [
    ['.mu-fold-block-toggle', 'background-image', /data:image/],
    ['u.mu-raw-html', 'text-decoration-color', 'rgb(182, 95, 41)'],
    ['.mu-input-box [data-input-box]', 'background-image', /repeating-linear-gradient/],
    ['.mu-code-block-title', 'font-weight', '700'],
    ['.mu-code-block', '--mu-code-line-highlight', '#df8e3a2e'],
    ['.mu-math-preview', 'background-image', /linear-gradient/],
    ['.mu-math-render', 'color', 'rgb(9, 92, 104)'],
    ['.mu-inline-footnote-identifier', 'background-image', /linear-gradient/],
    ['figure.mu-footnote', 'background-image', /linear-gradient/],
    ['.mu-task-list-item .mu-checkbox-checked ~ p', 'text-decoration-line', 'line-through'],
    ['.mu-thematic-break', 'border-top-width', '0px']
  ])
  const capture = process.env.SITU_PREVIEWS
  if (capture) {
    const panel = page.locator('.theme-sample iframe')
    await panel.screenshot({ path: join(capture, 'editor.png') })
    for (const [i, h] of (await sample.locator('.mu-container > h1').all()).entries()) {
      await h.evaluate(el => el.scrollIntoView({ block: 'start' }))
      await page.waitForTimeout(200)
      await panel.screenshot({ path: join(capture, 'page' + i + '.png') })
    }
  }
  const container = reading.first()
  const previousStyle = await container.getAttribute('style')
  await container.evaluate(el => el.style.setProperty('width', '330px', 'important'))
  const widths = await container.locator(':scope > h1').evaluateAll(nodes =>
    nodes.map(el => [el.clientWidth, el.scrollWidth, el.querySelector('.mu-content').scrollWidth]))
  for (const [width, span, title] of widths) {
    assert(width <= 330 && span <= width + 1 && title < width * 0.5, JSON.stringify(widths))
  }
  if (capture) await container.locator(':scope > h1').first().screenshot({ path: join(capture, 'narrow.png') })
  await container.evaluate((el, style) => {
    if (style === null) el.removeAttribute('style')
    else el.setAttribute('style', style)
  }, previousStyle)
  await row.locator('.apply-theme').click()
  await expect.poll(() => page.evaluate(async () => (await window.electron.ipcRenderer.invoke('mt::preferences::get')).theme)).toBe(entry.id)
  await picker.locator('.close-picker').click()
  await expect(picker).toBeHidden()
  await isolateGestureInput(app, page)
  await checkCovers(host.locator('.mu-container > h1'))
  await expect(layer.locator('html')).toHaveCSS('color-scheme', 'light')
  const ornament = (selector, pseudo = null) => host.locator(selector).first().evaluate((el, p) =>
    window.getComputedStyle(el, p).backgroundImage.includes('data:image'), pseudo)
  assert(await ornament('.mu-thematic-break:not(.mu-active)', '::before'))
  assert(await ornament('.mu-table-inner tr:first-child > :first-child'))
  assert(await ornament('.mu-content-tab[aria-selected="true"]'))
  assert(await ornament('.toc-container .toc-title'))
  await expect(page.locator('iframe[data-plugin-layer="motion"]').first()).toBeAttached()
  await expect(page.locator('iframe[data-plugin-layer="background"]').first()).toBeAttached()
  await expect(response('arrival')).toHaveCount(0)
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
  await pointer('pointerdown', 0, 1)
  await painted('charge')
  await pointer('pointercancel')
  await expect(response('charge')).toHaveCount(0)
  await expect(response('release')).toHaveCount(0)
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
  const secondTab = host.locator('.mu-content-tab').nth(1)
  await secondTab.evaluate(el => el.click())
  await expect(secondTab).toHaveAttribute('aria-selected', 'true')
  await expect(host.locator('.mu-container')).toContainText('长空')
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, '# 问鼎\n\n老友重逢。\n')
  await painted('departure')
  await painted('arrival')
  await expect(page.locator('.tabs-container > li')).toHaveCount(2)
  await host.locator('.mu-container > h1').first().evaluate(el => {
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new window.MouseEvent('click', {
      bubbles: true, detail: 1, clientX: r.left + r.width * 0.82, clientY: r.top + r.height / 2
    }))
  })
  await painted('pearl')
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
      el.value = '480'
      el.dispatchEvent(new Event('input'))
    })
    await painted(kind, gallery)
    if (capture && ['clockwise', 'counterclockwise'].includes(kind)) await gallery.locator('main').screenshot({ path: join(capture, 'effect-' + kind + '.png') })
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
  await gallery.locator('body').press('Escape')
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, extensions)
  await skin(host, [
    ['.mu-frontmatter', 'background-image', /linear-gradient/],
    ['h2.mu-setext-heading', 'background-image', /data:image/],
    ['h3', 'background-image', /data:image/],
    ['h4', 'background-image', /data:image/],
    ['h5', 'border-left-style', 'double'],
    ['h6', 'text-decoration-line', 'underline'],
    ['strong', 'color', 'rgb(159, 42, 25)'],
    ['em', 'color', 'rgb(20, 94, 98)'],
    ['del:not(.mu-inline-diff-deletion)', 'text-decoration-color', 'rgb(185, 70, 42)'],
    ['mark', 'background-image', /linear-gradient/],
    ['code.mu-inline-rule', 'color', 'rgb(144, 47, 35)'],
    ['kbd', 'background-image', /linear-gradient/],
    ['.mu-inline-diff-addition', 'color', 'rgb(7, 83, 73)'],
    ['.mu-inline-diff-deletion', 'color', 'rgb(134, 32, 29)'],
    ['sub', 'color', 'rgb(5, 105, 117)'],
    ['sup', 'color', 'rgb(167, 46, 23)'],
    ['.mu-link', 'text-decoration-style', 'solid'],
    ['.mu-reference-link', 'text-decoration-style', 'dashed'],
    ['.mu-auto-link', 'text-decoration-style', 'dotted'],
    ['.mu-block-quote', 'background-image', /data:image/]
  ])
  for (const style of ['lower-alpha', 'lower-roman']) {
    const marker = await host.locator('ol[data-style="' + style + '"] li').first().evaluate(el => window.getComputedStyle(el, '::marker').color)
    assert.equal(marker, 'rgb(9, 106, 114)')
  }
  if (capture) {
    await expect(response('arrival')).toHaveCount(0)
    await host.screenshot({ path: join(capture, 'extras.png') })
  }
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, blocks)
  const titles = host.locator('.mu-github-alert .mu-alert-title')
  await expect(titles).toHaveCount(5)
  const colors = await titles.evaluateAll(rows => rows.map(el => window.getComputedStyle(el).color))
  assert.equal(new Set(colors).size, 5)
  await skin(host, [
    ['.mu-inline-blank', 'text-decoration-color', 'rgb(14, 122, 129)'],
    ['.mu-diagram-header', 'background-image', /linear-gradient/],
    ['.mu-html-block .mu-html-preview', 'background-color', 'rgb(255, 251, 242)'],
    ['.mu-indented-code', 'box-shadow', /rgb\(189, 121, 55\)/],
    ['.mu-fold-block-toggle', 'background-image', /data:image/]
  ])
  const toggle = host.locator('.mu-fold-block-toggle').first()
  for (const expanded of ['false', 'true']) {
    await toggle.evaluate(el => el.click())
    await expect(toggle).toHaveAttribute('aria-expanded', expanded)
  }
  if (capture) {
    await expect(response('arrival')).toHaveCount(0)
    await host.screenshot({ path: join(capture, 'alerts.png') })
  }
  assert.deepEqual(errors, [])
  console.log('Verified Situ Nan installation, 6 covers, syntax styles, controls, gestures, tab changes and 30 gallery frames')
} catch (error) {
  console.error(errors)
  if (process.env.SITU_PREVIEWS) await page.screenshot({ path: join(process.env.SITU_PREVIEWS, 'error.png') })
  throw error
} finally {
  await app.close()
}
