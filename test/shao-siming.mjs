import assert from 'node:assert/strict'

const chapters = ['forest', 'hall', 'wings', 'blades', 'orchid']

export async function checkSiming (app, page, frame, expect, story) {
  const host = page.locator('.editor-wrapper').first()
  const response = name => frame.locator('canvas[data-response="' + name + '"]')
  const point = { pointerType: 'mouse', isPrimary: true, button: 0, clientX: 280, clientY: 224 }
  await host.dispatchEvent('pointermove', point)
  await expect(response('hover')).toBeAttached()
  await host.dispatchEvent('pointerdown', { ...point, buttons: 1 })
  await expect(response('charge')).toBeAttached()
  const drag = { ...point, clientX: 348 }
  await host.dispatchEvent('pointermove', { ...drag, buttons: 1 })
  await host.dispatchEvent('pointerup', drag)
  await host.dispatchEvent('click', { ...drag, detail: 1 })
  await expect(response('stroke')).toBeAttached()
  for (const name of ['charge', 'release', 'click']) await expect(response(name)).toHaveCount(0)
  await host.dispatchEvent('pointerdown', { ...point, buttons: 1 })
  await host.dispatchEvent('pointerup', point)
  await host.dispatchEvent('click', { ...point, detail: 1 })
  await expect(response('click')).toBeAttached()

  if (!story) return
  const titles = page.locator('.mu-container > h1')
  for (const [i, effect] of chapters.entries()) {
    const title = titles.nth(i)
    await title.click()
    await expect(response(effect)).toBeAttached()
    const [width, height] = await title.evaluate(el => {
      const style = window.getComputedStyle(el, '::before')
      return [parseFloat(style.width), parseFloat(style.height)]
    })
    assert(width > 0 && Math.abs(3 * height - width) < 1, 'Unexpected cover ratio for ' + effect)
  }
  await titles.first().scrollIntoViewIfNeeded()
  const before = await titles.allTextContents()
  await app.evaluate(({ Menu, BrowserWindow }) => {
    const file = Menu.getApplicationMenu().items.find(item => item.label === 'File')
    const tab = file.submenu.items.find(item => item.label === 'New Tab')
    const win = BrowserWindow.getAllWindows()[0]
    tab.click(undefined, win, win.webContents)
  })
  await expect(titles).toHaveCount(0)
  await expect(response('departure')).toBeAttached()
  await expect(response('arrival')).toBeAttached()
  await expect(response('departure')).toHaveCount(0)
  await page.locator('.tabs-container > li').first().click()
  await expect(titles).toHaveCount(5)
  await expect(response('departure')).toBeAttached()
  await expect(response('arrival')).toBeAttached()
  assert.deepEqual(await titles.allTextContents(), before)
}

export async function checkSimingGallery (gallery, expect) {
  const nav = gallery.locator('nav button')
  await expect(nav).toHaveCount(27)
  const stats = await gallery.locator('dialog[open]').evaluate(dialog => {
    const slider = dialog.querySelector('input[type=range]')
    const canvas = dialog.querySelector('canvas')
    const c = canvas.getContext('2d')
    const result = {}
    for (const button of dialog.querySelectorAll('nav button')) {
      button.click()
      slider.value = '580'
      slider.dispatchEvent(new window.Event('input'))
      const data = c.getImageData(0, 0, canvas.width, canvas.height).data
      const colors = { jade: 0, purple: 0, visible: 0 }
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 40) continue
        colors.visible++
        if (data[i + 1] > data[i] + 32) colors.jade++
        if (data[i + 2] > data[i + 1] + 25) colors.purple++
      }
      result[button.dataset.effect] = colors
    }
    return result
  })
  assert.equal(Object.keys(stats).length, 27)
  for (const [key, colors] of Object.entries(stats)) assert(colors.visible > 10, key + ' is blank')
  for (const key of chapters) assert(stats[key].visible > 500)
  assert(stats.circle.jade > stats.circle.purple)
  assert(stats.reverseCircle.purple > stats.reverseCircle.jade)
  for (const spin of [1, -1]) {
    await gallery.locator('canvas').evaluate((el, spin) => {
      const box = el.getBoundingClientRect()
      for (let i = 0; i <= 44; i++) {
        const angle = spin * i * Math.PI / 22
        el.dispatchEvent(new window.PointerEvent('pointermove', {
          clientX: box.x + box.width / 2 + Math.cos(angle) * 72,
          clientY: box.y + box.height / 2 + Math.sin(angle) * 72
        }))
      }
    }, spin)
    await expect(gallery.locator('nav [aria-pressed=true]')).toHaveAttribute('data-effect', spin === 1 ? 'circle' : 'reverseCircle')
  }
}
