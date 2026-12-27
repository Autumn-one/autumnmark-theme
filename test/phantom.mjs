import assert from 'node:assert/strict'

export async function checkPhantom(page, frame, expect) {
  const pane = page.locator('.editor-wrapper')
  const canvas = name => frame.locator('canvas[data-response="' + name + '"]')
  const visible = async name => {
    const effect = canvas(name).first()
    await expect(effect).toBeAttached({ timeout: 1600 })
    await expect.poll(() => effect.evaluate(el => {
      const c = el.getContext('2d')
      const pixels = c.getImageData(0, 0, el.width, el.height).data
      for (let i = 3; i < pixels.length; i += 68) {
        if (pixels[i] > 80) return true
      }
      return false
    }), { timeout: 2500, message: 'Visible pixels in ' + name }).toBe(true)
  }

  for (const layer of ['background', 'motion', 'interaction']) {
    const html = page.frameLocator('iframe[data-plugin-layer="' + layer + '"]').locator('html')
    await expect(html).toHaveCSS('color-scheme', 'dark')
  }
  const headings = page.locator('.mu-container > h1')
  const art = new Set()
  for (let index = 0; index < 5; index++) {
    const heading = headings.nth(index)
    await heading.evaluate(el => el.scrollIntoView({ block: 'center' }))
    await expect(heading).toHaveCSS('--am-slot', String(index + 1))
    const picture = await heading.evaluate(el => getComputedStyle(el).getPropertyValue('--am-picture'))
    assert(picture.includes('data:image/webp'))
    art.add(picture)
  }
  assert.equal(art.size, 5)
  await headings.first().evaluate(el => el.scrollIntoView({ block: 'center' }))
  await expect(headings.first()).toBeInViewport()
  await headings.first().evaluate(el => {
    const b = el.getBoundingClientRect()
    el.dispatchEvent(new MouseEvent('click', {
      clientX: b.left + b.width * 0.73, clientY: b.top + b.height / 2, bubbles: true, detail: 1
    }))
  })
  await expect(canvas('circle')).toHaveAttribute('data-slot', '1')
  const draw = async spin => pane.evaluate((host, direction) => {
    const b = host.getBoundingClientRect()
    for (let i = 0; i <= 42; i++) {
      const angle = direction * i * Math.PI / 20
      host.dispatchEvent(new PointerEvent('pointermove', {
        clientX: b.left + b.width / 2 + 94 * Math.cos(angle),
        clientY: b.top + b.height / 2 + 94 * Math.sin(angle),
        pointerType: 'mouse', isPrimary: true
      }))
    }
  }, spin)
  await draw(-1)
  await visible('reverseCircle')
  await expect(canvas('reverseCircle')).toHaveCSS('max-height', 'none')
  await page.waitForTimeout(490)
  await draw(1)
  await visible('circle')
  await expect(canvas('reverseCircle')).toHaveCount(0)

  const mouse = async (name, button, buttons) => pane.evaluate((host, data) => {
    const b = host.getBoundingClientRect()
    const EventType = data.name.startsWith('pointer') ? PointerEvent : MouseEvent
    host.dispatchEvent(new EventType(data.name, {
      clientX: b.left + b.width / 2, clientY: b.top + b.height / 2, detail: 1,
      button: data.button, buttons: data.buttons, pointerType: 'mouse', isPrimary: true
    }))
  }, { name, button, buttons })
  await mouse('pointerdown', 0, 1)
  await visible('charge')
  await mouse('pointerup', 0, 0)
  await mouse('click', 0, 0)
  await visible('release')
  await expect(canvas('click')).toHaveCount(0)
  await mouse('pointerdown', 1, 4)
  await mouse('pointerup', 1, 0)
  await visible('middle')
  await mouse('contextmenu', 2, 0)
  await visible('context')
  await page.keyboard.press('Escape')
}

export async function checkPhantomGallery(gallery, expect) {
  const buttons = gallery.locator('.effects button')
  await expect(buttons).toHaveCount(20)
  const images = new Set()
  for (const button of await buttons.all()) {
    await button.click()
    await gallery.locator('input[type=range]').evaluate(el => {
      el.value = '0.52'
      el.dispatchEvent(new Event('input', { bubbles: true }))
    })
    const image = await gallery.locator('canvas').evaluate(el => el.toDataURL())
    images.add(image)
  }
  assert.equal(images.size, 20)
}
