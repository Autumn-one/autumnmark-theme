import assert from 'node:assert/strict'

export async function checkMirrors (page, frame, expect, singleTheme) {
  const host = page.locator('.editor-wrapper')
  const effect = name => frame.locator('canvas[data-response="' + name + '"]')
  const circle = effect('circle')
  const middle = effect('middle')

  function drawLoop (el, { spin, held = false }) {
    const box = el.getBoundingClientRect()
    const mouse = { pointerType: 'mouse', isPrimary: true, buttons: held ? 1 : 0 }
    for (let i = 0; i <= 48; i++) {
      const angle = spin * Math.PI * i / 24
      const p = {
        ...mouse,
        clientX: box.left + box.width / 2 + 91 * Math.cos(angle),
        clientY: box.top + box.height / 2 + 91 * Math.sin(angle)
      }
      if (held && !i) el.dispatchEvent(new PointerEvent('pointerdown', p))
      el.dispatchEvent(new PointerEvent('pointermove', p))
      if (held && i === 48) el.dispatchEvent(new PointerEvent('pointerup', { ...p, buttons: 0 }))
    }
  }

  function middleClick (el) {
    const box = el.getBoundingClientRect()
    for (const type of ['pointerdown', 'mousedown', 'pointercancel', 'mouseup', 'auxclick']) {
      const Input = type.startsWith('pointer') ? PointerEvent : MouseEvent
      el.dispatchEvent(new Input(type, {
        pointerType: 'mouse',
        button: 1,
        isPrimary: true,
        buttons: type.endsWith('down') ? 4 : 0,
        clientX: box.left + box.width / 2,
        clientY: box.top + box.height / 2
      }))
    }
  }

  function iceCoverage (canvas) {
    const { width, height } = canvas
    const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data
    let ice = 0
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] > 162 && pixels[i + 2] - pixels[i] > 29) ice++
    }
    return ice / (width * height)
  }

  await host.evaluate(drawLoop, { spin: 1 })
  await expect(circle).toHaveAttribute('data-direction', 'clockwise')
  await expect.poll(() => circle.evaluate(iceCoverage), { intervals: [60], timeout: 1700 }).toBeGreaterThan(0.055)
  const first = await circle.elementHandle()
  await host.evaluate(drawLoop, { spin: 1 })
  await expect.poll(() => circle.evaluate(iceCoverage)).toBeGreaterThan(0.055)
  assert.equal(await first.evaluate(el => el.isConnected), true)
  await host.evaluate(drawLoop, { spin: -1 })
  await expect(circle).toHaveAttribute('data-direction', 'counterclockwise')
  assert.equal(await first.evaluate(el => el.isConnected), false)
  // A second ring of solid panes spun in reverse would cover far more paper than the water needles.
  await expect.poll(() => circle.evaluate(iceCoverage), { intervals: [80], timeout: 1300 }).toBeGreaterThan(0.003)
  await page.waitForTimeout(430)
  assert(await circle.evaluate(iceCoverage) < 0.047)

  await host.evaluate(drawLoop, { spin: 1, held: true })
  await expect(circle).toHaveAttribute('data-direction', 'clockwise')
  await expect(effect('stroke')).toHaveCount(0)
  await host.evaluate(middleClick)
  await expect(circle).toHaveCount(0)
  await expect(middle).toHaveCount(1)
  await expect.poll(() => middle.evaluate(iceCoverage), { intervals: [80], timeout: 1250 }).toBeGreaterThan(0.04)
  await expect(middle).toHaveCount(0, { timeout: 3200 })

  if (!singleTheme) return
  const point = await host.evaluate(el => {
    const box = el.getBoundingClientRect()
    return {
      clientX: box.left + box.width / 2,
      clientY: box.top + box.height / 2,
      pointerType: 'mouse',
      isPrimary: true
    }
  })
  await host.dispatchEvent('pointerdown', { ...point, buttons: 1 })
  await expect(effect('charge')).toBeAttached()
  await host.dispatchEvent('pointerup', point)
  await expect(effect('release')).toBeAttached()
  await expect(effect('charge')).toHaveCount(0)
  await host.dispatchEvent('dblclick', { ...point, detail: 2 })
  await host.evaluate((el, point) => {
    for (let i = 0; i < 3; i++) {
      el.dispatchEvent(new PointerEvent('pointerdown', { ...point, buttons: 1 }))
      el.dispatchEvent(new PointerEvent('pointerup', point))
    }
  }, point)
  await expect(effect('combo')).toBeAttached()
  await host.dispatchEvent('dblclick', { ...point, detail: 2 })
  await expect(effect('double')).toHaveCount(0)
  await host.dispatchEvent('pointerdown', { ...point, buttons: 1 })
  await host.dispatchEvent('pointerup', point)
  await host.dispatchEvent('dblclick', { ...point, detail: 2 })
  await expect(effect('double')).toBeAttached()
  await host.dispatchEvent('pointermove', point)
  await expect(effect('dwell')).toBeAttached({ timeout: 3500 })
  const third = page.locator('.mu-container > h1').nth(2)
  await third.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(frame.locator('#pane h1').last()).toHaveCSS('--am-slot', '3')
  await third.evaluate(el => {
    const box = el.getBoundingClientRect()
    const point = {
      clientX: box.left + box.width * 0.79,
      clientY: box.top + box.height / 2,
      bubbles: true,
      pointerType: 'mouse',
      isPrimary: true,
      detail: 1
    }
    el.dispatchEvent(new PointerEvent('pointerdown', { ...point, buttons: 1 }))
    el.dispatchEvent(new PointerEvent('pointerup', point))
    el.dispatchEvent(new MouseEvent('click', point))
  })
  await expect(effect('scene')).toHaveAttribute('data-slot', '3')
  await expect.poll(() => effect('scene').evaluate(iceCoverage), { intervals: [80] }).toBeGreaterThan(0.0002)

  await page.locator('.covers-trigger').first().click()
  const wind = page.locator('.covers-menu .wind-only input')
  await wind.check()
  await expect(frame.locator('#pane')).toHaveAttribute('data-haku-wind-only', '')
  await expect(effect('scene')).toHaveCount(0)
  await host.evaluate(middleClick)
  await host.evaluate(drawLoop, { spin: -1 })
  await page.waitForTimeout(150)
  await expect(middle).toHaveCount(0)
  await expect(circle).toHaveCount(0)
  await wind.uncheck()
  await page.keyboard.press('Escape')
  await expect(frame.locator('#pane')).not.toHaveAttribute('data-haku-wind-only')
  await host.evaluate(drawLoop, { spin: -1, held: true })
  await expect(circle).toHaveAttribute('data-direction', 'counterclockwise')
}
