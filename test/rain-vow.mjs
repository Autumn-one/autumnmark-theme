import assert from 'node:assert/strict'

export async function checkRainVow (page, frame, expect) {
  const host = page.locator('.editor-wrapper')
  const effect = kind => frame.locator('canvas[data-response="' + kind + '"]')
  const appearance = await host.evaluate(el => {
    const css = (selector, pseudo) => window.getComputedStyle(el.querySelector(selector), pseudo)
    return {
      seal: css('.mu-thematic-break', '::before').backgroundImage.includes('image/svg+xml'),
      header: css('.mu-table-inner tr:first-child > :first-child').backgroundImage.includes('repeating-radial-gradient'),
      tabs: css('.mu-content-tab[aria-selected="true"]').backgroundImage.includes('image/svg+xml'),
      skyline: css('.toc-title').backgroundImage.includes('image/webp')
    }
  })
  assert.deepEqual(appearance, { seal: true, header: true, tabs: true, skyline: true })

  const headings = host.locator('.mu-container > h1')
  const scenes = ['rain', 'dawn', 'gravity', 'repulsion', 'rebirth']
  for (const [i, kind] of scenes.entries()) {
    const heading = headings.nth(i)
    await heading.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const box = await heading.boundingBox()
    await heading.click({ position: { x: box.width * 0.72, y: box.height * 0.5 } })
    await expect(effect(kind)).toBeAttached({ timeout: 1400 })
  }

  const tabs = host.locator('.mu-content-tab')
  await tabs.nth(1).click()
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await expect(host.getByText('三双鞋留在门边。', { exact: false })).toBeVisible()
  await tabs.first().click()

  const mouse = { isPrimary: true, pointerType: 'mouse', clientX: 212, clientY: 240, button: 0 }
  await host.dispatchEvent('pointerdown', { ...mouse, buttons: 1 })
  await expect(effect('charge')).toBeAttached()
  await host.dispatchEvent('pointermove', { ...mouse, clientX: 300, buttons: 1 })
  await expect(effect('stroke')).toBeAttached()
  await expect(effect('charge')).toHaveCount(0)
  await host.dispatchEvent('pointerup', { ...mouse, clientX: 300 })
  await expect(effect('release')).toHaveCount(0)
  await host.dispatchEvent('pointermove', mouse)
  await expect(effect('hover')).toBeAttached()
  await expect(effect('dwell')).toBeAttached()
}

export async function checkRainGallery (gallery, expect) {
  const buttons = gallery.locator('[data-effect]')
  await expect(buttons).toHaveCount(27)
  const sample = gallery.locator('dialog canvas')
  const signals = []
  for (const kind of ['clockwise', 'counterclockwise']) {
    await gallery.locator('[data-effect="' + kind + '"]').click()
    await expect(sample).toHaveAttribute('data-response', kind)
    // Sample actual paint so routing both directions to the same drawing cannot pass.
    await expect.poll(async () => {
      const pixels = await sample.evaluate(el => {
        const rgba = el.getContext('2d').getImageData(0, 0, el.width, el.height).data
        let violet = 0
        let green = 0
        for (let i = 0; i < rgba.length; i += 52) {
          if (rgba[i + 3] < 80) continue
          if (rgba[i + 2] > rgba[i + 1] + 30) violet++
          if (rgba[i + 1] > rgba[i] + 45) green++
        }
        return [violet, green]
      })
      signals[kind === 'clockwise' ? 0 : 1] = pixels
      return kind === 'clockwise' ? pixels[0] : pixels[1]
    }, { timeout: 2000 }).toBeGreaterThan(30)
  }
  assert.ok(signals[0][0] > signals[0][1] && signals[1][1] > signals[1][0])
}
