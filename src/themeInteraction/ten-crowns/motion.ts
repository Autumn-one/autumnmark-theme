import type { Chapter, Plugin } from './main'
import { arc, coronet, glow, gold, ice, ink, jade, leaf, seed, star, turn, violet, type Brush } from './light'

function cover(c: Brush, chapter: Chapter, time: number, full: boolean) {
  const { art: [x, y, w, h], slot } = chapter
  if (w < 3 || h < 3 || y > innerHeight || y + h < 0) return
  const color = [ice, gold, jade, violet, gold][slot - 1] ?? gold
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(1, 1, w - 2, h - 2, 6)
  c.clip()
  const t = time / 1000
  const intensity = 0.65 + Math.sin(t * 2.2) * 0.3
  c.globalAlpha = full ? 0.99 : 0.68
  for (let i = 0; i < (full ? 34 : 17); i++) {
    const p = (seed(i) + t * (0.08 + seed(i + 18) * 0.16)) % 1
    const sx = (0.41 + seed(i + 5) * 0.62 + Math.sin(t + i) * 0.045) * w
    const sy = slot === 3 ? h * p : h * (1 - p)
    if (slot === 1 && sx > 0.58 * w && sx < 0.78 * w && sy < 0.62 * h) continue
    const size = (0.014 + seed(i + 27) * 0.028) * h * Math.sin(p * Math.PI)
    if (slot === 3 && i % 4 === 0) leaf(c, sx, sy, p * 4 + i, size * 0.86, i % 2 ? jade : gold)
    else if (i % 6 === 0) star(c, sx, sy, size, color)
    else glow(c, sx, sy, size, i % 2 ? gold : color, 0.94, size * (slot === 2 ? 1.8 : 1))
  }
  if (slot === 5) {
    c.translate(w * 0.79, h * 0.25)
    star(c, 0, 0, h * 0.22 * intensity, gold)
    for (let i = 0; i < 8; i++) {
      arc(c, h * (0.145 + 0.064 * (i % 4)), '#ffe394a4', 1.3, i * 0.73 + (i % 2 ? t : -t), 0.44)
    }
  } else if (slot === 4) {
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.17 + i / 3) % 1
      c.beginPath()
      for (let k = 0; k <= 35; k++) {
        const v = u - k * 0.006
        c.lineTo(w * (0.74 + 0.22 * Math.cos(turn * v)), h * (0.37 + 0.21 * Math.sin(turn * v + i * 0.4)))
      }
      ink(c, [ice, '#fff6be', violet][i] + '9e', h * 0.005)
    }
  } else if (slot === 3) {
    star(c, w * 0.726, h * 0.25, h * 0.24 * intensity, gold)
    glow(c, w * 0.7, h * 0.64, h * 0.98, jade, 0.48 * intensity, h * 0.056)
  } else if (slot === 2) {
    star(c, w * 0.658, h * 0.296, h * 0.15 * intensity, gold)
    glow(c, w * 0.5, h * 0.82, h * 0.73, gold, 0.74 * intensity, h * 0.12)
  } else {
    star(c, w * 0.928, h * 0.124, h * 0.065 * intensity, ice)
    const u = (t / 6) % 1
    glow(c, w * (0.05 + u * 0.9), h * 0.97, h * 0.55, gold, 0.8, 3)
  }
  c.restore()
}

function air(c: Brush, t: number) {
  const w = innerWidth
  const h = innerHeight
  const r = Math.min(w, h) * 0.32
  c.save()
  c.translate(w * 0.975, h * 0.79)
  c.globalAlpha = 0.12
  coronet(c, r, t / 45, 10, gold)
  c.restore()
  for (let i = 0; i < 3; i++) {
    c.beginPath()
    for (let k = 0; k <= 86; k++) {
      const u = k / 86
      const drift = 0.035 * Math.sin(t * 0.47 + i + u * 9)
      c.lineTo(w * u, h * (0.76 + 0.29 * Math.sin(u * Math.PI) + drift + i * 0.022))
    }
    ink(c, [gold, jade, ice][i] + '24', 1)
  }
  for (let i = 0; i < 44; i++) {
    const u = (seed(i) + t * (0.02 + seed(i + 47) * 0.036)) % 1
    const edge = seed(i + 2) * 0.16 + 0.026 * Math.cos(t * 0.54 + i)
    const x = w * (i % 2 ? edge : 1 - edge)
    const y = h * (1 - u)
    c.globalAlpha = 0.47 * Math.sin(u * Math.PI)
    if (i % 7 === 0) leaf(c, x, y, t * 0.53 + i, 6.4, i % 2 ? jade : gold)
    else glow(c, x, y, 2.7 + seed(i + 13) * 5, i % 3 ? ice : gold)
  }
  c.globalAlpha = 1
}

export function motion(api: Plugin) {
  const background = api.layer === 'background'
  const full = api.settings.themeMotion === 'full'
  const canvas = document.createElement('canvas')
  canvas.className = 'theme-motion-scene ' + (background ? 'am-air' : 'am-title-fx')
  canvas.style.cssText = 'display:block;width:100vw;height:100vh'
  document.body.append(canvas)
  const brush = canvas.getContext('2d')
  if (!brush) return
  const c = brush
  let active = true
  let headings: Chapter[] = []
  let frame = 0
  let last = -Infinity

  function paint(now: number) {
    frame = 0
    if (!active || document.hidden) return
    if (now - last >= (background ? 50 : 33)) {
      last = now
      c.clearRect(0, 0, innerWidth, innerHeight)
      if (background) air(c, now / 1000)
      else for (const item of headings) cover(c, item, now, full)
    }
    if (background || headings.length) frame = requestAnimationFrame(paint)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    last = -Infinity
    frame = requestAnimationFrame(paint)
  }
  function resize() {
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2400000 / Math.max(1, innerWidth * innerHeight)))
    canvas.width = innerWidth * ratio
    canvas.height = innerHeight * ratio
    c.setTransform(ratio, 0, 0, ratio, 0, 0)
    refresh()
  }
  api.listen(message => {
    if (message.type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
      headings = message.value.headings
      if (!background) refresh()
    } else if (message.type === 'active') {
      active = message.value === true
      refresh()
    }
  })
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', refresh)
  resize()
}
