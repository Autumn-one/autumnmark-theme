import assert from 'node:assert/strict'

export async function checkNaruto (page, frame, expect) {
  for (const layer of ['interaction', 'motion', 'background']) {
    const root = page.frameLocator('iframe[data-plugin-layer="' + layer + '"]').locator('html')
    await expect(root).toHaveCSS('color-scheme', 'dark')
  }
  const headings = page.locator('.mu-container > h1')
  await expect(headings).toHaveCount(6)
  const { slots, distinct } = await headings.evaluateAll(elements => {
    const styles = elements.map(el => globalThis.getComputedStyle(el))
    const pictures = styles.map(style => style.getPropertyValue('--am-picture'))
    return {
      slots: styles.map(style => Number(style.getPropertyValue('--am-slot'))),
      distinct: new Set(pictures.filter(url => url.includes('data:image/webp'))).size
    }
  })
  assert.deepEqual(slots, [1, 2, 3, 4, 5, 1])
  assert.equal(distinct, 5)

  const host = page.locator('.editor-wrapper')
  const canvas = name => frame.locator('canvas[data-response="' + name + '"]')
  const dispatch = (type, button = 0) => host.evaluate((el, { type, button }) => {
    const box = el.getBoundingClientRect()
    const init = {
      clientX: box.left + box.width / 2,
      clientY: box.top + box.height / 2,
      button,
      buttons: type === 'pointerdown' ? [1, 4, 2][button] : 0,
      pointerType: 'mouse',
      isPrimary: true
    }
    el.dispatchEvent(new globalThis.PointerEvent(type, init))
  }, { type, button })
  await dispatch('pointerdown')
  await expect(canvas('charge')).toBeAttached({ timeout: 1800 })
  await dispatch('pointerup')
  await expect(canvas('release')).toBeAttached()
  await expect(canvas('charge')).toHaveCount(0)
  await dispatch('pointerdown', 2)
  await expect(canvas('context')).toBeAttached()
  await dispatch('pointerup', 2)
  await dispatch('pointerdown', 1)
  await expect(canvas('middle')).toBeAttached()
  await dispatch('pointerup', 1)

  for (const spin of [1, -1]) {
    await host.evaluate((el, spin) => {
      const box = el.getBoundingClientRect()
      for (let i = 0; i <= 36; i++) {
        const angle = spin * i * Math.PI / 18
        el.dispatchEvent(new globalThis.PointerEvent('pointermove', {
          pointerType: 'mouse',
          isPrimary: true,
          clientX: box.left + box.width / 2 + 90 * Math.cos(angle),
          clientY: box.top + box.height / 2 + 90 * Math.sin(angle)
        }))
      }
    }, spin)
    const circle = canvas('circle')
    await expect(circle).toHaveAttribute('data-spin', spin > 0 ? 'clockwise' : 'counterclockwise')
    await expect.poll(() => circle.evaluate((el, direction) => {
      const { width, height } = el
      const pixels = el.getContext('2d').getImageData(0, 0, width, height).data
      let count = 0
      for (let i = 0; i < pixels.length; i += 32) {
        if (pixels[i + 3] > 120 && direction * (pixels[i + 2] - pixels[i]) > 70) count++
      }
      return count
    }, spin), { timeout: 1800 }).toBeGreaterThan(120)
  }
  await expect(canvas('middle')).toHaveCount(0)
  await dispatch('pointerleave')
  await expect(canvas('departure')).toBeAttached()
  await dispatch('pointerenter')
  await expect(canvas('arrival')).toBeAttached()
}
