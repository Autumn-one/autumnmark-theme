import { crescent, haze, ice, gold, jade, petal, ripples, rose, seed, silk, star, type Pen } from './ink'
import type { Heading, Plugin } from './main'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, t: number) {
  if (w < 2 || h < 2 || y > innerHeight || y + h < 0) return
  c.save()
  c.beginPath()
  c.roundRect(x, y, w, h, 6)
  c.clip()
  c.translate(x, y)
  c.scale(w / 900, h / 300)
  const color = [jade, rose, ice, gold, '#c5ffe2'][slot - 1] ?? ice
  for (let i = 0; i < 31; i++) {
    const phase = (seed(i) + t * (0.062 + seed(i + 3) * 0.038)) % 1
    const dx = 135 + seed(i + 87) * 677 + 27 * Math.sin(i + t)
    const dy = (slot === 2 ? phase : 1 - phase) * 300
    if (dx > 580 && slot !== 4) continue
    c.globalAlpha = Math.sin(phase * Math.PI) * (0.53 + 0.34 * Math.sin(i + t * 2))
    if (slot === 2) petal(c, dx, dy, 3 + seed(i + 86) * 4, i + phase * 7)
    else if (slot === 3) {
      c.strokeStyle = '#9bdcff99'
      c.beginPath()
      const rain = (i * 78 + t * 327) % 324
      c.moveTo(dx, rain)
      c.lineTo(dx + 5, rain - 23)
      c.stroke()
    } else {
      star(c, dx, dy, 2.6 + seed(i + 25) * 2.4, color)
      haze(c, dx, dy, 10, color, 0.48)
    }
  }
  c.globalAlpha = 0.34
  if (slot === 5 || slot === 1) {
    c.translate(slot === 5 ? 450 : 368, 0)
    ripples(c, slot === 5 ? 207 : 260, 154, t * 0.18, color)
  } else if (slot === 2) {
    c.translate(344, 177)
    silk(c, 132, 11, t, gold)
  } else if (slot === 4) {
    haze(c, 717, 206, 152, gold, 0.6 + 0.4 * Math.sin(2 * t), 0.16)
  } else {
    const f = (t * 0.3) % 1
    star(c, 543 - 449 * f, 220 + 59 * f, 9 * Math.sin(f * Math.PI), ice)
  }
  c.restore()
}

function lake(c: Pen, t: number) {
  const w = innerWidth
  const h = innerHeight
  const r = Math.min(106, w / 9)
  c.save()
  c.translate(w - r, h - 0.47 * r)
  c.globalAlpha = 0.17
  crescent(c, 0, -0.86 * r, r * 0.59, 0.72, jade)
  haze(c, 0, -r, r * 2.2, '#348bbd', 0.91)
  ripples(c, 0, r * 2.9, t * 0.11, jade)
  c.translate(-w / 2 + r, 0)
  silk(c, w * 0.64, 14, t * 0.46, jade)
  c.restore()
  for (let i = 0; i < 29; i++) {
    const x = w * (i % 2 ? 0.95 : 0.05) + 42 * Math.cos(t * 0.53 + i)
    const y = h * (1 - (seed(i) + t * 0.038) % 1)
    star(c, x, y, 2 + 1.4 * Math.cos(i + t * 1.9), i % 3 ? '#86efef6a' : '#ffe1a387')
  }
}

export function motion(api: Plugin, c: Pen) {
  const background = api.layer === 'background'
  const step = 1000 / (api.settings.themeMotion === 'full' ? 24 : 16)
  let headings: Heading[] = []
  let active = true
  let pending = 0
  let last = -Infinity
  function render(time: number) {
    pending = 0
    if (!active || document.hidden) return
    if (time - last >= step) {
      c.clearRect(0, 0, innerWidth, innerHeight)
      if (background) lake(c, time / 1000)
      else for (const heading of headings) cover(c, heading, time / 1000)
      last = time
    }
    if (background || headings.length) pending = requestAnimationFrame(render)
  }
  function refresh() {
    cancelAnimationFrame(pending)
    last = -Infinity
    if (active) pending = requestAnimationFrame(render)
    else c.clearRect(0, 0, innerWidth, innerHeight)
  }
  document.addEventListener('visibilitychange', refresh)
  api.listen(message => {
    if (message.type === 'active') {
      active = message.value === true
      refresh()
    }
    if (message.type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
      headings = message.value.headings
      if (!background) refresh()
    }
  })
  refresh()
}
