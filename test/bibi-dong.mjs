import assert from 'node:assert/strict'

const chapters = ['decree', 'prison', 'abyss', 'eclipse', 'dawn']

export async function checkBibiDong (page, frame, expect, story) {
  const host = page.locator('.editor-wrapper')
  const response = name => frame.locator('canvas[data-response="' + name + '"]')
  const mouse = { isPrimary: true, pointerType: 'mouse', button: 0, clientX: 310, clientY: 262 }
  await host.dispatchEvent('pointerdown', { ...mouse, buttons: 1 })
  await expect(response('charge')).toBeAttached()
  const drag = { ...mouse, clientX: 362 }
  await host.dispatchEvent('pointermove', { ...drag, buttons: 1 })
  await host.dispatchEvent('pointerup', drag)
  await host.dispatchEvent('click', { ...drag, detail: 1 })
  await expect(response('charge')).toHaveCount(0)
  await expect(response('release')).toHaveCount(0)
  await expect(response('click')).toHaveCount(0)

  if (!story) return
  const titles = page.locator('.mu-container > h1')
  const fits = await titles.evaluateAll(items => items.every(el => {
    const style = window.getComputedStyle(el, '::before')
    const width = parseFloat(style.width)
    return Math.abs(width - el.getBoundingClientRect().width) < 1 && Math.abs(3 * parseFloat(style.height) - width) < 1
  }))
  assert(fits)
  // Let click scroll the heading into view to exercise clicks that precede the new layout message.
  for (const [index, effect] of chapters.entries()) {
    await titles.nth(index).click()
    await expect(response(effect)).toBeAttached()
  }
  await titles.first().scrollIntoViewIfNeeded()
}

export async function checkBibiDongGallery (gallery, expect) {
  const entries = gallery.locator('nav button')
  await expect(entries).toHaveCount(25)
  const stats = await gallery.locator('dialog[open]').evaluate(dialog => {
    const canvas = dialog.querySelector('canvas')
    const c = canvas.getContext('2d')
    const slider = dialog.querySelector('input[type=range]')
    const result = {}
    for (const button of dialog.querySelectorAll('nav button')) {
      button.click()
      slider.value = '520'
      slider.dispatchEvent(new window.Event('input'))
      const pixels = c.getImageData(0, 0, canvas.width, canvas.height).data
      const counts = { visible: 0, violet: 0, jade: 0 }
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] < 36) continue
        counts.visible++
        if (pixels[i + 2] > pixels[i + 1] + 40) counts.violet++
        if (pixels[i + 1] > pixels[i] + 40) counts.jade++
      }
      result[button.dataset.effect] = counts
    }
    return result
  })
  assert.equal(Object.keys(stats).length, 25)
  for (const [name, pixels] of Object.entries(stats)) assert(pixels.visible > 0, name + ' did not paint')
  for (const key of chapters) assert(stats[key].visible > 100)
  assert(stats.circle.violet > stats.circle.jade)
  assert(stats.reverseCircle.jade > stats.reverseCircle.violet)
  for (const spin of [1, -1]) {
    await gallery.locator('canvas').evaluate((el, spin) => {
      const box = el.getBoundingClientRect()
      for (let i = 0; i <= 42; i++) {
        const a = spin * i * Math.PI / 21
        el.dispatchEvent(new window.PointerEvent('pointermove', {
          clientX: box.x + box.width / 2 + 73 * Math.cos(a),
          clientY: box.y + box.height / 2 + 73 * Math.sin(a)
        }))
      }
    }, spin)
    await expect(gallery.locator('nav button[aria-pressed="true"]')).toHaveAttribute('data-effect', spin > 0 ? 'circle' : 'reverseCircle')
  }
}
