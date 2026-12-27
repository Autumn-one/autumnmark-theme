import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '../..')
const desktop = resolve(process.argv[2] ?? '../autumnmark', 'packages/desktop')
const require = createRequire(resolve(desktop, 'package.json'))
require('tsx/cjs')
const { launchWithMarkdown } = require('./test/e2e/helpers.ts')
const { expect } = require('@playwright/test')
const id = 'dark-huo-linger'
const { revision } = JSON.parse(readFileSync(resolve(import.meta.dirname, 'source.json')))
const markdown = Array.from({ length: 7 }, (_, i) => '# 第' + (i + 1) + '章\n\n火桑花开').join('\n\n')
const { app, page } = await launchWithMarkdown(markdown, {
  suppressErrorDialog: true,
  preferences: {
    language: 'zh-CN',
    theme: 'light',
    followSystemTheme: false,
    themeMotion: 'full',
    themeMotionReduce: false,
    themeMotionPauseTyping: false
  }
})

try {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await app.evaluate(({ BrowserWindow }) => {
    const win = BrowserWindow.getAllWindows()[0]
    win.setIgnoreMouseEvents(true)
    win.webContents.setBackgroundThrottling(false)
    win.blur()
  })
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  if (!process.argv.includes('--online')) {
    const catalog = JSON.parse(readFileSync(resolve(root, 'plugins.json')))
    const entry = catalog.plugins.find((item) => item.id === id)
    const manifest = JSON.parse(readFileSync(resolve(root, entry.manifest.path)))
    const paths = ['plugins.json', entry.manifest.path, ...Object.values(manifest.files).map((file) => file.path)]
    const files = Object.fromEntries(
      paths.map((path) => [path, readFileSync(resolve(root, path)).toString('base64')])
    )
    await app.evaluate(({ net }, files) => {
      net.fetch = async (url) => {
        const file = files[String(url).split('/autumnmark-theme/main/')[1]]
        return file ? new Response(Buffer.from(file, 'base64')) : new Response(null, { status: 404 })
      }
    }, files)
  }
  const installed = await page.evaluate(
    async ({ id, revision }) => {
      const ipc = window.electron.ipcRenderer
      const catalog = await ipc.invoke('mt::theme::plugin-list')
      const release = catalog.plugins.find((item) => item.id === id)
      if (catalog.status !== 'ready' || !release?.compatible || release.revision !== revision) {
        throw new Error('Missing compatible listing for ' + id + ' in ' + catalog.status + ' catalog')
      }
      await ipc.invoke('mt::theme::plugin-install', id, revision)
      const result = await ipc.invoke('mt::preferences::update', { theme: id })
      return result.status
    },
    { id, revision }
  )
  assert.equal(installed, 'persisted')
  const host = page.locator('.editor-wrapper').first()
  const frame = host.frameLocator('iframe[data-plugin-layer="interaction"]')
  const fx = (kind) => frame.locator('canvas[data-response="' + kind + '"]')
  const headings = host.locator('.mu-container > h1')
  await expect(frame.locator('html')).toHaveCSS('color-scheme', 'dark')
  await expect(headings.nth(5)).toHaveCSS('--am-slot', '6')
  await expect(headings.nth(6)).toHaveCSS('--am-slot', '1')
  const count = await headings.evaluateAll((items) => {
    const art = items.map((item) => {
      const style = getComputedStyle(item)
      const picture = style.getPropertyValue('--am-art-' + style.getPropertyValue('--am-slot').trim())
      return picture.includes('data:image/webp') ? picture : ''
    })
    return art.every(Boolean) ? new Set(art).size : 0
  })
  assert.equal(count, 6)
  const bounds = await host.boundingBox()
  const x = bounds.x + bounds.width / 2
  const y = bounds.y + bounds.height / 2
  await page.mouse.move(x, y)
  await expect(fx('hover')).toBeAttached()
  await page.mouse.down()
  await expect(fx('charge')).toBeAttached()
  await page.mouse.up()
  await expect(fx('release')).toBeAttached()
  await expect(fx('charge')).toHaveCount(0)
  await expect(fx('click')).toHaveCount(0)
  await host.evaluate((el) => {
    const rect = el.getBoundingClientRect()
    const point = { clientX: rect.x + 120, clientY: rect.y + 200, bubbles: true }
    el.dispatchEvent(new MouseEvent('contextmenu', { ...point, button: 2 }))
    el.dispatchEvent(new PointerEvent('pointerdown', { ...point, button: 1, buttons: 4, pointerType: 'mouse' }))
    el.dispatchEvent(new PointerEvent('pointercancel', { ...point, pointerType: 'mouse' }))
  })
  await expect(fx('context')).toBeAttached()
  await expect(fx('middle')).toBeAttached()
  for (const spin of [1, -1]) {
    await host.evaluate((el, spin) => {
      const rect = el.getBoundingClientRect()
      for (let i = 0; i <= 32; i++) {
        const angle = (i * spin * Math.PI) / 16
        el.dispatchEvent(
          new PointerEvent('pointermove', {
            clientX: rect.x + rect.width / 2 + 95 * Math.cos(angle),
            clientY: rect.y + rect.height / 2 + 95 * Math.sin(angle),
            pointerType: 'mouse',
            isPrimary: true,
            bubbles: true
          })
        )
      }
    }, spin)
    await expect(fx('circle')).toHaveAttribute('data-spin', spin > 0 ? 'clockwise' : 'counterclockwise')
    await expect
      .poll(() =>
        fx('circle').evaluate((canvas) => {
          const c = canvas.getContext('2d')
          const data = c.getImageData(0, 0, canvas.width, canvas.height).data
          for (let i = 3; i < data.length; i += 388) {
            if (data[i] > 120) return true
          }
          return false
        })
      )
      .toBe(true)
  }
  await page.mouse.move(4, 4)
  await expect(fx('departure')).toBeAttached()
  await page.mouse.move(x, y)
  await expect(fx('arrival')).toBeAttached()
  assert.deepEqual(errors, [])
  console.log('Verified installation, six covers, interactive layers and both circle directions')
} finally {
  await app.close()
}
