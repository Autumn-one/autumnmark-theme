import { api, size, surface, type Heading, type Pen } from './api'
import { arrow, glow, gold, heart, ice, light, noise, petal, rose, star, stroke, tau } from './art'

function margins(c: Pen, seconds: number) {
  const w = innerWidth
  const h = innerHeight
  for (const side of [0, 1]) {
    c.save()
    if (side) {
      c.translate(w, 0)
      c.scale(-1, 1)
    }
    glow(c, 0, h * .75, Math.min(w * .38, 310), side ? '#cc3159' : '#b54860', .16)
    const line = c.createLinearGradient(0, 0, w * .24, 0)
    line.addColorStop(0, '#ffac6166')
    line.addColorStop(1, '#ff918700')
    c.strokeStyle = line
    for (let i = 0; i < 14; i++) {
      const offset = 12 * Math.sin(seconds * .49 + i * .17 + side * 3)
      c.beginPath()
      c.moveTo(-5, h - 140 + 7 * i)
      c.bezierCurveTo(w * .09, h - 166 + 7 * i + offset, w * .053, h + 2 * i, w * .28, h - 64 + i * 6)
      c.stroke()
    }
    for (let i = 1; i < 21; i++) {
      const t = (noise(i * 9) + seconds / (23 + i)) % 1
      const x = noise(i + 44 * side) * Math.min(w * .11, 115) + Math.sin(t * tau + i) * 20
      c.globalAlpha = .47 * Math.sin(t * Math.PI)
      if (i % 4) star(c, x, h * (1 - t), 2 + 3 * noise(i), gold, t)
      else petal(c, x, h * t, t * 9 + i, .38 + noise(i) * .27)
    }
    c.restore()
  }
}

function ornament(c: Pen, heading: Heading, time: number, full: boolean) {
  const { art: [x, y, w, h], slot } = heading
  if (w <= 0 || h <= 0 || y >= innerHeight || y + h <= 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.rect(0, 0, w, h)
  c.clip()
  const unit = Math.min(1.6, w / 710)
  const color = [gold, '#ff86cd', '#ff67e9', ice, '#ffc995'][slot - 1] ?? gold
  const sweep = (time * .11 + slot * .21) % 1
  const edge = new Path2D()
  edge.moveTo(12, h - 32)
  edge.lineTo(12, h - 12)
  edge.lineTo(32, h - 12)
  edge.moveTo(w - 12, 32)
  edge.lineTo(w - 12, 12)
  edge.lineTo(w - 32, 12)
  stroke(c, edge, color + '98', 1)
  star(c, 12, h - 12, 4 + 3 * Math.sin(3 * time), light)
  glow(c, sweep * w, h, 34 * unit, color, Math.sin(sweep * Math.PI) * .5)
  for (let i = 0; i < (full ? 27 : 11); i++) {
    const t = (noise(i) + time / (7 + i * .3)) % 1
    const ax = w * (i % 2 ? t : 1 - t)
    const ay = h * (.87 + .09 * Math.sin(i * 41 + t * tau))
    const s = (.5 + noise(i + 4)) * unit
    c.globalAlpha = Math.sin(Math.PI * t) * (full ? .85 : .5)
    if (i % 3) {
      star(c, ax, ay, s * (3 + Math.sin(time * 3 + i)), color, t)
      continue
    }
    switch (slot) {
      case 2:
        heart(c, w * (.57 - t * .16), h * (.41 - t * .28 + i * .013), s * 3.4, t * .6, rose, true)
        break
      case 3:
        arrow(c, w * (.58 - t * .62), ay, Math.PI + .02 * i, s * 39, s * 3.5)
        break
      case 4:
        star(c, ax, ay - t * h * .18, s * 6, ice, .86)
        break
      default:
        petal(c, ax, ay, t * 7, s * .5, slot === 1 ? '#ff5366' : '#ffd8bb')
    }
  }
  c.restore()
}

export function atmosphere() {
  const c = surface(document.body)
  const background = api.layer === 'background'
  c.canvas.className = background ? 'am-air' : 'theme-motion-scene'
  const full = api.settings.themeMotion === 'full'
  let headings: Heading[] = []
  let active = true
  let next = 0
  let last = 0

  function render(now: number) {
    next = 0
    if (!active || document.hidden) return
    if (now - last >= (full ? 41 : 75)) {
      c.clearRect(0, 0, innerWidth, innerHeight)
      if (background) margins(c, now / 1000)
      else for (const h of headings) ornament(c, h, now / 1000, full)
      last = now
    }
    if (background || headings.length) next = requestAnimationFrame(render)
  }

  function refresh() {
    cancelAnimationFrame(next)
    last = -Infinity
    if (active && !document.hidden) next = requestAnimationFrame(render)
    else c.clearRect(0, 0, innerWidth, innerHeight)
  }

  function resize() {
    size(c, innerWidth, innerHeight)
    refresh()
  }

  resize()
  addEventListener('resize', resize)
  document.addEventListener('visibilitychange', refresh)
  api.listen(message => {
    if (message.type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
      if (background) return
      headings = message.value.headings
      refresh()
    } else if (message.type === 'active') {
      active = message.value === true
      refresh()
    }
  })
}
