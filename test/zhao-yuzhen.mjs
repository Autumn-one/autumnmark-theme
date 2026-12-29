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
const entry = read('plugins.json').plugins.find(p => p.id === 'zhao-yuzhen')
const pack = read(entry.manifest.path)
const names = Object.values(pack.options.labels.zh.names)
const fixture = [
  '# ' + names[0], '> 山中听雪，剑下生花。', '## 问剑', '---',
  '| 剑术 | 所见 |\n| --- | --- |\n| 无量剑阵 | 剑气 |',
  '<!-- tabs -->', '## | 桃木剑', '桃花', '## | 离火', '融雪', '<!-- /tabs -->', '[TOC]',
  ...names.slice(1, 7).map(title => '# ' + title), names[7] + '\n=======', '# 再入青城'
].join('\n\n')
const extensions = [
  '---\ntitle: 青城\n---', '### 离火', '#### 下山', '##### 暮色', '###### 剑谱',
  '**青霄** *道法* ~~缓~~ ==出剑== H~2~O x^2^ [-水-] {+火+} `剑` <kbd>Esc</kbd>',
  '[青城][m] <https://example.org> $r^2$ [^a]', '[m]: https://example.org', '[^a]: 青城故地。', '- [x] 取剑\n- [ ] 下山',
  ...['NOTE', 'TIP', 'IMPORTANT', 'WARNING', 'CAUTION'].map(type => '> [!' + type + ']\n> 风过青城'),
  '    剑起长空', '```ts title="spring.ts" {1}\nconst spring = true\n```', '$$\nx^2\n$$',
  '<u data-blank="离火">＿＿</u>', '```input\n剑名\n```',
  '<!-- fold open -->', '**离火催春**', '庭中桃树开花。', '<!-- /fold -->'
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
    themeMotionPauseBackground: false,
    footnote: true,
    superSubScript: true,
    highlightSyntax: true,
    inlineDiff: true,
    githubAlerts: true,
    themeExperiences: [{ id: entry.id, level: 'full' }]
  }
})
page.setDefaultTimeout(30000)
const errors = []
page.on('pageerror', error => errors.push(error.message))
page.on('console', msg => {
  if (msg.type() === 'error' && /am-theme:|Content Security Policy/.test(msg.text())) errors.push(msg.text().slice(0, 200))
})

async function checkCovers (headings, countExpected = 8) {
  await expect(headings).toHaveCount(countExpected, { timeout: 20000 })
  for (let i = 0; i < countExpected; i++) await expect(headings.nth(i)).toHaveCSS('--am-slot', String(i % 8 + 1))
  const pictures = await headings.evaluateAll(async nodes => {
    const images = nodes.map(node => window.getComputedStyle(node, '::before').backgroundImage)
    const sizes = await Promise.all(images.slice(0, 8).map(async url => {
      const portrait = new window.Image()
      portrait.src = url.slice(5, -2)
      await portrait.decode()
      return [portrait.naturalWidth, portrait.naturalHeight]
    }))
    return { sizes, count: new Set(images.filter(url => url.includes('data:image/webp'))).size }
  })
  assert.equal(pictures.count, 8)
  assert.deepEqual(pictures.sizes, [[1920, 1080], [1920, 1080], [1920, 1080], [1920, 1080], [1011, 565], [1013, 566], [1011, 566], [1012, 567]])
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

async function tapBlock (selector, effect, index = 0) {
  const block = host.locator(selector).nth(index)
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
  await picker.getByRole('searchbox').fill('道剑仙')
  const row = picker.locator('[data-theme-key="plugin:zhao-yuzhen"]')
  await row.locator('.download-theme').click()
  await row.locator('[data-theme-id="zhao-yuzhen"]').waitFor({ timeout: 90000 })
  await row.locator('.theme-option').click()
  await checkCovers(page.frameLocator('.theme-sample iframe').locator('.mu-container > h1'))
  const sample = page.frameLocator('.theme-sample iframe')
  for (const item of ['.mu-fold-block-toggle', '.mu-github-alert', '.mu-code-block', '.mu-task-list-checkbox',
    'h2', 'h3', 'h4', 'h5', 'h6', '.mu-input-box', '.mu-code-block-title', '.mu-math-render']) {
    await expect(sample.locator(item).first()).toBeAttached()
  }
  if (process.env.ZHAO_REVIEW) await page.screenshot({ path: join(process.env.ZHAO_REVIEW, 'picker.png') })
  const sampleColumn = sample.locator('.mu-container').first()
  const previous = await sampleColumn.evaluate(el => [el.style.width, el.style.boxSizing])
  try {
    const first = sampleColumn.locator(':scope > h1').first()
    for (const width of ['345px', '233px']) {
      await sampleColumn.evaluate((el, width) => {
        el.style.boxSizing = 'content-box'
        el.style.width = width
      }, width)
      await expect(first).toHaveCSS('width', width)
      const overflow = await sampleColumn.locator(':scope > h1').evaluateAll(nodes =>
        nodes.filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.textContent))
      assert.deepEqual(overflow, [])
      if (process.env.ZHAO_REVIEW) await first.screenshot({ path: join(process.env.ZHAO_REVIEW, 'narrow-' + width + '.png') })
    }
  } finally {
    await sampleColumn.evaluate((el, [width, boxSizing]) => { Object.assign(el.style, { width, boxSizing }) }, previous)
  }
  await row.locator('.apply-theme').click()
  await expect.poll(() => page.evaluate(async () => (await window.electron.ipcRenderer.invoke('mt::preferences::get')).theme)).toBe(entry.id)
  await picker.locator('.close-picker').click()
  await expect(picker).toBeHidden()
  await isolateGestureInput(app, page)
  await checkCovers(host.locator('.mu-container > h1'), 9)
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
  await expect(host.locator('h1').first()).toHaveCSS('color', 'rgb(18, 75, 73)')
  if (process.env.ZHAO_REVIEW) await page.screenshot({ path: join(process.env.ZHAO_REVIEW, 'article.png') })
  await tapBlock('blockquote', 'quote')
  await tapBlock('h2.mu-atx-heading', 'heading')
  await expect(host.locator('.mu-table-inner tr:first-child > :first-child').first()).toHaveCSS('color', 'rgb(255, 251, 237)')
  const tabs = host.locator('.mu-content-tab')
  if (process.env.ZHAO_REVIEW) {
    await expect(response('heading')).toHaveCount(0)
    await expect(response('quote')).toHaveCount(0)
    await tabs.last().scrollIntoViewIfNeeded()
    await page.screenshot({ path: join(process.env.ZHAO_REVIEW, 'blocks.png') })
  }
  await tabs.last().click()
  await expect(tabs.last()).toHaveAttribute('aria-selected', 'true')
  await tabs.first().click()
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
  await host.locator('.mu-container > h1').first().scrollIntoViewIfNeeded()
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
  await pointer('pointerdown', 0, 1)
  await painted('charge')
  await host.evaluate(el => {
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new window.PointerEvent('pointermove', {
      pointerType: 'mouse', buttons: 1, clientX: r.left + r.width * 0.44, clientY: r.top + r.height * 0.47
    }))
  })
  await expect(response('charge')).toHaveCount(0)
  await pointer('pointerup')
  await expect(response('release')).toHaveCount(0)
  await pointer('pointerdown', 0, 1)
  await painted('charge')
  await page.waitForTimeout(1500)
  await pointer('pointerup')
  await pointer('click')
  await painted('ascend')
  for (const name of ['click', 'charge', 'release']) await expect(response(name)).toHaveCount(0)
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
  const covers = ['spring', 'court', 'leisure', 'violet', 'fire', 'guard', 'spirit', 'vow']
  for (const [i, kind] of covers.entries()) {
    const heading = host.locator('.mu-container > h1').nth(i)
    if (process.env.ZHAO_REVIEW) {
      await heading.scrollIntoViewIfNeeded()
      await expect(response('departure')).toHaveCount(0)
      await heading.screenshot({ path: join(process.env.ZHAO_REVIEW, 'cover-' + kind + '.png') })
    }
    await tapBlock('.mu-container > h1', kind, i)
    if (process.env.ZHAO_REVIEW) await expect(response(kind)).toHaveCount(0)
  }
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, extensions)
  const editor = host.locator('.mu-container')
  const alerts = editor.locator('.mu-github-alert')
  await expect(alerts).toHaveCount(5)
  const colors = await alerts.evaluateAll(nodes => nodes.map(el => window.getComputedStyle(el).borderInlineStartColor))
  assert.equal(new Set(colors).size, 5)
  for (const block of ['.mu-frontmatter', '.mu-indented-code', '.mu-code-block', '.mu-math-preview', '.mu-footnote']) {
    await expect(editor.locator(block).first()).toHaveCSS('box-shadow', /inset/)
  }
  await expect(editor.locator('.mu-code-block-title')).toHaveCSS('background-image', /linear-gradient/)
  await expect(editor.locator('.mu-input-box [data-input-box]')).toHaveCSS('border-top-style', 'dashed')
  await expect(editor.locator('.mu-inline-blank')).toHaveCSS('text-decoration-style', 'dotted')
  await expect(editor.locator('mark')).toHaveCSS('background-image', /linear-gradient/)
  await expect(editor.locator('kbd')).toHaveCSS('border-bottom-width', '2px')
  await expect(editor.locator('.mu-auto-link')).toHaveCSS('text-decoration-style', 'dotted')
  await expect(editor.locator('.mu-reference-link')).toHaveCSS('text-decoration-style', 'dashed')
  await expect(editor.locator('.mu-inline-diff-addition')).toHaveCSS('box-shadow', /inset/)
  await expect(editor.locator('.mu-inline-diff-deletion')).toHaveCSS('text-decoration-line', 'line-through')
  await expect(editor.locator('.mu-checkbox-checked ~ .mu-paragraph')).toHaveCSS('text-decoration-line', 'line-through')
  const fold = editor.locator('.mu-fold-block-toggle')
  await fold.click()
  await expect(editor.locator('.mu-fold-block-open')).toHaveCount(0)
  await fold.click()
  await expect(editor.locator('.mu-fold-block-open')).toBeVisible()
  await isolateGestureInput(app, page)
  await expect(response('arrival')).toHaveCount(0)
  await expect(response('departure')).toHaveCount(0)
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, '# 问剑\n\n剑起长空。\n')
  await painted('departure')
  await painted('arrival')
  await expect(page.locator('.tabs-container > li')).toHaveCount(3)
  await tapBlock('.mu-container > h1', 'spring')
  await host.evaluate(el => el.dispatchEvent(new window.Event('scroll')))
  await expect(response('spring')).toHaveCount(0)
  await page.locator('.covers-trigger').first().evaluate(el => el.click())
  await expect(page.locator('.covers-list button')).toHaveCount(8)
  await page.locator('.covers-menu .effects-trigger').click()
  const gallery = page.frameLocator('iframe[data-plugin-layer="gallery"]')
  await expect(gallery.locator('nav button')).toHaveCount(8)
  const effects = gallery.locator('.effects button')
  await expect(effects).toHaveCount(27)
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
    if (process.env.ZHAO_REVIEW && ['clockwise', 'counterclockwise', 'middle', 'ascend', 'arrival', 'guard', 'context'].includes(kind)) {
      await page.screenshot({ path: join(process.env.ZHAO_REVIEW, 'live-' + kind + '.png') })
    }
    const [image, earlier] = await response(kind, gallery).evaluate(el => {
      const sample = document.createElement('canvas')
      sample.width = sample.height = 64
      const c = sample.getContext('2d')
      function capture () {
        c.clearRect(0, 0, 64, 64)
        c.drawImage(el, 0, 0, 64, 64)
        return sample.toDataURL()
      }
      const mid = capture()
      const range = document.querySelector('input[type=range]')
      range.value = '166'
      range.dispatchEvent(new window.Event('input'))
      return [mid, capture()]
    })
    assert.notEqual(image, earlier, kind + ' did not animate')
    assert(!frames.has(image), kind + ' duplicated another scene')
    frames.add(image)
  }
  assert.equal(frames.size, 35)
  await gallery.locator('.speed').click()
  await expect(gallery.locator('.speed')).toHaveText('0.5×')
  await gallery.locator('.play').click()
  await expect.poll(() => slider.inputValue()).not.toBe('166')
  assert.deepEqual(errors, [])
  console.log('Verified Zhao Yuzhen installation, eight covers, ornaments, gestures, tab changes and 35 different gallery frames')
} finally {
  await app.close()
}
