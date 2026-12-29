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
const entry = read('plugins.json').plugins.find(p => p.id === 'nangong-xier')
const pack = read(entry.manifest.path)
const fixture = [
  pack.options.samples.zh.split('# 学宫春晓')[0].trimEnd(), '# 学宫春晓',
  '<!-- tabs -->', '## | 山门', '檐下听雨。', '## | 山外', '她走过最后一级石阶，停下来，听了听风里的燕声。', '<!-- /tabs -->',
  '[TOC]', '# 静听万籁', '# 良人破浪', '# 掀帘望月', '暮蝶传书\n======='
].join('\n\n')
const extensions = [
  '---\ntitle: 学宫\n---',
  '### 良人', '#### 逝水', '##### 天门', '###### 群燕',
  '**执剑** *江水* ==紫蝶== ~~静水~~ [-出-] {+归+} H~2~O x^2^ `剑` <kbd>Esc</kbd>',
  '[良人](https://example.org) $x^2$ [^1]', '- [x] 登楼\n- [ ] 归舟', '1. 凝气\n2. 收剑',
  ...['NOTE', 'TIP', 'WARNING', 'IMPORTANT', 'CAUTION'].map(type => '> [!' + type + ']\n> 飞燕传书'),
  '```ts title="tide.ts" {1}\nconst waves = 3\n```', '$$\nx^2\n$$', '```input\n剑名\n```',
  '<!-- fold open -->', '**南宫**', '学宫山门。', '<!-- /fold -->', '[^1]: 飞燕归山'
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
  await picker.getByRole('searchbox').fill('逝水剑意')
  const row = picker.locator('[data-theme-key="plugin:nangong-xier"]')
  await row.locator('.download-theme').click()
  await row.locator('[data-theme-id="nangong-xier"]').waitFor({ timeout: 90000 })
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
  await pointer('pointerdown', 0, 1)
  await painted('charge')
  await pointer('pointercancel')
  await expect(response('charge')).toHaveCount(0)
  await expect(response('release')).toHaveCount(0)
  await pointer('dblclick')
  await painted('double')
  await host.evaluate(el => {
    const r = el.getBoundingClientRect()
    const init = { bubbles: true, pointerType: 'mouse', isPrimary: true, clientY: r.y + r.height / 2 }
    for (const [type, offset, buttons] of [['pointerdown', 120, 1], ['pointermove', 251, 1], ['pointerup', 290, 0]]) {
      el.dispatchEvent(new window.PointerEvent(type, { ...init, clientX: r.x + offset, buttons }))
    }
  })
  await painted('stroke')
  await expect(response('charge')).toHaveCount(0)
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
  await expect(response('wheel')).toHaveCount(0)
  await host.evaluate(el => el.dispatchEvent(new window.WheelEvent('wheel', {
    bubbles: true, clientX: 200, clientY: 300, deltaY: -88
  })))
  await painted('upstream')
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
  const passage = editor.locator(':scope > p > .mu-content').first()
  await passage.scrollIntoViewIfNeeded()
  await isolateGestureInput(app, page)
  await passage.click({ position: { x: 28, y: 12 } })
  await page.keyboard.press('Shift+ArrowRight')
  await painted('selection')
  await page.keyboard.press('ArrowRight')
  await expect(response('selection')).toHaveCount(0)
  const headings = editor.locator(':scope > h1')
  for (const [i, name] of ['guard', 'academy', 'resolve', 'river', 'curtain', 'wings'].entries()) {
    const heading = headings.nth(i)
    await heading.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await heading.evaluate(async el => {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      const r = el.getBoundingClientRect()
      el.dispatchEvent(new window.MouseEvent('click', {
        bubbles: true, detail: 1, clientX: r.left + r.width * 0.82, clientY: r.top + r.height / 2
      }))
    })
    await painted(name)
  }
  const tabs = editor.locator('.mu-content-tab')
  await tabs.nth(1).click()
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await expect(editor.getByText('她走过最后一级石阶，停下来，听了听风里的燕声。', { exact: true })).toBeVisible()
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, extensions)
  await expect(editor.locator('.mu-github-alert')).toHaveCount(5)
  await expect(editor.locator('h3')).toHaveCSS('background-image', /data:image/)
  await expect(editor.locator('h4')).toHaveCSS('background-image', /data:image/)
  await expect(editor.locator('h5')).toHaveCSS('border-inline-start-style', 'double')
  await expect(editor.locator('h6')).toHaveCSS('border-inline-start-style', 'solid')
  await expect(editor.locator('mark')).toHaveCSS('background-image', /linear-gradient/)
  await expect(editor.locator('.mu-code-block').first()).toHaveCSS('box-shadow', /inset/)
  await expect(editor.locator('.mu-frontmatter')).toHaveCSS('box-shadow', /inset/)
  await expect(editor.locator('.mu-math-preview')).toHaveCSS('box-shadow', /inset/)
  await expect(editor.locator('kbd')).toHaveCSS('border-bottom-width', '2px')
  await expect(editor.locator('.mu-input-box [data-input-box]')).toHaveCSS('border-top-style', 'dashed')
  await expect(editor.locator('.mu-inline-diff-addition')).toHaveCSS('color', 'rgb(18, 84, 72)')
  const colors = await editor.locator('.mu-github-alert').evaluateAll(alerts =>
    new Set(alerts.map(alert => window.getComputedStyle(alert).borderInlineStartColor)).size)
  assert.equal(colors, 5)
  const toggle = editor.locator('.mu-fold-block-toggle')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await toggle.scrollIntoViewIfNeeded()
  await toggle.click()
  await expect(editor.locator('.mu-fold-block-open')).toHaveCount(0)
  await toggle.click()
  await expect(editor.locator('.mu-fold-block-open')).toBeVisible()
  const task = editor.locator('.mu-task-list-checkbox').last()
  await isolateGestureInput(app, page)
  await task.click()
  await painted('task')
  await task.click()
  await painted('uncheck')
  await expect(layer.locator('canvas.theme-response')).toHaveCount(0)
  await isolateGestureInput(app, page)
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, '# 夕儿\n\n学宫师姐。\n')
  await painted('departure')
  await painted('arrival')
  await expect(page.locator('.tabs-container > li')).toHaveCount(3)
  await page.locator('.covers-trigger').first().evaluate(el => el.click())
  await expect(page.locator('.covers-list button')).toHaveCount(6)
  await page.locator('.covers-menu .effects-trigger').click()
  const gallery = page.frameLocator('iframe[data-plugin-layer="gallery"]')
  await expect(gallery.locator('nav button')).toHaveCount(6)
  const effects = gallery.locator('.effects button')
  await expect(effects).toHaveCount(26)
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
    const image = await response(kind, gallery).evaluate(el => {
      const sample = document.createElement('canvas')
      sample.width = sample.height = 64
      sample.getContext('2d').drawImage(el, 0, 0, 64, 64)
      return sample.toDataURL()
    })
    assert(!frames.has(image), kind + ' duplicated another scene')
    frames.add(image)
  }
  assert.equal(frames.size, 32)
  await gallery.locator('.speed').click()
  await expect(gallery.locator('.speed')).toHaveText('0.5×')
  await gallery.locator('.play').click()
  await expect.poll(() => slider.inputValue()).not.toBe('480')
  assert.deepEqual(errors, [])
  console.log('Verified Nangong Xi’er installation, six covers, extended Markdown, gestures, tab changes and 32 distinct gallery effects')
} finally {
  await app.close()
}
