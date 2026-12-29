import assert from 'node:assert/strict'

export async function checkPaths (page, frame, expect) {
  const host = page.locator('.editor-wrapper')
  const editor = host.locator('.mu-container').first()
  const before = await editor.textContent()
  const effect = kind => frame.locator('canvas[data-response="' + kind + '"]')
  const circle = effect('circle')

  // Reverse at the same center while the first tree is still growing.
  for (const spin of [1, -1]) {
    await host.evaluate((el, spin) => {
      const r = el.getBoundingClientRect()
      for (let i = 0; i <= 40; i++) {
        const a = spin * i * Math.PI / 20
        el.dispatchEvent(new globalThis.PointerEvent('pointermove', {
          pointerType: 'mouse',
          isPrimary: true,
          clientX: r.left + r.width * 0.52 + 83 * Math.cos(a),
          clientY: r.top + r.height * 0.56 + 72 * Math.sin(a)
        }))
      }
    }, spin)
    await expect(circle).toHaveAttribute('data-direction', spin > 0 ? 'clockwise' : 'counterclockwise')
    await expect(circle).toHaveCSS('pointer-events', 'none')
    await expect.poll(() => circle.evaluate((canvas, direction) => {
      const { width, height } = canvas
      const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data
      let lit = 0
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] > 90 && (pixels[i + 2] - pixels[i]) * direction > 38) lit++
      }
      return lit
    }, spin), { timeout: 1900, intervals: [60, 90] }).toBeGreaterThan(70)
  }
  await expect(circle).toHaveCount(0, { timeout: 4200 })
  await expect(effect('dwell')).toBeAttached()

  const pointer = async (name, buttons, offset = 0) => {
    await host.evaluate((el, { name, buttons, offset }) => {
      const r = el.getBoundingClientRect()
      el.dispatchEvent(new globalThis.PointerEvent(name, {
        pointerType: 'mouse',
        pointerId: 1,
        isPrimary: true,
        buttons,
        clientX: r.left + r.width / 2 + offset,
        clientY: r.top + r.height / 2
      }))
    }, { name, buttons, offset })
  }
  await pointer('pointerdown', 1)
  await expect(effect('charge')).toBeAttached()
  await pointer('pointerup', 0)
  await expect(effect('release')).toBeAttached()
  await expect(effect('charge')).toHaveCount(0)
  await pointer('pointerdown', 1)
  await pointer('pointermove', 1, 95)
  await expect(effect('stroke')).toBeAttached()
  await pointer('pointerup', 0, 95)
  await expect(effect('stroke')).toHaveCount(0)
  await expect(editor.locator('canvas')).toHaveCount(0)
  assert.equal(await editor.textContent(), before)
}
