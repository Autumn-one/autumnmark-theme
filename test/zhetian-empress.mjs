import assert from 'node:assert/strict'

export async function checkEmpress (page, frame, expect) {
  const host = page.locator('.editor-wrapper')
  const headings = page.locator('.mu-container > h1')
  await expect(headings).toHaveCount(6)
  const art = await headings.evaluateAll(items => items.map(item => {
    const css = window.getComputedStyle(item, '::before')
    return {
      slot: Number(css.getPropertyValue('--am-slot')),
      height: parseFloat(css.height),
      width: parseFloat(css.width),
      column: item.getBoundingClientRect().width,
      image: css.backgroundImage
    }
  }))
  assert.deepEqual(art.map(a => a.slot), [1, 2, 3, 4, 5, 6])
  assert.equal(new Set(art.map(a => a.image)).size, 6)
  for (const { image, height, width, column } of art) {
    assert(image.includes('data:image/webp'))
    assert(Math.abs(width - column) < 1 && Math.abs(3 * height - width) < 1)
  }

  const effect = key => frame.locator('canvas[data-response="' + key + '"]')
  const send = (...events) => host.evaluate((el, list) => {
    const box = el.getBoundingClientRect()
    for (const [type, button = 0, buttons = 0, dx = 0, dy = 0] of list) {
      el.dispatchEvent(new window.PointerEvent(type, {
        pointerType: 'mouse',
        isPrimary: true,
        clientX: box.x + box.width / 2 + dx,
        clientY: box.y + box.height / 2 + dy,
        button,
        buttons,
        detail: type === 'click' ? 1 : 0
      }))
    }
  }, events)
  await send(['pointerdown', 0, 1])
  await expect(effect('charge')).toBeAttached()
  await send(['pointerup'], ['click'])
  await expect(effect('release')).toBeAttached()
  await expect(effect('charge')).toHaveCount(0)
  await expect(effect('click')).toHaveCount(0)
  await send(['pointerdown', 1, 4], ['pointerup', 1], ['auxclick', 1])
  await expect(effect('middle')).toBeAttached()
  await send(['pointerdown', 2, 2], ['contextmenu', 2])
  await expect(effect('context')).toBeAttached()
  await page.keyboard.press('Escape')
  await send(['pointerdown', 0, 1])
  await expect(effect('charge')).toBeAttached()
  await send(['pointermove', 0, 1, 38], ['pointerup', 0, 0, 38], ['click'])
  await expect(effect('charge')).toHaveCount(0)
  await expect(effect('release')).toHaveCount(0)
  await expect(effect('click')).toHaveCount(0)

  for (const spin of [1, -1]) {
    const buttons = spin > 0 ? 0 : 1
    const points = Array.from({ length: 49 }, (_, i) => {
      const a = spin * i * Math.PI / 24
      return ['pointermove', 0, buttons, 86 * Math.cos(a), 86 * Math.sin(a)]
    })
    if (buttons) points.unshift(['pointerdown', 0, 1, 86])
    await send(...points)
    if (buttons) await send(['pointerup', 0, 0, 86], ['click'])
    await expect(effect(spin > 0 ? 'circle' : 'reverseCircle')).toBeAttached()
    await expect(effect(spin > 0 ? 'reverseCircle' : 'circle')).toHaveCount(0)
  }
}

export async function checkEmpressGallery (gallery, expect) {
  await expect(gallery.locator('nav button')).toHaveCount(20)
  const result = await gallery.locator('dialog[open]').evaluate(dialog => {
    const canvas = dialog.querySelector('canvas')
    const pen = canvas.getContext('2d')
    const slider = dialog.querySelector('input[type=range]')
    const colors = {}
    for (const button of dialog.querySelectorAll('nav button')) {
      button.click()
      slider.value = '440'
      slider.dispatchEvent(new window.Event('input'))
      const pixels = pen.getImageData(0, 0, canvas.width, canvas.height).data
      const stats = { visible: 0, bright: 0, ember: 0 }
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] < 48) continue
        stats.visible++
        if (pixels[i + 2] > 180 && pixels[i + 1] > 180) stats.bright++
        if (pixels[i] > 180 && pixels[i + 2] < 100) stats.ember++
      }
      colors[button.dataset.effect] = stats
    }
    return colors
  })
  for (const [key, stats] of Object.entries(result)) assert(stats.visible > 0, key)
  assert(result.circle.bright > result.reverseCircle.bright)
  assert(result.reverseCircle.ember > result.circle.ember)
}
