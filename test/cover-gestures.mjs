import assert from 'node:assert/strict'

export async function checkCoverGestures (page, frame, expect, story, [clockwise, counterclockwise], dark = true) {
  const host = page.locator('.editor-wrapper').first()
  const response = name => frame.locator('canvas[data-response="' + name + '"]')

  for (const layer of ['interaction', 'motion', 'background']) {
    const root = page.frameLocator('iframe[data-plugin-layer="' + layer + '"]').locator('html')
    await expect(root).toHaveCSS('color-scheme', dark ? 'dark' : 'light')
  }

  if (story) {
    const headings = page.locator('.mu-container > h1')
    const editor = page.locator('.editor-component').first()
    await editor.evaluate(el => { el.scrollTop = el.scrollHeight })
    await expect(headings.nth(4)).toHaveCSS('--am-slot', '5')
    const covers = await headings.evaluateAll(nodes => {
      const images = nodes.map(el => window.getComputedStyle(el, '::before').backgroundImage)
      return {
        slots: nodes.map(el => window.getComputedStyle(el).getPropertyValue('--am-slot')),
        unique: new Set(images.filter(image => image.includes('data:image'))).size
      }
    })
    assert.deepEqual(covers.slots, ['1', '2', '3', '4', '5'])
    assert.equal(covers.unique, 5)
    await editor.evaluate(el => { el.scrollTop = 0 })
    await expect.poll(() => editor.evaluate(el => el.scrollTop)).toBe(0)
  }

  for (const [spin, drag] of [[1, false], [-1, false], [1, true], [-1, true]]) {
    await host.evaluate((el, { spin, drag }) => {
      const box = el.getBoundingClientRect()
      function point (type, step, buttons) {
        const a = step * spin * Math.PI / 20
        el.dispatchEvent(new window.PointerEvent(type, {
          pointerType: 'mouse',
          isPrimary: true,
          button: 0,
          buttons,
          bubbles: true,
          clientX: box.left + box.width / 2 + Math.cos(a) * 91,
          clientY: box.top + box.height / 2 + Math.sin(a) * 91
        }))
      }
      if (drag) point('pointerdown', 0, 1)
      for (let i = 0; i <= 40; i++) point('pointermove', i, Number(drag))
      if (drag) point('pointerup', 40, 0)
    }, { spin, drag })
    const name = spin > 0 ? clockwise : counterclockwise
    await expect(response(name)).toBeAttached()
    await expect(response(spin > 0 ? counterclockwise : clockwise)).toHaveCount(0)
    if (drag) await expect(response(name)).toHaveCount(0, { timeout: 6000 })
  }

  const mouse = { pointerType: 'mouse', button: 0, isPrimary: true, clientX: 225, clientY: 242 }
  await host.dispatchEvent('contextmenu', { ...mouse, button: 2 })
  await expect(response('context')).toBeAttached()
  await host.dispatchEvent('pointerdown', { ...mouse, button: 1, buttons: 4 })
  await host.dispatchEvent('pointerup', { ...mouse, button: 1 })
  await expect(response('middle')).toHaveCount(1)
  await host.dispatchEvent('pointerdown', { ...mouse, buttons: 1 })
  await expect(response('charge')).toBeAttached()
  await host.dispatchEvent('pointerup', mouse)
  await host.dispatchEvent('click', mouse)
  await expect(response('release')).toBeAttached()
  await expect(response('charge')).toHaveCount(0)
  await expect(response('click')).toHaveCount(0)
}
