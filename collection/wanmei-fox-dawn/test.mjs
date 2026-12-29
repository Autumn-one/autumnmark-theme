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
const id = 'wanmei-fox-dawn'
const read = file => readFileSync(join(root, file))
const entry = JSON.parse(read('plugins.json')).plugins.find(item => item.id === id)
const manifest = JSON.parse(read(entry.manifest.path))
assert.equal(entry.dark, false)
assert.deepEqual(entry.preview, manifest.files['preview.png'])
const online = process.env.FOX_ONLINE === '1'
const userDataFiles = { 'theme-plugins/installed.json': JSON.stringify([entry]) }
for (const file of [entry.manifest, ...Object.values(manifest.files)]) {
  const data = read(file.path)
  assert.equal(data.length, file.bytes)
  assert.equal(createHash('sha256').update(data).digest('hex'), file.sha256)
  userDataFiles['theme-plugins/files/' + file.sha256] = data
}
const { app, page, filePath } = await launchWithMarkdown(manifest.options.samples.zh, {
  suppressErrorDialog: true,
  userDataFiles: online ? {} : userDataFiles,
  env: stargazerEnv,
  preferences: {
    language: 'zh-CN',
    theme: 'light',
    followSystemTheme: false,
    themeMotion: 'full',
    themeMotionReduce: false,
    themeMotionPauseTyping: false,
    themeExperiences: [{ id, level: 'full' }]
  }
})

const capture = async name => {
  if (process.env.FOX_PREVIEWS) {
    await page.screenshot({ path: join(process.env.FOX_PREVIEWS, name + '.png') })
  }
}

try {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await mockStargazer(app, page)
  if (online) {
    const catalog = await page.evaluate(() => window.electron.ipcRenderer.invoke('mt::theme::plugin-list'))
    assert.equal(catalog.status, 'ready')
    const record = catalog.plugins.find(plugin => plugin.id === id)
    assert.equal(record?.manifest.sha256, entry.manifest.sha256)
    const preview = await page.evaluate(({ id, revision }) =>
      window.electron.ipcRenderer.invoke('mt::theme::plugin-preview', id, revision), entry)
    assert.match(preview, /^data:image\/png;base64,/)
    await page.evaluate(({ id, revision }) =>
      window.electron.ipcRenderer.invoke('mt::theme::plugin-install', id, revision), entry)
    console.log('Installed revision', entry.revision, 'from the online catalog')
  }
  const state = await page.evaluate(() => window.electron.ipcRenderer.sendSync('mt::theme::plugins'))
  assert.deepEqual(state.installed.map(i => i.id), [id])
  const result = await page.evaluate(theme => window.electron.ipcRenderer.invoke('mt::preferences::update', { theme }), id)
  assert.equal(result.status, 'persisted')
  await isolateGestureInput(app, page)
  const host = page.locator('.editor-wrapper').first()
  const frame = layer => host.frameLocator('iframe[data-plugin-layer="' + layer + '"]')
  const interactive = frame('interaction')
  await expect(interactive.locator('#pane')).toBeAttached({ timeout: 15000 })
  await expect(frame('motion').locator('.am-title-fx')).toBeAttached()
  await expect(frame('background').locator('.am-air')).toBeAttached()
  for (const layer of ['interaction', 'motion', 'background']) {
    await expect(frame(layer).locator('html')).toHaveCSS('color-scheme', 'light')
  }
  const headings = host.locator('.mu-container > h1')
  await expect(headings).toHaveCount(5)
  const covers = await headings.evaluateAll(items => Promise.all(items.map(async el => {
    const css = window.getComputedStyle(el, '::before')
    const image = new window.Image()
    image.src = css.backgroundImage.match(/data:image\/webp;base64,[a-zA-Z0-9+/=]+/)[0]
    await image.decode()
    return [Number(css.getPropertyValue('--am-slot')), image.naturalWidth / image.naturalHeight, image.src.slice(-80)]
  })))
  assert.deepEqual(covers.map(row => row[0]), [1, 2, 3, 4, 5])
  assert(covers.every(row => row[1] === 3))
  assert.equal(new Set(covers.map(row => row[2])).size, 5)
  const response = kind => interactive.locator('canvas[data-response="' + kind + '"]')
  const check = async (kind, spell) => {
    await expect(response(kind)).toHaveAttribute('data-technique', spell, { timeout: 2700 })
    console.log(kind, spell)
  }
  await expect(response('document-enter')).toHaveCount(0)
  await capture('editor')
  if (process.env.FOX_PREVIEWS) {
    const viewport = page.locator('.editor-component').first()
    await viewport.evaluate(el => { el.scrollTop = 11 })
    const first = await headings.first().boundingBox()
    const end = await host.locator('.mu-thematic-break').first().boundingBox()
    await page.screenshot({
      path: join(process.env.FOX_PREVIEWS, 'catalog.png'),
      clip: { x: first.x - 18, y: first.y - 18, width: first.width + 36, height: end.y + end.height - first.y + 34 },
      scale: 'css'
    })
  }
  const divider = host.locator('.mu-thematic-break').first()
  const table = host.locator('.mu-table-inner').first()
  const tabs = host.locator('.mu-content-tabs-bar').first()
  const toc = host.locator('.toc-container').first()
  await expect(tabs).toBeVisible()
  await expect(toc).toBeVisible()
  await expect(toc).toHaveCSS('--toc-ink', '#772447')
  await expect(table.locator('tr:first-child > :is(td,th)').first()).toHaveCSS('color', 'rgb(116, 35, 70)')
  const rule = await divider.evaluate(el => window.getComputedStyle(el, '::before').backgroundImage)
  assert.match(rule, /data:image\/svg/)
  await table.scrollIntoViewIfNeeded()
  await capture('table')
  const tab = tabs.locator('.mu-content-tab').nth(1)
  await expect(tabs.locator('.mu-content-tab')).toHaveCount(2)
  await tab.click()
  await expect(tab).toHaveAttribute('aria-selected', 'true')
  await expect(tab).toHaveCSS('color', 'rgb(129, 34, 77)')
  await capture('panels')
  await toc.scrollIntoViewIfNeeded()
  await capture('contents')
  await headings.first().scrollIntoViewIfNeeded()
  console.log('Custom rule, table, switchable tabs and table of contents passed')
  const paragraph = host.locator('.mu-container > p.mu-paragraph').first()
  const original = await paragraph.innerText()
  await paragraph.click()
  await page.keyboard.insertText('绯珠')
  await expect(paragraph).toContainText('绯珠')
  await page.keyboard.press('ControlOrMeta+z')
  await expect(paragraph).toHaveText(original)
  await page.keyboard.press('ArrowRight')
  await expect.poll(() => page.evaluate(() => window.getSelection()?.isCollapsed)).toBe(true)
  await expect(response('click')).toHaveCount(0)
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  const send = (name, button = 0, buttons = 0) => host.evaluate((el, event) => {
    const box = el.getBoundingClientRect()
    const p = {
      clientX: box.x + box.width * 0.48,
      clientY: box.y + box.height * 0.63,
      button: event.button,
      buttons: event.buttons,
      bubbles: true,
      pointerType: 'mouse',
      isPrimary: true
    }
    if (event.name === 'contextmenu') el.addEventListener(event.name, e => e.preventDefault(), { once: true })
    el.dispatchEvent(new window.PointerEvent(event.name, p))
  }, { name, button, buttons })
  await send('pointerenter')
  await check('arrival', 'wink')
  const trail = interactive.locator('canvas.fox-trail')
  await expect.poll(async () => {
    await send('pointermove')
    return trail.evaluate(el => {
      const c = el.getContext('2d')
      return c.getImageData(el.width * 0.48 - 12, el.height * 0.63 - 12, 24, 24).data.some(v => v > 0)
    })
  }, { intervals: [25, 40, 80] }).toBe(true)
  await send('pointerleave')
  await check('departure', 'returnToPearl')
  await send('click')
  await check('click', 'touch')
  await send('contextmenu', 2)
  await check('context', 'mirrors')
  await send('pointerdown', 1, 4)
  await send('pointerup', 1)
  await check('middle', 'realm')
  await expect(response('context')).toHaveCount(0)
  await send('pointerdown', 0, 1)
  await check('charge', 'gather')
  await send('pointerup')
  await send('click')
  await check('release', 'release')
  await expect(response('charge')).toHaveCount(0)
  await expect(response('click')).toHaveCount(0)
  await send('pointerdown', 0, 1)
  await check('charge', 'gather')
  await send('pointercancel')
  await expect(response('charge')).toHaveCount(0)
  await host.evaluate(el => {
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new window.WheelEvent('wheel', { deltaY: 120, clientX: r.x + 200, clientY: r.y + 200, bubbles: true }))
  })
  await check('wheel', 'drift')
  await checkAnchors(page, interactive, expect)
  const paths = new Set()
  for (const spin of [1, -1]) {
    await host.evaluate((el, sign) => {
      const box = el.getBoundingClientRect()
      for (let i = 0; i <= 48; i++) {
        const a = sign * Math.PI * i / 24
        el.dispatchEvent(new window.PointerEvent('pointermove', {
          clientX: box.x + box.width / 2 + Math.cos(a) * 98,
          clientY: box.y + box.height / 2 + Math.sin(a) * 94,
          pointerType: 'mouse',
          isPrimary: true
        }))
      }
    }, spin)
    await check('circle', spin > 0 ? 'cut' : 'nineTails')
    await expect(response('circle')).toHaveAttribute('data-direction', spin > 0 ? 'clockwise' : 'counterclockwise')
    await expect.poll(() => response('circle').evaluate(el => {
      const rgba = el.getContext('2d').getImageData(0, 0, el.width, el.height).data
      let count = 0
      for (let i = 3; i < rgba.length; i += 16) {
        if (rgba[i] > 45) count++
      }
      return count
    })).toBeGreaterThan(500)
    paths.add(await response('circle').evaluate(el => el.toDataURL().slice(-1800)))
  }
  assert.equal(paths.size, 2)
  const moves = ['release', 'nineTails', 'cut', 'realm', 'awaken']
  for (const [i, spell] of moves.entries()) {
    const heading = headings.nth(i)
    await expect(heading).toHaveCSS('--am-slot', String(i + 1))
    await heading.scrollIntoViewIfNeeded()
    await capture('cover' + (i + 1))
    await heading.evaluate(() => new Promise(resolve => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve))))
    await heading.evaluate(el => {
      const r = el.getBoundingClientRect()
      el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, clientX: r.left + r.width * 0.78, clientY: r.top + r.height * 0.5 }))
    })
    await check('scene', spell)
    await expect(heading).toHaveCSS('--am-slot', String(i + 1))
  }
  await page.locator('.covers-trigger').first().click()
  await expect(page.locator('.covers-menu [data-cover][aria-pressed="true"]')).toHaveCount(5)
  const scope = page.locator('.covers-menu select')
  await scope.selectOption({ index: 1 })
  await page.locator('.covers-menu [data-cover="5"]').click()
  await expect(headings.first()).toHaveCSS('--am-slot', '5')
  await expect(headings.nth(1)).toHaveCSS('--am-slot', '2')
  await page.locator('.covers-menu footer button:has(+ .done)').click()
  await expect(headings.first()).toHaveCSS('--am-slot', '1')
  await page.locator('.covers-menu .effects-trigger').click()
  const dialog = page.frameLocator('iframe[data-plugin-layer="gallery"]').locator('dialog[open]')
  await expect(dialog.locator('nav button')).toHaveCount(27)
  await expect(dialog.locator('[data-effect="scene"]')).toHaveCount(5)
  for (const kind of ['clockwise', 'counterclockwise', 'release', 'middle', 'context', 'document-enter', 'click', 'charge', 'document-leave']) {
    await dialog.locator('button[data-effect="' + kind + '"]').click()
    await expect(dialog.locator('canvas')).toHaveAttribute('data-response', kind)
    await dialog.locator('input').fill(kind === 'clockwise' ? '435' : '470')
    await expect(dialog.locator('footer button').first()).toHaveText('播放')
    await capture(kind)
  }
  await dialog.locator('footer button').first().click()
  await expect(dialog.locator('footer button').first()).toHaveText('暂停')
  await dialog.locator('footer button').last().click()
  await expect(page.locator('dialog.plugin-gallery[open]')).toHaveCount(0)
  await headings.first().scrollIntoViewIfNeeded()
  const narrow = await page.addStyleTag({ content: '.editor-wrapper .mu-container {width:340px!important;max-width:340px!important}' })
  await expect.poll(() => headings.first().evaluate(el => el.clientWidth)).toBeLessThanOrEqual(340)
  const badge = await headings.first().evaluate(el => {
    const style = window.getComputedStyle(el, '::after')
    return Number.parseFloat(style.height) / Number.parseFloat(style.lineHeight)
  })
  assert(badge <= 1.05)
  await expect(response('arrival')).toHaveCount(0)
  await capture('narrow')
  await headings.first().locator('.mu-content').click()
  await page.keyboard.insertText('神树下的重逢与仙古遗地的那滴血')
  await expect(headings.first()).toContainText('神树下的重逢')
  await paragraph.click()
  await expect.poll(() => headings.first().evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
  await expect(response('click')).toHaveCount(0)
  await capture('long')
  await page.keyboard.press('ControlOrMeta+z')
  await expect(headings.first()).not.toContainText('神树下的重逢')
  await narrow.evaluate(el => el.remove())
  const next = join(dirname(filePath), 'fox.md')
  writeFileSync(next, 'Reunion\n=========\n\nA different sky.\n')
  await app.evaluate(({ BrowserWindow, ipcMain }, path) => {
    ipcMain.emit('app-open-file-by-id', BrowserWindow.getAllWindows()[0].id, path)
  }, next)
  await expect(host.locator('h1.mu-setext-heading')).toHaveCSS('--am-slot', '1')
  await expect.poll(() => interactive.locator('canvas[data-response^="document-"]').evaluateAll(
    nodes => nodes.map(node => node.dataset.technique)
  ), { intervals: [35, 60, 80] }).toEqual(['returnToPearl', 'awaken'])
  console.log('A document switch gathers the doubles before the tree emerges')
  await page.evaluate(theme => window.electron.ipcRenderer.invoke('mt::preferences::update', {
    themeExperiences: [{ id: theme, level: 'off' }]
  }), id)
  await expect(host.locator('iframe[data-plugin-layer="interaction"]')).toHaveCount(0)
  assert.deepEqual(await getRendererErrors(app), [])
  assert.deepEqual(errors, [])
  console.log('Five covers, native editing, gestures and gallery passed.')
} catch (error) {
  await capture('failure')
  throw error
} finally {
  await app.close()
}
