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
const read = file => readFileSync(join(root, file))
const id = 'sunlit-dao'
const online = process.argv.includes('--online')
const zh = process.argv.includes('--zh')
const upgrade = process.argv.includes('--upgrade')
const entry = JSON.parse(read('plugins.json')).plugins.find(p => p.id === id)
const manifest = JSON.parse(read(entry.manifest.path))
assert.equal(entry.dark, false)
assert.equal(manifest.options.cover.slots.length, 5)
function installedCopy () {
  if (!upgrade) return entry
  const path = 'plugins/sunlit-dao/4/manifest.json'
  const data = read(path)
  return {
    ...entry, revision: 4, preview: JSON.parse(data).files['preview.png'],
    manifest: { path, bytes: data.length, sha256: createHash('sha256').update(data).digest('hex') }
  }
}
const installed = installedCopy()
const files = { 'theme-plugins/installed.json': JSON.stringify([installed]) }
for (const item of [installed.manifest, ...Object.values(JSON.parse(read(installed.manifest.path)).files)]) {
  const data = read(item.path)
  assert.equal(data.length, item.bytes)
  assert.equal(createHash('sha256').update(data).digest('hex'), item.sha256)
  files['theme-plugins/files/' + item.sha256] = data
}

const { app, page, filePath } = await launchWithMarkdown(manifest.options.samples.zh, {
  userDataFiles: online && !upgrade ? {} : files,
  suppressErrorDialog: true,
  env: stargazerEnv,
  windowLayout: { showTabBar: true, tabBarMode: 'visible' },
  preferences: {
    theme: 'light',
    language: zh ? 'zh-CN' : 'en',
    followSystemTheme: false,
    themeMotion: 'full',
    themeMotionReduce: false,
    themeMotionPauseTyping: false,
    themeExperiences: [{ id, level: 'full' }]
  }
})

async function capture (name) {
  if (process.env.DAO_PREVIEWS) await page.screenshot({ path: join(process.env.DAO_PREVIEWS, name + '.png'), scale: 'css' })
}

async function applyTheme () {
  const result = await page.evaluate(theme => window.electron.ipcRenderer.invoke('mt::preferences::update', { theme }), id)
  assert.equal(result.status, 'persisted')
}

const errors = []
page.on('pageerror', error => errors.push(error.message))
try {
  await mockStargazer(app, page)
  const interactionFrame = page.locator('.editor-wrapper iframe[data-plugin-layer="interaction"]').first()
  if (upgrade) {
    const before = await page.evaluate(() => window.electron.ipcRenderer.sendSync('mt::theme::plugins'))
    assert.equal(before.installed.find(item => item.id === id)?.revision, 4)
    await applyTheme()
    await expect(interactionFrame).toHaveAttribute('src', 'am-theme://effects/' + id + '/4', { timeout: 12000 })
    await expect(interactionFrame.contentFrame().locator('#pane')).toBeAttached()
    if (!online) {
      const paths = Object.fromEntries([entry.manifest, ...Object.values(manifest.files)].map(file => [file.path, join(root, file.path)]))
      await app.evaluate(({ net }, { entry, paths }) => {
        const original = net.fetch.bind(net)
        const fs = process.getBuiltinModule('fs')
        net.fetch = async (url, options) => {
          const path = String(url).split('/autumnmark-theme/main/')[1]
          if (!path) return original(url, options)
          if (path === 'plugins.json') return Response.json({ version: 1, plugins: [entry] })
          return paths[path] ? new Response(fs.readFileSync(paths[path])) : new Response(null, { status: 404 })
        }
      }, { entry, paths })
    }
  }
  if (online || upgrade) {
    const catalog = await page.evaluate(() => window.electron.ipcRenderer.invoke('mt::theme::plugin-list'))
    assert.equal(catalog.status, 'ready')
    const plugin = catalog.plugins.find(item => item.id === id)
    assert.equal(plugin?.manifest.sha256, entry.manifest.sha256)
    assert(plugin.compatible)
    const preview = await page.evaluate(({ id, revision }) =>
      window.electron.ipcRenderer.invoke('mt::theme::plugin-preview', id, revision), entry)
    assert.match(preview, /^data:image\/png;base64,/)
    await page.evaluate(({ id, revision }) =>
      window.electron.ipcRenderer.invoke('mt::theme::plugin-install', id, revision), entry)
    const after = await page.evaluate(() => window.electron.ipcRenderer.sendSync('mt::theme::plugins'))
    assert.equal(after.installed.find(item => item.id === id)?.revision, entry.revision)
    console.log('Verified plugin installation', entry.revision, { online, upgrade })
  }
  if (!upgrade) await applyTheme()
  await expect(interactionFrame).toHaveAttribute('src', 'am-theme://effects/' + id + '/' + entry.revision, { timeout: 12000 })
  await isolateGestureInput(app, page)
  const host = page.locator('.editor-wrapper').first()
  const layer = key => host.frameLocator('iframe[data-plugin-layer="' + key + '"]')
  const fx = layer('interaction')
  const response = kind => fx.locator('canvas[data-response="' + kind + '"]')
  const technique = async (kind, name = kind) => {
    await expect(response(kind)).toHaveAttribute('data-technique', name, { timeout: 2600 })
  }
  await expect(fx.locator('#pane')).toBeAttached({ timeout: 12000 })
  await expect(layer('motion').locator('.am-title-fx')).toBeAttached()
  await expect(layer('background').locator('.am-air')).toBeAttached()
  for (const key of ['interaction', 'motion', 'background']) await expect(layer(key).locator('html')).toHaveCSS('color-scheme', 'light')
  const headings = host.locator('.mu-container > h1')
  await expect(headings).toHaveCount(5)
  await expect(headings.last()).toHaveCSS('--am-slot', '5')
  const pictures = await headings.evaluateAll(nodes => Promise.all(nodes.map(async node => {
    const css = window.getComputedStyle(node, '::before')
    const img = new window.Image()
    img.src = css.backgroundImage.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/)[0]
    await img.decode()
    return [Number(css.getPropertyValue('--am-slot')), img.naturalWidth / img.naturalHeight, img.src.slice(-140)]
  })))
  assert.deepEqual(pictures.map(([slot]) => slot), [1, 2, 3, 4, 5])
  assert.equal(new Set(pictures.map(p => p[2])).size, 5)
  assert(pictures.every(p => p[1] === 3))
  await expect(response('document-enter')).toHaveCount(0)
  await capture('editor')
  const tabs = host.locator('.mu-content-tab')
  await expect(tabs).toHaveCount(2)
  await tabs.last().click()
  await expect(tabs.last()).toHaveAttribute('aria-selected', 'true')
  await expect(host.getByText('一片枯叶', { exact: false }).first()).toBeVisible()
  await expect(response('arrival')).toHaveCount(0)
  await capture('tabs')
  await tabs.first().click()
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
  const toc = host.locator('.toc-container').first()
  await toc.scrollIntoViewIfNeeded()
  await expect(toc.locator('.toc-title')).toBeVisible()
  await capture('contents')
  await toc.locator('.toc-row [role="link"]').filter({ hasText: '九天劫光' }).first().click()
  await expect(headings.nth(2)).toBeInViewport()
  const table = host.locator('.mu-table-inner')
  await table.scrollIntoViewIfNeeded()
  await expect(table.locator('tr :is(th,td)').first()).toHaveCSS('background-image', /linear-gradient/)
  await capture('table')
  console.log('Verified five independent illustrations, content tabs, TOC navigation and table')
  await headings.first().scrollIntoViewIfNeeded()
  const p = host.locator('.mu-container > p').first()
  const original = await p.innerText()
  await p.click()
  await page.keyboard.insertText('道种')
  await expect(p).toContainText('道种')
  await page.keyboard.press('ControlOrMeta+z')
  await expect(p).toHaveText(original)
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  const send = (name, button = 0, buttons = 0) => host.evaluate((el, event) => {
    const box = el.getBoundingClientRect()
    const pointer = new window.PointerEvent(event.name, {
      clientX: box.x + box.width / 2,
      clientY: box.y + box.height * 0.65,
      pointerType: 'mouse',
      isPrimary: true,
      button: event.button,
      buttons: event.buttons,
      cancelable: true
    })
    if (event.name === 'contextmenu') pointer.preventDefault()
    el.dispatchEvent(pointer)
  }, { name, button, buttons })
  await send('pointerenter')
  await technique('arrival')
  await send('pointermove')
  await expect(response('hover')).toBeAttached()
  await send('pointerleave')
  await technique('departure')
  await send('click')
  await technique('click')
  await send('contextmenu', 2)
  await technique('context')
  await send('pointerdown', 1, 4)
  await send('pointerup', 1)
  await technique('middle')
  await send('pointerdown', 0, 1)
  await technique('charge')
  await send('pointerup')
  await send('click')
  await technique('release')
  await expect(response('charge')).toHaveCount(0)
  await expect(response('click')).toHaveCount(0)
  await send('pointerdown', 0, 1)
  await technique('charge')
  await send('pointercancel')
  await expect(response('charge')).toHaveCount(0)
  await checkAnchors(page, fx, expect)
  const rolls = [0, 1 / 3, .65, 2 / 3, .9999]
  const variants = ['palm', 'roc', 'roc', 'realms', 'realms']
  const setRolls = frame => frame.locator('body').evaluate((body, rolls) => {
    const random = Math.random
    let calls = 0
    Math.random = () => rolls[calls++]
    body.restoreRandom = () => {
      Math.random = random
      return calls
    }
  }, rolls)
  const checkRolls = async frame => {
    const calls = await frame.locator('body').evaluate(body => body.restoreRandom())
    assert.equal(calls, rolls.length)
  }
  await setRolls(fx)
  for (const variant of variants) {
    const previous = await response('circle').elementHandles()
    await host.evaluate(el => {
      const bounds = el.getBoundingClientRect()
      for (let i = 0; i <= 48; i++) {
        const angle = -i * Math.PI / 24
        el.dispatchEvent(new PointerEvent('pointermove', {
          clientX: bounds.x + bounds.width / 2 + Math.cos(angle) * 89,
          clientY: bounds.y + bounds.height / 2 + Math.sin(angle) * 89,
          pointerType: 'mouse', isPrimary: true
        }))
      }
    })
    for (const canvas of previous) await canvas.waitForElementState('hidden')
    await expect(response('circle')).toHaveAttribute('data-variant', variant)
    await expect(response('circle')).toHaveAttribute('data-direction', 'counterclockwise')
    await response('circle').evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  }
  await checkRolls(fx)
  console.log('Verified pointer crossings, clicks, charge, release, cancellation and both circle directions')
  for (const [i, name] of ['dawn', 'willow', 'thunder', 'sword', 'ocean'].entries()) {
    const heading = headings.nth(i)
    await heading.scrollIntoViewIfNeeded()
    await heading.evaluate(() => new Promise(resolve => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve))))
    await heading.evaluate(el => {
      const r = el.getBoundingClientRect()
      el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, clientX: r.x + r.width * 0.73, clientY: r.y + r.height / 2 }))
    })
    await technique('scene', name)
    if (process.env.DAO_PREVIEWS) {
      await expect(response('scene')).toHaveCount(0)
      await capture('chapter-' + i)
    }
  }
  await page.locator('.covers-trigger').first().click()
  await expect(page.locator('.covers-menu [data-cover][aria-pressed="true"]')).toHaveCount(5)
  await page.locator('.covers-menu select').selectOption({ index: 1 })
  await page.locator('.covers-menu [data-cover="5"]').click()
  await expect(headings.first()).toHaveCSS('--am-slot', '5')
  await page.locator('.covers-menu [data-cover="1"]').click()
  await expect(headings.first()).toHaveCSS('--am-slot', '1')
  await page.locator('.covers-menu .effects-trigger').click()
  const gallery = page.frameLocator('iframe[data-plugin-layer="gallery"]')
  await expect(gallery.locator('dialog[open] canvas')).toBeVisible()
  await expect(gallery.locator('[data-effect=scene]')).toHaveCount(5)
  await expect(gallery.locator('.effects button')).toHaveCount(27)
  if (!zh) await checkDirections(gallery, expect)
  await setRolls(gallery)
  const frames = new Map()
  // GPU and software rasterization can differ slightly at antialiased edges.
  const difference = (a, b) => a.reduce((total, value, i) => total + Math.abs(value - b[i]), 0) / a.length
  for (const [i, variant] of variants.entries()) {
    const trigger = i === 0 ? '[data-technique=counterclockwise]' : 'button.replay'
    await gallery.locator(trigger).click()
    await expect(gallery.locator('canvas')).toHaveAttribute('data-variant', variant)
    const pixels = await gallery.locator('dialog').evaluate(dialog => {
      const sample = document.createElement('canvas')
      sample.width = 96
      sample.height = 64
      const pen = sample.getContext('2d', { willReadFrequently: true })
      const seek = t => {
        const slider = dialog.querySelector('input')
        slider.value = t
        slider.dispatchEvent(new Event('input'))
        pen.clearRect(0, 0, 96, 64)
        pen.drawImage(dialog.querySelector('canvas'), 0, 0, 96, 64)
        return Array.from(pen.getImageData(0, 0, 96, 64).data)
      }
      const first = seek('.55')
      const last = seek('.73')
      return { first, last, revisited: seek('.55') }
    })
    assert(difference(pixels.first, pixels.last) > 2, variant + ' did not move')
    assert(difference(pixels.first, pixels.revisited) < 1, variant + ' changed during a seek')
    for (const [name, frame] of frames) {
      const diff = difference(pixels.first, frame)
      assert(name === variant ? diff < 1 : diff > 4, variant + ' vs ' + name + ' difference ' + diff)
    }
    frames.set(variant, pixels.first)
    await capture(variant)
  }
  assert.equal(frames.size, 3)
  await checkRolls(gallery)
  console.log('Verified all three independent counterclockwise draws, repeats and stable seeking')
  const empty = await gallery.locator('dialog').evaluate(dialog => {
    const canvas = dialog.querySelector('canvas')
    const slider = dialog.querySelector('input')
    const result = []
    for (const button of dialog.querySelectorAll('.effects button')) {
      button.click()
      slider.value = '0.4'
      slider.dispatchEvent(new Event('input'))
      const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
      if (!pixels.some((value, i) => i % 4 === 3 && value > 80)) result.push(button.dataset.technique)
    }
    return result
  })
  assert.deepEqual(empty, [])
  for (const id of ['clockwise', 'counterclockwise', 'middle', 'release']) {
    await gallery.locator('button[data-technique="' + id + '"]').click()
    await gallery.locator('input[type=range]').evaluate(el => {
      el.value = '.42'
      el.dispatchEvent(new Event('input'))
    })
    await capture(id)
  }
  await page.locator('dialog.plugin-gallery[open] > button').click()
  await expect(page.locator('.plugin-gallery[open]')).toHaveCount(0)
  const narrow = await page.addStyleTag({ content: '.editor-wrapper .mu-container{width:330px!important;max-width:330px!important}' })
  await headings.first().scrollIntoViewIfNeeded()
  await expect.poll(() => headings.first().evaluate(el => el.clientWidth)).toBeLessThanOrEqual(330)
  await headings.first().locator('.mu-content').click()
  await page.keyboard.insertText('九天十地与漫长岁月中的那一株柳树')
  await expect(headings.first()).toContainText('漫长岁月')
  await expect.poll(() => headings.first().evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
  await expect(response('click')).toHaveCount(0)
  await capture('narrow')
  await page.keyboard.press('ControlOrMeta+z')
  await narrow.evaluate(el => el.remove())
  const next = join(dirname(filePath), 'next.md')
  writeFileSync(next, '石村归来\n========\n\n柳枝垂下。\n')
  await app.evaluate(({ BrowserWindow, ipcMain }, path) => {
    ipcMain.emit('app-open-file-by-id', BrowserWindow.getAllWindows()[0].id, path)
  }, next)
  await expect(host.locator('h1.mu-setext-heading')).toHaveCSS('--am-slot', '1')
  await expect.poll(() => fx.locator('[data-response^="document-"]').evaluateAll(nodes =>
    nodes.map(node => node.dataset.technique)), { intervals: [40, 60] }).toEqual(['leave', 'enter'])
  await page.evaluate(theme => window.electron.ipcRenderer.invoke('mt::preferences::update', {
    themeExperiences: [{ id: theme, level: 'off' }]
  }), id)
  await expect(host.locator('iframe[data-plugin-layer="interaction"]')).toHaveCount(0)
  assert.deepEqual(await getRendererErrors(app), [])
  assert.deepEqual(errors, [])
  console.log('Verified title actions, gallery replay, narrow editing, document transitions and motion off')
} catch (error) {
  await capture('failure')
  throw error
} finally {
  await app.close()
}
