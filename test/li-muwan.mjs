import assert from 'node:assert/strict'

export async function checkMuwan(page, frame, expect) {
  const editor = page.locator('.editor-wrapper')
  await expect(frame.locator('html')).toHaveCSS('color-scheme', 'dark')
  const effect = (name) => frame.locator('canvas[data-effect="' + name + '"]')
  const show = (name) => expect(effect(name)).toBeAttached({ timeout: 2000 })
  const point = { isPrimary: true, pointerType: 'mouse', button: 0, pointerId: 1, bubbles: true }
  function dispatch(host, { point, events }) {
    const bounds = host.getBoundingClientRect()
    const center = {
      clientX: bounds.left + bounds.width / 2,
      clientY: bounds.top + bounds.height / 2
    }
    for (const [name, props] of events) {
      host.dispatchEvent(new PointerEvent(name, { ...point, ...center, ...props }))
    }
  }
  const send = (...events) => editor.evaluate(dispatch, { point, events })
  await send(['pointerdown', { buttons: 1 }])
  await show('charge')
  await send(['pointerup'], ['click', { detail: 1 }])
  await show('release')
  assert.equal(await effect('click').count(), 0, 'Release must consume the native click')
  await send(['pointerdown', { button: 1, buttons: 4 }], ['pointerup', { button: 1 }])
  await show('middle')
  await send(['contextmenu', { button: 2 }])
  await show('context')
  await page.keyboard.press('Escape')

  // Emit the entire stroke synchronously so CI scheduling cannot split a circle.
  for (const direction of [1, -1]) {
    await editor.evaluate(
      (host, { direction, point }) => {
        const box = host.getBoundingClientRect()
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * 2 * Math.PI * direction
          host.dispatchEvent(
            new PointerEvent('pointermove', {
              ...point,
              clientX: box.left + box.width / 2 + 97 * Math.cos(a),
              clientY: box.top + box.height / 2 + 97 * Math.sin(a)
            })
          )
        }
      },
      { direction, point }
    )
    const kind = direction > 0 ? 'circle' : 'reverseCircle'
    await show(kind)
    await expect(effect(kind)).toHaveAttribute(
      'data-direction',
      direction > 0 ? 'clockwise' : 'counterclockwise'
    )
    assert.equal(await effect(direction > 0 ? 'reverseCircle' : 'circle').count(), 0)
  }

  const covers = await editor.evaluate((host) => {
    const css = getComputedStyle(host)
    return Array.from({ length: 5 }, (_, i) => css.getPropertyValue('--am-art-' + (i + 1)))
  })
  assert.equal(new Set(covers).size, 5)
  assert(covers.every((value) => value.includes('data:image/webp')))
}
