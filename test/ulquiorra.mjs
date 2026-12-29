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
const entry = read('plugins.json').plugins.find(p => p.id === 'ulquiorra')
const pack = read(entry.manifest.path)
const fixture = [
  '# 第四十刃',
  '> 月亮还在原处。',
  '## 白沙上的足迹',
  '**苍白**与 *冷翠*、~~尘埃~~、==月光==、`Cero`、[归刃](#release) 以及 H~2~O 和 x^2^。[^4]',
  '---',
  '| 术式 | 色泽 | 轨迹 |\n| :--- | :--- | :--- |\n| 虚闪 | 翠绿 | 指尖凝光 |\n| 黑虚闪 | 墨黑 | 破空 |\n| 雷霆之枪 | 苍白 | 枪尖裂电 |',
  '<!-- tabs -->',
  '#### | 黑翼大魔',
  '黑色的雨。',
  '#### | 二段归刃',
  '天幕如墨。',
  '<!-- /tabs -->',
  '[TOC]',
  '# 苍翠虚闪',
  '# 黑翼大魔',
  '# 雷霆之枪',
  '心之所在\n======='
].join('\n\n')
const alerts = [
  '---\ntitle: 虚夜宫\nrank: 4\n---',
  '### 虚夜宫',
  '> [!NOTE]\n> 虚无',
  '> [!TIP]\n> 超速再生',
  '> [!IMPORTANT]\n> 虚闪',
  '> [!WARNING]\n> 黑翼',
  '> [!CAUTION]\n> 雷枪',
  '<!-- fold open -->',
  '### 观测手记',
  '- [x] 雨落\n- [ ] 风起',
  '<!-- /fold -->'
].join('\n\n')
const examples = [
  '# 黑翼大魔',
  '```ts title="cero.ts" {2} max-lines=3\nconst pressure = 4\nconst wing = true\nlet power = 0\npower += pressure\npower *= 2\n```',
  '```input\n月下\n```',
  '第四十刃是 <u data-blank="乌尔奇奥拉">＿＿＿＿</u>。',
  '来自 {+ 虚圈 +} 和 {- 现世 -} 的讯息，按 <kbd>Tab</kbd> 切换。:crescent_moon:',
  '- 白砂\n- 残月',
  '1. 凝聚\n2. 释放',
  '行内公式 $E=mc^2$',
  '$$\na^2 + b^2 = c^2\n$$',
  '```mermaid\ngraph LR\n  A --> B\n```',
  '#### 断空',
  '##### 逆光',
  '###### 余音',
  '**苍白**与 *冷翠*、~~尘埃~~、==月光==、`Cero`、[归刃](#release) 以及 H~2~O 和 x^2^。[^4]',
  '[^4]: 第四十刃。'
].join('\n\n')
const { app, page } = await launchWithMarkdown(fixture, {
  env: stargazerEnv,
  preferences: {
    language: 'zh-CN',
    theme: 'light',
    superSubScript: true, footnote: true, inlineDiff: true, githubAlerts: true, texMathDollars: true, highlightSyntax: true,
    followSystemTheme: false,
    themeMotion: 'full',
    themeMotionReduce: true,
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
  await expect(headings).toHaveCount(5, { timeout: 20000 })
  await expect(headings.last()).toHaveCSS('--am-slot', '5')
  const count = await headings.evaluateAll(nodes => {
    const pictures = nodes.map(node => getComputedStyle(node, '::before').backgroundImage)
    return new Set(pictures.filter(picture => picture.includes('data:image/webp'))).size
  })
  assert.equal(count, 5)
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
      await new Promise(resolve => requestAnimationFrame(resolve))
      c.drawImage(canvas, 0, 0, 144, 108)
      const bytes = c.getImageData(0, 0, 144, 108).data
      if (bytes.some((v, i) => i % 4 === 3 && v > 25)) return true
    }
    return false
  }, undefined, { timeout: 6000 })
  assert(visible, name + ' left a blank canvas')
}

async function capture (name, selector, index = 0) {
  if (!process.env.UC_REVIEW) return
  const target = host.locator('.mu-container ' + selector).nth(index)
  await target.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.evaluate(async () => {
    await document.fonts.ready
    for (let i = 0; i < 3; i++) await new Promise(resolve => requestAnimationFrame(resolve))
  })
  await page.screenshot({ path: join(process.env.UC_REVIEW, name + '.png'), scale: 'css' })
}

async function pointer (type, button = 0, buttons = 0) {
  await host.evaluate((el, { type, button, buttons }) => {
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new PointerEvent(type, {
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
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await mockStargazer(app, page)
  if (!process.argv.includes('--live')) await useFixture()
  await page.bringToFront()
  const picker = page.locator('.theme-picker')
  await clickMenuById(app, 'previewThemes')
  await picker.locator('.theme-sources button').last().click()
  await picker.getByRole('searchbox').fill('虚夜残月')
  const row = picker.locator('[data-theme-key="plugin:ulquiorra"]')
  await row.locator('.download-theme').click()
  await row.locator('[data-theme-id="ulquiorra"]').waitFor({ timeout: 90000 })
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
  for (const [selector, pseudo] of [
    ['.mu-thematic-break:not(.mu-active)', '::before'],
    ['.mu-table-inner tr:first-child > :first-child'],
    ['.mu-content-tab[aria-selected="true"]'],
    ['.toc-container .toc-title']
  ]) {
    const decorated = await ornament(selector, pseudo)
    assert(decorated, selector)
  }
  await expect(page.locator('iframe[data-plugin-layer="motion"]').first()).toBeAttached()
  await expect(page.locator('iframe[data-plugin-layer="background"]').first()).toBeAttached()
  await expect(response('arrival')).toHaveCount(0)
  await expect(host.locator('sup.mu-inline-footnote-identifier a').first()).toHaveCSS('color', 'rgb(208, 255, 244)')
  await expect(host.locator('mark').first()).toHaveCSS('color', 'rgb(17, 62, 55)')
  await expect(host.locator('h2').first()).toHaveCSS('color', 'rgb(21, 71, 75)')
  await expect(host.locator('.mu-table-inner tr:first-child > :first-child').first()).toHaveCSS('color', 'rgb(243, 255, 249)')
  await expect(host.locator('.mu-content-tab[aria-selected="true"]')).toHaveCSS('color', 'rgb(239, 255, 250)')
  const paper = host.locator('.mu-container').first()
  const previousWidth = await paper.evaluate(el => {
    const existing = el.style.inlineSize
    el.style.inlineSize = '360px'
    return existing
  })
  const narrow = await host.locator('.mu-container > h1').evaluateAll(headings => headings.map(h => {
    const box = h.getBoundingClientRect()
    const text = h.querySelector('.mu-content').getBoundingClientRect()
    return box.width <= 360 && text.right <= box.left + box.width * .48 && h.scrollWidth <= h.clientWidth + 1
  }))
  assert.deepEqual(narrow, [true, true, true, true, true])
  await capture('narrow', 'h1', 2)
  await paper.evaluate((el, w) => { el.style.inlineSize = w }, previousWidth)
  const tabs = host.locator('.mu-content-tab')
  await tabs.nth(1).evaluate(el => el.click())
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await tabs.first().evaluate(el => el.click())
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
  if (process.env.UC_REVIEW) {
    await expect(page.locator('.theme-picker-notice:visible')).toHaveCount(0, { timeout: 7500 })
    await capture('editor', 'h1')
    await capture('blocks', '.mu-content-tab')
    await capture('contents', '.toc-title')
    for (let n = 1; n < 5; n++) await capture('cover-' + (n + 1), 'h1', n)
    await host.locator('.mu-container > h1').first().evaluate(el => el.scrollIntoView({ block: 'start' }))
  }
  const covers = host.locator('.mu-container > h1')
  for (const [index, kind] of ['cuatro', 'cero', 'murcielago', 'lanza', 'corazon'].entries()) {
    await covers.nth(index).evaluate(async el => {
      el.scrollIntoView({ block: 'center', behavior: 'instant' })
      for (let i = 0; i < 3; i++) await new Promise(resolve => requestAnimationFrame(resolve))
      const r = el.getBoundingClientRect()
      el.dispatchEvent(new MouseEvent('click', {
        bubbles: true, detail: 1, clientX: r.left + r.width * .76, clientY: r.top + r.height * .48
      }))
    })
    await painted(kind)
  }
  await host.evaluate(el => el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true })))
  await pointer('click')
  await host.evaluate(el => el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true })))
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
  await host.evaluate(el => el.dispatchEvent(new WheelEvent('wheel', {
    bubbles: true, clientX: 200, clientY: 300, deltaY: 88
  })))
  await painted('wheel')
  await host.evaluate(el => {
    const r = el.getBoundingClientRect()
    for (let i = 0; i < 10; i++) {
      el.dispatchEvent(new PointerEvent('pointermove', {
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
        el.dispatchEvent(new PointerEvent('pointermove', {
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
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, '# 残月\n\n白沙。\n')
  await painted('departure')
  await painted('arrival')
  await expect(page.locator('.tabs-container > li')).toHaveCount(2)
  await host.locator('.mu-container > h1').first().evaluate(el => {
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new MouseEvent('click', {
      bubbles: true, detail: 1, clientX: r.left + r.width * 0.82, clientY: r.top + r.height / 2
    }))
  })
  await painted('cuatro')
  await page.locator('.covers-trigger').first().evaluate(el => el.click())
  await expect(page.locator('.covers-list button')).toHaveCount(5)
  await page.locator('.covers-menu .effects-trigger').click()
  const gallery = page.frameLocator('iframe[data-plugin-layer="gallery"]')
  await expect(gallery.locator('nav button')).toHaveCount(5)
  const effects = gallery.locator('.effects button')
  await expect(effects).toHaveCount(25)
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
    const image = await response(kind, gallery).evaluate(el => {
      const sample = document.createElement('canvas')
      sample.width = sample.height = 64
      sample.getContext('2d').drawImage(el, 0, 0, 64, 64)
      return sample.toDataURL()
    })
    assert(!frames.has(image), kind + ' duplicated another scene')
    frames.add(image)
    if (process.env.UC_REVIEW && ['clockwise', 'counterclockwise', 'middle', 'charge'].includes(kind)) {
      await page.screenshot({ path: join(process.env.UC_REVIEW, kind + '.png') })
    }
  }
  assert.equal(frames.size, 30)
  await gallery.locator('.speed').click()
  await expect(gallery.locator('.speed')).toHaveText('0.5×')
  await gallery.locator('.play').click()
  await expect.poll(() => slider.inputValue()).not.toBe('480')
  await gallery.locator('body').press('Escape')
  await expect(page.locator('iframe[data-plugin-layer="gallery"]')).toHaveCount(0)
  for (const [name, markdown, last] of [['alerts', alerts, '.mu-fold-block-header'], ['examples', examples, '.mu-diagram-block']]) {
    await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, markdown)
    await expect(host.locator(last).first()).toBeAttached({ timeout: 10000 })
    await painted('arrival')
    await expect(response('arrival')).toHaveCount(0)
    if (name === 'alerts') {
      const colors = await host.locator('.mu-github-alert .mu-alert-title').evaluateAll(nodes =>
        nodes.map(el => getComputedStyle(el).color))
      assert.equal(new Set(colors).size, 5)
      const toggle = host.locator('.mu-fold-block-toggle').first()
      await expect(toggle).toHaveCSS('color', 'rgb(18, 70, 77)')
      await toggle.evaluate(el => el.click())
      await expect(toggle).toHaveAttribute('aria-expanded', 'false')
      await toggle.evaluate(el => el.click())
      await expect(toggle).toHaveAttribute('aria-expanded', 'true')
      await capture('alerts', '.mu-github-alert', 2)
    } else {
      for (const [selector, value] of [
        ['.mu-code-block-title', 'rgb(21, 67, 76)'],
        ['.mu-input-box [data-input-box]', 'rgb(19, 73, 73)'],
        ['.mu-inline-blank', 'rgb(0, 100, 87)'],
        ['.mu-inline-diff-addition', 'rgb(7, 90, 68)'],
        ['.mu-inline-diff-deletion', 'rgb(135, 58, 66)'],
        ['.mu-math-render', 'rgb(6, 94, 89)'],
        ['.mu-math-preview', 'rgb(21, 73, 81)'],
        ['.mu-diagram-title', 'rgb(17, 72, 76)'],
        ['.mu-footnote-input', 'rgb(0, 101, 84)']
      ]) await expect(host.locator(selector).first()).toHaveCSS('color', value)
      await capture('examples', '.mu-input-box')
      await capture('diagram', '.mu-diagram-header')
      await capture('notes', '.mu-footnote')
    }
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('iframe[data-plugin-layer="motion"]')).toHaveCount(0)
  await pointer('click')
  await layer.locator('body').evaluate(async () => {
    for (let i = 0; i < 3; i++) await new Promise(resolve => requestAnimationFrame(resolve))
  })
  await expect(layer.locator('canvas[data-response]')).toHaveCount(0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.locator('iframe[data-plugin-layer="motion"]').first()).toBeAttached()
  await pointer('click')
  await painted('click')
  assert.deepEqual(errors, [])
  console.log('Verified Ulquiorra installation, five covers, syntax, gestures, reduced motion, tab changes and 30 different gallery frames')
} finally {
  await app.close()
}
