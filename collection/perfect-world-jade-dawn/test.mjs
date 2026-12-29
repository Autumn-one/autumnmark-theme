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
const id = 'perfect-world-jade-dawn'
const read = path => readFileSync(join(root, path))
const entry = JSON.parse(read('plugins.json')).plugins.find(item => item.id === id)
const manifest = JSON.parse(read(entry.manifest.path))
assert.equal(entry.dark, false)
assert.deepEqual(entry.preview, manifest.files['preview.png'])
const userDataFiles = { 'theme-plugins/installed.json': JSON.stringify([entry]) }
for (const file of [entry.manifest, ...Object.values(manifest.files)]) {
  const data = read(file.path)
  assert.equal(data.length, file.bytes)
  assert.equal(createHash('sha256').update(data).digest('hex'), file.sha256)
  userDataFiles['theme-plugins/files/' + file.sha256] = data
}

const online = process.argv.includes('--online')
const shots = process.env.JADE_DAWN_SHOTS
const { app, page, filePath } = await launchWithMarkdown(manifest.options.samples.zh, {
  suppressErrorDialog: true,
  env: stargazerEnv,
  userDataFiles: online ? {} : userDataFiles,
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
async function capture (name) {
  if (shots) await page.screenshot({ path: join(shots, name + '.png'), scale: 'css' })
}

try {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await mockStargazer(app, page)
  if (online) {
    const catalog = await page.evaluate(() => window.electron.ipcRenderer.invoke('mt::theme::plugin-list'))
    const item = catalog.plugins.find(plugin => plugin.id === id)
    assert.equal(catalog.status, 'ready')
    assert.equal(item?.manifest.sha256, entry.manifest.sha256)
    const preview = await page.evaluate(({ id, revision }) =>
      window.electron.ipcRenderer.invoke('mt::theme::plugin-preview', id, revision), entry)
    assert.match(preview, /^data:image\/png;base64,/)
    await page.evaluate(({ id, revision }) => window.electron.ipcRenderer.invoke('mt::theme::plugin-install', id, revision), entry)
    console.log('Installed from the online list')
  }
  const state = await page.evaluate(() => window.electron.ipcRenderer.sendSync('mt::theme::plugins'))
  assert.deepEqual(state.installed.map(i => i.id), [id])
  const update = await page.evaluate(theme => window.electron.ipcRenderer.invoke('mt::preferences::update', { theme }), id)
  assert.equal(update.status, 'persisted')
  await isolateGestureInput(app, page)
  const host = page.locator('.editor-wrapper').first()
  const layer = name => host.frameLocator('iframe[data-plugin-layer="' + name + '"]')
  const interaction = layer('interaction')
  const response = kind => interaction.locator('[data-response="' + kind + '"]')
  const check = (kind, art) => expect(response(kind)).toHaveAttribute('data-technique', art, { timeout: 2800 })
  await expect(interaction.locator('#pane')).toBeAttached({ timeout: 15000 })
  await expect(layer('motion').locator('.am-title-fx')).toBeAttached()
  await expect(layer('background').locator('.am-air')).toBeAttached()
  const titles = host.locator('.mu-container > h1')
  await expect(titles).toHaveCount(5)
  const art = await titles.evaluateAll(nodes => Promise.all(nodes.map(async node => {
    const before = window.getComputedStyle(node, '::before')
    const image = new window.Image()
    image.src = before.backgroundImage.match(/data:image\/webp;base64,[a-zA-Z0-9+/=]+/)[0]
    await image.decode()
    return [Number(before.getPropertyValue('--am-slot')), image.naturalWidth, image.src.slice(-72)]
  })))
  assert.deepEqual(art.map(row => row[0]), [1, 2, 3, 4, 5])
  assert(art.every(row => row[1] === 1192))
  assert.equal(new Set(art.map(row => row[2])).size, 5)
  await expect(response('document-enter')).toHaveCount(0)
  await capture('editor')
  if (shots) {
    const first = await titles.first().boundingBox()
    const size = await page.evaluate(() => [window.innerWidth, window.innerHeight])
    const clip = { x: Math.max(0, first.x - 20), y: Math.max(0, first.y - 12) }
    clip.width = Math.min(first.width + 40, size[0] - clip.x)
    clip.height = Math.min(clip.width * 0.622, size[1] - clip.y)
    await page.screenshot({ path: join(shots, 'sample.png'), clip, scale: 'css' })
    for (let i = 0; i < 5; i++) {
      await titles.nth(i).screenshot({ path: join(shots, 'cover-' + i + '.png'), scale: 'css' })
    }
    await host.locator('.toc-container').scrollIntoViewIfNeeded()
    await capture('contents')
    await host.locator('table').first().scrollIntoViewIfNeeded()
    await capture('table')
    await host.locator('.mu-content-tabs-bar').scrollIntoViewIfNeeded()
    await capture('tabs')
  }
  console.log('Verified five static portraits')
  const tabs = host.locator('.mu-content-tabs-bar [role="tab"]')
  await expect(tabs).toHaveCount(2)
  await tabs.last().click()
  await expect(tabs.last()).toHaveAttribute('aria-selected', 'true')
  await expect(host.getByText('一枝嫩柳垂进水里', { exact: false }).first()).toBeVisible()
  await expect(tabs.last()).toHaveCSS('color', 'rgb(255, 249, 223)')
  await expect(host.locator('table.mu-table-inner tr:first-of-type td').first()).toHaveCSS('color', 'rgb(255, 251, 221)')
  await expect(host.locator('.toc-title')).toHaveCSS('background-image', /data:image\/webp/)
  await expect(host.locator('.mu-thematic-break')).toHaveCSS('position', 'relative')
  const rule = await host.locator('.mu-thematic-break').evaluate(el => window.getComputedStyle(el, '::before').backgroundImage)
  assert.match(rule, /data:image\/svg/)
  const paragraph = host.locator('.mu-container > p').first()
  const text = await paragraph.innerText()
  await paragraph.click()
  await page.keyboard.insertText('新柳')
  await expect(paragraph).toContainText('新柳')
  await page.keyboard.press('ControlOrMeta+z')
  await expect(paragraph).toHaveText(text)
  console.log('Verified extension tabs, table, contents, divider and text editing')
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  const gesture = (name, button = 0, buttons = 0, dx = 0) => host.evaluate((el, event) => {
    const r = el.getBoundingClientRect()
    const p = {
      clientX: r.left + r.width * 0.38 + event.dx,
      clientY: r.top + r.height * 0.59,
      button: event.button,
      buttons: event.buttons,
      bubbles: true,
      pointerType: 'mouse',
      isPrimary: true
    }
    if (event.name === 'contextmenu') el.addEventListener('contextmenu', e => e.preventDefault(), { once: true })
    el.dispatchEvent(new window.PointerEvent(event.name, p))
  }, { name, button, buttons, dx })
  await gesture('pointerenter')
  await check('arrival', 'grove')
  await gesture('pointermove')
  await gesture('pointermove', 0, 0, 36)
  const lit = el => el.getContext('2d').getImageData(0, 0, el.width, el.height).data.some((v, i) => i % 4 === 3 && v > 55)
  await expect.poll(() => interaction.locator('.willow-trail').evaluate(lit), { intervals: [25, 40] }).toBe(true)
  await gesture('pointerleave')
  await check('departure', 'return')
  await gesture('click')
  await check('click', 'bud')
  await gesture('contextmenu', 2)
  await check('context', 'shelter')
  await gesture('pointerdown', 0, 1)
  await check('charge', 'seed')
  await gesture('pointerup')
  await gesture('click')
  await check('release', 'volley')
  await expect(response('click')).toHaveCount(0)
  await gesture('pointerdown', 0, 1)
  await check('charge', 'seed')
  await gesture('pointercancel')
  await expect(response('charge')).toHaveCount(0)
  await checkAnchors(page, interaction, expect)
  await check('middle', 'chains')
  console.log('Verified pointer gestures, charge, cancel, both circles and middle click')
  for (const [i, technique] of ['village', 'rain', 'heaven', 'sweep', 'vow'].entries()) {
    const title = titles.nth(i)
    await title.scrollIntoViewIfNeeded()
    await title.evaluate(() => new Promise(resolve => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve))))
    await title.evaluate(el => {
      const r = el.getBoundingClientRect()
      el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, clientX: r.left + r.width * 0.78, clientY: r.top + r.height * 0.5 }))
    })
    await check('scene', technique)
  }
  await page.locator('.covers-trigger').first().click()
  await expect(page.locator('.covers-menu [data-cover][aria-pressed="true"]')).toHaveCount(5)
  await page.locator('.covers-menu select').selectOption({ index: 1 })
  await page.locator('.covers-menu [data-cover="5"]').click()
  await expect(titles.first()).toHaveCSS('--am-slot', '5')
  await expect(titles.nth(1)).toHaveCSS('--am-slot', '2')
  await page.locator('.covers-menu footer button:has(+ .done)').click()
  await expect(titles.first()).toHaveCSS('--am-slot', '1')
  await page.locator('.covers-menu .effects-trigger').click()
  const gallery = page.frameLocator('iframe[data-plugin-layer="gallery"]').locator('dialog[open]')
  const choices = gallery.locator('.effects button')
  await expect(choices).toHaveCount(25)
  const prints = new Set()
  for (const button of await choices.all()) {
    const name = await button.getAttribute('data-technique')
    await button.click()
    await gallery.locator('input').evaluate(el => {
      el.value = '.48'
      el.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await expect(gallery.locator('canvas')).toHaveAttribute('data-technique', name)
    const data = await gallery.locator('canvas').evaluate(el => el.toDataURL())
    assert(data.length > 10000, name)
    prints.add(createHash('sha256').update(data).digest('hex'))
    if (['worlds', 'renewal', 'chains', 'shelter', 'volley'].includes(name)) await capture(name)
  }
  assert.equal(prints.size, 25)
  await gallery.locator('header button').click()
  await expect(page.locator('dialog.plugin-gallery[open]')).toHaveCount(0)
  console.log('Verified 25 replays and individual cover pinning')
  const narrow = await page.addStyleTag({ content: '.editor-wrapper .mu-container {width:326px!important;max-width:326px!important}' })
  await expect.poll(() => titles.first().evaluate(el => el.clientWidth)).toBeLessThanOrEqual(326)
  assert(await titles.evaluateAll(nodes => nodes.every(el => el.scrollWidth <= el.clientWidth + 1)))
  await titles.last().scrollIntoViewIfNeeded()
  await capture('narrow')
  await narrow.evaluate(el => el.remove())
  const next = join(dirname(filePath), 'spring.md')
  writeFileSync(next, '新柳\n=====\n\n春日。\n')
  await app.evaluate(({ BrowserWindow, ipcMain }, path) => {
    ipcMain.emit('app-open-file-by-id', BrowserWindow.getAllWindows()[0].id, path)
  }, next)
  await expect(host.locator('h1.mu-setext-heading')).toHaveCSS('--am-slot', '1')
  await check('document-leave', 'farewell')
  await check('document-enter', 'sunrise')
  await page.evaluate(theme => window.electron.ipcRenderer.invoke('mt::preferences::update', {
    themeExperiences: [{ id: theme, level: 'off' }]
  }), id)
  await expect(host.locator('iframe[data-plugin-layer="interaction"]')).toHaveCount(0)
  assert.deepEqual(await getRendererErrors(app), [])
  assert.deepEqual(errors, [])
  console.log('Verified document transitions, Setext and disabling gestures')
} catch (error) {
  await capture('failure')
  throw error
} finally {
  await app.close()
}
