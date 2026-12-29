import assert from 'node:assert/strict'

export async function checkAkatsukiNight (page, frame, expect) {
  const host = page.locator('.editor-wrapper')
  const layer = kind => frame.locator('canvas[data-response="' + kind + '"]')
  const circle = layer('circle')

  async function loop (spin, drag = false) {
    await host.evaluate((el, { spin, drag }) => {
      const box = el.getBoundingClientRect()
      const radius = Math.min(87, box.width / 4, box.height / 4)
      function point (name, i, buttons) {
        const a = spin * i * Math.PI / 22
        el.dispatchEvent(new globalThis.PointerEvent(name, {
          isPrimary: true,
          pointerType: 'mouse',
          button: 0,
          buttons,
          clientX: box.left + box.width / 2 + radius * Math.cos(a),
          clientY: box.top + box.height / 2 + radius * Math.sin(a)
        }))
      }
      if (drag) point('pointerdown', 0, 1)
      for (let i = 0; i <= 44; i++) point('pointermove', i, Number(drag))
      if (drag) point('pointerup', 44, 0)
    }, { spin, drag })
    await expect(circle).toHaveAttribute('data-direction', spin > 0 ? 'clockwise' : 'counterclockwise', { timeout: 1000 })
    await expect(circle).toHaveCSS('pointer-events', 'none')
  }

  async function checkLight (warm) {
    await expect.poll(() => circle.evaluate((el, warm) => {
      const pixels = el.getContext('2d').getImageData(0, 0, el.width, el.height).data
      let lit = 0
      for (let i = 0; i < pixels.length; i += 16) {
        if (pixels[i + 3] < 110) continue
        const difference = pixels[i] - pixels[i + 2]
        if (warm ? difference > 90 : difference < -60) lit++
      }
      return lit
    }, warm), { timeout: 1500, intervals: [40, 80] }).toBeGreaterThan(75)
  }

  await loop(1)
  await checkLight(true)
  const first = await circle.elementHandle()
  await loop(1)
  assert.equal(await first.evaluate(el => el.isConnected), true)
  await loop(-1)
  assert.equal(await first.evaluate(el => el.isConnected), false)
  await checkLight(false)
  for (const spin of [1, -1]) {
    await loop(spin, true)
    await checkLight(spin > 0)
    await expect(layer('stroke')).toHaveCount(0)
  }
  await expect(circle).toHaveCount(0)
  await expect(host.locator('.mu-container canvas')).toHaveCount(0)
}
