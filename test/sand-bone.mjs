import assert from 'node:assert/strict'

async function checkInk(canvas, warm, expect) {
  await expect(canvas).toHaveCSS('pointer-events', 'none')
  await expect
    .poll(
      () =>
        canvas.evaluate((el, warm) => {
          const data = el.getContext('2d').getImageData(0, 0, el.width, el.height).data
          let matches = 0
          for (let i = 0; i < data.length; i += 16) {
            if (data[i + 3] < 120) continue
            const temperature = data[i] - data[i + 2]
            if (warm ? temperature > 90 : temperature < -45) matches++
          }
          return matches
        }, warm),
      { timeout: 1400, intervals: [40, 70] }
    )
    .toBeGreaterThan(50)
}

export async function checkSandBone(page, frame, expect, single) {
  const host = page.locator('.editor-wrapper')
  const canvas = (kind) => frame.locator('canvas[data-response="' + kind + '"]')
  if (single) {
    await expect(page.locator('.side-bar-pane:visible').first()).toHaveCSS(
      'background-color',
      'rgb(246, 239, 223)'
    )
    if (process.platform !== 'darwin') {
      const menu = page.locator('.title-bar:has(.application-menubar)')
      await expect(menu).toHaveCSS('background-color', 'rgb(246, 239, 223)')
      const item = menu.locator('.application-menubar__item:enabled').first()
      await expect(item).toHaveCSS('color', 'rgb(41, 63, 61)')
      await item.hover()
      await expect(item).toHaveCSS('background-color', 'rgb(238, 224, 199)')
    }
  }
  for (const [event, kind] of [
    ['pointerenter', 'arrival'],
    ['pointerleave', 'departure']
  ]) {
    await host.dispatchEvent(event, { pointerType: 'mouse', isPrimary: true, bubbles: false })
    await checkInk(canvas(kind), kind === 'arrival', expect)
  }
  // The second loop reverses at the same position before the first animation finishes.
  for (const [spin, drag] of [
    [1, false],
    [-1, false],
    [1, true],
    [-1, true]
  ]) {
    await host.evaluate(
      (el, { spin, drag }) => {
        const rect = el.getBoundingClientRect()
        function point(name, i, buttons) {
          const angle = (spin * i * Math.PI) / 22
          el.dispatchEvent(
            new PointerEvent(name, {
              isPrimary: true,
              pointerType: 'mouse',
              button: 0,
              buttons,
              clientX: rect.left + rect.width / 2 + 87 * Math.cos(angle),
              clientY: rect.top + rect.height / 2 + 87 * Math.sin(angle)
            })
          )
        }
        if (drag) point('pointerdown', 0, 1)
        for (let i = 0; i <= 44; i++) point('pointermove', i, Number(drag))
        if (drag) point('pointerup', 44, 0)
      },
      { spin, drag }
    )
    await expect(canvas('circle')).toHaveAttribute(
      'data-direction',
      spin > 0 ? 'clockwise' : 'counterclockwise'
    )
    await checkInk(canvas('circle'), spin > 0, expect)
  }
  await expect(canvas('circle')).toHaveCount(0)
  await expect(canvas('departure')).toHaveCount(0)
  await expect(host.locator('.mu-container canvas')).toHaveCount(0)
}

export async function checkSandPages(app, frame, expect, sendIpcToRenderer) {
  await sendIpcToRenderer(app, 'mt::new-untitled-tab', true, '# Dunes')
  for (const kind of ['leave', 'open']) {
    const canvas = frame.locator('canvas[data-response="' + kind + '"]')
    await checkInk(canvas, kind === 'open', expect)
    assert.equal(
      await canvas.evaluate((el) => Math.abs(el.getBoundingClientRect().bottom - innerHeight) < 2),
      true
    )
  }
  await expect(
    frame.locator('canvas[data-response="open"], canvas[data-response="leave"]')
  ).toHaveCount(0)
}
