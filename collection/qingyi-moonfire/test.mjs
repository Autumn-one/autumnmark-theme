import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { checkAnchors, checkDirections } from '../../test/pointer-anchors.mjs'

const desktop = resolve(process.argv[2] ?? '../autumnmark', 'packages/desktop')
const require = createRequire(join(desktop, 'package.json'))
require('tsx/cjs')
const { launchWithMarkdown, getRendererErrors, isolateGestureInput } = require('./test/e2e/helpers.ts')
const { mockStargazer, stargazerEnv } = require('./test/e2e/stargazer.ts')
const { expect } = require('@playwright/test')
const root = resolve(import.meta.dirname, '../..')
const bytes = file => readFileSync(join(root, file))
const id = 'qingyi-moonfire'
const online = process.argv.includes('--online')
const zh = process.argv.includes('--zh')
const entry = JSON.parse(bytes('plugins.json')).plugins.find(item => item.id === id)
const manifest = JSON.parse(bytes(entry.manifest.path))
assert.equal(entry.dark, false)
assert.equal(manifest.options.cover.slots.length, 5)
const install = { 'theme-plugins/installed.json': JSON.stringify([entry]) }
for (const file of [entry.manifest, ...Object.values(manifest.files)]) {
  const data = bytes(file.path)
  assert.equal(data.length, file.bytes)
  assert.equal(createHash('sha256').update(data).digest('hex'), file.sha256)
  install['theme-plugins/files/' + file.sha256] = data
}

const { app, page, filePath } = await launchWithMarkdown(manifest.options.samples.zh, {
  env: stargazerEnv,
  userDataFiles: online ? {} : install,
  preferences: {
    language: zh ? 'zh-CN' : 'en',
    theme: 'light',
    followSystemTheme: false,
    themeMotion: 'full',
    themeMotionReduce: false,
    themeExperiences: [{ id, level: 'full', pause: false }]
  },
  windowLayout: { showTabBar: true, tabBarMode: 'visible' },
  suppressErrorDialog: true
})

const errors = []
page.on('pageerror', error => errors.push(error.message))
const host = page.locator('.editor-wrapper').first()
const frame = host.frameLocator('iframe[data-plugin-layer="interaction"]')
const effect = name => frame.locator('canvas[data-response="' + name + '"]')
const capture = async name => {
  const output = process.env.MOONFIRE_PREVIEWS
  if (output) await page.screenshot({ path: join(output, name + '.png'), scale: 'css' })
}
const update = prefs => page.evaluate(p => window.electron.ipcRenderer.invoke('mt::preferences::update', p), prefs)
const send = (name, button = 0, buttons = 0, dx = 0) => host.evaluate((el, event) => {
  const r = el.getBoundingClientRect()
  const input = new window.PointerEvent(event.name, {
    pointerType: 'mouse',
    isPrimary: true,
    cancelable: true,
    button: event.button,
    buttons: event.buttons,
    clientX: r.left + r.width * 0.5 + event.dx,
    clientY: r.top + r.height * 0.56
  })
  if (event.name === 'contextmenu') input.preventDefault()
  el.dispatchEvent(input)
}, { name, button, buttons, dx })

try {
  await mockStargazer(app, page)
  if (online) {
    const published = await page.evaluate(() => window.electron.ipcRenderer.invoke('mt::theme::plugin-list'))
    assert.equal(published.status, 'ready')
    const found = published.plugins.find(item => item.id === id)
    assert.equal(found?.manifest.sha256, entry.manifest.sha256)
    assert.equal(found.compatible, true)
    const png = await page.evaluate(({ id, revision }) =>
      window.electron.ipcRenderer.invoke('mt::theme::plugin-preview', id, revision), entry)
    assert.match(png, /^data:image\/png;base64,/)
    await page.evaluate(({ id, revision }) =>
      window.electron.ipcRenderer.invoke('mt::theme::plugin-install', id, revision), entry)
    console.log('Online listing, preview and download verified')
  }
  await page.setViewportSize({ width: 1100, height: 1090 })
  const result = await update({ theme: id })
  assert.equal(result.status, 'persisted')
  await isolateGestureInput(app, page)
  await expect(frame.locator('#pane')).toBeAttached({ timeout: 12000 })
  await expect(host.frameLocator('[data-plugin-layer="motion"]').locator('canvas.am-title-fx')).toBeAttached()
  await expect(host.frameLocator('[data-plugin-layer="background"]').locator('canvas.am-air')).toBeAttached()
  const headings = host.locator('.mu-container > h1')
  await expect(headings).toHaveCount(5)
  await expect(headings.last()).toHaveCSS('--am-slot', '5')
  const art = await headings.evaluateAll(nodes => Promise.all(nodes.map(async node => {
    const css = window.getComputedStyle(node, '::before')
    const img = new window.Image()
    img.src = css.backgroundImage.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/)[0]
    await img.decode()
    return [Number(css.getPropertyValue('--am-slot')), img.naturalWidth / img.naturalHeight, img.src.slice(-120)]
  })))
  assert.deepEqual(art.map(item => item[0]), [1, 2, 3, 4, 5])
  assert.equal(new Set(art.map(item => item[2])).size, 5)
  assert(art.every(item => item[1] === 3))
  await expect(effect('document-enter')).toHaveCount(0)
  await capture('editor')
  const rule = host.locator('.mu-thematic-break').first()
  const ruleStyle = await rule.evaluate(el => window.getComputedStyle(el, '::before').backgroundImage)
  assert.match(ruleStyle, /data:image\/svg/)
  const tabs = host.locator('.mu-content-tab')
  await expect(tabs).toHaveCount(2)
  await tabs.last().click()
  await expect(tabs.last()).toHaveAttribute('aria-selected', 'true')
  await expect(tabs.last()).toHaveCSS('background-image', /data:image\/svg/)
  await expect(host.getByText('水滴倒飞', { exact: false }).first()).toBeVisible()
  await tabs.last().evaluate(el => el.scrollIntoView({ block: 'center' }))
  await expect(effect('click')).toHaveCount(0)
  await capture('tabs')
  const contents = host.locator('.toc-container').first()
  await contents.scrollIntoViewIfNeeded()
  await expect(contents.locator('.toc-title')).toHaveCSS('background-image', /data:image\/webp/)
  await capture('contents')
  await contents.locator('.toc-row [role=link]').filter({ hasText: '神识成刃' }).first().click()
  await expect(headings.nth(2)).toBeInViewport()
  const table = host.locator('.mu-table-inner').first()
  await table.scrollIntoViewIfNeeded()
  await expect(table.locator('tr :is(th,td)').first()).toHaveCSS('background-image', /data:image\/svg/)
  await capture('table')
  await expect(headings.nth(2)).toContainText('神识成刃')
  await expect(headings.nth(2)).toHaveCSS('--am-slot', '3')
  await host.locator('.editor-component').evaluate(el => el.scrollTo({ top: 0, behavior: 'instant' }))
  await expect(headings).toHaveCount(5)
  await isolateGestureInput(app, page)
  console.log('Five decoded covers, divider, tab switch, TOC jump and table verified')

  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await send('pointerenter')
  await expect(effect('arrival')).toBeAttached()
  await send('pointermove')
  await expect(effect('hover')).toBeAttached()
  await send('pointerleave')
  await expect(effect('departure')).toBeAttached()
  await send('click')
  await expect(effect('click')).toBeAttached()
  await send('contextmenu', 2)
  await expect(effect('context')).toBeAttached()
  await send('pointerdown', 1, 4)
  await send('pointerup', 1)
  await expect(effect('middle')).toBeAttached()
  await send('pointerdown', 0, 1)
  await expect(effect('charge')).toBeAttached()
  await send('pointerup')
  await send('click')
  await expect(effect('release')).toBeAttached()
  await expect(effect('charge')).toHaveCount(0)
  await expect(effect('click')).toHaveCount(0)
  await send('pointerdown', 0, 1)
  await expect(effect('charge')).toBeAttached()
  await send('pointermove', 0, 1, 40)
  await expect(effect('charge')).toHaveCount(0)
  await expect(effect('stroke')).toBeAttached()
  await send('pointercancel')
  await checkAnchors(page, frame, expect)
  await host.evaluate(el => el.dispatchEvent(new Event('autumnmark:document-selected')))
  await expect(effect('selection')).toBeAttached()
  console.log('Pointer gestures, charge, cancellation, select all and both circle directions verified')

  for (const [i, name] of ['kindling', 'academy', 'blade', 'mirror', 'mending'].entries()) {
    const h = headings.nth(i)
    await h.scrollIntoViewIfNeeded()
    await h.evaluate(el => {
      const r = el.getBoundingClientRect()
      el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, clientX: r.x + r.width * 0.72, clientY: r.y + r.height * 0.5 }))
    })
    await expect(effect('scene')).toHaveAttribute('data-technique', name)
  }
  await page.locator('.covers-trigger').first().click()
  await expect(page.locator('.covers-menu [data-cover][aria-pressed=true]')).toHaveCount(5)
  await page.locator('.covers-menu select').selectOption({ index: 1 })
  await page.locator('.covers-menu [data-cover="4"]').click()
  await expect(headings.first()).toHaveCSS('--am-slot', '4')
  await page.locator('.covers-menu [data-cover="1"]').click()
  await expect(headings.first()).toHaveCSS('--am-slot', '1')
  await page.locator('.covers-menu .effects-trigger').click()
  const gallery = page.frameLocator('iframe[data-plugin-layer=gallery]')
  await expect(gallery.locator('dialog[open] canvas')).toBeVisible()
  await expect(gallery.locator('[data-effect=scene]')).toHaveCount(5)
  await expect(gallery.locator('.effects button')).toHaveCount(27)
  if (!zh) await checkDirections(gallery, expect)
  const empty = await gallery.locator('dialog').evaluate(el => {
    const canvas = el.querySelector('canvas')
    const slider = el.querySelector('input')
    const empty = []
    for (const button of el.querySelectorAll('.effects button')) {
      button.click()
      for (const time of [0, 0.01, 0.7, 1, 0.4]) {
        slider.value = String(time)
        slider.dispatchEvent(new Event('input'))
      }
      const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)
      if (!pixels.data.some((v, i) => i % 4 === 3 && v > 80)) empty.push(button.dataset.technique)
    }
    return empty
  })
  assert.deepEqual(empty, [])
  for (const key of ['clockwise', 'counterclockwise', 'middle', 'release', 'context', 'combo']) {
    await gallery.locator('[data-technique="' + key + '"]').click()
    await gallery.locator('input[type=range]').evaluate(slider => {
      slider.value = '.42'
      slider.dispatchEvent(new Event('input'))
    })
    await capture(key)
  }
  await page.locator('dialog.plugin-gallery[open] > button').click()
  await expect(page.locator('.plugin-gallery[open]')).toHaveCount(0)
  console.log('Cover actions, pinning and all 27 gallery entries verified')

  const narrow = await page.addStyleTag({ content: '.editor-wrapper .mu-container{width:330px!important;max-width:330px!important}' })
  await headings.first().scrollIntoViewIfNeeded()
  await headings.first().locator('.mu-content').click()
  await page.keyboard.insertText('镜湖尽头一轮青月照亮天仙书院')
  await expect(headings.first()).toContainText('镜湖尽头')
  await expect.poll(() => headings.first().evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
  await capture('narrow')
  await page.keyboard.press('ControlOrMeta+z')
  await expect(headings.first()).not.toContainText('镜湖尽头')
  await narrow.evaluate(el => el.remove())
  const next = join(dirname(filePath), 'moonrise.md')
  writeFileSync(next, '青月初升\n========\n\n天光破晓。\n')
  await app.evaluate(({ BrowserWindow, ipcMain }, file) => {
    ipcMain.emit('app-open-file-by-id', BrowserWindow.getAllWindows()[0].id, file)
  }, next)
  await expect(host.locator('h1.mu-setext-heading')).toHaveCSS('--am-slot', '1')
  await expect.poll(() => frame.locator('[data-response^="document-"]').evaluateAll(nodes =>
    nodes.map(node => node.dataset.technique)), { intervals: [35, 60] }).toEqual(['leave', 'enter'])
  await update({ themeExperiences: [{ id, level: 'off' }] })
  await expect(host.locator('[data-plugin-layer="interaction"]')).toHaveCount(0)
  assert.deepEqual(errors, [])
  assert.deepEqual(await getRendererErrors(app), [])
  console.log('Narrow editing, undo, Setext, document switch and effects off verified')
} catch (error) {
  await capture('failure')
  throw error
} finally {
  await app.close()
}
