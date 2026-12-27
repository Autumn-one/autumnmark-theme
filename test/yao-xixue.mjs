import assert from 'node:assert/strict'

export async function checkXixue (page, frame, manifest, expect) {
  const slots = manifest.options.cover.slots
  assert.equal(slots.length, 5)
  const art = Object.values(manifest.files).filter(file => file.path.endsWith('.webp'))
  assert.equal(new Set(art.map(file => file.sha256)).size, 5)

  const host = page.locator('.editor-wrapper')
  await expect(frame.locator('html')).toHaveCSS('color-scheme', 'dark')
  function canvas (kind) {
    return frame.locator('canvas[data-response="' + kind + '"]')
  }

  async function pointer (name, buttons) {
    await host.evaluate((el, { name, buttons }) => {
      const box = el.getBoundingClientRect()
      el.dispatchEvent(new window.PointerEvent(name, {
        buttons,
        pointerType: 'mouse',
        isPrimary: true,
        bubbles: true,
        clientX: box.left + box.width / 2,
        clientY: box.top + box.height / 2
      }))
    }, { name, buttons })
  }

  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await pointer('pointerdown', 1)
  await expect(canvas('charge')).toBeAttached()
  await pointer('pointerup', 0)
  await expect(canvas('release')).toBeAttached()
  await expect(canvas('charge')).toHaveCount(0)

  // The two loops share a center and have no cooldown between them.
  for (const spin of [1, -1]) {
    await host.evaluate((el, spin) => {
      const box = el.getBoundingClientRect()
      for (let i = 0; i <= 40; i++) {
        const angle = spin * Math.PI * i / 20
        el.dispatchEvent(new window.PointerEvent('pointermove', {
          pointerType: 'mouse',
          isPrimary: true,
          bubbles: true,
          clientX: box.left + box.width / 2 + 96 * Math.cos(angle),
          clientY: box.top + box.height / 2 + 96 * Math.sin(angle)
        }))
      }
    }, spin)
    await expect(canvas(spin > 0 ? 'clockwise' : 'counterclockwise')).toBeAttached()
    await expect(canvas(spin > 0 ? 'counterclockwise' : 'clockwise')).toHaveCount(0)
  }
}
