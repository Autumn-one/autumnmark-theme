import { crescent, flare, haze, ice, gold, jade, lilac, petal, ripples, rose, seed, silk, star, type Pen } from './ink'
import type { Heading, Plugin } from './main'

function flameSeed(c: Pen, t: number) {
  haze(c, 506, 161, 66, jade, 0.22 + 0.13 * Math.sin(t * 3.7))
  for (let i = 0; i < 24; i++) {
    const p = (seed(i) + t * (0.23 + seed(i + 1) * 0.2)) % 1
    const x = 506 + Math.sin(i * 2.4 + p * 7) * (8 + 58 * p)
    const y = 188 - p * 164
    c.globalAlpha = 0.76 * Math.sin(p * Math.PI)
    star(c, x, y, 1.8 + seed(i + 3) * 2, ice)
    haze(c, x, y, 8, jade, 0.63)
  }
}

function starlight(c: Pen, t: number) {
  for (let i = 0; i < 28; i++) {
    const p = (seed(i) + t * 0.16) % 1
    const x = 369 + 165 * Math.min(1, p * 3.2) + 56 * Math.sin(p * 8.6 - 0.45) + 18 * (seed(i + 1) - 0.5)
    const y = 240 - p * 235
    c.globalAlpha = Math.sin(p * Math.PI) * (0.6 + 0.32 * Math.sin(4 * t + i))
    star(c, x, y, 1.5 + 3.4 * seed(i + 5), ice)
    haze(c, x, y, 10, lilac)
  }
  c.globalAlpha = 0.6
  for (const [x, y] of [[405, 248], [671, 269]]) {
    flare(c, x, y, 3 + 2.5 * Math.sin(t * 2.6 + x), lilac)
  }
}

function autumn(c: Pen, t: number) {
  haze(c, 420, 65, 68, gold, 0.23 + 0.13 * Math.sin(t), 0.63)
  for (let i = 0; i < 10; i++) {
    const p = (seed(i + 44) + t * (0.084 + seed(i) * 0.062)) % 1
    const x = (i % 4 ? 377 + seed(i + 7) * 189 : 855) + 26 * Math.sin(p * 7 + i)
    c.save()
    c.globalAlpha = 0.78 * Math.sin(p * Math.PI)
    c.translate(x, 310 * p)
    c.rotate(p * 6 + i)
    const scale = 0.44 + seed(i + 4) * 0.54
    c.scale(scale, scale * Math.cos(p * 11 + i))
    c.fillStyle = i % 2 ? '#ffbc42' : '#ffdf83'
    c.beginPath()
    c.moveTo(0, 6)
    c.bezierCurveTo(0, 1, -8, 0, -8, -5)
    c.quadraticCurveTo(-6, -8, -1, -8)
    c.lineTo(0, -5)
    c.quadraticCurveTo(3, -10, 8, -5)
    c.quadraticCurveTo(8, -2, 0, 6)
    c.fill()
    c.fillRect(-0.5, 5, 1, 5)
    c.restore()
  }
}

function wingLight(c: Pen, t: number) {
  for (const [x, y, dx, dy] of [[566, 130, -167, -138], [455, 147, -152, -58], [747, 141, 116, -143], [747, 179, 156, -84]]) {
    const p = (t * 0.31 + seed(x + y)) % 1
    c.globalAlpha = 0.8 * Math.sin(p * Math.PI)
    flare(c, x + dx * p, y + dy * p - 8 * Math.sin(p * Math.PI), 5, ice)
  }
  for (let i = 0; i < 18; i++) {
    const p = (t * 0.105 + seed(i)) % 1
    c.globalAlpha = 0.59 * Math.sin(Math.PI * p)
    star(c, 350 + seed(i + 15) * 194 + 20 * Math.cos(t + i), p * 306, 1.4 + 2.2 * seed(i), ice)
  }
}

function mendSky(c: Pen, t: number) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.8)
  flare(c, 453, 72, 6 + 5 * pulse, gold)
  for (let i = 0; i < 15; i++) {
    const p = (seed(i) + t * 0.18) % 1
    const angle = i * 2.4 - 1.8 * p
    const radius = (1 - p) * (98 + seed(i + 1) * 107)
    c.save()
    c.globalAlpha = Math.sin(p * Math.PI) * 0.76
    c.translate(453 + Math.cos(angle) * radius, 72 + Math.sin(angle) * radius * 0.55)
    c.rotate(angle - 0.42)
    c.beginPath()
    c.moveTo(-6, 0)
    c.lineTo(4, -2.7)
    c.lineTo(9, 0)
    c.lineTo(1, 1.5)
    c.closePath()
    c.fillStyle = '#ff869b9c'
    c.strokeStyle = '#ffdfab'
    c.lineWidth = 0.8
    c.fill()
    c.stroke()
    c.restore()
  }
}

const chapterLights = [flameSeed, starlight, autumn, wingLight, mendSky]

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, t: number) {
  if (w < 2 || h < 2 || y > innerHeight || y + h < 0) return
  c.save()
  c.beginPath()
  c.roundRect(x, y, w, h, 6)
  c.clip()
  c.translate(x, y)
  c.scale(w / 900, h / 300)
  const light = chapterLights[slot - 6]
  if (light) {
    light(c, t)
    c.restore()
    return
  }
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
