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
const entry = read('plugins.json').plugins.find(p => p.id === 'kagome-shikon')
const pack = read(entry.manifest.path)
const fixture = [
  '---\ntitle: 战国手札\n---',
  '# 风过御神木', '> 再走一趟吧。书包里还有两份便当，分给大家刚好。',
  '神社的早晨\n-----', '风从井口吹来。阿离把**箭筒**往肩上一提，听见远处有人喊她的名字。', '---',
  '| 随身物品 | 来处 | 用处 |\n| --- | --- | ---: |\n| 长弓 | 梓山 | 破魔 |\n| 玻璃瓶 | 日暮家 | 收集碎片 |',
  '<!-- tabs -->', '## | 现代', '日暮神社', '## | 战国', '食骨之井', '<!-- /tabs -->', '[TOC]',
  '# 破魔之矢', '# 日暮归途', '# 梓弓映心', '# 四魂之愿', '井畔明日\n======='
].join('\n\n')
const inline = [
  '# 破魔之矢', '### 林中微光', '#### 听风', '##### 落樱', '###### 回程',
  '**箭羽** *弓弦* ==灵光== ~~迷雾~~ [-破碎-] {+净化+} H~2~O x^2^ `wish` <kbd>Esc</kbd>',
  '[神社](https://example.org) [回程][x] <https://example.org> [^a] $x^2$ :sparkles:',
  '[x]: https://example.org', '[^a]: 两个时代之间。',
  '1. 现代', 'a. 战国', '- 弓箭\n  - 破魔', '- [x] 收好碎片\n- [ ] 带上便当',
  '# 日暮归途', '> 一棵树\n>\n> > 两个时代',
  ...['NOTE', 'TIP', 'IMPORTANT', 'WARNING', 'CAUTION'].map(kind => '> [!' + kind + ']\n> 井边的留言。'),
].join('\n\n')
const blocks = [
  '# 梓弓映心', '    indented code', '```ts title="wish.ts" {2}\nconst bow = 1\nconst wish = 2\n```',
  '$$\nx^2\n$$', '<div>神社</div>', '```mermaid\ngraph LR\n  Past-->Present\n```',
  '# 四魂之愿', '<!-- fold open -->', '**给自己的信**', '五百年的风', '<!-- /fold -->',
  '<u data-blank="answer">＿＿＿＿</u>', '```input\n愿望\n```',
  '井畔明日\n=======', '我回来了。'
].join('\n\n')
const { app, page } = await launchWithMarkdown(fixture, {
  env: stargazerEnv,
  preferences: {
    language: 'zh-CN',
    superSubScript: true,
    footnote: true,
    highlightSyntax: true,
    inlineDiff: true,
    fancyLists: true,
    githubAlerts: true,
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
  await page.setViewportSize({ width: 1260, height: 960 })
  const picker = page.locator('.theme-picker')
  await clickMenuById(app, 'previewThemes')
  await picker.locator('.theme-sources button').last().click()
  await picker.getByRole('searchbox').fill('阿离')
  const row = picker.locator('[data-theme-key="plugin:kagome-shikon"]')
  await row.locator('.download-theme').click()
  await row.locator('[data-theme-id="kagome-shikon"]').waitFor({ timeout: 90000 })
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
  const doc = host.locator('.mu-container').first()
  const styled = async (selector, prop, match) => {
    await expect(doc.locator(selector).first()).toHaveCSS(prop, match, { timeout: 5000 })
  }
  await styled('h2.mu-setext-heading', 'background-image', /data:image/)
  await styled('.mu-frontmatter', 'background-image', /linear-gradient/)
  await styled('.mu-table-inner tr:last-child > :last-child', 'text-align', 'right')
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
  const art = ['journey', 'arrow', 'scarf', 'azusa', 'shikon', 'tomorrow']
  for (const [i, heading] of (await doc.locator('h1').all()).entries()) {
    await heading.scrollIntoViewIfNeeded()
    await heading.evaluate(async el => {
      for (let step = 0; step < 3; step++) await new Promise(resolve => window.requestAnimationFrame(resolve))
      const r = el.getBoundingClientRect()
      el.dispatchEvent(new window.MouseEvent('click', {
        bubbles: true, detail: 1, clientX: r.left + r.width * 0.82, clientY: r.top + r.height / 2
      }))
    })
    await painted(art[i])
  }
  await page.setViewportSize({ width: 500, height: 840 })
  const overlap = await doc.locator('h1').evaluateAll(nodes => nodes.some(node => {
    const title = node.querySelector('.mu-content')
    return title.scrollWidth > title.clientWidth + 1 || title.getBoundingClientRect().right > node.getBoundingClientRect().x + node.clientWidth * 0.5
  }))
  assert.equal(overlap, false)
  await page.setViewportSize({ width: 1260, height: 960 })
  const second = doc.locator('.mu-content-tab').nth(1)
  await second.click()
  await expect(second).toHaveAttribute('aria-selected', 'true')
  await expect(doc.getByText('食骨之井', { exact: true })).toBeVisible()
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, inline)
  await expect(doc.locator('h3')).toHaveCount(1)
  await styled('strong.mu-inline-rule', 'color', 'rgb(164, 50, 78)')
  await styled('em.mu-inline-rule', 'color', 'rgb(48, 107, 89)')
  await styled('del.mu-inline-rule:not(.mu-inline-diff-deletion)', 'text-decoration-line', 'line-through')
  for (const tag of ['h3', 'h4', 'h5']) await styled(tag, 'background-image', /data:image/)
  await styled('h6', 'border-left-style', 'double')
  await styled('mark', 'background-image', /linear-gradient/)
  await styled('.mu-inline-diff-addition', 'box-shadow', /inset/)
  await styled('.mu-inline-diff-deletion', 'box-shadow', /inset/)
  await styled('sub', 'color', 'rgb(17, 89, 72)')
  await styled('sup:not(.mu-inline-footnote-identifier)', 'color', 'rgb(116, 62, 113)')
  await styled('kbd', 'box-shadow', /rgb/)
  await styled('code.mu-inline-rule', 'color', 'rgb(141, 40, 77)')
  await styled('.mu-inline-footnote-identifier', 'box-shadow', /inset/)
  await styled('.mu-footnote', 'background-image', /linear-gradient/)
  await styled('.mu-auto-link', 'text-decoration-style', 'dotted')
  await styled('.mu-reference-link', 'text-decoration-style', 'dashed')
  await styled('.mu-checkbox-checked ~ .mu-paragraph', 'text-decoration-line', 'line-through')
  await styled('.mu-math-render', 'color', 'rgb(95, 55, 111)')
  const colors = await doc.locator('.mu-alert-title').evaluateAll(nodes => nodes.map(el => window.getComputedStyle(el).color))
  assert.equal(new Set(colors).size, 5)
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, blocks)
  await expect(doc.locator('.mu-fold-block-toggle')).toHaveCount(1)
  await styled('.mu-inline-blank', 'background-color', 'rgb(255, 241, 229)')
  await styled('.mu-input-box [data-input-box]', 'box-shadow', /inset/)
  await styled('.mu-indented-code', 'border-inline-start-width', '3px')
  await styled('.mu-code-block-title', 'background-image', /linear-gradient/)
  await styled('.mu-math-preview', 'background-image', /linear-gradient/)
  await styled('.mu-diagram-header', 'background-image', /linear-gradient/)
  const toggle = doc.locator('.mu-fold-block-toggle')
  await toggle.click()
  await expect(doc.locator('.mu-fold-block-open')).toHaveCount(0)
  await toggle.click()
  await expect(doc.getByText('五百年的风', { exact: true })).toBeVisible()

  await expect(response('arrival')).toHaveCount(0)
  await expect(response('departure')).toHaveCount(0)
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, '# 风过御神木\n\n往井边去。\n')
  await painted('departure')
  await painted('arrival')
  await expect(page.locator('.tabs-container > li')).toHaveCount(4)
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
  console.log('Verified Kagome installation, six covers, Markdown extensions, gestures, tab changes and 30 different gallery frames')
} finally {
  await app.close()
}
