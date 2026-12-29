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
const entry = read('plugins.json').plugins.find(p => p.id === 'li-changsheng')
const pack = read(entry.manifest.path)
const names = Object.values(pack.options.labels.zh.names)
const fixture = [
  '# ' + names[0], '> 一盏清酒，问尽春秋。', '## 稷下学堂', '---',
  '| 剑谱 | 所见 |\n| --- | --- |\n| 冷暖双剑 | 霜火合璧 |',
  '<!-- tabs -->', '## | 昆仑剑', '大椿', '## | 春水', '风雨', '<!-- /tabs -->', '[TOC]',
  ...names.slice(1, 7).map(title => '# ' + title), names[7] + '\n=======', '# 再入天启城'
].join('\n\n')
const extensions = [
  '---\ntitle: 天启城\n---', '### 春水', '#### 回春', '##### 暮色', '###### 剑谱',
  '**月色** *风雨* ~~缓~~ ==提剑== H~2~O x^2^ [-水-] {+风+} `剑` <kbd>Esc</kbd>',
  '[天启][m] <https://example.org> $r^2$ [^a]', '[m]: https://example.org', '[^a]: 天启城故地。', '- [x] 取剑\n- [ ] 出城',
  ...['NOTE', 'TIP', 'IMPORTANT', 'WARNING', 'CAUTION'].map(type => '> [!' + type + ']\n> 春风过天启城'),
  '    长风破浪', '```ts title="wind.ts" {1}\nconst spring = true\n```', '$$\nx^2\n$$',
  '<u data-blank="春水">＿＿</u>', '```input\n剑名\n```',
  '<!-- fold open -->', '**苍山守望**', '水中映出往事。', '<!-- /fold -->'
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
      if (!url.startsWith('url("data:image/webp;')) throw new Error('Missing cover at slot ' + (images.indexOf(url) + 1))
      const portrait = new window.Image()
      portrait.src = url.slice(5, -2)
      await portrait.decode()
      return [portrait.naturalWidth, portrait.naturalHeight]
    }))
    return { sizes, count: new Set(images.filter(url => url.includes('data:image/webp'))).size }
  })
  assert.equal(pictures.count, 8)
  assert.deepEqual(pictures.sizes, [[3840, 2160], [1665, 936], ...Array(5).fill([1920, 1080]), [2172, 724]])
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
      await new Promise(resolve => window.window.requestAnimationFrame(resolve))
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
  await block.evaluate(async el => {
    let y = el.getBoundingClientRect().top
    let stable = 0
    const deadline = performance.now() + 3000
    while (stable < 4 && performance.now() < deadline) {
      await new Promise(resolve => window.requestAnimationFrame(resolve))
      const next = el.getBoundingClientRect().top
      stable = Math.abs(next - y) < 0.5 ? stable + 1 : 0
      y = next
    }
  })
  await block.evaluate(el => {
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new window.MouseEvent('click', {
      bubbles: true, detail: 1, clientX: r.left + r.width * 0.82, clientY: r.top + r.height / 2
    }))
  })
  try {
    await painted(effect)
  } catch (error) {
    const visible = await layer.locator('canvas').evaluateAll(nodes => nodes.map(node => node.dataset.response))
    console.error(effect, visible, errors, await block.boundingBox())
    throw error
  }
}

try {
  await mockStargazer(app, page)
  if (!process.argv.includes('--live')) await useFixture()
  await page.bringToFront()
  const picker = page.locator('.theme-picker')
  await clickMenuById(app, 'previewThemes')
  await picker.locator('.theme-sources button').last().click()
  await picker.getByRole('searchbox').fill('大椿春秋')
  const row = picker.locator('[data-theme-key="plugin:li-changsheng"]')
  await row.locator('.download-theme').click()
  await row.locator('[data-theme-id="li-changsheng"]').waitFor({ timeout: 90000 })
  await row.locator('.theme-option').click()
  await checkCovers(page.frameLocator('.theme-sample iframe').locator('.mu-container > h1'))
  const sample = page.frameLocator('.theme-sample iframe')
  for (const item of ['.mu-fold-block-toggle', '.mu-github-alert', '.mu-code-block', '.mu-task-list-checkbox',
    'h2', 'h3', 'h4', 'h5', 'h6', '.mu-input-box', '.mu-code-block-title', '.mu-math-render']) {
    await expect(sample.locator(item).first()).toBeAttached()
  }
  if (process.env.CHANGSHENG_REVIEW) await page.screenshot({ path: join(process.env.CHANGSHENG_REVIEW, 'picker.png') })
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
  if (process.env.CHANGSHENG_REVIEW) {
    await expect(page.getByText('撤销', { exact: true }).first()).toBeHidden()
    await page.screenshot({ path: join(process.env.CHANGSHENG_REVIEW, 'article.png') })
  }
  await tapBlock('blockquote', 'quote')
  await tapBlock('h2.mu-atx-heading', 'heading')
  await expect(host.locator('.mu-table-inner tr:first-child > :first-child').first()).toHaveCSS('color', 'rgb(255, 251, 234)')
  const tabs = host.locator('.mu-content-tab')
  if (process.env.CHANGSHENG_REVIEW) {
    await tabs.last().scrollIntoViewIfNeeded()
    await expect(response('heading')).toHaveCount(0)
    await expect(response('quote')).toHaveCount(0)
    await page.screenshot({ path: join(process.env.CHANGSHENG_REVIEW, 'blocks.png') })
  }
  await tabs.last().click()
  await expect(tabs.last()).toHaveAttribute('aria-selected', 'true')
  await tabs.first().click()
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
  const toc = host.locator('.toc-container .toc-toggle').first()
  await toc.click()
  await expect(toc).toHaveAttribute('aria-expanded', 'false')
  await toc.click()
  await expect(toc).toHaveAttribute('aria-expanded', 'true')
  await host.locator('.mu-container > h1').first().scrollIntoViewIfNeeded()
  await isolateGestureInput(app, page)
  await host.evaluate(el => el.dispatchEvent(new window.CompositionEvent('compositionstart', { bubbles: true })))
  await pointer('click')
  await host.evaluate(el => el.dispatchEvent(new window.CompositionEvent('compositionend', { bubbles: true })))
  await expect(response('click')).toHaveCount(0)
  await pointer('click')
  await painted('click')
  await pointer('dblclick')
  await painted('double')
  await pointer('pointercancel')
  for (let i = 0; i < 3; i++) await pointer('click')
  await painted('combo')
  await pointer('click')
  await pointer('click')
  await painted('cascade')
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
  await painted('breakthrough')
  for (const name of ['click', 'charge', 'release']) await expect(response(name)).toHaveCount(0)
  await pointer('contextmenu', 2)
  await painted('context')
  await page.keyboard.press('Escape')
  await pointer('pointerdown', 1, 4)
  await pointer('pointerup', 1)
  await painted('middle')
  const strike = await response('middle').elementHandle()
  await pointer('auxclick', 1)
  assert(await strike.evaluate(el => el.isConnected), 'A single middle press must fire once')
  await host.evaluate(el => el.dispatchEvent(new window.WheelEvent('wheel', {
    bubbles: true, clientX: 200, clientY: 300, deltaY: 88
  })))
  await painted('wheel')
  await page.waitForTimeout(320)
  await host.evaluate(el => el.dispatchEvent(new window.WheelEvent('wheel', {
    bubbles: true, clientX: 200, clientY: 300, deltaY: -88
  })))
  await painted('updraft')
  await expect(response('wheel')).toHaveCount(0)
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
  await painted('dwell')
  await pointer('pointercancel')
  await host.evaluate(el => {
    const r = el.getBoundingClientRect()
    for (const dx of [0, 45, 115, 170]) {
      el.dispatchEvent(new window.PointerEvent('pointermove', {
        pointerType: 'mouse', clientX: r.left + 180 + dx, clientY: r.top + 230
      }))
    }
  })
  await painted('flick')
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
  await expect(response('counterclockwise')).toHaveCount(0)
  const covers = ['master', 'court', 'rebirth', 'cup', 'twig', 'spring', 'heaven', 'academy']
  for (const [i, kind] of covers.entries()) {
    const title = host.locator('.mu-container > h1').nth(i)
    await title.scrollIntoViewIfNeeded()
    if (process.env.CHANGSHENG_REVIEW) {
      await title.screenshot({ path: join(process.env.CHANGSHENG_REVIEW, 'art-' + kind + '.png') })
    }
    await tapBlock('.mu-container > h1', kind, i)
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
  if (process.env.CHANGSHENG_REVIEW) {
    await expect(response('arrival')).toHaveCount(0)
    await expect(response('departure')).toHaveCount(0)
    await page.screenshot({ path: join(process.env.CHANGSHENG_REVIEW, 'extensions.png') })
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
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, '# 稷下学堂\n\n长风破浪。\n\n# 稷下学堂三十年春秋重归少年时，先生只问今日酒可温\n')
  await painted('departure')
  await painted('arrival')
  await expect(page.locator('.tabs-container > li')).toHaveCount(3)
  await tapBlock('.mu-container > h1', 'master')
  await host.evaluate(el => el.dispatchEvent(new window.Event('scroll')))
  await expect(response('master')).toHaveCount(0)
  await page.locator('.covers-trigger').first().evaluate(el => el.click())
  await expect(page.locator('.covers-list button')).toHaveCount(8)
  const chapters = host.locator('.mu-container > h1')
  await expect(chapters).toHaveCount(2)
  await page.locator('.covers-menu select').selectOption({ index: 1 })
  await page.locator('.covers-list [data-cover="5"]').click()
  await expect(chapters.first()).toHaveCSS('--am-slot', '5')
  await expect(chapters.last()).toHaveCSS('--am-slot', '2')
  const readable = await chapters.last().evaluate(el => {
    const text = el.querySelector('.mu-content').getBoundingClientRect()
    const box = el.getBoundingClientRect()
    return text.right <= box.x + box.width * 0.5 && text.bottom <= box.bottom && el.scrollWidth <= el.clientWidth + 1
  })
  assert(readable, 'Long headings must wrap clear of the portrait')
  await page.locator('.covers-menu footer button:not([class])').click()
  await expect(chapters.first()).toHaveCSS('--am-slot', '1')
  await page.locator('.covers-menu .effects-trigger').click()
  const gallery = page.frameLocator('iframe[data-plugin-layer="gallery"]')
  await expect(gallery.locator('nav button')).toHaveCount(8)
  const effects = gallery.locator('.effects button')
  await expect(effects).toHaveCount(28)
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
    if (process.env.CHANGSHENG_REVIEW && ['clockwise', 'counterclockwise', 'breakthrough', 'middle', 'context', 'charge', 'arrival', 'departure'].includes(kind)) {
      await page.screenshot({ path: join(process.env.CHANGSHENG_REVIEW, 'live-' + kind + '.png') })
    }
    const image = await response(kind, gallery).evaluate(el => {
      const sample = document.createElement('canvas')
      sample.width = sample.height = 64
      sample.getContext('2d').drawImage(el, 0, 0, 64, 64)
      return sample.toDataURL()
    })
    assert(!frames.has(image), kind + ' duplicated another scene')
    frames.add(image)
  }
  assert.equal(frames.size, 36)
  await gallery.locator('.speed').click()
  await expect(gallery.locator('.speed')).toHaveText('0.5×')
  await gallery.locator('.play').click()
  await expect.poll(() => slider.inputValue()).not.toBe('480')
  assert.deepEqual(errors, [])
  console.log('Verified Li Changsheng installation, eight covers, pins, long titles, ornaments, gestures, tab changes and 36 different gallery frames')
} finally {
  await app.close()
}
