import { checkPhantom, checkPhantomGallery } from './phantom.mjs'
import { checkAnchors, checkDirections } from './pointer-anchors.mjs'
import { checkSandBone, checkSandPages } from './sand-bone.mjs'
import { checkAkatsukiNight } from './akatsuki-night.mjs'
import { checkBibiDong, checkBibiDongGallery } from './bibi-dong.mjs'
import { checkEsdeath, checkIceGallery } from './esdeath.mjs'
import { checkSiming, checkSimingGallery } from './shao-siming.mjs'
import { checkEmpress, checkEmpressGallery } from './zhetian-empress.mjs'
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'

const desktop = resolve(process.argv[2] ?? '../autumnmark', 'packages/desktop')
const themes = resolve(import.meta.dirname, '..')
const require = createRequire(join(desktop, 'package.json'))
require('tsx/cjs')
const { launchWithMarkdown, sendIpcToRenderer } = require('./test/e2e/helpers.ts')
const { mockStargazer, stargazerEnv } = require('./test/e2e/stargazer.ts')
const { expect } = require('@playwright/test')
const dir = mkdtempSync(join(tmpdir(), 'am-plugin-test-'))
const folder = join(dir, 'theme-plugins')
mkdirSync(join(folder, 'files'), {recursive:true})
const selectionOnly = process.argv.includes('--selection')
const requested = process.argv.slice(3).filter(arg => arg !== '--selection')
const releases = JSON.parse(readFileSync(join(themes, 'plugins.json'))).plugins
  .filter(entry => !requested.length || requested.includes(entry.id))
assert(releases.length)
const manifests = new Map()
for(const release of releases){
  const manifest = JSON.parse(readFileSync(join(themes,release.manifest.path)))
  for(const file of [release.manifest,...Object.values(manifest.files)]){
    const source = join(themes,file.path)
    assert.equal(createHash('sha256').update(readFileSync(source)).digest('hex'),file.sha256)
    copyFileSync(source,join(folder,'files',file.sha256))
  }
  manifests.set(release.id,manifest)
}
writeFileSync(join(folder, 'installed.json'),JSON.stringify(releases))
// Fit the whole fixture in one document window so its scrollbar won't resize the plugin mid-gesture.
const sixChapters = manifests.has('naruto') || manifests.has('zhetian-empress')
const extraChapters = manifests.has('phantom') || sixChapters
const sharedSample = '# Chapter 1\n\nThe paper is ready.\n\n# Chapter 2' +
  (releases.length === 1 && manifests.has('haku') ? '\n\n# Ice mirrors' : '') +
  (extraChapters ? '\n\n# Chapter 3\n\n# Chapter 4\n\n# Chapter 5' : '') +
  (sixChapters ? '\n\nChapter 6\n=========' : '') +
  '\n\nA paragraph with **leaves**.'.repeat(sixChapters ? 12 : manifests.has('phantom') ? 11 : 20)
const circles = new Map([
  ['katakuri', ['circle', 'reverseCircle']],
  ['bibi-dong', ['circle', 'reverseCircle']],
  ['esdeath', ['circle', 'reverseCircle']],
  ['shao-siming', ['circle', 'reverseCircle']],
  ['nagato-rain-vow', ['clockwise', 'counterclockwise']],
  ['chrollo', ['clockwise', 'counterclockwise']]
])
const story = releases.length === 1 && circles.has(releases[0].id)
  ? manifests.get(releases[0].id).options.samples.zh.match(/^# .+$/gm).map(title => title + '\n\nThe paper is ready.').join('\n\n')
  : sharedSample
const rainOnly = releases.length === 1 && manifests.has('nagato-rain-vow')
const markdown = rainOnly ? manifests.get('nagato-rain-vow').options.samples.zh : story
const sandOnly = releases.length === 1 && manifests.has('sand-bone')
const marOnly = releases.length === 1 && manifests.has('mar-heaven')
const selectionSample = '松风 **明月** · Select a passage.\n\nA second line.'
const { app, page } = await launchWithMarkdown(selectionOnly ? selectionSample : markdown, {
  windowLayout: sandOnly || marOnly ? { showSideBar: true } : undefined,
  env: stargazerEnv,
  userDataDir:dir, suppressErrorDialog:true, preferences:{language:'en', theme:'light', followSystemTheme:false,
    themeMotion:'full',themeMotionReduce:false,themeMotionPauseTyping:false}
})
const errors = []
let name = ''
page.on('pageerror', error=>{ errors.push([name,error.message,error.stack?.slice(0,280)]) })
page.on('console', msg=>{if(msg.type()==='error'&&/am-theme:|Content Security Policy/.test(msg.text()))errors.push([name,msg.text().slice(0,250)])})

async function checkSelection(selector, frame) {
  const panel = page.locator(selector)
  await expect(panel).toBeVisible()
  const rects = await panel.evaluate(el => {
    const bounds = el.getBoundingClientRect()
    const content = document.querySelector('.editor-wrapper .mu-paragraph .mu-content')
    const selection = document.getSelection()
    selection.selectAllChildren(content)
    return Array.from(selection.getRangeAt(0).getClientRects(), r =>
      [r.left - bounds.left, r.top - bounds.top, r.width, r.height]).filter(([, , w, h]) => w > 0 && h > 0)
  })
  assert(rects.length > 1)
  const root = frame.locator('html')
  await expect(root).toHaveCSS('clip-path', /^path\(evenodd,/)
  const protectedText = await root.evaluate((el, rects) => {
    const path = new Path2D(getComputedStyle(el).clipPath.split('"')[1])
    const c = document.createElement('canvas').getContext('2d')
    const visible = (x, y) => c.isPointInPath(path, x, y, 'evenodd')
    return visible(1, 1) && rects.every(([x, y, w, h]) => !visible(x + w / 2, y + h / 2))
  }, rects)
  assert(protectedText, name + ' left selected text exposed')
  await page.evaluate(() => document.getSelection().removeAllRanges())
  await expect(root).toHaveCSS('clip-path', 'none')
}

async function checkTenCrowns(frame, motion, manifest) {
  const host = page.locator('.editor-wrapper')
  for (const layer of [frame, motion]) {
    await expect(layer.locator('html')).toHaveCSS('color-scheme', 'dark')
  }
  assert.equal(manifest.options.cover.slots.length, 5)
  const images = Object.values(manifest.files).filter(file => /\/ten-crowns(?:-[2-5])?\.webp$/.test(file.path))
  assert.equal(new Set(images.map(file => file.sha256)).size, 5)
  const [portrait, next] = await host.locator('.mu-container > h1').evaluateAll(headings =>
    headings.map(heading => getComputedStyle(heading, '::before').backgroundImage.includes('data:image/webp')))
  assert.equal(portrait, true, 'The first cover should show the original face')
  assert.equal(next, false, 'The portrait must not carry over to the dragon cover')
  const response = kind => frame.locator('canvas[data-response="' + kind + '"]')
  await host.evaluate(el => {
    const r = el.getBoundingClientRect()
    el.dispatchEvent(new PointerEvent('pointerdown', {
      clientX: r.left + 80, clientY: r.top + 90, pointerType: 'mouse', isPrimary: true, buttons: 1
    }))
  })
  await expect(response('charge')).toBeAttached()
  await host.evaluate(el => {
    const r = el.getBoundingClientRect()
    const p = { clientX: r.left + 80, clientY: r.top + 90, pointerType: 'mouse', isPrimary: true }
    el.dispatchEvent(new PointerEvent('pointerup', p))
    el.dispatchEvent(new MouseEvent('click', { ...p, detail: 1 }))
  })
  await expect(response('release')).toBeAttached()
  await expect(response('click')).toHaveCount(0)
  for (const spin of [1, -1]) {
    await host.evaluate((el, sign) => {
      const r = el.getBoundingClientRect()
      for (let i = 0; i <= 48; i++) {
        const angle = sign * Math.PI * i / 24
        el.dispatchEvent(new PointerEvent('pointermove', {
          clientX: r.left + r.width / 2 + Math.cos(angle) * 88,
          clientY: r.top + r.height / 2 + Math.sin(angle) * 88,
          pointerType: 'mouse', isPrimary: true
        }))
      }
    }, spin)
    await expect(response('circle')).toHaveAttribute('data-direction', spin === 1 ? 'clockwise' : 'counterclockwise')
    await expect(response('circle')).toHaveCount(0, { timeout: 6500 })
  }
}

async function checkSasuke(frame) {
  const host = page.locator('.editor-wrapper')
  const circle = frame.locator('canvas[data-response="circle"]')
  for (const [spin, technique] of [[1, 'indra'], [-1, 'kagutsuchi']]) {
    await host.evaluate((el, direction) => {
      const box = el.getBoundingClientRect()
      for (let i = 0; i <= 40; i++) {
        const angle = direction * Math.PI * i / 20
        el.dispatchEvent(new PointerEvent('pointermove', {
          clientX: box.left + box.width / 2 + 84 * Math.cos(angle),
          clientY: box.top + box.height / 2 + 84 * Math.sin(angle),
          pointerType: 'mouse', isPrimary: true
        }))
      }
    }, spin)
    await expect(circle).toHaveAttribute('data-technique', technique)
  }
  await host.evaluate(async el => {
    const box = el.getBoundingClientRect()
    const p = { clientX: box.left + 120, clientY: box.top + 150, pointerType: 'mouse', isPrimary: true }
    el.dispatchEvent(new PointerEvent('pointerdown', { ...p, buttons: 1 }))
    await new Promise(resolve => setTimeout(resolve, 1650))
    el.dispatchEvent(new PointerEvent('pointerup', p))
    el.dispatchEvent(new MouseEvent('click', p))
  })
  await expect(frame.locator('canvas[data-response="release"]')).toBeAttached()
  await expect(frame.locator('canvas[data-response="charge"],canvas[data-response="click"]')).toHaveCount(0)
}

async function checkHongdie(frame, motion, background) {
  for (const layer of [frame, motion, background]) {
    await expect(layer.locator('html')).toHaveCSS('color-scheme', 'dark')
  }
  const coverCount = await page.locator('.mu-container > h1').first().evaluate(heading => {
    const style = getComputedStyle(heading)
    const images = Array.from({ length: 10 }, (_, i) => style.getPropertyValue('--am-art-' + (i + 1)))
    return new Set(images.filter(image => image.includes('data:image'))).size
  })
  assert.equal(coverCount, 10)
  const host = page.locator('.editor-wrapper')
  const response = kind => frame.locator('canvas[data-response="' + kind + '"]')
  for (const [spin, name] of [[1, 'clockwise'], [-1, 'counterclockwise']]) {
    await host.evaluate((el, spin) => {
      const box = el.getBoundingClientRect()
      for (let i = 0; i <= 36; i++) {
        const angle = spin * Math.PI * i / 18
        el.dispatchEvent(new PointerEvent('pointermove', {
          pointerType: 'mouse', isPrimary: true,
          clientX: box.left + box.width / 2 + Math.cos(angle) * 82,
          clientY: box.top + box.height / 2 + Math.sin(angle) * 82
        }))
      }
    }, spin)
    await expect(response(name)).toBeAttached()
  }
  await host.dispatchEvent('pointerdown', { pointerType: 'mouse', buttons: 1, button: 0, clientX: 290, clientY: 240 })
  await expect(response('charge')).toBeAttached()
  await host.dispatchEvent('pointerup', { pointerType: 'mouse', button: 0, clientX: 290, clientY: 240 })
  await expect(response('release')).toBeAttached()
  await expect(response('charge')).toHaveCount(0)
  await host.dispatchEvent('contextmenu', { button: 2, clientX: 290, clientY: 240 })
  await expect(response('context')).toBeAttached()
}

async function checkHancock(frame, manifest) {
  const art = Object.values(manifest.files).filter(file => /(?:empress|boa-hancock-\d)\.webp$/.test(file.path))
  assert.equal(new Set(art.map(file => file.sha256)).size, 5)
  assert.equal(manifest.options.cover.slots.length, 5)
  const host = page.locator('.editor-wrapper')
  const move = name => frame.locator('canvas[data-move="' + name + '"]')
  const press = down => host.evaluate((el, down) => {
    const box = el.getBoundingClientRect()
    const position = { clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 }
    el.dispatchEvent(new PointerEvent(down ? 'pointerdown' : 'pointerup', {
      ...position, pointerType: 'mouse', buttons: down ? 1 : 0, button: 0, isPrimary: true
    }))
    if (!down) el.dispatchEvent(new MouseEvent('click', position))
  }, down)
  await press(true)
  await expect(move('charge')).toBeAttached()
  await press(false)
  await expect(move('mellow')).toBeAttached()
  await expect(move('charge')).toHaveCount(0)
  await expect(move('kiss')).toHaveCount(0)

  for (const [spin, name] of [[1, 'volley'], [-1, 'fracture']]) {
    await host.evaluate((el, spin) => {
      const box = el.getBoundingClientRect()
      for (let i = 0; i <= 40; i++) {
        const angle = spin * Math.PI * i / 20
        el.dispatchEvent(new PointerEvent('pointermove', {
          pointerType: 'mouse', isPrimary: true,
          clientX: box.left + box.width / 2 + 85 * Math.cos(angle),
          clientY: box.top + box.height / 2 + 85 * Math.sin(angle)
        }))
      }
    }, spin)
    await expect(move(name)).toBeAttached()
  }
}

async function checkCrossing(frame, id) {
  const host = page.locator('.editor-wrapper')
  const arrival = frame.locator('canvas[data-response="arrival"]')
  const departure = frame.locator('canvas[data-response="departure"]')
  const flick = frame.locator('canvas[data-response="flick"]')
  // Deliver both move samples inside the recognition window, even on a busy renderer.
  function cross(el, entering) {
    const box = el.getBoundingClientRect()
    const mouse = { pointerType: 'mouse', isPrimary: true, clientY: box.top + box.height / 2 }
    function send(type, dx) {
      el.dispatchEvent(new PointerEvent(type, { ...mouse, clientX: box.left + dx }))
    }
    if (entering) send('pointerenter', 0)
    send('pointermove', entering ? 8 : 240)
    send('pointermove', entering ? 210 : 10)
    if (!entering) send('pointerleave', -1)
  }
  await host.evaluate(cross, true)
  if (['seven-gods', 'dorothy', 'tianya-dance'].includes(id)) {
    // These themes reserve the entrance for a single effect.
    await expect(arrival).toBeAttached()
    await page.waitForTimeout(150)
    await expect(flick).toHaveCount(0)
  } else {
    await expect(flick).toBeAttached({timeout: 1200})
  }
  assert.equal(await arrival.count(), 1, id + ' lost its entrance during a fast crossing')
  if (id === 'xianni-moon') {
    // Wait for the gold hilt and the splash together so an empty canvas or early rain cannot pass.
    function sampleImpact(canvas) {
      const { width, height } = canvas
      const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data
      let hilt = 0
      let splash = 0
      let matte = 0
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] < 128) continue
        const red = pixels[i]
        const green = pixels[i + 1]
        const blue = pixels[i + 2]
        if (red - blue > 50) hilt++
        if (blue - red > 50) splash++
        if (Math.max(red, green, blue) < 16) matte++
      }
      if (hilt > 20 && splash > width * height * 0.03) return matte
    }
    let darkPixels
    await expect.poll(async() => {
      darkPixels = await flick.evaluate(sampleImpact)
      return darkPixels
    }, { timeout: 2200, intervals: [450, 160, 80] }).toBeDefined()
    assert(darkPixels < 20, `Moon sword and splash still cover the page with ${darkPixels} dark pixels`)
  }
  if (id === 'shanks') {
    await expect.poll(() => flick.count(), { intervals: [60] }).toBe(0)
    assert.equal(await arrival.count(), 1, 'The entrance should outlast the dash')
    await expect(arrival).toHaveCount(0)
  }
  await host.evaluate(cross, false)
  await expect(departure).toBeAttached({timeout: 3000})
  await page.waitForTimeout(150)
  assert.equal(await departure.count(), 1, id + ' lost its exit to a pending flick')
  assert.equal(await flick.count(), 0)
}

try{
  await mockStargazer(app, page)
  await page.bringToFront()
  // Isolate Playwright's mouse from the system cursor. Simulate focus without taking over the desktop.
  await app.evaluate(({ BrowserWindow }) => {
    const win = BrowserWindow.getAllWindows()[0]
    win.webContents.setBackgroundThrottling(false)
    win.setIgnoreMouseEvents(true)
    win.blur()
    if (process.platform === 'win32') win.setFocusable(false)
  })
  await expect(page.locator('.document-body:not(.large-file-document) .mu-paragraph').first()).toBeAttached()
  const result = await page.evaluate(()=>window.electron.ipcRenderer.sendSync('mt::theme::plugins').installed.map(i=>i.id))
  assert.deepEqual(result,releases.map(i=>i.id))
  for(const release of releases){
    name = release.id
    const manifest = manifests.get(name)
    await page.evaluate(async theme => {
      window.dispatchEvent(new Event('focus'))
      const result=await window.electron.ipcRenderer.invoke('mt::preferences::update',{theme})
      if(result.status!=='persisted')throw new Error('Failed to select ' + theme)
    },name)
    try{
      const selector = layer => 'iframe[data-plugin-layer="'+layer+'"][src="am-theme://effects/'+name+'/'+release.revision+'"]'
      const frame = page.frameLocator(selector('interaction'))
      if (selectionOnly) {
        await checkSelection(selector('interaction'), frame)
        console.log(name, 'selection ok')
        continue
      }
      const motion = page.frameLocator(selector('motion'))
      await expect(motion.locator('.theme-motion-scene')).toBeAttached({timeout:3500})
      const background = page.frameLocator(selector('background'))
      await expect(page.locator(selector('background'))).toHaveCSS('z-index', '-1')
      await expect(background.locator('.am-title-fx')).toHaveCount(0)
      await expect(motion.locator('.am-air')).toHaveCount(0)
      await expect(background.locator('html')).toHaveCSS('--editor-area-width', /^\d+(\.\d+)?(px|ch|em|rem|%)$/)
      await expect(frame.locator('#pane')).toBeAttached({timeout:3500})
      const line=page.locator('.mu-container p').first()
      const box=await line.boundingBox()
      await page.mouse.move(box.x+30,box.y+8)
      await page.mouse.click(box.x+24,box.y+8)
      await expect(frame.locator('canvas.theme-response').first()).toBeAttached({timeout:1200})
      await expect(frame.locator('canvas.theme-response').first()).toHaveCSS('max-height', 'none')
      if (name === 'katakuri' || name === 'esdeath') {
        // Let the caret finish scrolling before starting an unrelated crossing.
        const click = frame.locator('canvas[data-response="click"]')
        await expect(click).toBeAttached()
        await expect(click).toHaveCount(0)
      }
      await checkCrossing(frame, name)
      if (marOnly) {
        const sidebar = page.locator('.side-bar-pane:visible').first()
        await expect(sidebar).toHaveCSS('background-color', 'rgb(238, 242, 248)')
        await expect(sidebar).toHaveCSS('color', 'rgb(37, 56, 83)')
        await expect(sidebar.locator('.opened-file.active')).toHaveCSS('background-color', 'rgb(255, 232, 164)')
        if (process.platform !== 'darwin') {
          const menu = page.locator('.title-bar:has(.application-menubar)')
          await expect(menu).toHaveCSS('background-color', 'rgb(238, 242, 248)')
          const item = menu.locator('.application-menubar__item:enabled').first()
          await expect(item).toHaveCSS('color', 'rgb(37, 56, 83)')
          await item.hover()
          await expect(item).toHaveCSS('background-color', 'rgb(220, 232, 246)')
        }
      }
      if (name === 'akatsuki-night') await checkAkatsukiNight(page, frame, expect)
      if (name === 'sand-bone') await checkSandBone(page, frame, expect, sandOnly)
      if (name === 'xianni-hongdie') await checkHongdie(frame, motion, background)
      if (name === 'zoro') {
        for (const layer of [frame, motion, background]) {
          await expect(layer.locator('html')).toHaveCSS('color-scheme', 'dark')
        }
        assert.equal(manifest.options.cover.slots.length, 5)
        const art = manifest.files
        const keys = ['assets/themes/zoro/oath.webp', ...[2, 3, 4, 5].map(i => 'themeCovers/art/zoro-' + i + '.webp')]
        assert.equal(new Set(keys.map(key => art[key].sha256)).size, 5)
        const technique = name => frame.locator('canvas[data-technique="' + name + '"]')
        for (const spin of [1, -1]) {
          await line.evaluate((el, direction) => {
            const box = el.getBoundingClientRect()
            for (let i = 0; i <= 32; i++) {
              const angle = direction * i * Math.PI / 16
              el.dispatchEvent(new PointerEvent('pointermove', {
                isPrimary: true, pointerType: 'mouse', clientX: box.x + 140 + 72 * Math.cos(angle),
                clientY: box.y + 72 * Math.sin(angle)
              }))
            }
          }, spin)
          await expect(technique(spin === 1 ? 'tornado' : 'asura')).toBeAttached()
        }
        await page.mouse.down()
        await expect(technique('charge')).toBeAttached()
        await page.mouse.up()
        await expect(technique('release')).toBeAttached()
        // The native menu can keep Windows in a modal loop after the test window has lost focus.
        await line.evaluate(el => {
          const box = el.getBoundingClientRect()
          const event = new MouseEvent('contextmenu', {
            cancelable: true, button: 2, clientX: box.x + 24, clientY: box.y + 8
          })
          event.preventDefault()
          el.dispatchEvent(event)
        })
        await expect(technique('context')).toBeAttached()
      }
      if (circles.has(name)) {
        const { checkCoverGestures } = await import('./cover-gestures.mjs')
        await checkCoverGestures(page, frame, expect, releases.length === 1, circles.get(name), release.dark)
      }
      if (rainOnly) {
        const { checkRainVow } = await import('./rain-vow.mjs')
        await checkRainVow(page, frame, expect)
      }
      if (name === 'chrollo') {
        const { checkChrollo } = await import('./chrollo.mjs')
        await checkChrollo(page, frame, expect, releases.length === 1)
      }
      const editor = page.locator('.editor-component')
      await editor.hover()
      // Placing the caret under a tall cover can scroll the editor before the first wheel tick.
      await editor.evaluate(el => el.scrollTo({ top: 0, behavior: 'instant' }))
      await expect.poll(() => editor.evaluate(el => el.scrollTop)).toBe(0)
      await page.mouse.wheel(0, 120)
      await expect.poll(() => editor.evaluate(el => el.scrollTop)).toBeGreaterThan(0)
      const wheel = frame.locator('canvas[data-response="wheel"]')
      await expect(wheel).toBeAttached({timeout:1500})
      await page.mouse.wheel(0, -120)
      await expect.poll(() => editor.evaluate(el => el.scrollTop)).toBe(0)
      await expect(wheel).toBeAttached({timeout:1500})
      if (name === 'ten-crowns') await checkTenCrowns(frame, motion, manifest)
      if (name === 'eren') {
        const { checkPaths } = await import('./eren.mjs')
        await checkPaths(page, frame, expect)
      }
      if (name === 'sasuke') await checkSasuke(frame)
      if (name === 'orochimaru') {
        const { checkOrochimaru } = await import('./orochimaru.mjs')
        await checkOrochimaru(page, frame, expect)
      }
      await line.evaluate(el=>{
        const bounds = el.getBoundingClientRect()
        const point = {clientX:bounds.left+25,clientY:bounds.top+6,bubbles:true, pointerId:1, isPrimary:true, pointerType:'mouse'}
        el.dispatchEvent(new MouseEvent('dblclick',{...point,detail:2}))
        el.dispatchEvent(new PointerEvent('pointerdown',{...point,buttons:4,button:1}))
        el.dispatchEvent(new PointerEvent('pointerup',{...point,button:1}))
        document.getSelection().selectAllChildren(el)
      })
      if (name === 'zoro') await expect(frame.locator('canvas[data-technique="middle"]')).toBeAttached()
      await expect(frame.locator('html')).toHaveCSS('clip-path', /^path\(evenodd,/)
      await line.evaluate(()=>document.getSelection().removeAllRanges())
      await expect(frame.locator('html')).toHaveCSS('clip-path', 'none')
      if (name === 'yun-xi') {
        const covers = await page.locator('.mu-container > h1').first().evaluate(heading => {
          const style = getComputedStyle(heading)
          const images = [1, 2, 3, 4, 5].map(slot => style.getPropertyValue('--am-art-' + slot))
          return new Set(images.filter(image => image.includes('data:image'))).size
        })
        assert.equal(covers, 5)
        const host = page.locator('.editor-wrapper')
        for (const spin of [1, -1]) {
          await host.evaluate((el, direction) => {
            const box = el.getBoundingClientRect()
            for (let step = 0; step <= 32; step++) {
              const angle = direction * step * Math.PI / 16
              el.dispatchEvent(new PointerEvent('pointermove', {
                clientX: box.x + box.width / 2 + 92 * Math.cos(angle),
                clientY: box.y + box.height / 2 + 92 * Math.sin(angle),
                pointerType: 'mouse', isPrimary: true
              }))
            }
          }, spin)
          const loop = frame.locator('[data-response="circle"]')
          await expect(loop).toHaveAttribute('data-spin', spin > 0 ? 'clockwise' : 'counterclockwise')
          await expect.poll(() => loop.evaluate(canvas => {
            const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)
            return pixels.data.some((v, i) => i % 4 === 3 && v > 50)
          })).toBe(true)
          if (spin === 1) await page.waitForTimeout(650)
        }
        await host.dispatchEvent('pointerdown', { button: 0, buttons: 1, clientX: 250, clientY: 245 })
        await expect(frame.locator('[data-response="charge"]')).toBeAttached()
        await host.dispatchEvent('pointerup', { button: 0, clientX: 250, clientY: 245 })
        await expect(frame.locator('[data-response="release"]')).toBeAttached()
        await expect(frame.locator('[data-response="charge"]')).toHaveCount(0)
      }
      if (name === 'boa-hancock') await checkHancock(frame, manifest)
      if (name === 'haku') {
        const { checkMirrors } = await import('./haku.mjs')
        await checkMirrors(page, frame, expect, releases.length === 1)
      }
      if (name === 'bibi-dong') await checkBibiDong(page, frame, expect, releases.length === 1)
      if (name === 'esdeath') await checkEsdeath(page, frame, expect, releases.length === 1)
      if (name === 'shao-siming') await checkSiming(app, page, frame, expect, releases.length === 1)
      if (name === 'zhetian-empress') await checkEmpress(page, frame, expect)
      if(manifest.options.cover){
        await expect(page.locator('.mu-container > h1').nth(1)).toHaveCSS('--am-slot','2',{timeout:1400})
        const preview=await page.locator('.mu-container > h1').nth(1).evaluate(el=>getComputedStyle(el).getPropertyValue('--am-picture'))
        assert(preview.includes('data:image'), 'Missing illustration for second cover')
      }
      if (name === 'phantom') await checkPhantom(page, frame, expect)
      if (['huo-linger', 'seven-gods', 'hancock-sunlit'].includes(name)) await checkAnchors(page, frame, expect)
      if (name === 'naruto') {
        const { checkNaruto } = await import('./naruto.mjs')
        await checkNaruto(page, frame, expect)
      }
      if(manifest.options.gallery){
        await page.locator('.covers-trigger').first().click({timeout:1800})
        if (name === 'xianni-hongdie') {
          await expect(page.locator('.covers-menu [data-cover][aria-pressed="true"]')).toHaveCount(10)
        }
        await page.locator('.covers-menu .effects-trigger').click({timeout:1800})
        const gallery=page.frameLocator(selector('gallery'))
        await expect(gallery.locator('dialog[open] canvas').first()).toBeVisible({timeout:2200})
        if (name === 'chrollo') {
          await expect(gallery.locator('[data-effect]')).toHaveCount(24)
          await expect(gallery.locator('[data-effect="scene"]')).toHaveCount(5)
        }
        if (name === 'nagato-rain-vow') {
          const { checkRainGallery } = await import('./rain-vow.mjs')
          await checkRainGallery(gallery, expect)
        }
        if (name === 'phantom') await checkPhantomGallery(gallery, expect)
        if (name === 'sand-bone' || name === 'huo-linger' || name === 'seven-gods') await checkDirections(gallery, expect)
        if (name === 'bibi-dong') await checkBibiDongGallery(gallery, expect)
        if (name === 'esdeath') await checkIceGallery(gallery, expect)
        if (name === 'shao-siming') await checkSimingGallery(gallery, expect)
        if (name === 'zhetian-empress') await checkEmpressGallery(gallery, expect)
        await gallery.locator('dialog[open] button').first().click({timeout:1800})
        await page.locator('dialog.plugin-gallery[open]').evaluateAll(items=>items.forEach(item=>item.close()))
      }
      if (name === 'li-muwan') {
        const { checkMuwan } = await import('./li-muwan.mjs')
        await checkMuwan(page, frame, expect)
      }
      if (name === 'xianni-yao-xixue') {
        const { checkXixue } = await import('./yao-xixue.mjs')
        await checkXixue(page, frame, manifest, expect)
      }
      if (rainOnly) {
        await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, '# A new chapter')
        await expect(frame.locator('canvas[data-response="departure"]')).toBeAttached()
        await expect(frame.locator('canvas[data-response="arrival"]')).toBeAttached()
      }
      if (sandOnly) await checkSandPages(app, frame, expect, sendIpcToRenderer)
      console.log(name,'ok')
    }catch(error){
      errors.push([name,error.message.slice(0,420)])
      console.log(name,JSON.stringify(errors.slice(-3)))
      await page.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close()))
      await page.keyboard.press('Escape')
    }
  }
  assert.deepEqual(Array.from(new Map(errors.map(item=>[item[0]+' '+item[1], item])).values()),[])
}finally{
  await app.close()
  assert.equal(dirname(resolve(dir)),resolve(tmpdir()))
  rmSync(dir,{recursive:true,force:true})
}
