import { api, fit, surface, type Heading, type Pen } from './api'
import { amber, arc, frac, glint, glow, leaf, pearl, petal, tau, teal } from './art'

function cover(c: Pen, heading: Heading, time: number) {
  const {
    art: [x, y, w, h],
    slot
  } = heading
  if (y + h < 0 || y > innerHeight || !w || !h) return
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  c.translate(x, y)
  c.scale(w / 900, h / 300)
  if (slot === 1) {
    for (let i = 0; i < 6; i++) {
      const f = frac(time * 0.27 + i * 0.37)
      const dx = 298 + i * 36
      c.save()
      c.translate(dx, 216 + Math.sin(i * 45) * 10)
      if (f < 0.64) pearl(c, 0, -218 * (1 - (f / 0.64) ** 2), 2.9)
      else {
        c.scale(1, 0.19)
        c.globalAlpha *= (1 - f) * 2.6
        arc(c, 107 * (f - 0.64), '#e8ffff', 2.2)
      }
      c.restore()
    }
  } else if (slot === 2 || slot === 3) {
    c.save()
    c.translate(slot === 2 ? 436 : 452, slot === 2 ? 106 : 156)
    const warm = slot === 2
    c.globalAlpha *= 0.51 + 0.26 * Math.sin(time * 2.2)
    glow(c, 0, 0, warm ? 52 : 64, warm ? '#ffb52c' : '#8bfefd')
    c.rotate(warm ? -0.42 : 0.33)
    c.scale(1, warm ? 0.38 : 1.3)
    for (let i = 0; i < 3; i++) {
      const a = (tau * i) / 3 + time * (warm ? 1.2 : -0.74)
      const r = warm ? 38 : 53
      arc(c, r, '#ffffe9', 1.6, a, 0.89)
      glint(c, Math.cos(a) * r, Math.sin(a) * r, 6, warm ? amber : teal)
    }
    c.restore()
  }
  // Keep the right third clear for the portrait, including the tighter crop in a split pane.
  for (let i = 0; i < 20; i++) {
    const f = frac(i * 0.618 + time * (0.075 + 0.021 * Math.sin(i)))
    const u = 444 + Math.sin(i * 33) * 88 + 44 * Math.sin(4 * f + i)
    const v = 320 * f - 10
    c.save()
    c.globalAlpha *= Math.sin(f * Math.PI) * 0.85
    if (slot > 3) petal(c, u, v, 5 + (i % 9), i + time, slot === 4)
    else if (slot === 1 && i % 5 === 0) leaf(c, u, v, 7, time * 0.68 + i)
    else glint(c, u, slot === 2 ? 200 - f * 155 : v, 3 + (i % 4), slot === 2 ? amber : teal)
    c.restore()
  }
  c.restore()
}

function garden(c: Pen, time: number) {
  for (const side of [1, -1]) {
    c.save()
    if (side < 0) {
      c.translate(innerWidth, 0)
      c.scale(-1, 1)
    }
    const width = Math.min(155, innerWidth * 0.13)
    for (let i = 0; i < 15; i++) {
      const f = frac(time * 0.032 + i * 0.618)
      const x = width * (0.54 + 0.44 * Math.sin(3 * f + i * 23))
      const y = innerHeight * f
      c.globalAlpha = 0.36 * Math.sin(Math.PI * f) * (1 - (x / width) * 0.8)
      if (i % 4 === 0) petal(c, x, y, 10 + (i % 8), time * 0.51 + i, side === 1)
      else if (i % 4 === 1) leaf(c, x, y, 10, time * 0.6 + i)
      else glint(c, x, y, 5, amber)
    }
    c.restore()
  }
}

export function atmosphere() {
  const background = api.layer === 'background'
  const c = surface(document.body, background ? 'am-air' : 'theme-motion-scene am-title-fx')
  let headings: Heading[] = []
  let frame = 0
  let active = true
  let last = 0
  let seconds = 0

  function start() {
    if (!active || document.hidden || (!headings.length && !background) || frame) return
    frame = requestAnimationFrame(render)
  }
  function render(now: number) {
    frame = 0
    if (!active || document.hidden) return
    if (now - last >= 1000 / 30) {
      seconds += Math.min(80, now - last) / 1000
      last = now
      c.clearRect(0, 0, innerWidth, innerHeight)
      if (background) garden(c, seconds)
      else for (const heading of headings) cover(c, heading, seconds)
    }
    start()
  }
  function resize() {
    fit(c, innerWidth, innerHeight)
    start()
  }
  api.listen(({ type, value }) => {
    if (type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', value.editorWidth)
      headings = value.headings
      if (!background && !headings.length) c.clearRect(0, 0, innerWidth, innerHeight)
    }
    if (type === 'active') active = value === true
    start()
  })
  document.addEventListener('visibilitychange', start)
  window.addEventListener('resize', resize)
  resize()
}
