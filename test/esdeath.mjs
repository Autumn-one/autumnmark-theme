import assert from 'node:assert/strict'

export async function checkEsdeath (page, frame, expect, story) {
  const host = page.locator('.editor-wrapper').first()
  const layer = name => frame.locator('canvas[data-response="' + name + '"]')
  const point = { pointerType: 'mouse', button: 0, isPrimary: true, clientX: 310, clientY: 275 }
  await host.dispatchEvent('pointermove', point)
  await expect(layer('hover')).toBeAttached()
  await host.dispatchEvent('pointerdown', { ...point, buttons: 1 })
  await expect(layer('charge')).toBeAttached()
  const end = { ...point, clientX: 366 }
  await host.dispatchEvent('pointermove', { ...end, buttons: 1 })
  await host.dispatchEvent('pointerup', end)
  await host.dispatchEvent('click', { ...end, detail: 1 })
  await expect(layer('stroke')).toBeAttached()
  for (const name of ['charge', 'release', 'click']) await expect(layer(name)).toHaveCount(0)
  await host.dispatchEvent('pointerdown', { ...point, buttons: 1 })
  await host.dispatchEvent('pointerup', point)
  await host.dispatchEvent('click', { ...point, detail: 1 })
  await expect(layer('click')).toBeAttached()

  if (!story) return
  const titles = page.locator('.mu-container > h1')
  const sizes = await titles.evaluateAll(nodes => nodes.map(el => {
    const style = window.getComputedStyle(el, '::before')
    return [el.getBoundingClientRect().width, parseFloat(style.width), parseFloat(style.height)]
  }))
  for (const [width, art, height] of sizes) {
    assert(Math.abs(width - art) < 1)
    assert(Math.abs(3 * height - art) < 1)
  }
  for (const [i, name] of ['frontier', 'jaegers', 'needles', 'extract', 'island'].entries()) {
    await titles.nth(i).click()
    await expect(layer(name)).toBeAttached()
  }
  await titles.first().scrollIntoViewIfNeeded()
}

export async function checkIceGallery (gallery, expect) {
  await expect(gallery.locator('nav button')).toHaveCount(25)
  const frames = await gallery.locator('dialog[open]').evaluate(dialog => {
    const canvas = dialog.querySelector('canvas')
    const c = canvas.getContext('2d')
    const slider = dialog.querySelector('input[type=range]')
    const stats = {}
    let baseline
    function sample (time, compare = false) {
      slider.value = time
      slider.dispatchEvent(new window.Event('input'))
      const pixels = c.getImageData(0, 0, canvas.width, canvas.height).data
      let changed = 0
      let visible = 0
      let blue = 0
      let teal = 0
      for (let i = 0; i < pixels.length; i += 4) {
        if (compare && Math.abs(pixels[i + 2] - baseline[i + 2]) > 3) changed++
        if (pixels[i + 3] < 24) continue
        visible++
        if (pixels[i + 2] - pixels[i + 1] > 38) blue++
        if (pixels[i + 1] - pixels[i] > 40) teal++
      }
      if (!compare) baseline = pixels
      return { visible, blue, teal, change: changed * 4 / pixels.length }
    }
    for (const button of dialog.querySelectorAll('nav button')) {
      button.click()
      stats[button.dataset.effect] = sample('520')
      if (button.dataset.effect === 'circle') {
        stats.before = sample('395', true)
        stats.after = sample('755', true)
      }
    }
    return stats
  })
  for (const [name, frame] of Object.entries(frames)) assert(frame.visible > 0, name + ' left no pixels')
  // Canvas readback can round a few anti-aliased edges differently between samples.
  assert(frames.before.change < 0.0001, 'Time must stand still before the fracture')
  assert(frames.after.change > 0.1, 'Time must resume')
  assert(frames.circle.blue > frames.reverseCircle.blue)
  assert(frames.reverseCircle.teal > frames.reverseCircle.blue)
  for (const spin of [1, -1]) {
    await gallery.locator('canvas').evaluate((el, spin) => {
      const box = el.getBoundingClientRect()
      for (let i = 0; i <= 48; i++) {
        const angle = i * spin * Math.PI / 24
        el.dispatchEvent(new window.PointerEvent('pointermove', {
          clientX: box.x + box.width / 2 + 74 * Math.cos(angle),
          clientY: box.y + box.height / 2 + 74 * Math.sin(angle)
        }))
      }
    }, spin)
    await expect(gallery.locator('nav [aria-pressed="true"]')).toHaveAttribute('data-effect', spin > 0 ? 'circle' : 'reverseCircle')
  }
}
