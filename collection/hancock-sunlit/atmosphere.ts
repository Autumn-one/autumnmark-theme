import { api, resize, surface, type Cover, type Pen } from './api'
import { arc, blush, glint, gold, gradient, jewel, line, noise, sea, shaft, shard, silk, tau, white } from './art'

function shore(c: Pen, time: number) {
  const width = Math.min(190, innerWidth * .17)
  const h = innerHeight
  for (const side of [0, 1]) {
    c.save()
    if (side) {
      c.translate(innerWidth, 0)
      c.scale(-1, 1)
    }
    for (let i = 0; i < 12; i++) {
      const p = new Path2D()
      const y = h - 84 + i * 7
      const dy = Math.sin(.52 * time + i * .11 + side * 1.3) * 11
      p.moveTo(0, y + dy)
      p.bezierCurveTo(width * .35, y - 62 + dy, width * .57, y + 86 - dy, width * 1.4, y + 22)
      const color = i % 5 === 0 ? gold : sea
      line(c, p, gradient(c, 0, 0, width, 0, color + '5a', color + '00'), i === 5 ? 1.6 : .85)
    }
    for (let i = 1; i <= 14; i++) {
      const t = (time / (24 + i) + noise(i + side * 71)) % 1
      const x = noise(i * 3) * width * .51 + 9 * Math.sin(t * 17 + i)
      c.globalAlpha = Math.sin(t * Math.PI) * .44
      if (i % 3) glint(c, x, h * (1 - t), 2 + noise(i) * 5, gold, t)
      else silk(c, x, h * t, 7 + noise(i) * 7, t * 7)
    }
    c.restore()
  }
}

function border(c: Pen, heading: Cover, time: number, full: boolean) {
  const { art: [x, y, w, h], slot } = heading
  if (w < 1 || h < 1 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, 6)
  c.clip()
  const unit = Math.min(1.6, w / 708)
  const count = full ? 22 : 10
  for (let i = 0; i < count; i++) {
    const t = (time / (6 + i * .28) + noise(i * 7 + slot)) % 1
    const a = t * tau + i
    const size = unit * (.61 + noise(i * 4))
    const dx = w * (1 - t)
    const dy = h * (.88 + .066 * Math.sin(a * 2))
    c.save()
    c.globalAlpha = Math.sin(t * Math.PI) * (full ? .94 : .61)
    if (i % 3) glint(c, dx, dy, size * (4 + Math.sin(time * 2 + i) * 3), i % 2 ? white : gold, a)
    else {
      switch (slot) {
        case 2:
          c.translate(w * (.57 - .12 * t), h * (.76 - t * .64))
          c.rotate(-t * .6)
          jewel(c, 6 * size)
          break
        case 3: shard(c, dx, dy - Math.sin(t * Math.PI) * 22, size * 5, a * 2); break
        case 4: shaft(c, dx, dy, Math.PI - .07, 51 * size, 4 * size); break
        case 5:
          c.translate(dx, dy)
          line(c, arc(26 * size * t, 0, tau, .26), white, 1.6)
          break
        case 6: silk(c, dx, dy, 15 * size, a, '#ffd7cc'); break
        default: silk(c, dx, dy, 14 * size, a, blush)
      }
    }
    c.restore()
  }
  c.restore()
}

export function atmosphere() {
  const background = api.layer === 'background'
  const full = api.settings.themeMotion === 'full'
  const pen = surface()
  pen.canvas.className = background ? 'am-air' : 'theme-motion-scene'
  let covers: Cover[] = []
  let active = true
  let frame = 0
  let last = -Infinity

  function draw(now: number) {
    frame = 0
    if (!active || document.hidden) return
    if (now - last >= (full ? 40 : 74)) {
      pen.clearRect(0, 0, innerWidth, innerHeight)
      if (background) shore(pen, now / 1000)
      else for (const cover of covers) border(pen, cover, now / 1000, full)
      last = now
    }
    if (background || covers.length) frame = requestAnimationFrame(draw)
  }

  function refresh() {
    cancelAnimationFrame(frame)
    if (active && !document.hidden) {
      last = -Infinity
      frame = requestAnimationFrame(draw)
    } else pen.clearRect(0, 0, innerWidth, innerHeight)
  }

  function fit() {
    resize(pen)
    refresh()
  }

  fit()
  addEventListener('resize', fit)
  document.addEventListener('visibilitychange', refresh)
  api.listen(message => {
    if (message.type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
      if (background) return
      covers = message.value.headings
      refresh()
    } else if (message.type === 'active') {
      active = message.value === true
      refresh()
    }
  })
}
