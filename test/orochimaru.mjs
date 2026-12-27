import assert from 'node:assert/strict'

export async function checkOrochimaru(page, frame, expect) {
  for (const layer of ['background', 'motion', 'interaction']) {
    const root = page.frameLocator('iframe[data-plugin-layer="' + layer + '"]').locator('html')
    await expect(root).toHaveCSS('color-scheme', 'dark')
  }
  const host = page.locator('.editor-wrapper').first()
  const effects = frame.locator('#pane')
  const response = name => effects.locator('canvas[data-response="' + name + '"]')
  const art = await page.locator('.mu-container').first().evaluate(el => {
    const sheet = getComputedStyle(el)
    return Array.from({ length: 6 }, (_, i) => sheet.getPropertyValue('--am-art-' + (i + 1)))
  })
  assert.equal(new Set(art).size, 6)
  assert(art.every(item => item.includes('data:image/webp')))

  // Observe insertions so the check also catches an unwanted second effect after pointerup.
  await effects.evaluate(pane => {
    const results = []
    const observer = new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof HTMLCanvasElement) results.push(node.dataset.technique ?? node.dataset.response)
        }
      }
      pane.dataset.casts = JSON.stringify(results)
    })
    observer.observe(pane, { childList: true })
  })
  const casts = () => effects.evaluate(pane => JSON.parse(pane.dataset.casts ?? '[]'))
  const send = (...events) => host.evaluate((el, samples) => {
    const rect = el.getBoundingClientRect()
    for (const [type, button, buttons, dx = 0, dy = 0] of samples) {
      const EventClass = type.startsWith('pointer') ? PointerEvent : MouseEvent
      el.dispatchEvent(new EventClass(type, {
        button, buttons, pointerType: 'mouse', pointerId: 1, isPrimary: true,
        clientX: rect.left + rect.width / 2 + dx, clientY: rect.top + rect.height / 2 + dy,
        bubbles: type !== 'pointerenter' && type !== 'pointerleave'
      }))
    }
  }, events)

  await send(['pointerenter', 0, 0], ['pointermove', -1, 0], ['pointermove', -1, 0, 32])
  await expect.poll(casts).toEqual(expect.arrayContaining(['arrival', 'hover']))
  await send(['pointerleave', 0, 0])
  await expect.poll(casts).toContain('departure')
  await send(['pointerdown', 0, 1], ['pointerup', 0, 0], ['click', 0, 0])
  await expect.poll(casts).toContain('click')
  await send(['pointerdown', 2, 2], ['pointerup', 2, 0], ['contextmenu', 2, 0])
  await expect.poll(casts).toContain('context')
  await send(['pointerdown', 0, 1])
  await expect(response('charge')).toBeAttached()
  await send(['pointerup', 0, 0], ['click', 0, 0])
  await expect.poll(casts).toContain('release')
  await send(['pointerdown', 1, 4], ['mousedown', 1, 4], ['pointerup', 1, 0], ['mouseup', 1, 0], ['auxclick', 1, 0])
  await expect.poll(casts).toContain('middle')
  for (const [spin, name] of [[1, 'clockwise'], [-1, 'counterclockwise']]) {
    if (spin === -1) await page.waitForTimeout(550)
    const points = Array.from({ length: 33 }, (_, index) => {
      const angle = spin * Math.PI * index / 16
      return ['pointermove', -1, 0, 85 * Math.cos(angle), 80 * Math.sin(angle)]
    })
    await send(...points)
    await expect.poll(casts).toContain(name)
    await expect(response('circle')).toHaveAttribute('data-technique', name)
  }
  const recorded = await casts()
  for (const kind of ['click', 'context', 'charge', 'release', 'middle', 'clockwise', 'counterclockwise']) {
    assert.equal(recorded.filter(value => value === kind).length, 1, kind + ' count')
  }
}
