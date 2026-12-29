import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '../..')
const desktop = resolve(process.argv[2] ?? '../autumnmark', 'packages/desktop')
const output = process.argv[3]
const require = createRequire(join(desktop, 'package.json'))
require('tsx/cjs')
const { expect } = require('@playwright/test')
const { launchWithMarkdown, getMarkdownContent, sendIpcToRenderer } = require('./test/e2e/helpers.ts')
const { mockStargazer, stargazerEnv } = require('./test/e2e/stargazer.ts')
const entry = JSON.parse(readFileSync(join(root, 'plugins.json'))).plugins.find(
  (item) => item.id === 'konan-sunshower'
)
const { files, options } = JSON.parse(readFileSync(join(root, entry.manifest.path)))
assert.equal(entry.dark, false)
assert.equal(options.cover.slots.length, 5)
assert.equal(
  new Set(
    Object.values(files)
      .filter((f) => f.path.endsWith('.webp'))
      .map((f) => f.sha256)
  ).size,
  5
)
const dir = mkdtempSync(join(tmpdir(), 'am-sunshower-'))
const folder = join(dir, 'theme-plugins')
mkdirSync(join(folder, 'files'), { recursive: true })
for (const file of [entry.manifest, ...Object.values(files)]) {
  const source = join(root, file.path)
  assert.equal(createHash('sha256').update(readFileSync(source)).digest('hex'), file.sha256)
  copyFileSync(source, join(folder, 'files', file.sha256))
}
writeFileSync(join(folder, 'installed.json'), JSON.stringify([entry]))
// Include the wraparound Setext title within one mounted document window.
const markdown =
  options.samples.zh.split('### 十分钟')[0] +
  '# 雨霁长虹' +
  '\n\n' +
  '纸蝶掠过高塔'.repeat(6) +
  '\n=======================\n\n纸花。'
const { app, page } = await launchWithMarkdown(markdown, {
  env: stargazerEnv,
  userDataDir: dir,
  suppressErrorDialog: true,
  windowLayout: { showSideBar: false },
  preferences: {
    language: 'zh-CN',
    fontSize: 14,
    theme: 'light',
    followSystemTheme: false,
    themeMotion: 'full',
    themeMotionPauseBackground: false,
    themeMotionPauseTyping: true,
    themeMotionReduce: true,
    themeExperiences: [{ id: entry.id, level: 'full' }]
  }
})
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error' && /am-theme:|Content Security Policy/.test(m.text())) errors.push(m.text().slice(0, 200))
})
try {
  page.setDefaultTimeout(5000)
  await mockStargazer(app, page)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await app.evaluate(({ BrowserWindow }) => {
    const win = BrowserWindow.getAllWindows().find((w) => w.isVisible())
    win.setSize(1170, 856)
    win.setIgnoreMouseEvents(true)
  })
  await page.evaluate(async (theme) => {
    window.dispatchEvent(new Event('focus'))
    await window.electron.ipcRenderer.invoke('mt::preferences::update', { theme })
  }, entry.id)
  const body = page.locator('.editor-wrapper')
  const editor = body.locator('.mu-container')
  const interaction = page.frameLocator('[data-plugin-layer="interaction"]')
  const effect = (name) => interaction.locator('canvas[data-response="' + name + '"]')
  const headings = editor.locator(':scope > h1')
  const shot = async (name, item = body) => {
    if (output) await item.screenshot({ scale: 'css', path: join(output, name + '.png') })
  }
  await expect(interaction.locator('#pane')).toBeAttached()
  await expect(editor.locator('.toc-title')).toBeVisible()
  await expect(headings).toHaveCount(6)
  const image = (el, part = '') =>
    el.evaluate((node, part) => globalThis.getComputedStyle(node, part).backgroundImage.slice(0, 880), part)
  assert.match(await image(editor.locator('.mu-thematic-break'), '::before'), /data:image\/svg/)
  assert.match(await image(editor.locator('.mu-table-inner tr').first().locator('td,th').first()), /data:image\/svg/)
  assert.match(await image(editor.locator('.toc-title'), '::after'), /data:image\/svg/)
  await expect(headings.last()).toHaveCSS('--am-slot', '1')
  await expect(page.locator('.document-body.large-file-document')).toHaveCount(0)
  await expect(effect('arrival')).toHaveCount(0)
  await shot('editor')
  for (let i = 0; i < 6; i++) {
    const title = headings.nth(i)
    await title.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const slot = String((i % 5) + 1)
    await expect(title).toHaveCSS('--am-slot', slot)
    await expect.poll(() => image(title, '::before')).toContain('data:image/webp')
    const layout = await title.evaluate((el) => {
      const art = el.getBoundingClientRect()
      const content = el.querySelector('.mu-content').getBoundingClientRect()
      return [art.width, art.height, content.right - art.left, globalThis.getComputedStyle(el).fontSize]
    })
    assert(layout[2] <= layout[0] * 0.49, JSON.stringify(layout))
    if (output) console.log('Chapter', i + 1, layout)
    if (output) await expect(effect('scene')).toHaveCount(0)
    await shot('chapter-' + (i + 1), title)
    if (i === 1) await shot('tabs')
    if (i === 2) await shot('contents')
    await title.evaluate(async (el) => {
      await new Promise((resolve) => globalThis.requestAnimationFrame(() => globalThis.requestAnimationFrame(resolve)))
      const r = el.getBoundingClientRect()
      el.dispatchEvent(
        new globalThis.MouseEvent('click', { bubbles: true, clientX: r.left + r.width * 0.65, clientY: r.top + r.height * 0.5 })
      )
    })
    await expect(effect('scene')).toHaveAttribute('data-slot', slot)
  }
  await expect(effect('scene')).toHaveCount(0)
  const fire = async (name, button = 0, buttons = 0) =>
    body.evaluate(
      (host, [type, button, buttons]) => {
        const r = host.getBoundingClientRect()
        const EventType = type.startsWith('pointer') ? globalThis.PointerEvent : globalThis.MouseEvent
        const gesture = new EventType(type, {
          clientX: r.left + 48,
          clientY: r.top + r.height * 0.5,
          pointerType: 'mouse',
          isPrimary: true,
          button,
          buttons,
          cancelable: true
        })
        if (type === 'contextmenu') gesture.preventDefault()
        host.dispatchEvent(gesture)
      },
      [name, button, buttons]
    )
  for (const [type, key, button] of [
    ['click', 'click', 0],
    ['contextmenu', 'context', 2],
    ['auxclick', 'middle', 1],
    ['pointermove', 'hover', 0],
    ['pointerenter', 'arrival', 0],
    ['pointerleave', 'departure', 0]
  ]) {
    await fire(type, button)
    await expect(effect(key)).toBeAttached()
  }
  await fire('pointerdown', 0, 1)
  await expect(effect('charge')).toBeAttached()
  await fire('pointerup')
  await fire('click')
  await expect(effect('release')).toBeAttached()
  await expect(effect('charge')).toHaveCount(0)
  await expect(effect('click')).toHaveCount(0)
  for (const sign of [1, -1]) {
    const kind = sign === 1 ? 'clockwise' : 'counterclockwise'
    await body.evaluate((el, sign) => {
      const r = el.getBoundingClientRect()
      for (let i = 0; i <= 42; i++) {
        const angle = (sign * Math.PI * i) / 21
        el.dispatchEvent(
          new globalThis.PointerEvent('pointermove', {
            pointerType: 'mouse',
            isPrimary: true,
            clientX: r.left + r.width / 2 + Math.cos(angle) * 98,
            clientY: r.top + r.height / 2 + Math.sin(angle) * 98
          })
        )
      }
    }, sign)
    await expect(effect(kind)).toHaveAttribute('data-technique', sign === 1 ? 'wings' : 'ocean')
    await expect
      .poll(() =>
        effect(kind).evaluate((canvas) => {
          const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
          let visibleSamples = 0
          for (let i = 3; i < pixels.length; i += 32) if (pixels[i] > 100) visibleSamples++
          return visibleSamples
        })
      )
      .toBeGreaterThan(900)
  }
  await expect(effect('counterclockwise')).toHaveCount(0)
  const tabs = editor.getByRole('tab')
  await tabs.nth(1).click()
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await expect(editor.getByText('那一天，他把没讲完的故事托付给了另一个人。')).toBeVisible()
  await tabs.first().click()
  const toggle = editor.locator('.toc-toggle').first()
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await page.locator('.covers-trigger').first().click()
  await page.locator('.covers-menu .effects-trigger').click()
  const gallery = page.frameLocator('[data-plugin-layer="gallery"]')
  const list = gallery.locator('button[data-effect]')
  await expect(list).toHaveCount(28)
  for (const button of await list.all()) {
    await button.click()
    await expect(
      gallery.locator('canvas[data-response="' + (await button.getAttribute('data-effect')) + '"]')
    ).toBeAttached()
  }
  for (const kind of ['clockwise', 'counterclockwise']) {
    await gallery.locator('[data-effect="' + kind + '"]').click()
    if (output) {
      await page.waitForTimeout(kind === 'clockwise' ? 1330 : 1670)
      await shot(kind, page.locator('.plugin-gallery'))
    }
  }
  await gallery.locator('header button').click()
  await expect(page.locator('.plugin-gallery[open]')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await editor.evaluate((el) => {
    el.style.boxSizing = 'content-box'
    el.style.maxWidth = '298px'
    el.style.paddingInline = '0'
  })
  await headings.first().scrollIntoViewIfNeeded()
  await shot('narrow', editor.locator('h1').first())
  await shot('long', headings.last())
  assert(await editor.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await fire('click')
  await expect(interaction.locator('canvas')).toHaveCount(0)
  const value = await getMarkdownContent(page, app)
  for (const token of ['[TOC]', '## | 长门', '纸雨初晴', '---', '纸花。']) assert(value.includes(token))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(interaction.locator('#pane')).toBeAttached()
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, '# 纸花归来\n\n- [ ] 捎一封信\n')
  await expect(effect('departure')).toBeAttached()
  await expect(effect('arrival')).toBeAttached()
  await editor.locator('.mu-task-list-checkbox').first().click()
  await expect(effect('task')).toBeAttached()
  assert.deepEqual(errors, [])
  console.log('Sunshower covers, controls, gestures, gallery, reduced motion and Markdown verified.')
} finally {
  await app.close()
  assert.equal(dirname(resolve(dir)), resolve(tmpdir()))
  rmSync(dir, { recursive: true, force: true })
}
