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
const entry = read('plugins.json').plugins.find(p => p.id === 'ye-dingzhi')
const pack = read(entry.manifest.path)
const fixture = pack.options.samples.zh.replace('# 并肩天涯', '并肩天涯\n======')
const extensions = [
  '---\ntitle: 岭北\n---',
  '### 岭北', '#### 天启', '##### 学宫', '###### 天外天',
  '**剑法** *真气* ==魔仙剑== ~~旧雪~~ [-出-] {+归+} H~2~O x^2^ `锋` <kbd>Esc</kbd>',
  '[月](https://example.org) $x^2$ [^1]', '- [x] 拔剑\n- [ ] 收剑', '1. 蓄力\n2. 出剑',
  '[故人][old] <https://example.org>', '[old]: https://example.org',
  '    剑鸣一声', '<u data-blank="玄风">＿＿</u>',
  ...['NOTE', 'TIP', 'WARNING', 'IMPORTANT', 'CAUTION'].map(type => '> [!' + type + ']\n> 剑光映亮了山谷'),
  '```ts title="moon.ts" {1}\nconst lights = 9\n```', '$$\nx^2\n$$', '```input\n剑名\n```',
  '<!-- fold open -->', '**岭北信笺**', '旧雪无痕。', '<!-- /fold -->', '[^1]: 山雪'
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
  await expect(headings).toHaveCount(7, { timeout: 20000 })
  await expect(headings.last()).toHaveCSS('--am-slot', '7')
  const count = await headings.evaluateAll(nodes => {
    const pictures = nodes.map(node => window.getComputedStyle(node, '::before').backgroundImage)
    return new Set(pictures.filter(picture => picture.includes('data:image/webp'))).size
  })
  assert.equal(count, 7)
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

async function paintedLayer (name) {
  const canvas = page.frameLocator('iframe[data-plugin-layer="' + name + '"]').first().locator('canvas')
  await expect.poll(() => canvas.evaluate(el => {
    const { width, height } = el
    return el.getContext('2d').getImageData(0, 0, width, height).data.some((v, i) => i % 4 === 3 && v > 12)
  })).toBe(true)
}

async function pointer (type, button = 0, buttons = 0, holdMs = 0) {
  await host.evaluate(async (el, { type, button, buttons, holdMs }) => {
    const r = el.getBoundingClientRect()
    const init = {
      pointerType: 'mouse',
      isPrimary: true,
      bubbles: true,
      button,
      buttons,
      detail: 1,
      clientX: r.left + r.width * 0.39,
      clientY: r.top + r.height * 0.47
    }
    el.dispatchEvent(new window.PointerEvent(type, init))
    if (holdMs) {
      await new Promise(resolve => window.setTimeout(resolve, holdMs))
      el.dispatchEvent(new window.PointerEvent('pointerup', { ...init, buttons: 0 }))
      el.dispatchEvent(new window.MouseEvent('click', { ...init, buttons: 0 }))
    }
  }, { type, button, buttons, holdMs })
}

async function tapBlock (block, effect) {
  await block.scrollIntoViewIfNeeded()
  await block.evaluate(() => new Promise(resolve => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve))))
  await block.evaluate(el => {
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new window.MouseEvent('click', {
      bubbles: true, detail: 1, clientX: r.left + r.width * 0.82, clientY: r.top + r.height / 2
    }))
  })
  await painted(effect)
}

try {
  await mockStargazer(app, page)
  if (!process.argv.includes('--live')) await useFixture()
  await page.bringToFront()
  const picker = page.locator('.theme-picker')
  await clickMenuById(app, 'previewThemes')
  await picker.locator('.theme-sources button').last().click()
  await picker.getByRole('searchbox').fill('一剑成魔')
  const row = picker.locator('[data-theme-key="plugin:ye-dingzhi"]')
  await row.locator('.download-theme').click()
  await row.locator('[data-theme-id="ye-dingzhi"]').waitFor({ timeout: 90000 })
  await row.locator('.theme-option').click()
  await checkCovers(page.frameLocator('.theme-sample iframe').locator('.mu-container > h1'))
  await row.locator('.apply-theme').click()
  await expect.poll(() => page.evaluate(async () => (await window.electron.ipcRenderer.invoke('mt::preferences::get')).theme)).toBe(entry.id)
  await picker.locator('.close-picker').click()
  await expect(picker).toBeHidden()
  await isolateGestureInput(app, page)
  const headings = host.locator('.mu-container > h1')
  await expect(headings.first()).toHaveCSS('--am-slot', '1')
  // The editor may evict the opening blocks once the outline jumps to the last page.
  const seen = new Map()
  const titles = [...pack.options.samples.zh.matchAll(/^# (.+)$/gm)].map(m => m[1])
  async function recordVisibleCovers () {
    const visible = await headings.evaluateAll(nodes => nodes.map(node => ({
      title: node.innerText.replace(/^# /, '').trim(),
      slot: Number(window.getComputedStyle(node).getPropertyValue('--am-slot')),
      picture: window.getComputedStyle(node, '::before').backgroundImage
    })))
    for (const { title, slot, picture } of visible) {
      assert.equal(titles[slot - 1], title)
      assert(picture.includes('data:image/webp'))
      seen.set(slot, picture)
    }
  }
  await recordVisibleCovers()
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
  await paintedLayer('motion')
  await paintedLayer('background')
  await tapBlock(editor.locator('blockquote').first(), 'quote')
  await tapBlock(editor.locator('h2.mu-atx-heading').first(), 'heading')
  await expect(response('arrival')).toHaveCount(0)
  await isolateGestureInput(app, page)
  await host.evaluate(el => el.dispatchEvent(new window.CompositionEvent('compositionstart', { bubbles: true })))
  await pointer('click')
  await host.evaluate(el => el.dispatchEvent(new window.CompositionEvent('compositionend', { bubbles: true })))
  await expect(response('click')).toHaveCount(0)
  await pointer('click')
  await painted('click')
  // A busy renderer can spend the entire short hold in a Playwright canvas readback.
  await pointer('pointerdown', 0, 1, 530)
  await painted('release')
  const quick = await response('release').evaluate(el => el.getBoundingClientRect().width)
  await expect(response('click')).toHaveCount(0)
  await expect(response('release')).toHaveCount(0)
  await pointer('pointerdown', 0, 1)
  await painted('charge')
  await page.waitForTimeout(1470)
  await pointer('pointerup')
  await painted('release')
  // The backing store has a pixel budget that can cap both effects on a high-DPI display.
  const full = await response('release').evaluate(el => el.getBoundingClientRect().width)
  assert(full > quick, 'A longer hold should widen the strike')
  await expect(response('charge')).toHaveCount(0)
  await expect(response('click')).toHaveCount(0)
  await pointer('pointerdown', 0, 1)
  await painted('charge')
  await pointer('pointercancel')
  await expect(response('charge')).toHaveCount(0)
  await expect(response('release')).toHaveCount(0)
  await pointer('pointerdown', 0, 1)
  await painted('charge')
  await host.evaluate(el => {
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new window.PointerEvent('pointermove', {
      bubbles: true, buttons: 1, pointerType: 'mouse', clientX: r.left + r.width * 0.73, clientY: r.top + 80
    }))
  })
  await expect(response('charge')).toHaveCount(0)
  await pointer('pointerup')
  await expect(response('release')).toHaveCount(0)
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
  await expect(response('move')).toHaveCount(0)
  for (const [sign, pressed] of [[1, false], [-1, false], [1, true], [-1, true]]) {
    await host.evaluate((el, { sign, pressed }) => {
      const r = el.getBoundingClientRect()
      const start = { bubbles: true, pointerType: 'mouse', clientX: r.left + r.width / 2 + 95, clientY: r.top + r.height / 2 }
      if (pressed) el.dispatchEvent(new window.PointerEvent('pointerdown', { ...start, buttons: 1 }))
      for (let i = 0; i <= 48; i++) {
        const angle = sign * i * Math.PI / 24
        el.dispatchEvent(new window.PointerEvent('pointermove', {
          pointerType: 'mouse',
          isPrimary: true,
          bubbles: true,
          buttons: pressed ? 1 : 0,
          clientX: r.left + r.width / 2 + 95 * Math.cos(angle),
          clientY: r.top + r.height / 2 + 95 * Math.sin(angle)
        }))
      }
      if (pressed) {
        el.dispatchEvent(new window.PointerEvent('pointerup', start))
        el.dispatchEvent(new window.MouseEvent('click', start))
      }
    }, { sign, pressed })
    await painted(sign > 0 ? 'clockwise' : 'counterclockwise')
    await expect(response(sign > 0 ? 'counterclockwise' : 'clockwise')).toHaveCount(0)
    await expect(response('charge')).toHaveCount(0)
    await expect(response('release')).toHaveCount(0)
    await expect(response('click')).toHaveCount(0)
  }
  await pointer('pointerleave')
  await painted('departure')
  await pointer('pointerenter')
  await painted('arrival')
  await expect(response('arrival')).toHaveCount(0)
  await expect(response('departure')).toHaveCount(0)
  const tabs = editor.locator('.mu-content-tab')
  await tabs.nth(1).click()
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await expect(editor.getByText('暮色压上窗棂，桌边依旧摆着两只碗。第二只碗下，压着一张写好归期的纸条。', { exact: true })).toBeVisible()
  await tapBlock(headings.first(), 'pass')
  const end = editor.locator('.toc-container [role="link"]').filter({ hasText: '并肩天涯' })
  await end.click()
  const lastHeading = editor.locator('h1.mu-setext-heading').filter({ hasText: '并肩天涯' })
  await expect(lastHeading).toBeInViewport()
  await expect(lastHeading).toHaveCSS('--am-slot', '7')
  await recordVisibleCovers()
  assert.equal(seen.size, 7)
  assert.equal(new Set(seen.values()).size, 7)
  await tapBlock(lastHeading, 'oath')
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, extensions)
  await expect(editor.locator('.mu-github-alert')).toHaveCount(5)
  await expect(editor.locator('mark')).toHaveCSS('background-image', /linear-gradient/)
  await expect(editor.locator('.mu-code-block').first()).toHaveCSS('box-shadow', /inset/)
  await expect(editor.locator('.mu-frontmatter')).toHaveCSS('box-shadow', /inset/)
  await expect(editor.locator('kbd')).toHaveCSS('border-bottom-width', '2px')
  await expect(editor.locator('.mu-inline-diff-addition')).toHaveCSS('color', 'rgb(18, 88, 78)')
  await expect(editor.locator('.mu-inline-blank')).toHaveCSS('text-decoration-style', 'dotted')
  await expect(editor.locator('.mu-auto-link')).toHaveCSS('text-decoration-style', 'dotted')
  await expect(editor.locator('.mu-reference-link')).toHaveCSS('text-decoration-style', 'dashed')
  await expect(editor.locator('.mu-inline-diff-deletion')).toHaveCSS('text-decoration-line', 'line-through')
  await expect(editor.locator('.mu-checkbox-checked ~ .mu-paragraph')).toHaveCSS('text-decoration-line', 'line-through')
  await expect(editor.locator('.mu-indented-code')).toHaveCSS('box-shadow', /inset/)
  const colors = await editor.locator('.mu-github-alert').evaluateAll(alerts =>
    new Set(alerts.map(alert => window.getComputedStyle(alert).borderInlineStartColor)).size)
  assert.equal(colors, 5)
  // Bring the remaining blocks into the editor's rendered window.
  await editor.locator('.mu-github-alert').last().evaluate(el => el.scrollIntoView({ block: 'start' }))
  await expect(editor.locator('figure.mu-math-block .mu-math-preview')).toHaveCSS('box-shadow', /inset/)
  await expect(editor.locator('.mu-input-box [data-input-box]')).toHaveCSS('border-top-style', 'dashed')
  await expect(editor.locator('.mu-footnote')).toHaveCSS('box-shadow', /inset/)
  const toggle = editor.locator('.mu-fold-block-toggle')
  await toggle.click()
  await expect(editor.locator('.mu-fold-block-open')).toHaveCount(0)
  await toggle.click()
  await expect(editor.locator('.mu-fold-block-open')).toBeVisible()
  await isolateGestureInput(app, page)
  await expect(response('arrival')).toHaveCount(0)
  await expect(response('departure')).toHaveCount(0)
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, '# 岭北山人\n\n仗剑旧游。\n')
  await painted('departure')
  await painted('arrival')
  await expect(page.locator('.tabs-container > li')).toHaveCount(3)
  await tapBlock(headings.first(), 'pass')
  await page.locator('.covers-trigger').first().evaluate(el => el.click())
  await expect(page.locator('.covers-list button')).toHaveCount(7)
  await page.locator('.covers-menu .effects-trigger').click()
  const gallery = page.frameLocator('iframe[data-plugin-layer="gallery"]')
  await expect(gallery.locator('nav button')).toHaveCount(7)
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
  assert.equal(frames.size, 33)
  await gallery.locator('.speed').click()
  await expect(gallery.locator('.speed')).toHaveText('0.5×')
  await gallery.locator('.play').click()
  await expect.poll(() => slider.inputValue()).not.toBe('480')
  assert.deepEqual(errors, [])
  console.log('Verified Ye Dingzhi installation, seven covers, extended Markdown, gestures, tab changes and 33 distinct gallery effects')
} finally {
  await app.close()
}
