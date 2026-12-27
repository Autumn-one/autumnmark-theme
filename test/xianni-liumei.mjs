import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const desktop = resolve(process.argv[2] ?? '../autumnmark', 'packages/desktop')
const require = createRequire(join(desktop, 'package.json'))
require('tsx/cjs')
const { launchWithMarkdown } = require('./test/e2e/helpers.ts')
const { expect } = require('@playwright/test')
const read = path => readFileSync(join(root, path))
const entry = JSON.parse(read('plugins.json')).plugins.find(item => item.id === 'xianni-liumei')
const manifest = JSON.parse(read(entry.manifest.path))
const online = process.argv.includes('--online')
const sample = manifest.options.samples.zh + '\n\n# 第六章的长标题应该自动换行并回到第一幅插画'
const { app, page } = await launchWithMarkdown(sample, {
  suppressErrorDialog: true,
  extraArgs: ['--disable-gpu', '--force-device-scale-factor=1', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'],
  preferences: {
    language: 'zh-CN',
    theme: 'light',
    followSystemTheme: false,
    themeMotion: 'full',
    themeMotionPauseTyping: false,
    themeMotionReduce: false
  }
})
const errors = []
page.on('pageerror', error => errors.push(error.message))
const layer = name => page.frameLocator('iframe[data-plugin-layer="' + name + '"]')
const pane = layer('interaction').locator('#pane')
const host = page.locator('.editor-wrapper').first()

// Observe the transient canvas before dispatch. A busy window can finish an entire effect between polls.
async function gesture (spell) {
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await pane.evaluate(el => { window.observedSpells.clear() })
  await host.evaluate((el, spell) => {
    // At smaller window heights the centre of the pane can be the cover's separate scene target.
    const box = spell === 'click' ? el.querySelector('.mu-container > p').getBoundingClientRect() : el.getBoundingClientRect()
    const send = (name, button = 0, buttons = 0, dx = 0, dy = 0) => {
      const init = {
        clientX: box.x + box.width / 2 + dx,
        clientY: box.y + box.height / 2 + dy,
        pointerType: 'mouse',
        pointerId: 1,
        isPrimary: true,
        bubbles: true,
        detail: 1,
        button,
        buttons
      }
      const EventType = name.startsWith('pointer') ? window.PointerEvent : window.MouseEvent
      el.dispatchEvent(new EventType(name, init))
    }
    if (spell === 'clockwise' || spell === 'counterclockwise') {
      send('pointercancel')
      const radius = Math.min(box.width / 5, box.height / 5, 112)
      for (let i = 0; i <= 48; i++) {
        const a = Math.PI * i / 24 * (spell === 'clockwise' ? 1 : -1)
        send('pointermove', 0, 0, radius * Math.cos(a), radius * Math.sin(a))
      }
    } else if (spell === 'charge') send('pointerdown', 0, 1)
    else if (spell === 'release' || spell === 'click') {
      if (spell === 'click') send('pointerdown', 0, 1)
      send('pointerup')
      send('click')
    } else if (spell === 'context') send('contextmenu', 2)
    else if (spell === 'middle') {
      send('pointerdown', 1, 4)
      send('pointerup', 1)
    } else if (spell === 'hover') {
      send('pointermove')
      send('pointermove', 0, 0, 28)
    } else if (spell === 'arrival') send('pointerenter')
    else if (spell === 'departure') send('pointerleave')
  }, spell)
  await expect.poll(() => pane.evaluate(() => [...window.observedSpells]), { timeout: 12000 }).toContain(spell)
  if (spell === 'release') assert.equal(await pane.evaluate(() => window.observedSpells.has('click')), false)
  console.log(spell, 'ok')
}

try {
  if (!online) {
    const files = { 'plugins.json': read('plugins.json').toString('base64') }
    for (const file of [entry.manifest, ...Object.values(manifest.files)]) {
      files[file.path] = read(file.path).toString('base64')
    }
    await app.evaluate(({ net }, data) => {
      const fetch = net.fetch.bind(net)
      net.fetch = (url, init) => {
        const path = String(url).split('/autumnmark-theme/main/')[1]
        if (!path) return fetch(url, init)
        const bytes = data[path]
        return Promise.resolve(bytes ? new Response(Buffer.from(bytes, 'base64')) : new Response(null, { status: 404 }))
      }
    }, files)
  }
  const editor = await app.browserWindow(page)
  await editor.evaluate(win => {
    win.setIgnoreMouseEvents(true)
    win.webContents.setBackgroundThrottling(false)
    win.blur()
  })
  const status = await page.evaluate(async ({ id, revision }) => {
    window.dispatchEvent(new Event('focus'))
    const ipc = window.electron.ipcRenderer
    const catalog = await ipc.invoke('mt::theme::plugin-list')
    const item = catalog.plugins.find(p => p.id === id)
    if (!item?.compatible) throw new Error('Missing compatible theme in ' + catalog.status + ' catalog')
    const preview = await ipc.invoke('mt::theme::plugin-preview', id, revision)
    if (!preview.startsWith('data:image/png')) throw new Error('Missing preview')
    await ipc.invoke('mt::theme::plugin-install', id, revision)
    const saved = await ipc.invoke('mt::preferences::update', { theme: id })
    return [catalog.status, item.manifest.sha256, saved.status]
  }, entry)
  assert.deepEqual(status, ['ready', entry.manifest.sha256, 'persisted'])
  console.log(online ? 'Online installation verified' : 'Local catalog installation verified')
  await expect(pane).toBeAttached({ timeout: 20000 })
  for (const name of ['background', 'motion', 'interaction']) {
    await expect(layer(name).locator('html')).toHaveCSS('color-scheme', 'dark')
  }
  const headings = page.locator('.mu-container > h1')
  await expect(headings).toHaveCount(6)
  const covers = await headings.evaluateAll(els => els.map(el => {
    const css = window.getComputedStyle(el)
    const art = window.getComputedStyle(el, '::before')
    const image = art.backgroundImage.split('base64,')[1]
    const bounds = el.getBoundingClientRect()
    return [Number(css.getPropertyValue('--am-slot')), image?.slice(-150), parseFloat(art.width) / bounds.width]
  }))
  assert.deepEqual(covers.map(row => row[0]), [1, 2, 3, 4, 5, 1])
  assert.equal(new Set(covers.map(row => row[1])).size, 5)
  assert(covers.every(([, image, ratio]) => image && Math.abs(ratio - 1) < 0.02))
  await pane.evaluate(el => {
    window.observedSpells = new Set()
    new window.MutationObserver(records => {
      for (const record of records) {
        const canvas = record.target.nodeName === 'CANVAS' ? record.target : record.addedNodes[0]
        if (canvas?.dataset?.spell) window.observedSpells.add(canvas.dataset.spell)
      }
    }).observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-spell'] })
  })
  for (const spell of ['arrival', 'hover', 'click', 'context', 'charge', 'release', 'middle', 'departure', 'clockwise']) {
    await gesture(spell)
  }
  await expect(layer('interaction').locator('canvas[data-spell="clockwise"]')).toHaveCount(0, { timeout: 12000 })
  await gesture('counterclockwise')
  await page.locator('.covers-trigger').first().click()
  await page.locator('.covers-menu .effects-trigger').first().click()
  const gallery = layer('gallery')
  await expect(gallery.locator('dialog[open] nav button')).toHaveCount(19)
  await gallery.locator('[data-spell="counterclockwise"]').first().click()
  await expect(gallery.locator('canvas')).toHaveAttribute('data-spell', 'counterclockwise')
  await gallery.locator('header button').click()
  assert.deepEqual(errors, [])
  console.log('Liu Mei covers, gestures and replay gallery verified')
} finally {
  await app.close()
}
