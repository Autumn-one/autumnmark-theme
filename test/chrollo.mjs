export async function checkChrollo (page, frame, expect, story) {
  const host = page.locator('.editor-wrapper').first()
  const response = kind => frame.locator('canvas[data-response="' + kind + '"]')
  const mouse = { pointerType: 'mouse', button: 0, isPrimary: true, clientX: 320, clientY: 260 }
  await host.dispatchEvent('pointermove', mouse)
  await expect(response('hover')).toBeAttached()
  await host.dispatchEvent('pointerdown', { ...mouse, buttons: 1 })
  await host.dispatchEvent('pointerup', mouse)
  await host.dispatchEvent('click', { ...mouse, detail: 1 })
  await expect(response('click')).toBeAttached()
  await host.dispatchEvent('pointerdown', { ...mouse, buttons: 1 })
  await expect(response('charge')).toBeAttached()
  await host.dispatchEvent('pointercancel', mouse)
  await expect(response('charge')).toHaveCount(0)
  await expect(response('release')).toHaveCount(0)
  if (!story) return

  const editor = page.locator('.editor-component').first()
  const covers = page.locator('.mu-container > h1')
  for (let i = 0; i < 5; i++) {
    const cover = covers.nth(i)
    await cover.evaluate(el => el.scrollIntoView({ block: 'center' }))
    await expect(cover).toBeInViewport()
    await cover.evaluate(el => {
      const box = el.getBoundingClientRect()
      const p = {
        clientX: box.left + box.width * 0.72,
        clientY: box.top + box.height / 2,
        pointerType: 'mouse',
        isPrimary: true,
        bubbles: true
      }
      el.dispatchEvent(new window.PointerEvent('pointerdown', { ...p, buttons: 1 }))
      el.dispatchEvent(new window.PointerEvent('pointerup', p))
      el.dispatchEvent(new window.MouseEvent('click', { ...p, detail: 1 }))
    })
    await expect(response('scene')).toHaveAttribute('data-slot', String(i + 1))
  }
  await editor.evaluate(el => { el.scrollTop = 0 })
  await expect.poll(() => editor.evaluate(el => el.scrollTop)).toBe(0)
}
