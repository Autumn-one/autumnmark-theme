import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const read = filename => readFileSync(join(root, filename))
const entry = JSON.parse(read('plugins.json')).plugins.find(item => item.id === 'konan')
const manifest = JSON.parse(read(entry.manifest.path))
const require = createRequire(resolve(process.argv[2] || '../autumnmark', 'packages/desktop/package.json'))
require('tsx/cjs')
const { launchWithMarkdown, sendIpcToRenderer } = require('./test/e2e/helpers.ts')
const { expect } = require('@playwright/test')
const output = process.env.AM_REVIEW_DIR
const online = process.argv.includes('--online')
const { app, page } = await launchWithMarkdown(manifest.options.samples.zh, {
  suppressErrorDialog: true,
  extraArgs: ['--force-device-scale-factor=1', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'],
  preferences: {
    language: 'zh-CN',
    theme: 'light',
    followSystemTheme: false,
    themeMotion: 'full',
    themeMotionReduce: false,
    themeMotionPauseTyping: false,
    themeExperiences: [{ id: 'konan', level: 'full' }]
  }
})
const errors = []
page.on('pageerror', error => errors.push(error.message))
const surface = page.locator('.editor-wrapper').first()
const pane = page.frameLocator('iframe[data-plugin-layer="interaction"]').locator('#pane')
const effect = key => pane.locator('canvas[data-response="' + key + '"]')

async function painted (key) {
  await expect(pane).toHaveAttribute('data-drawn', new RegExp('\\b' + key + '\\b'))
  console.log('Painted', key)
}

async function loop (spin, drag) {
  await pane.evaluate(el => { el.dataset.drawn = '' })
  await surface.evaluate((host, { spin, drag }) => {
    const rect = host.getBoundingClientRect()
    const send = (name, step) => {
      const a = spin * step * Math.PI / 18
      host.dispatchEvent(new window.PointerEvent(name, {
        isPrimary: true,
        pointerType: 'mouse',
        buttons: drag && name !== 'pointerup' ? 1 : 0,
        clientX: rect.left + rect.width / 2 + 91 * Math.cos(a),
        clientY: rect.top + rect.height / 2 + 91 * Math.sin(a)
      }))
    }
    if (drag) send('pointerdown', 0)
    for (let i = 0; i <= 36; i++) send('pointermove', i)
    if (drag) send('pointerup', 36)
  }, { spin, drag })
  await painted(spin > 0 ? 'circle' : 'reverseCircle')
  await expect(effect(spin > 0 ? 'reverseCircle' : 'circle')).toHaveCount(0)
}

try {
  if (!online) {
    const files = { 'plugins.json': read('plugins.json').toString('base64') }
    for (const file of [entry.manifest, ...Object.values(manifest.files)]) files[file.path] = read(file.path).toString('base64')
    await app.evaluate(({ net }, files) => {
      const fetch = net.fetch.bind(net)
      net.fetch = async (url, options) => {
        const key = String(url).split('/autumnmark-theme/main/')[1]
        if (!key) return fetch(url, options)
        return files[key] ? new Response(Buffer.from(files[key], 'base64')) : new Response(null, { status: 404 })
      }
    }, files)
  }
  const win = await app.browserWindow(page)
  await win.evaluate(win => {
    win.setIgnoreMouseEvents(true)
    win.webContents.setBackgroundThrottling(false)
    win.blur()
  })
  const result = await page.evaluate(async ({ id, revision }) => {
    window.dispatchEvent(new Event('focus'))
    const ipc = window.electron.ipcRenderer
    const catalog = await ipc.invoke('mt::theme::plugin-list')
    const found = catalog.plugins.find(item => item.id === id)
    if (!found?.compatible) throw new Error('Missing compatible plugin in ' + catalog.status + ' catalog')
    const preview = await ipc.invoke('mt::theme::plugin-preview', id, revision)
    if (!preview.startsWith('data:image/png')) throw new Error('Missing preview')
    await ipc.invoke('mt::theme::plugin-install', id, revision)
    const save = await ipc.invoke('mt::preferences::update', { theme: id })
    return [catalog.status, found.manifest.sha256, save.status]
  }, entry)
  assert.deepEqual(result, ['ready', entry.manifest.sha256, 'persisted'])
  console.log('Verified installation from', online ? 'public catalog' : 'local catalog')
  await expect(pane).toBeAttached()
  const titles = page.locator('.mu-container > h1')
  await expect(titles).toHaveCount(5)
  await expect(titles.last()).toHaveCSS('--am-slot', '5')
  for (const layer of ['background', 'motion']) {
    const canvas = page.frameLocator('iframe[data-plugin-layer="' + layer + '"]').locator('.theme-motion-scene')
    await expect(canvas).toBeVisible()
    await expect.poll(() => canvas.evaluate(el => {
      const pixels = el.getContext('2d').getImageData(0, 0, el.width, el.height).data
      return pixels.some((value, index) => index % 4 === 3 && value > 0)
    })).toBe(true)
  }
  const art = await titles.evaluateAll(nodes => nodes.map(node => {
    const style = window.getComputedStyle(node, '::before')
    return {
      slot: Number(style.getPropertyValue('--am-slot')),
      bytes: style.backgroundImage.split('base64,')[1]?.length,
      ratio: parseFloat(style.width) / node.getBoundingClientRect().width
    }
  }))
  assert.deepEqual(art.map(a => a.slot), [1, 2, 3, 4, 5])
  assert.equal(new Set(art.map(a => a.bytes)).size, 5)
  assert(art.every(a => a.bytes > 10000 && Math.abs(1 - a.ratio) < 0.01))
  console.log('Verified five distinct full-width covers')
  if (output) {
    await page.waitForTimeout(2000)
    await page.screenshot({ path: join(output, 'editor.png') })
    for (let i = 0; i < 5; i++) await titles.nth(i).screenshot({ path: join(output, 'cover-' + (i + 1) + '.png') })
    await titles.first().scrollIntoViewIfNeeded()
  }
  // A canvas can disappear between Playwright calls. Record only frames that painted visible pixels.
  await pane.evaluate(el => {
    el.dataset.drawn = ''
    const observer = new window.MutationObserver(records => {
      for (const record of records) {
        for (const canvas of record.addedNodes) {
          const check = () => {
            if (!canvas.isConnected) return
            const ctx = canvas.getContext('2d')
            const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data
            for (let i = 3; i < pixels.length; i += 4) {
              if (pixels[i] > 32) {
                el.dataset.drawn += ' ' + canvas.dataset.response
                return
              }
            }
            window.requestAnimationFrame(check)
          }
          window.requestAnimationFrame(check)
        }
      }
    })
    observer.observe(el, { childList: true })
  })
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  const line = page.locator('.mu-container > p').first()
  await line.scrollIntoViewIfNeeded()
  const box = await line.boundingBox()
  const x = box.x + 45
  const y = box.y + 12
  await page.mouse.move(x, y, { steps: 4 })
  await painted('hover')
  await page.mouse.click(x, y)
  await painted('click')
  await page.mouse.click(x, y, { button: 'right' })
  await painted('context')
  await page.keyboard.press('Escape')
  await page.mouse.click(x, y, { button: 'middle' })
  await painted('middle')
  await page.keyboard.press('Escape')
  await page.mouse.move(x, y)
  await page.mouse.down()
  await painted('charge')
  await page.mouse.up()
  await painted('release')
  await expect(effect('charge')).toHaveCount(0)
  await expect(effect('click')).toHaveCount(0)
  await page.mouse.down()
  await page.waitForTimeout(580)
  await expect(effect('charge')).toBeAttached()
  await page.mouse.move(x + 42, y + 1)
  await page.mouse.up()
  await expect(effect('charge')).toHaveCount(0)
  await expect(effect('release')).toHaveCount(0)
  await page.mouse.dblclick(x, y)
  await painted('double')
  await pane.evaluate(el => { el.dataset.drawn = '' })
  await page.mouse.click(x, y, { clickCount: 3 })
  await painted('combo')
  await loop(1, false)
  await loop(-1, true)
  await loop(1, true)
  await loop(-1, false)
  await surface.evaluate(el => {
    el.dispatchEvent(new window.WheelEvent('wheel', { deltaY: -120 }))
    el.dispatchEvent(new window.PointerEvent('pointerenter', { pointerType: 'mouse' }))
  })
  await painted('wheel')
  await painted('arrival')
  await surface.evaluate(el => {
    for (let i = 0; i < 10; i++) {
      el.dispatchEvent(new window.PointerEvent('pointermove', { pointerType: 'mouse', clientX: 114 + i * 36, clientY: 280 }))
    }
  })
  await painted('flick')
  await expect(effect('arrival')).toBeAttached()
  await surface.evaluate(el => el.dispatchEvent(new window.PointerEvent('pointerleave', { pointerType: 'mouse' })))
  await painted('departure')
  await expect(effect('departure')).toBeAttached()
  const coverEffects = ['arrival', 'double', 'circle', 'reverseCircle', 'departure']
  for (let i = 0; i < coverEffects.length; i++) {
    const title = titles.nth(i)
    await title.scrollIntoViewIfNeeded()
    await pane.evaluate(el => { el.dataset.drawn = '' })
    await title.click()
    await painted(coverEffects[i])
  }
  await titles.first().scrollIntoViewIfNeeded()
  await page.locator('.covers-trigger').first().evaluate(btn => btn.click())
  await page.locator('.covers-menu .effects-trigger').evaluate(btn => btn.click())
  const gallery = page.frameLocator('iframe[data-plugin-layer="gallery"]')
  const stage = gallery.locator('dialog[open] canvas')
  await expect(stage).toBeVisible()
  const buttons = gallery.locator('nav button')
  await expect(buttons).toHaveCount(20)
  const empty = await gallery.locator('dialog[open]').evaluate(dialog => {
    const canvas = dialog.querySelector('canvas')
    const pen = canvas.getContext('2d')
    const slider = dialog.querySelector('input')
    const missing = []
    for (const button of dialog.querySelectorAll('nav button')) {
      button.click()
      slider.value = '410'
      slider.dispatchEvent(new Event('input'))
      const data = pen.getImageData(0, 0, canvas.width, canvas.height).data
      if (!data.some((value, i) => i % 4 === 3 && value > 32)) missing.push(button.dataset.effect)
    }
    return missing
  })
  assert.deepEqual(empty, [])
  const frames = { circle: 531, reverseCircle: 557, middle: 485, release: 310, arrival: 460, click: 350, double: 360, charge: 989, context: 510, combo: 480, departure: 491 }
  for (const [key, time] of Object.entries(output ? frames : {})) {
    await gallery.locator('button[data-effect="' + key + '"]').click()
    await gallery.locator('input[type=range]').evaluate((slider, t) => {
      slider.value = String(t)
      slider.dispatchEvent(new Event('input'))
    }, time)
    await stage.screenshot({ path: join(output, key + '.png') })
  }
  await gallery.locator('button[data-effect="circle"]').click()
  await gallery.locator('input[type=range]').evaluate(slider => {
    slider.value = '535'
    slider.dispatchEvent(new Event('input'))
  })
  if (output) await page.screenshot({ path: join(output, 'gallery.png') })
  await gallery.locator('header button').click()
  await expect(stage).toHaveCount(0)
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, '# Another chapter\n\nAfter the rain.\n')
  await expect(titles).toHaveCount(1)
  await expect(effect('departure')).toBeAttached()
  await expect(effect('arrival')).toBeAttached()
  await expect(effect('arrival')).toHaveCount(0)
  console.log('Verified document change')
  await page.evaluate(() => window.electron.ipcRenderer.invoke('mt::preferences::update', {
    themeExperiences: [{ id: 'konan', level: 'off' }]
  }))
  await expect(pane).toHaveCount(0)
  await expect(titles.first()).toHaveCSS('--am-slot', '1')
  console.log('Disabling interaction preserves the cover')
  assert.deepEqual(errors, [])
  console.log('Verified gallery, scrubbing and close')
} finally {
  await app.close()
}
