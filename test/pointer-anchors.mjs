import assert from 'node:assert/strict'

export async function checkAnchors(page, frame, expect) {
  const host = page.locator('.editor-wrapper')
  const point = await host.evaluate(el => ({ x: 103, y: el.clientHeight - 113 }))
  const circle = frame.locator('canvas[data-response="circle"]')
  const middle = frame.locator('canvas[data-response="middle"]')

  async function checkLight(layer) {
    await expect(layer).toHaveCSS('max-height', 'none')
    await expect.poll(() => layer.evaluate((canvas, point) => {
      const box = canvas.getBoundingClientRect()
      if (Math.abs(box.height - innerHeight) > 1 || Math.abs(box.width - innerWidth) > 1) return false
      const c = canvas.getContext('2d')
      const x = (point.x - box.left) * canvas.width / box.width
      const y = (point.y - box.top) * canvas.height / box.height
      const pixels = c.getImageData(x - 12, y - 12, 24, 24).data
      let lit = 0
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] > 90 && Math.max(pixels[i], pixels[i + 1], pixels[i + 2]) > 155) lit++
      }
      // A pane-wide tint would leave the far corner opaque even on a narrow display.
      const corner = c.getImageData(canvas.width - 8, 0, 8, 8).data
      let opacity = 0
      for (let i = 3; i < corner.length; i += 4) opacity += corner[i]
      return lit > 30 && opacity / 64 < 40
    }, point), { timeout: 1600, intervals: [40, 80] }).toBe(true)
  }

  // Reverse in place while the first animation is still running.
  for (const spin of [1, -1]) {
    await host.evaluate((el, { point, spin }) => {
      const bounds = el.getBoundingClientRect()
      for (let i = 0; i <= 48; i++) {
        const a = spin * i * Math.PI / 24
        el.dispatchEvent(new PointerEvent('pointermove', {
          clientX: bounds.left + point.x + Math.cos(a) * 68,
          clientY: bounds.top + point.y + Math.sin(a) * 68,
          pointerType: 'mouse', isPrimary: true
        }))
      }
    }, { point, spin })
    await expect(circle).toHaveAttribute('data-direction', spin > 0 ? 'clockwise' : 'counterclockwise')
    await checkLight(circle)
  }

  await host.evaluate((el, point) => {
    const rect = el.getBoundingClientRect()
    for (const type of ['pointerdown', 'mousedown', 'pointercancel', 'mouseup', 'auxclick']) {
      const Input = type.startsWith('pointer') ? PointerEvent : MouseEvent
      el.dispatchEvent(new Input(type, {
        clientX: rect.left + point.x, clientY: rect.top + point.y,
        button: 1, buttons: type.endsWith('down') ? 4 : 0, pointerType: 'mouse', isPrimary: true
      }))
    }
  }, point)
  await expect(middle).toHaveCount(1)
  await checkLight(middle)
  await expect(circle).toHaveCount(0)
}

export async function checkDirections(gallery, expect) {
  const frames = new Set()
  for (const direction of ['Clockwise', 'Counterclockwise', 'Middle click']) {
    const button = gallery.locator('.effects button').filter({ hasText: new RegExp('^' + direction + ' ·') })
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await gallery.locator('input[type=range]').evaluate(el => {
      el.value = '0.35'
      el.dispatchEvent(new Event('input', { bubbles: true }))
    })
    const image = await gallery.locator('canvas').evaluate(el => el.toDataURL())
    frames.add(image)
  }
  assert.equal(frames.size, 3)
}
