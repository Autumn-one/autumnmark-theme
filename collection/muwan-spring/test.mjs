import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '../..')
const desktop = resolve(process.argv[2] ?? '../autumnmark', 'packages/desktop')
const require = createRequire(join(desktop, 'package.json'))
require('tsx/cjs')
const { launchWithMarkdown, getRendererErrors, isolateGestureInput } = require('./test/e2e/helpers.ts')
const { mockStargazer, stargazerEnv } = require('./test/e2e/stargazer.ts')
const { expect } = require('@playwright/test')
const id = 'muwan-spring'
const read = (file) => readFileSync(join(root, file))
const entry = JSON.parse(read('plugins.json')).plugins.find((p) => p.id === id)
const manifest = JSON.parse(read(entry.manifest.path))
const { app, page } = await launchWithMarkdown(manifest.options.samples.zh, {
  suppressErrorDialog: true,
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

const capture = async (name) => {
  const out = process.env.MUWAN_PREVIEWS
  if (out) await page.screenshot({ path: join(out, name + '.png') })
}
try {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await mockStargazer(app, page)
  if (!process.argv.includes('--online')) {
    const files = ['plugins.json', entry.manifest.path, ...Object.values(manifest.files).map((file) => file.path)]
    const assets = Object.fromEntries(files.map((path) => [path, read(path).toString('base64')]))
    // Exercise the actual catalog, download and checksum code before publishing a revision.
    await app.evaluate(({ net }, files) => {
      const fetch = net.fetch.bind(net)
      const base = 'https://raw.githubusercontent.com/Autumn-one/autumnmark-theme/main/'
      net.fetch = async (url, init) => {
        const address = String(url)
        if (!address.startsWith(base)) return fetch(url, init)
        const data = files[address.slice(base.length)]
        return data ? new Response(Buffer.from(data, 'base64')) : new Response(null, { status: 404 })
      }
    }, assets)
  }
  const listing = await page.evaluate(() => window.electron.ipcRenderer.invoke('mt::theme::plugin-list'))
  assert.equal(listing.status, 'ready')
  const online = listing.plugins.find((p) => p.id === id)
  assert.equal(online?.manifest.sha256, entry.manifest.sha256)
  assert.equal(online.compatible, true)
  assert.equal(online.dark, false)
  await page.evaluate(async ({ id, revision }) => {
    const ipc = window.electron.ipcRenderer
    const preview = await ipc.invoke('mt::theme::plugin-preview', id, revision)
    if (!preview.startsWith('data:image/png')) throw new Error('Missing preview')
    await ipc.invoke('mt::theme::plugin-install', id, revision)
    const result = await ipc.invoke('mt::preferences::update', { theme: id })
    if (result.status !== 'persisted') throw new Error('Failed to apply theme')
  }, entry)
  console.log('Catalog, preview, install and application passed')
  // Concurrent Electron test windows can take native focus during a sequence of synthetic gestures.
  const win = await app.browserWindow(page)
  await win.evaluate((win) => win.setFocusable(false))
  await isolateGestureInput(app, page)
  const host = page.locator('.editor-wrapper').first()
  const frame = host.frameLocator('iframe[data-plugin-layer="interaction"]')
  await expect(frame.locator('#pane')).toBeAttached({ timeout: 20000 })
  for (const layer of ['interaction', 'motion', 'background']) {
    await expect(host.frameLocator('iframe[data-plugin-layer="' + layer + '"]').locator('html')).toHaveCSS(
      'color-scheme',
      'light'
    )
  }
  const headings = host.locator('.mu-container > h1')
  await expect(headings).toHaveCount(5)
  await expect(headings.last()).toHaveCSS('--am-slot', '5')
  const covers = await headings.evaluateAll((nodes) =>
    Promise.all(
      nodes.map(async (node) => {
        const style = getComputedStyle(node, '::before')
        const img = new Image()
        img.src = style.backgroundImage.match(/data:image\/webp;base64,[a-zA-Z0-9+/=]+/)[0]
        await img.decode()
        return [
          Number(style.getPropertyValue('--am-slot')),
          img.naturalWidth / img.naturalHeight,
          img.src.slice(-100)
        ]
      })
    )
  )
  assert.deepEqual(
    covers.map((c) => c[0]),
    [1, 2, 3, 4, 5]
  )
  assert.equal(new Set(covers.map((c) => c[2])).size, 5)
  assert(covers.every((c) => c[1] === 3))
  const canvas = (kind) => frame.locator('canvas[data-response="' + kind + '"]')
  const check = async (kind) => expect(canvas(kind)).toBeAttached({ timeout: 2800 })
  await expect(canvas('arrival')).toHaveCount(0)
  await expect(canvas('departure')).toHaveCount(0)
  await capture('editor')
  const line = host.locator('p.mu-paragraph').first()
  const original = await line.innerText()
  await line.click()
  await page.keyboard.insertText('采露')
  await expect(line).toContainText('采露')
  await page.keyboard.press('ControlOrMeta+z')
  await expect(line).toHaveText(original)
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  const send = async (name, button = 0, buttons = 0, offset = 0) =>
    host.evaluate(
      (el, { name, button, buttons, offset }) => {
        const box = el.getBoundingClientRect()
        const event = {
          pointerType: 'mouse',
          isPrimary: true,
          button,
          buttons,
          bubbles: true,
          clientX: box.left + box.width / 2 + offset,
          clientY: box.top + box.height * 0.56
        }
        if (name === 'contextmenu') el.addEventListener(name, (e) => e.preventDefault(), { once: true })
        el.dispatchEvent(new PointerEvent(name, event))
      },
      { name, button, buttons, offset }
    )
  await send('pointerenter')
  await send('pointermove')
  await check('arrival')
  await check('hover')
  await send('pointerleave')
  await check('departure')
  await send('click')
  await check('click')
  await send('contextmenu', 2)
  await check('context')
  await send('pointerdown', 1, 4)
  await send('pointerup', 1)
  await send('auxclick', 1)
  await check('middle')
  await send('pointerdown', 0, 1)
  await check('charge')
  await send('pointerup')
  await send('click')
  await check('release')
  await expect(canvas('charge')).toHaveCount(0)
  await expect(canvas('click')).toHaveCount(0)
  await send('pointerdown', 0, 1)
  await send('pointermove', 0, 1, 50)
  await check('stroke')
  await send('pointerup')
  await host.dispatchEvent('wheel', { deltaY: 100, bubbles: true, clientX: 300, clientY: 300 })
  await check('wheel')
  console.log('Editor, pointer, charge, boundary and wheel gestures passed')
  for (const [spin, held] of [
    [1, false],
    [-1, false],
    [1, true]
  ]) {
    if (held) await send('pointerdown', 0, 1, 87)
    await host.evaluate(
      (el, { spin, held }) => {
        const b = el.getBoundingClientRect()
        for (let step = 0; step <= 48; step++) {
          const a = (spin * step * Math.PI) / 24
          el.dispatchEvent(
            new PointerEvent('pointermove', {
              pointerType: 'mouse',
              isPrimary: true,
              buttons: held ? 1 : 0,
              clientX: b.left + b.width / 2 + 87 * Math.cos(a),
              clientY: b.top + b.height * 0.56 + 87 * Math.sin(a)
            })
          )
        }
      },
      { spin, held }
    )
    if (held) {
      await send('pointerup', 0, 0, 87)
      await send('click', 0, 0, 87)
    }
    await expect(canvas('circle')).toHaveAttribute('data-direction', spin > 0 ? 'clockwise' : 'counterclockwise')
    await expect
      .poll(() =>
        canvas('circle').evaluate((node) => {
          const pixels = node.getContext('2d').getImageData(0, 0, node.width, node.height).data
          let lit = 0
          for (let i = 3; i < pixels.length; i += 16) if (pixels[i] > 55) lit++
          return lit
        })
      )
      .toBeGreaterThan(750)
    if (process.env.MUWAN_PREVIEWS && !held) {
      await page.waitForTimeout(1550)
      await capture(spin === 1 ? 'pill' : 'dragon')
    }
  }
  const motion = host.frameLocator('iframe[data-plugin-layer="motion"]').locator('canvas')
  const scenes = ['grove', 'elixir', 'promise', 'curtain', 'spring']
  for (const [i, kind] of scenes.entries()) {
    const h = headings.filter({ hasText: manifest.options.labels.zh.names[i + 1] }).first()
    await h.evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    await expect(h).toHaveCSS('--am-slot', String(i + 1))
    const rect = await h.boundingBox()
    const pane = await host.boundingBox()
    await expect
      .poll(() =>
        motion.evaluate(
          (c, box) => {
            const sx = c.width / innerWidth
            const sy = c.height / innerHeight
            const ctx = c.getContext('2d')
            const band = (left, width) =>
              ctx
                .getImageData((box.x + left * box.width) * sx, box.y * sy, box.width * width * sx, box.height * sy)
                .data.some((value, index) => index % 4 === 3 && value > 10)
            return [band(0.33, 0.33), band(0.67, 0.32)]
          },
          { x: rect.x - pane.x, y: rect.y - pane.y, width: rect.width, height: rect.height }
        )
      )
      .toEqual([true, false])
    await h.evaluate((el) => {
      const b = el.getBoundingClientRect()
      const opts = {
        clientX: b.left + b.width * 0.78,
        clientY: b.top + b.height * 0.5,
        bubbles: true,
        pointerType: 'mouse',
        isPrimary: true
      }
      el.dispatchEvent(new PointerEvent('pointerdown', { ...opts, buttons: 1 }))
      el.dispatchEvent(new PointerEvent('pointerup', opts))
      el.dispatchEvent(new MouseEvent('click', opts))
    })
    await check(kind)
  }
  console.log('Five cover actions and both circle directions passed')
  await page.locator('.covers-trigger').first().click()
  await expect(page.locator('.covers-menu [data-cover][aria-pressed="true"]')).toHaveCount(5)
  await page.locator('.covers-menu .effects-trigger').click()
  const dialog = page.frameLocator('iframe[data-plugin-layer="gallery"]').locator('dialog[open]')
  const buttons = dialog.locator('nav button')
  await expect(buttons).toHaveCount(25)
  const frames = new Set()
  for (const kind of await buttons.evaluateAll((items) => items.map((item) => item.dataset.effect))) {
    await dialog.locator('button[data-effect="' + kind + '"]').click()
    await dialog.locator('input[type=range]').evaluate((el) => {
      el.value = '0.48'
      el.dispatchEvent(new Event('input', { bubbles: true }))
    })
    const canvas = dialog.locator('canvas')
    await expect(canvas).toHaveAttribute('data-response', kind)
    const hash = await canvas.evaluate((node) => {
      const data = node.getContext('2d').getImageData(0, 0, node.width, node.height).data
      let sum = 0
      for (let i = 3; i < data.length; i += 32) sum = (sum * 31 + data[i]) >>> 0
      return sum
    })
    assert(hash !== 0 && !frames.has(hash), kind)
    frames.add(hash)
    if (['clockwise', 'counterclockwise', 'middle', 'charge', 'context', 'spring'].includes(kind))
      await capture(kind)
  }
  await dialog.locator('#play').click()
  await dialog.locator('#replay').click()
  await dialog.locator('header button').click()
  await expect(page.locator('dialog.plugin-gallery[open]')).toHaveCount(0)
  console.log('25 distinct gallery effects passed')
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await win.evaluate((win) => win.webContents.send('mt::new-untitled-tab', true, '云天重逢\n========\n\n# 花开'))
  await expect(host.locator('h1.mu-setext-heading')).toHaveCSS('--am-slot', '1')
  await expect(headings.nth(1)).toHaveCSS('--am-slot', '2')
  await check('departure')
  await check('arrival')
  await expect(canvas('departure')).toHaveCount(0)
  await expect(canvas('arrival')).toHaveCount(0)
  console.log('Document switch and Setext headings passed')
  assert.deepEqual(await getRendererErrors(app), [])
  assert.deepEqual(errors, [])
} catch (e) {
  await capture('failed')
  throw e
} finally {
  await app.close()
}
