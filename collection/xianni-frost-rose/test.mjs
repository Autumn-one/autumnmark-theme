import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const id = 'xianni-frost-rose'
const root = resolve(import.meta.dirname, '../..')
const desktop = resolve(process.argv[2] || '../autumnmark', 'packages/desktop')
const require = createRequire(join(desktop, 'package.json'))
require('tsx/cjs')
const { launchWithMarkdown, isolateGestureInput, getRendererErrors, sendIpcToRenderer } = require('./test/e2e/helpers.ts')
const { mockStargazer, stargazerEnv } = require('./test/e2e/stargazer.ts')
const { expect } = require('@playwright/test')

const read = path => readFileSync(join(root, path))
const entry = JSON.parse(read('plugins.json')).plugins.find(item => item.id === id)
assert.equal(entry.dark, false)
const manifest = JSON.parse(read(entry.manifest.path))
const userDataFiles = { 'theme-plugins/installed.json': JSON.stringify([entry]) }
for (const file of [entry.manifest, ...Object.values(manifest.files)]) {
  const bytes = read(file.path)
  assert.equal(bytes.length, file.bytes)
  assert.equal(createHash('sha256').update(bytes).digest('hex'), file.sha256)
  userDataFiles['theme-plugins/files/' + file.sha256] = bytes
}

// Keep the six headings within the first rendered window of the virtualized editor.
const [first, ...rest] = manifest.options.samples.zh.split(/\n(?=# )/)
const sample = [first, ...rest.map(section => section.split('\n')[0]), '雪域重逢\n========'].join('\n\n')
const { app, page } = await launchWithMarkdown(sample, {
  env: stargazerEnv,
  userDataFiles,
  suppressErrorDialog: true,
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
  const dir = process.env.FROST_ROSE_PREVIEWS
  if (dir) await page.screenshot({ path: join(dir, name + '.png') })
}

try {
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', msg => {
    if (msg.type() === 'error' && /am-theme:|Content Security Policy/.test(msg.text())) {
      errors.push(msg.text().slice(0, 200))
    }
  })
  await mockStargazer(app, page)
  const update = await page.evaluate(theme => window.electron.ipcRenderer.invoke('mt::preferences::update', { theme }), id)
  assert.equal(update.status, 'persisted')
  await isolateGestureInput(app, page)
  const host = page.locator('.editor-wrapper').first()
  const layer = kind => host.frameLocator('iframe[data-plugin-layer="' + kind + '"]')
  const canvas = layer('interaction').locator('canvas')
  for (const name of ['motion', 'background', 'interaction']) {
    await expect(layer(name).locator('canvas')).toBeAttached({ timeout: 15000 })
    await expect(layer(name).locator('html')).toHaveCSS('color-scheme', 'light')
  }
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
  const titles = host.locator('.mu-container > h1')
  await expect(titles).toHaveCount(6)
  const images = await titles.evaluateAll(nodes => Promise.all(nodes.map(async node => {
    const css = window.getComputedStyle(node, '::before')
    const image = new window.Image()
    image.src = css.backgroundImage.match(/data:image\/webp;base64,[\w+/=]+/)[0]
    await image.decode()
    return [Number(css.getPropertyValue('--am-slot')), image.width / image.height, image.src.slice(-90)]
  })))
  assert.deepEqual(images.map(([slot]) => slot), [1, 2, 3, 4, 5, 1])
  assert(images.every(([, ratio]) => ratio === 3))
  assert.equal(new Set(images.map(([, , key]) => key)).size, 5)
  console.log('Five covers and Setext rotation passed')
  const expectEffect = async name => {
    await expect(canvas).toHaveAttribute('data-skills', new RegExp('\\b' + name + '\\b'), { timeout: 2500 })
  }
  const send = async (event, button = 0, buttons = 0, dx = 0) => host.evaluate((el, { event, button, buttons, dx }) => {
    const b = el.getBoundingClientRect()
    const opts = {
      clientX: b.x + b.width / 2 + dx,
      clientY: b.y + b.height * 0.63,
      button,
      buttons,
      pointerType: 'mouse',
      isPrimary: true
    }
    if (event === 'wheel') el.dispatchEvent(new window.WheelEvent(event, { ...opts, deltaY: 50 }))
    else el.dispatchEvent(new window.PointerEvent(event, opts))
  }, { event, button, buttons, dx })

  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await expect(canvas).toHaveAttribute('data-skills', '')
  await capture('editor')
  if (process.env.FROST_ROSE_PREVIEWS) {
    for (let i = 0; i < 5; i++) {
      await titles.nth(i).screenshot({ path: join(process.env.FROST_ROSE_PREVIEWS, 'chapter-' + (i + 1) + '.png') })
    }
    await titles.first().scrollIntoViewIfNeeded()
  }
  await titles.first().evaluate(el => {
    const b = el.getBoundingClientRect()
    el.dispatchEvent(new window.MouseEvent('click', { clientX: b.x + b.width * 0.76, clientY: b.y + b.height * 0.66 }))
  })
  await expectEffect('middle')
  await expect(canvas).not.toHaveAttribute('data-skills', /middle/)
  await send('pointerenter')
  await expectEffect('arrival')
  await send('pointermove')
  await expectEffect('hover')
  await expectEffect('dwell')
  await send('pointerleave')
  await expectEffect('departure')
  await send('click')
  await expectEffect('click')
  await send('click')
  await send('dblclick')
  await expectEffect('double')
  await send('click')
  await expectEffect('combo')
  await send('contextmenu', 2)
  await expectEffect('context')
  await send('pointerdown', 1, 4)
  await send('pointerup', 1)
  await expectEffect('middle')
  await send('wheel')
  await expectEffect('wheel')
  await send('pointerdown', 0, 1)
  await expectEffect('charge')
  await send('pointerup')
  await send('click')
  await expectEffect('release')
  await expect(canvas).not.toHaveAttribute('data-skills', /charge|click/)
  await send('pointerdown', 0, 1)
  await send('pointermove', 0, 1, 66)
  await expectEffect('stroke')
  await send('pointerup', 0, 0, 66)
  await expect(canvas).not.toHaveAttribute('data-skills', /charge/)
  await host.evaluate(el => {
    const box = el.getBoundingClientRect()
    for (const dx of [12, 164]) {
      el.dispatchEvent(new window.PointerEvent('pointermove', {
        clientX: box.x + dx,
        clientY: box.y + box.height / 2,
        pointerType: 'mouse'
      }))
    }
  })
  await expectEffect('flick')
  console.log('Pointer crossings, buttons, wheel, charge, release and drag passed')

  for (const sign of [1, -1]) {
    const kind = sign > 0 ? 'clockwise' : 'counterclockwise'
    await host.evaluate((el, spin) => {
      const rect = el.getBoundingClientRect()
      for (let i = 0; i <= 48; i++) {
        const a = spin * Math.PI * i / 24
        el.dispatchEvent(new window.PointerEvent('pointermove', {
          clientX: rect.x + rect.width / 2 + Math.cos(a) * 88,
          clientY: rect.y + rect.height / 2 + Math.sin(a) * 88,
          pointerType: 'mouse',
          isPrimary: true
        }))
      }
    }, sign)
    await expectEffect(kind)
    await expect(canvas).not.toHaveAttribute('data-skills', sign > 0 ? /counterclockwise/ : /\bclockwise\b/)
    console.log(kind, 'passed')
  }

  await page.locator('.covers-trigger').first().click()
  await page.locator('.covers-menu .effects-trigger').click()
  const frame = page.frameLocator('iframe[data-plugin-layer="gallery"]')
  await expect(frame.locator('nav button')).toHaveCount(24)
  for (const key of await frame.locator('nav button').evaluateAll(nodes => nodes.map(b => b.dataset.effect))) {
    await frame.locator('nav [data-effect="' + key + '"]').click()
    await expect(frame.locator('canvas')).toHaveAttribute('data-effect', key)
    await frame.locator('input').evaluate(el => {
      el.value = String(Number(el.max) * 0.5)
      el.dispatchEvent(new Event('input'))
    })
    const painted = await frame.locator('canvas').evaluate(el => {
      const pixels = el.getContext('2d').getImageData(0, 0, el.width, el.height).data
      let count = 0
      for (let i = 3; i < pixels.length; i += 16) {
        if (pixels[i] > 40) count++
      }
      return count
    })
    assert(painted > 35, key + ' has no visible effect')
    if (['clockwise', 'counterclockwise', 'release', 'middle', 'click', 'context'].includes(key)) await capture(key)
  }
  await frame.locator('footer button').last().click()
  await expect(page.locator('dialog.plugin-gallery[open]')).toHaveCount(0)
  const paragraph = host.locator('.mu-container > p').first()
  const text = await paragraph.innerText()
  await paragraph.click()
  await page.keyboard.insertText('霜痕')
  await expect(paragraph).toContainText('霜痕')
  await expectEffect('writing')
  await page.keyboard.press('Shift+ArrowLeft')
  await expectEffect('selection')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ControlOrMeta+z')
  await expect(paragraph).toHaveText(text)
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, '')
  await expectEffect('close')
  await expectEffect('open')
  await expect(canvas).toHaveAttribute('data-skills', '', { timeout: 5500 })
  console.log('Document departure and arrival passed')
  assert.deepEqual(await getRendererErrors(app), [])
  assert.deepEqual(errors, [])
  console.log('Verified 24 effects, gallery controls, editing and undo')
} catch (e) {
  await capture('failure')
  throw e
} finally {
  await app.close()
}
