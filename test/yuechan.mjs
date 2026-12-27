import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const desktop = resolve(process.argv[2] ?? '../autumnmark', 'packages/desktop')
const require = createRequire(join(desktop, 'package.json'))
require('tsx/cjs')
const { launchWithMarkdown } = require('./test/e2e/helpers.ts')
const { expect } = require('@playwright/test')
const root = resolve(import.meta.dirname, '..')
const read = path => readFileSync(join(root, path))
const entry = JSON.parse(read('plugins.json')).plugins.find(item => item.id === 'yuechan')
const manifest = JSON.parse(read(entry.manifest.path))
const online = process.argv.includes('--online')
const output = process.env.AM_REVIEW_DIR
const { app, page } = await launchWithMarkdown(manifest.options.samples.zh, {
  suppressErrorDialog: true,
  extraArgs: ['--force-device-scale-factor=1', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-gpu'],
  preferences: {
    language: 'zh-CN',
    theme: 'light',
    followSystemTheme: false,
    themeMotion: 'full',
    themeMotionReduce: false,
    themeMotionPauseTyping: false
  }
})
const errors = []
page.on('pageerror', error => {
  errors.push(error.message)
  console.error(error)
})
const editor = page.locator('.editor-wrapper').first()
const frame = page.frameLocator('iframe[data-plugin-layer="interaction"]')
const effect = name => frame.locator('canvas[data-response="' + name + '"]')
const visible = async name => {
  await expect(frame.locator('#pane')).toHaveAttribute('data-painted', new RegExp('\\b' + name + '\\b'))
  console.log(name, 'painted')
}
async function draw (spin, slow = false) {
  await editor.evaluate(async (el, { spin, slow }) => {
    const b = el.getBoundingClientRect()
    const r = Math.min(105, b.width / 5, b.height / 5)
    for (let i = 0; i <= 42; i++) {
      const a = spin * i * Math.PI / 21
      el.dispatchEvent(new window.PointerEvent('pointermove', {
        pointerType: 'mouse',
        isPrimary: true,
        clientX: b.x + b.width / 2 + r * Math.cos(a),
        clientY: b.y + b.height / 2 + r * Math.sin(a)
      }))
      if (slow) await new Promise(resolve => setTimeout(resolve, 46))
    }
  }, { spin, slow })
  const expected = spin > 0 ? 'circle' : 'reverseCircle'
  await visible(expected)
  await expect(effect(spin < 0 ? 'circle' : 'reverseCircle')).toHaveCount(0)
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
        return Promise.resolve(data[path] ? new Response(Buffer.from(data[path], 'base64')) : new Response(null, { status: 404 }))
      }
    }, files)
  }
  // Ignore the system pointer so other windows cannot interrupt a held button or a long stroke.
  await app.evaluate(({ BrowserWindow }) => {
    const win = BrowserWindow.getAllWindows()[0]
    win.setIgnoreMouseEvents(true)
    win.blur()
  })
  const status = await page.evaluate(async ({ id, revision }) => {
    window.dispatchEvent(new Event('focus'))
    const ipc = window.electron.ipcRenderer
    const catalog = await ipc.invoke('mt::theme::plugin-list')
    const item = catalog.plugins.find(p => p.id === id)
    if (!item?.compatible) throw new Error('No compatible entry in catalog (' + catalog.status + ')')
    const preview = await ipc.invoke('mt::theme::plugin-preview', id, revision)
    if (!preview.startsWith('data:image/png')) throw new Error('No preview')
    await ipc.invoke('mt::theme::plugin-install', id, revision)
    const saved = await ipc.invoke('mt::preferences::update', { theme: id })
    return [catalog.status, saved.status, item.manifest.sha256]
  }, entry)
  assert.deepEqual(status, ['ready', 'persisted', entry.manifest.sha256])
  console.log(online ? 'Online installation verified' : 'Local catalog installation verified')
  await expect(frame.locator('#pane')).toBeAttached()
  const titles = page.locator('.mu-container > h1')
  await expect(titles).toHaveCount(5)
  await expect(titles.last()).toHaveCSS('--am-slot', '5')
  const covers = await titles.evaluateAll(nodes => nodes.map(node => {
    const style = window.getComputedStyle(node, '::before')
    const image = style.backgroundImage.split('base64,')[1]
    return [Number(style.getPropertyValue('--am-slot')), image?.length, parseFloat(style.width) / node.getBoundingClientRect().width]
  }))
  assert.deepEqual(covers.map(item => item[0]), [1, 2, 3, 4, 5])
  assert.equal(new Set(covers.map(item => item[1])).size, 5)
  assert(covers.every(([, bytes, ratio]) => bytes > 10000 && Math.abs(1 - ratio) < 0.01))
  await page.waitForTimeout(2150)
  if (output) await page.screenshot({ path: join(output, 'editor.png') })
  // A tap can finish between Playwright round trips on a busy runner.
  await frame.locator('#pane').evaluate(pane => {
    pane.dataset.painted = ''
    const observe = new window.MutationObserver(records => {
      for (const record of records) {
        for (const canvas of record.addedNodes) {
          if (!canvas.dataset.response) continue
          const check = () => {
            if (!canvas.isConnected) return
            const pen = canvas.getContext('2d')
            const data = pen.getImageData(0, 0, canvas.width, canvas.height).data
            for (let i = 3; i < data.length; i += 4) {
              if (data[i] > 30) {
                pane.dataset.painted += ' ' + canvas.dataset.response
                return
              }
            }
            window.requestAnimationFrame(check)
          }
          window.requestAnimationFrame(check)
        }
      }
    })
    observe.observe(pane, { childList: true })
  })
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  const line = page.locator('.mu-container > p').first()
  await line.scrollIntoViewIfNeeded()
  const box = await line.boundingBox()
  const x = box.x + 38
  const y = box.y + 9
  await page.mouse.move(x, y)
  await page.mouse.click(x, y)
  await visible('click')
  await page.mouse.click(x, y, { button: 'right' })
  await visible('context')
  await page.keyboard.press('Escape')
  await page.mouse.move(x, y)
  await page.mouse.down()
  await visible('charge')
  await page.mouse.up()
  await visible('release')
  await expect(effect('charge')).toHaveCount(0)
  await expect(effect('click')).toHaveCount(0)
  await page.mouse.click(x, y, { button: 'middle' })
  await visible('middle')
  await draw(1)
  await draw(-1, true)
  await editor.evaluate(el => el.dispatchEvent(new window.WheelEvent('wheel', { deltaY: 100, bubbles: true })))
  await visible('wheel')
  await expect(effect('reverseCircle')).toHaveCount(0)
  await editor.evaluate(el => {
    const rect = el.getBoundingClientRect()
    for (const name of ['pointerenter', 'pointermove', 'pointermove']) {
      el.dispatchEvent(new window.PointerEvent(name, {
        clientX: rect.left + (name === 'pointerenter' ? 0 : 55), clientY: rect.top + 110, pointerType: 'mouse'
      }))
    }
  })
  await visible('arrival')
  await page.mouse.move(x + 32, y + 20, { steps: 3 })
  await visible('hover')
  await editor.evaluate(el => el.dispatchEvent(new window.PointerEvent('pointerleave', { pointerType: 'mouse' })))
  await visible('departure')
  console.log('Five covers, clicks, hold, both circle directions, wheel and page crossings verified')

  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await page.locator('.covers-trigger').first().evaluate(button => button.click())
  await page.locator('.covers-menu .effects-trigger').evaluate(button => button.click())
  const gallery = page.frameLocator('iframe[data-plugin-layer="gallery"]')
  const stage = gallery.locator('dialog[open] canvas')
  await expect(stage).toBeVisible()
  const buttons = gallery.locator('.choices button')
  await expect(buttons).toHaveCount(20)
  for (const [index, name, offset] of [[0, 'dragon', 480], [1, 'mend', 370], [2, 'phoenix', 420]]) {
    await buttons.nth(index).click()
    await gallery.locator('input[type=range]').evaluate((el, pos) => {
      el.value = String(pos)
      el.dispatchEvent(new Event('input'))
    }, offset)
    if (output) await stage.screenshot({ path: join(output, name + '.png') })
    await expect(buttons.nth(index)).toHaveAttribute('aria-pressed', 'true')
  }
  if (output) await page.screenshot({ path: join(output, 'gallery.png') })
  assert.deepEqual(errors, [])
  console.log('Gallery playback verified')
} finally {
  await app.close()
}
