import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const desktop = resolve(process.argv[2] ?? '../autumnmark', 'packages/desktop')
const require = createRequire(join(desktop, 'package.json'))
require('tsx/cjs')
const { clickMenuById, getRendererErrors, isolateGestureInput, launchWithMarkdown, sendIpcToRenderer } = require('./test/e2e/helpers.ts')
const { mockStargazer, stargazerEnv } = require('./test/e2e/stargazer.ts')
const { expect } = require('@playwright/test')
const read = path => readFileSync(resolve(import.meta.dirname, '../..', path))
const id = 'xianni-wang-lin'
const entry = JSON.parse(read('plugins.json')).plugins.find(e => e.id === id)
const manifest = JSON.parse(read(entry.manifest.path))
assert.equal(entry.dark, false)
assert.deepEqual(manifest.files['preview.png'], entry.preview)
const files = {
  'catalog.json': Buffer.from(JSON.stringify({ version: 1, themes: [] })).toString('base64'),
  'plugins.json': Buffer.from(JSON.stringify({ version: 1, plugins: [entry] })).toString('base64')
}
let bytes = 0
for (const file of [entry.manifest, ...Object.values(manifest.files)]) {
  const data = read(file.path)
  assert.equal(file.bytes, data.length)
  assert.equal(file.sha256, createHash('sha256').update(data).digest('hex'))
  files[file.path] = data.toString('base64')
  bytes += data.length
}
assert(bytes < 32 * 1024 ** 2)
const sample = manifest.options.samples.zh
const longTitle = '写在王林从云天宗回到赵国之前的长信'
// Keep the rotation in a single mounted range of the virtualized editor.
const fixture = sample.slice(0, sample.indexOf('###')) + sample.match(/^# .+$/gm).slice(1).join('\n\n')
const { app, page } = await launchWithMarkdown(fixture + '\n\n' + longTitle + '\n==========\n', {
  env: stargazerEnv,
  suppressErrorDialog: true,
  preferences: {
    theme: 'light',
    language: 'zh-CN',
    followSystemTheme: false,
    themeMotion: 'full',
    themeMotionReduce: false,
    themeMotionPauseTyping: false,
    themeExperiences: [{ id, level: 'full' }]
  }
})
const errors = []
page.on('pageerror', error => errors.push(error.message))
const host = page.locator('.editor-wrapper').first()
const layer = name => page.frameLocator('iframe[data-plugin-layer="' + name + '"]')
const interaction = layer('interaction')
const effect = kind => interaction.locator('canvas[data-effect="' + kind + '"]')
const seen = async kind => {
  await expect(effect(kind)).toBeAttached({ timeout: 3000 })
  console.log(kind, 'ok')
}
const output = process.env.YUNTIAN_PREVIEWS
const capture = async (name, target = page) => {
  if (output) await target.screenshot({ path: join(output, name + '.png') })
}
const send = (name, button = 0, buttons = 0, dx = 0) => host.evaluate((el, input) => {
  const b = el.getBoundingClientRect()
  const details = {
    clientX: b.x + b.width * 0.49 + input.dx,
    clientY: b.y + b.height * 0.64,
    isPrimary: true,
    pointerType: 'mouse',
    button: input.button,
    buttons: input.buttons,
    cancelable: true
  }
  const event = new window.PointerEvent(input.name, details)
  if (input.name === 'contextmenu') event.preventDefault()
  el.dispatchEvent(event)
}, { name, button, buttons, dx })

try {
  await mockStargazer(app, page)
  await app.evaluate(({ net }, files) => {
    const fetch = net.fetch.bind(net)
    net.fetch = async (url, options) => {
      const path = String(url).split('/autumnmark-theme/main/')[1]
      if (!path) return fetch(url, options)
      return files[path] ? new Response(Buffer.from(files[path], 'base64')) : new Response(null, { status: 404 })
    }
  }, files)
  await clickMenuById(app, 'previewThemes')
  const picker = page.locator('.theme-picker')
  await picker.locator('.theme-sources button').last().click()
  await picker.getByRole('searchbox').fill('王林抢亲')
  const row = picker.locator('[data-theme-key="plugin:' + id + '"]')
  await expect(row.locator('img.is-loaded')).toBeVisible({ timeout: 12000 })
  await row.locator('.download-theme').click()
  await expect(row.locator('[data-theme-id="' + id + '"]')).toBeVisible({ timeout: 15000 })
  await row.locator('.theme-option').click()
  const preview = page.frameLocator('.theme-sample iframe').locator('h1')
  await expect(preview).toHaveCount(5)
  await expect(preview.first()).toContainText('云天抢亲')
  await capture('picker')
  await row.locator('.apply-theme').click()
  const open = await picker.isVisible()
  if (open) await picker.locator('.close-picker').click()
  await expect(picker).toHaveCount(0)
  await isolateGestureInput(app, page)
  await expect(interaction.locator('#pane')).toBeAttached({ timeout: 10000 })
  await expect(page.locator('body')).not.toHaveClass(/\bdark\b/)
  for (const name of ['background', 'motion', 'interaction']) {
    await expect(layer(name).locator('html')).toHaveCSS('color-scheme', 'light')
  }
  const headings = host.locator('.mu-container > h1')
  await expect(headings).toHaveCount(6)
  const art = await headings.evaluateAll(nodes => Promise.all(nodes.map(async el => {
    const css = window.getComputedStyle(el, '::before')
    const image = new window.Image()
    image.src = css.backgroundImage.match(/data:image\/webp;base64,[a-zA-Z0-9+/=]+/)[0]
    await image.decode()
    return [Number(css.getPropertyValue('--am-slot')), image.naturalWidth / image.naturalHeight, image.src.slice(-80)]
  })))
  assert.deepEqual(art.map(a => a[0]), [1, 2, 3, 4, 5, 1])
  assert(art.every(a => a[1] === 3))
  assert.equal(new Set(art.map(a => a[2])).size, 5)
  await expect(effect('arrival')).toHaveCount(0)
  await capture('editor')
  await capture('page', host)
  console.log('Installed from the online picker and decoded five covers')
  const p = host.locator('.mu-container > p').first()
  const before = await p.innerText()
  await p.click()
  await page.keyboard.insertText('极境')
  await expect(p).toContainText('极境')
  await page.keyboard.press('ControlOrMeta+z')
  await expect(p).toHaveText(before)
  await page.evaluate(() => window.dispatchEvent(new window.Event('focus')))
  await send('pointerenter')
  await seen('arrival')
  await send('pointermove')
  await seen('hover')
  await send('pointerleave')
  await seen('departure')
  await send('click')
  await seen('click')
  await send('contextmenu', 2)
  await seen('context')
  await send('pointerdown', 0, 1)
  await seen('charge')
  await send('pointerup')
  await send('click')
  await seen('release')
  await expect(effect('click')).toHaveCount(0)
  await expect(effect('charge')).toHaveCount(0)
  await send('pointerdown', 0, 1)
  await send('pointermove', 0, 1, 45)
  await seen('stroke')
  await send('pointerup')
  await send('click')
  await expect(effect('click')).toHaveCount(0)
  await p.evaluate(el => window.getSelection().selectAllChildren(el))
  await seen('selection')
  await p.evaluate(() => window.getSelection().removeAllRanges())
  for (let i = 0; i < 3; i++) {
    await send('pointerdown', 0, 1)
    await send('pointerup')
    await send('click')
  }
  await seen('combo')
  const center = await host.evaluate(el => ({ x: 103, y: el.clientHeight - 113 }))
  for (const [spin, name] of [[1, 'clockwise'], [-1, 'counterclockwise']]) {
    await host.evaluate((el, { spin, center }) => {
      const bounds = el.getBoundingClientRect()
      for (let i = 0; i <= 48; i++) {
        const angle = spin * Math.PI * i / 24
        el.dispatchEvent(new window.PointerEvent('pointermove', {
          clientX: bounds.left + center.x + 69 * Math.cos(angle),
          clientY: bounds.top + center.y + 69 * Math.sin(angle),
          isPrimary: true,
          pointerType: 'mouse'
        }))
      }
    }, { spin, center })
    const circle = interaction.locator('canvas[data-response="circle"]')
    await expect(circle).toHaveAttribute('data-direction', name)
    const location = await circle.evaluate(el => {
      const box = el.getBoundingClientRect()
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
    })
    assert(Math.hypot(center.x - location.x, center.y - location.y) < 5)
    console.log(name, 'ok')
  }
  await send('pointerdown', 1, 4)
  await send('mousedown', 1, 4)
  await send('pointercancel', 1)
  await send('mouseup', 1)
  await send('auxclick', 1)
  await seen('middle')
  await expect(interaction.locator('canvas[data-response="circle"]')).toHaveCount(0)
  await host.evaluate(el => el.dispatchEvent(new window.WheelEvent('wheel', { deltaY: 120, clientX: 245, clientY: 190 })))
  await seen('wheel')

  for (const [i, key] of ['gate', 'flash', 'banner', 'storm', 'reunion'].entries()) {
    const item = headings.nth(i)
    await item.evaluate(el => new Promise(resolve => {
      el.scrollIntoView({ block: 'center', behavior: 'instant' })
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()))
    }))
    await expect.poll(() => item.evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0)
    if (output) {
      await expect(interaction.locator('canvas[data-response="scene"],canvas[data-response="middle"],canvas[data-response="wheel"]')).toHaveCount(0)
      await capture('cover-' + (i + 1), item)
    }
    await item.evaluate(el => {
      const b = el.getBoundingClientRect()
      el.dispatchEvent(new window.MouseEvent('click', {
        bubbles: true, detail: 1, clientX: b.x + b.width * 0.7, clientY: b.y + b.height * 0.5
      }))
    })
    await seen(key)
  }
  await page.locator('.covers-trigger').first().click()
  const menu = page.locator('.covers-menu:popover-open')
  await menu.locator('select').selectOption({ index: 1 })
  await menu.locator('button[data-cover="5"]').click()
  await expect(headings.first()).toHaveCSS('--am-slot', '5')
  await menu.locator('.effects-trigger').click()
  const dialog = layer('gallery').locator('dialog[open]')
  const buttons = dialog.locator('nav button')
  await expect(buttons).toHaveCount(24)
  const signatures = new Set()
  for (const button of await buttons.all()) {
    const kind = await button.getAttribute('data-effect')
    await button.click()
    const canvas = dialog.locator('canvas')
    await expect(canvas).toHaveAttribute('data-response', kind)
    await dialog.locator('input').evaluate((el, n) => {
      el.value = String(n)
      el.dispatchEvent(new window.Event('input'))
    }, { clockwise: 496, counterclockwise: 554, release: 315, charge: 930 }[kind] ?? 410)
    const pixelCount = await canvas.evaluate(el => {
      const rgba = el.getContext('2d').getImageData(0, 0, el.width, el.height).data
      let count = 0
      for (let i = 3; i < rgba.length; i += 4) if (rgba[i] > 120) count++
      return count
    })
    assert(pixelCount > 30, kind + ' has no visible pixels')
    signatures.add(pixelCount)
    if (['clockwise', 'counterclockwise', 'release', 'middle', 'charge', 'context'].includes(kind)) {
      await capture(kind, dialog)
    }
  }
  assert(signatures.size >= 22)
  await dialog.locator('footer button').first().click()
  await expect(dialog.locator('footer button').nth(1)).toHaveText('暂停')
  await dialog.locator('footer button').last().click()
  await expect(page.locator('dialog.plugin-gallery[open]')).toHaveCount(0)
  await host.locator('.mu-container').first().evaluate(el => el.style.setProperty('max-width', '330px', 'important'))
  const long = headings.last()
  await long.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(long).toHaveText(longTitle)
  const [width, scrollWidth] = await long.evaluate(el => [el.clientWidth, el.scrollWidth])
  assert(width <= 330 && scrollWidth <= width + 1)
  await expect(interaction.locator('canvas[data-response="scene"]')).toHaveCount(0)
  await capture('narrow', long)
  await page.evaluate(() => window.dispatchEvent(new window.Event('focus')))
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, '# 云天宗\n\n白发踏天\n')
  await expect(headings.first()).toContainText('云天宗')
  await seen('departure')
  await seen('arrival')
  await send('pointermove')
  await seen('dwell')
  // A Playwright round trip can exceed the 85 ms flick window on a busy renderer.
  await host.evaluate(el => {
    const box = el.getBoundingClientRect()
    for (const x of [60, 270]) {
      el.dispatchEvent(new window.PointerEvent('pointermove', {
        clientX: box.left + x,
        clientY: box.top + 110,
        isPrimary: true,
        pointerType: 'mouse'
      }))
    }
  })
  await seen('flick')
  await send('pointerdown', 0, 1)
  await seen('charge')
  await send('pointercancel')
  await expect(effect('charge')).toHaveCount(0)
  await expect(effect('release')).toHaveCount(0)
  assert.deepEqual(await getRendererErrors(app), [])
  assert.deepEqual(errors, [])
  console.log('Verified narrow layout, pinning, editing, undo and 24 gallery replays')
} catch (error) {
  await capture('error')
  console.error(errors)
  throw error
} finally {
  await app.close()
}
