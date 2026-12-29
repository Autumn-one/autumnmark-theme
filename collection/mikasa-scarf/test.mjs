import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { checkAnchors } from '../../test/pointer-anchors.mjs'

const root = resolve(import.meta.dirname, '../..')
const desktop = resolve(process.argv[2] ?? '../autumnmark', 'packages/desktop')
const require = createRequire(join(desktop, 'package.json'))
require('tsx/cjs')
const { launchWithMarkdown, getRendererErrors, isolateGestureInput } = require('./test/e2e/helpers.ts')
const { mockStargazer, stargazerEnv } = require('./test/e2e/stargazer.ts')
const { expect } = require('@playwright/test')
const read = path => readFileSync(join(root, path))
const id = 'mikasa-scarf'
const entry = JSON.parse(read('plugins.json')).plugins.find(item => item.id === id)
const manifest = JSON.parse(read(entry.manifest.path))
assert.equal(entry.dark, false)
assert.deepEqual(entry.preview, manifest.files['preview.png'])
const local = { 'theme-plugins/installed.json': JSON.stringify([entry]) }
for (const file of [entry.manifest, ...Object.values(manifest.files)]) {
  const bytes = read(file.path)
  assert.equal(bytes.length, file.bytes)
  assert.equal(createHash('sha256').update(bytes).digest('hex'), file.sha256)
  local['theme-plugins/files/' + file.sha256] = bytes
}
const online = process.argv.includes('--online')
const { app, page, filePath } = await launchWithMarkdown(manifest.options.samples.zh, {
  env: stargazerEnv,
  userDataFiles: online ? {} : local,
  suppressErrorDialog: true,
  preferences: {
    language: 'zh-CN',
    theme: 'light',
    followSystemTheme: false,
    themeMotion: 'full',
    themeMotionReduce: false,
    themeMotionPauseTyping: false,
    themeMotionPauseBackground: false,
    themeExperiences: [{ id, level: 'full' }]
  }
})
const errors = []
page.on('pageerror', e => errors.push(e.message))
const window = page.locator('.editor-wrapper').first()
const frame = kind => page.frameLocator('iframe[data-plugin-layer="' + kind + '"]').first()
const ink = frame('interaction')
const response = kind => ink.locator('canvas[data-response="' + kind + '"]')
const verify = (kind, technique) => expect(response(kind)).toHaveAttribute('data-technique', technique, { timeout: 2400 })
const capture = async (name, target = page) => {
  if (process.env.MIKASA_PREVIEWS) {
    await target.screenshot({ path: join(process.env.MIKASA_PREVIEWS, name + '.png'), scale: 'css' })
  }
}

try {
  await mockStargazer(app, page)
  if (online) {
    const result = await page.evaluate(async ({ id, revision }) => {
      const ipc = globalThis.electron.ipcRenderer
      const catalog = await ipc.invoke('mt::theme::plugin-list')
      const found = catalog.plugins.find(item => item.id === id)
      if (!found) return { status: catalog.status }
      const preview = await ipc.invoke('mt::theme::plugin-preview', id, revision)
      await ipc.invoke('mt::theme::plugin-install', id, revision)
      return { status: catalog.status, hash: found.manifest.sha256, preview: preview.slice(0, 22) }
    }, entry)
    assert.deepEqual(result, { status: 'ready', hash: entry.manifest.sha256, preview: 'data:image/png;base64,' })
    console.log('Installed the published plugin through the desktop catalog')
  }
  const status = await page.evaluate(theme =>
    globalThis.electron.ipcRenderer.invoke('mt::preferences::update', { theme }), id)
  assert.equal(status.status, 'persisted')
  await isolateGestureInput(app, page)
  await expect(ink.locator('canvas.thread')).toBeAttached({ timeout: 12000 })
  await expect(frame('background').locator('.breeze')).toBeAttached()
  await expect(frame('motion').locator('.am-title-fx')).toBeAttached()
  for (const layer of ['background', 'motion', 'interaction']) {
    await expect(frame(layer).locator('html')).toHaveCSS('color-scheme', 'light')
  }
  const h1 = window.locator('.mu-container > h1')
  await expect(h1).toHaveCount(5)
  const slots = await h1.evaluateAll(nodes => Promise.all(nodes.map(async node => {
    const css = globalThis.getComputedStyle(node, '::before')
    const image = new globalThis.Image()
    image.src = css.backgroundImage.match(/data:image\/webp;base64,[a-zA-Z0-9+/=]+/)[0]
    await image.decode()
    return [Number(css.getPropertyValue('--am-slot')), image.naturalWidth / image.naturalHeight, image.src.slice(-92)]
  })))
  assert.deepEqual(slots.map(row => row[0]), [1, 2, 3, 4, 5])
  assert.equal(new Set(slots.map(row => row[2])).size, 5)
  assert(slots.every(row => row[1] === 3))
  await expect(response('document-enter')).toHaveCount(0)
  await expect.poll(() => frame('motion').locator('.am-title-fx').evaluate(el =>
    el.getContext('2d').getImageData(0, 0, el.width, el.height).data.some(v => v > 0)
  )).toBe(true)
  if (process.env.MIKASA_PREVIEWS) {
    const browser = await app.browserWindow(page)
    const size = await browser.evaluate(win => win.getContentSize())
    const table = window.locator('.mu-table-inner').first()
    const bottom = await table.evaluate(el => Math.ceil(el.getBoundingClientRect().bottom))
    await browser.evaluate((win, dimensions) => win.setContentSize(...dimensions), [size[0], bottom + 57])
    await expect(table).toBeInViewport({ ratio: 0.99 })
    await capture('catalog', window)
    await browser.evaluate((win, dimensions) => win.setContentSize(...dimensions), size)
    await expect.poll(() => page.evaluate(() => globalThis.innerHeight)).toBe(size[1])
  }
  await capture('editor', window)
  await capture('desktop')
  const rule = window.locator('.mu-thematic-break').first()
  const table = window.locator('.mu-table-inner').first()
  const toc = window.locator('.toc-container').first()
  const tabs = window.locator('.mu-content-tabs-bar').first()
  await expect(toc).toHaveCSS('--toc-ink', '#193d4a')
  assert.match(await rule.evaluate(el => globalThis.getComputedStyle(el, '::before').backgroundImage), /data:image\/svg/)
  await expect(table.locator('tr:first-child > :first-child').first()).toHaveCSS('color', 'rgb(255, 251, 235)')
  await table.scrollIntoViewIfNeeded()
  await capture('table', window)
  await expect(tabs.locator('.mu-content-tab')).toHaveCount(2)
  const tab = tabs.locator('.mu-content-tab').nth(1)
  await tab.click()
  await expect(tab).toHaveAttribute('aria-selected', 'true')
  await expect(tab).toHaveCSS('color', 'rgb(255, 255, 255)')
  await toc.scrollIntoViewIfNeeded()
  await capture('contents', window)
  await h1.first().scrollIntoViewIfNeeded()
  console.log('Five distinct covers, divider, table, tabs and directory passed')
  const paragraph = window.locator('.mu-container > p.mu-paragraph').first()
  const original = await paragraph.innerText()
  await paragraph.click()
  await page.keyboard.insertText('绯红')
  await expect(paragraph).toContainText('绯红')
  await page.keyboard.press('ControlOrMeta+z')
  await expect(paragraph).toHaveText(original)
  await page.keyboard.press('ArrowRight')
  await expect.poll(() => page.evaluate(() => globalThis.getSelection()?.isCollapsed)).toBe(true)
  await page.evaluate(() => globalThis.dispatchEvent(new Event('focus')))
  await expect(response('click')).toHaveCount(0)
  async function send (name, button = 0, buttons = 0) {
    await window.evaluate((el, event) => {
      const box = el.getBoundingClientRect()
      const init = {
        clientX: box.x + box.width * 0.47,
        clientY: box.y + box.height * 0.63,
        button: event.button,
        buttons: event.buttons,
        pointerType: 'mouse',
        bubbles: true,
        isPrimary: true
      }
      if (event.name === 'contextmenu') el.addEventListener(event.name, e => e.preventDefault(), { once: true })
      el.dispatchEvent(new globalThis.PointerEvent(event.name, init))
    }, { name, button, buttons })
  }
  await send('pointerenter')
  await verify('arrival', 'land')
  await expect.poll(async () => {
    await send('pointermove')
    return ink.locator('.thread').evaluate(el => {
      const pixels = el.getContext('2d').getImageData(el.width * 0.47 - 12, el.height * 0.63 - 12, 24, 24)
      return pixels.data.some(v => v > 0)
    })
  }, { intervals: [30, 50, 75] }).toBe(true)
  await send('pointerleave')
  await verify('departure', 'lift')
  await send('pointerenter')
  await send('pointermove')
  await verify('dwell', 'watch')
  await send('pointerleave')
  await send('click')
  await verify('click', 'cross')
  await send('click')
  await verify('combo', 'flurry')
  const title = window.locator('.mu-container h2').first()
  await title.dispatchEvent('click', { button: 0, bubbles: true, clientX: 146, clientY: 277 })
  await verify('heading', 'horizon')
  await send('contextmenu', 2)
  await verify('context', 'hooks')
  await send('pointerdown', 1, 4)
  await send('pointerup', 1)
  await verify('middle', 'wings')
  await send('pointerdown', 0, 1)
  await verify('charge', 'windup')
  await expect.poll(() => response('charge').evaluate(c => {
    const ctx = c.getContext('2d')
    return ctx.getImageData(0, 0, c.width, c.height).data.some(v => v > 0)
  })).toBe(true)
  await send('pointerup')
  await send('click')
  await verify('release', 'thunder')
  await expect(response('charge')).toHaveCount(0)
  await expect(response('click')).toHaveCount(0)
  await send('pointerdown', 0, 1)
  await verify('charge', 'windup')
  await send('pointercancel')
  await expect(response('charge')).toHaveCount(0)
  await expect(response('release')).toHaveCount(0)
  await window.evaluate(el => {
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new globalThis.WheelEvent('wheel', { deltaY: 96, clientX: r.x + 120, clientY: r.y + 100 }))
  })
  await verify('wheel', 'vents')
  await window.evaluate(el => {
    const r = el.getBoundingClientRect()
    for (const [name, x, buttons] of [['pointerdown', 94, 1], ['pointermove', 186, 1], ['pointerup', 220, 0]]) {
      el.dispatchEvent(new globalThis.PointerEvent(name, {
        clientX: r.x + x, clientY: r.y + 114, button: 0, buttons, pointerType: 'mouse', isPrimary: true
      }))
    }
  })
  await verify('stroke', 'zip')
  await expect(response('charge')).toHaveCount(0)
  await checkAnchors(page, ink, expect)
  for (const [sign, art] of [[1, 'cyclone'], [-1, 'barrage']]) {
    await window.evaluate((el, sign) => {
      const r = el.getBoundingClientRect()
      for (let i = 0; i <= 48; i++) {
        const a = i * sign * Math.PI / 24
        el.dispatchEvent(new globalThis.PointerEvent('pointermove', {
          clientX: r.x + r.width * 0.5 + 99 * Math.cos(a),
          clientY: r.y + r.height * 0.55 + 98 * Math.sin(a),
          isPrimary: true,
          pointerType: 'mouse'
        }))
      }
    }, sign)
    await verify('circle', art)
    await expect(response('circle')).toHaveAttribute('data-direction', sign > 0 ? 'clockwise' : 'counterclockwise')
  }
  await paragraph.click()
  await page.keyboard.press('ControlOrMeta+a')
  await verify('select-all', 'perimeter')
  await page.keyboard.press('ArrowRight')
  await expect(response('select-all')).toHaveCount(0)
  await paragraph.click()
  const editor = await app.browserWindow(page)
  await editor.evaluate(win => win.webContents.send('mt::editor-edit-action', 'selectAll'))
  await verify('select-all', 'perimeter')
  await page.keyboard.press('ArrowRight')
  await expect(response('select-all')).toHaveCount(0)
  console.log('Editing, pointer tracking, charge, cancellation, both directions, middle click and Select All passed')
  for (const [i, art] of ['dawn', 'grove', 'breach', 'winter', 'tide'].entries()) {
    const heading = h1.nth(i)
    await heading.scrollIntoViewIfNeeded()
    await expect(heading).toHaveCSS('--am-slot', String(i + 1))
    if (process.env.MIKASA_PREVIEWS) await expect(response('scene')).toHaveCount(0)
    await heading.evaluate(() => new Promise(resolve => globalThis.requestAnimationFrame(() => globalThis.requestAnimationFrame(resolve))))
    await capture('chapter' + (i + 1), heading)
    await heading.evaluate(el => {
      const r = el.getBoundingClientRect()
      el.dispatchEvent(new globalThis.MouseEvent('click', {
        clientX: r.left + r.width * 0.72, clientY: r.top + r.height * 0.51, bubbles: true
      }))
    })
    await verify('scene', art)
  }
  await h1.first().scrollIntoViewIfNeeded()
  await page.locator('.covers-trigger').first().click()
  await expect(page.locator('.covers-menu [data-cover][aria-pressed="true"]')).toHaveCount(5)
  await page.locator('.covers-menu select').selectOption({ index: 1 })
  await page.locator('.covers-menu [data-cover="5"]').click()
  await expect(h1.first()).toHaveCSS('--am-slot', '5')
  await expect(h1.nth(1)).toHaveCSS('--am-slot', '2')
  await page.locator('.covers-menu footer button:has(+ .done)').click()
  await expect(h1.first()).toHaveCSS('--am-slot', '1')
  await page.locator('.covers-menu .effects-trigger').click()
  const gallery = frame('gallery').locator('dialog[open]')
  const picks = gallery.locator('nav button')
  await expect(picks).toHaveCount(30)
  await expect(gallery.locator('button[data-effect=scene]')).toHaveCount(5)
  const samples = new Set()
  const distinct = new Set()
  for (const button of await picks.all()) {
    const kind = await button.getAttribute('data-effect')
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(gallery.locator('canvas')).toHaveAttribute('data-response', kind)
    await gallery.locator('input').fill('0.4')
    await expect(gallery.locator('footer button').first()).toHaveText('播放')
    const painted = await gallery.locator('canvas').evaluate(el => {
      const rgba = el.getContext('2d').getImageData(0, 0, el.width, el.height).data
      let count = 0
      for (let i = 3; i < rgba.length; i += 16) {
        if (rgba[i] > 60) count++
      }
      return count
    })
    assert(painted > 12, kind + ' drew only ' + painted + ' pixels')
    samples.add(painted)
    distinct.add(await gallery.locator('canvas').getAttribute('data-technique'))
    if (['clockwise', 'counterclockwise', 'release', 'middle', 'context', 'charge', 'click', 'select-all'].includes(kind)) {
      await capture(kind, gallery)
      if (kind === 'counterclockwise' || kind === 'clockwise') {
        await gallery.locator('input').fill('0.7')
        await capture(kind + '-impact', gallery)
      }
    }
  }
  assert(samples.size >= 23)
  assert.equal(distinct.size, 30)
  await gallery.locator('footer button').nth(1).click()
  await expect(gallery.locator('footer button').first()).toHaveText('暂停')
  await gallery.locator('footer button').last().click()
  await expect(page.locator('dialog.plugin-gallery[open]')).toHaveCount(0)
  console.log('Cover effects, pinning, 30 gallery entries, seeking and replay passed')
  await h1.first().scrollIntoViewIfNeeded()
  const narrow = await page.addStyleTag({ content: '.editor-wrapper .mu-container{width:340px!important;max-width:340px!important}' })
  await expect.poll(() => h1.first().evaluate(el => el.clientWidth)).toBeLessThanOrEqual(340)
  await capture('narrow', h1.first())
  await h1.first().locator('.mu-content').click()
  await page.keyboard.insertText('远征归来沿着旧路走到海边')
  await expect(h1.first()).toContainText('远征归来')
  await paragraph.click()
  await expect.poll(() => h1.first().evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
  await expect(response('click')).toHaveCount(0)
  await capture('long', h1.first())
  await page.keyboard.press('ControlOrMeta+z')
  await expect(h1.first()).not.toContainText('远征归来')
  await narrow.evaluate(el => el.remove())
  const next = join(dirname(filePath), 'patrol.md')
  writeFileSync(next, 'The Red Scarf\n==============\n\nHomeward.\n')
  await app.evaluate(({ BrowserWindow, ipcMain }, path) => {
    ipcMain.emit('app-open-file-by-id', BrowserWindow.getAllWindows()[0].id, path)
  }, next)
  await expect(window.locator('h1.mu-setext-heading')).toHaveCSS('--am-slot', '1')
  await expect.poll(() => ink.locator('canvas[data-response^="document-"]').evaluateAll(
    nodes => nodes.map(n => n.dataset.technique)
  ), { intervals: [30, 55, 80] }).toEqual(['return', 'sortie'])
  await expect.poll(() => response('document-enter').evaluate(c =>
    c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(v => v > 0)
  ), { intervals: [50, 75, 100] }).toBe(true)
  await expect(response('document-enter')).toHaveCount(0)
  console.log('Narrow columns, long headings and both document transitions passed')
  await page.evaluate(theme => globalThis.electron.ipcRenderer.invoke('mt::preferences::update', {
    themeExperiences: [{ id: theme, level: 'off' }]
  }), id)
  await expect(window.locator('iframe[data-plugin-layer="interaction"]')).toHaveCount(0)
  assert.deepEqual(errors, [])
  assert.deepEqual(await getRendererErrors(app), [])
} catch (error) {
  if (errors.length) console.error(errors)
  await capture('failure')
  throw error
} finally {
  await app.close()
}
