import type { Heading, Plugin } from './host'
import { arc, beam, fire, glow, gold, ice, ivory, petal, pulse, seed, spark, tau, type Pen } from './ink'

function sky(c: Pen, w: number, h: number, time: number, count: number) {
  glow(c, w * 0.97, h * 0.9, h * 0.54, '#367977', 0.15)
  c.save()
  c.translate(w * 1.069, h * 0.89)
  c.rotate(-time * 0.026)
  const r = Math.min(w * 0.28, h * 0.36)
  for (let i = 0; i < 3; i++) arc(c, r + i * 6, '#ffce8015', i === 1 ? 2.5 : 0.7)
  for (let i = 0; i < 72; i++) {
    c.rotate(tau / 72)
    beam(c, r - 5, 0, r - (i % 6 === 0 ? 18 : 8), 0, '#f5ca861c')
  }
  c.restore()
  for (let i = 0; i < count * 2; i++) {
    const x = (i % 2 ? w : 0) + (i % 2 ? -1 : 1) * seed(i + 5) * w * 0.21
    const p = (time * (0.026 + 0.032 * seed(i + 8)) + seed(i)) % 1
    const left = x + Math.cos(p * tau + i) * 22
    c.save()
    c.globalAlpha = 0.34 * pulse(p)
    if (i % 6 === 0) petal(c, left, p * h, 6 + seed(i) * 10, p * 6 + i, Math.sin(p * 9), ivory)
    else spark(c, left, (1 - p) * h, 1 + seed(i) * 3.1, gold)
    c.restore()
  }
}

function cover(c: Pen, { slot, art: [x, y, w, h] }: Heading, time: number, count: number) {
  if (!w || !h || y + h < 0 || y > innerHeight) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.rect(0, 0, w, h)
  c.clip()
  const shimmer = (1 + Math.sin(time * 1.9)) / 2
  if (slot === 2) glow(c, w * 0.55, h * 0.5, h * 0.3, gold, 0.27 * shimmer)
  if (slot === 5) spark(c, w * 0.53, h * 0.59, (3 + shimmer * 9) * w / 780, gold)
  if (slot === 6) glow(c, w * 0.61, h * 0.42, h * 0.23, gold, 0.35 * shimmer)
  for (let i = 0; i < count; i++) {
    const s = seed(i + 18)
    const p = (seed(i) + time * (0.09 + s * 0.16)) % 1
    const left = seed(i + 3) * w
    c.save()
    c.globalAlpha *= pulse(p) * 0.84
    if (slot === 2) {
      petal(c, w * (0.55 - p * 0.29), h * (0.52 + (s - 0.46) * p * 1.3), h * (0.019 + 0.04 * s), p * 7 + i, Math.sin(i + p * 6))
    } else if (slot === 3) {
      const a = i * 2.4 - p * 2.6
      const d = h * (1.6 - 1.57 * p)
      const dx = Math.cos(a) * d
      const dy = Math.sin(a) * d * 0.56
      if (dx > -w * 0.08 || dy > h * 0.16) spark(c, w * 0.87 + dx, h * 0.43 + dy, 4 * s + 1.5, fire)
    } else if (slot === 4) {
      const u = (p * 2) % 1
      c.translate(w * 0.49, h * 0.51)
      c.rotate(Math.PI - s * 0.48)
      const end = 0.48 * u * w
      beam(c, end * 0.82, 0, end, 0, i % 2 ? '#84d2ff99' : '#ffe3a499')
      spark(c, end, 0, 3 * pulse(u), ice)
    } else if (slot === 6 && i % 3 === 0) {
      petal(c, w * (0.45 - p * 0.4), p * h, 6 + s * 7, p * 7, Math.cos(i + p * 7), ivory)
    } else if (left < w * 0.54 || left > w * 0.85) {
      spark(c, left + 16 * Math.sin(p * 4), (1 - p) * h, (slot === 5 ? 2 : 4.2) * s, gold)
    }
    c.restore()
  }
  c.restore()
}

export function atmosphere(api: Plugin, host: HTMLElement) {
  const canvas = document.createElement('canvas')
  const pen = canvas.getContext('2d')
  if (!pen) return
  const c = pen
  canvas.className = 'theme-motion-scene'
  host.append(canvas)
  const background = api.layer === 'background'
  const count = api.settings.themeMotion === 'full' ? 26 : 12
  let headings: Heading[] = []
  let active = true
  let timer = 0
  function draw() {
    clearTimeout(timer)
    timer = 0
    if (!active || document.hidden) return
    if (canvas.width !== innerWidth || canvas.height !== innerHeight) {
      canvas.width = innerWidth
      canvas.height = innerHeight
    }
    const time = performance.now() / 1000
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (background) sky(c, innerWidth, innerHeight, time, count)
    else {
      if (!headings.length) return
      for (const heading of headings) cover(c, heading, time, count)
    }
    timer = window.setTimeout(draw, background ? 80 : 50)
  }
  api.listen(message => {
    if (message.type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
      headings = message.value.headings
      if (!background || !timer) draw()
    } else if (message.type === 'active') {
      active = message.value === true
      draw()
    }
  })
  window.addEventListener('resize', draw)
  document.addEventListener('visibilitychange', draw)
}
