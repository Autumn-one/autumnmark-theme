import type { Layout, Plugin } from './api'
import { butterfly, glow, gold, ice, lilac, pearl, seed, star, turn, type Pen } from './brush'
import { ribbons } from './effects'

function clouds(c: Pen, s: number) {
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side < 0 ? 0 : innerWidth, innerHeight * (0.52 + 0.15 * Math.sin(s / 5 + side)))
    c.rotate(side * 1.38)
    c.scale(innerHeight / 340, Math.min(1, innerWidth / 900))
    c.globalAlpha = 0.15
    glow(c, 0, 0, 203, lilac)
    ribbons(c, s / 18, side === -1 ? lilac : gold)
    c.restore()
  }
  for (let i = 0; i < 48; i++) {
    const x = innerWidth * seed(i)
    const y = innerHeight * (1 - (seed(i + 55) + s / (16 + 26 * seed(i))) % 1)
    const margin = Math.min(x, innerWidth - x)
    c.globalAlpha = (margin < innerWidth * 0.16 ? 0.57 : 0.13) * (0.52 + 0.48 * Math.sin(i + s))
    star(c, x + 15 * Math.sin(i + s / 3), y, 2 + 3 * seed(i + 7), i % 2 ? gold : lilac, i)
  }
}

const lamps = [
  [0.86, 0.15, lilac], [0.47, 0.46, gold], [0.93, 0.24, gold], [0.49, 0.67, ice], [0.89, 0.47, gold]
] as const

function cover(c: Pen, heading: Layout['headings'][number], s: number, full: boolean) {
  const [x, y, w, h] = heading.art
  const slot = heading.slot
  if (y > innerHeight || y + h < 0 || w <= 0 || h <= 0) return
  const [u, v, ink] = lamps[slot - 1] ?? lamps[0]
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, 8)
  c.clip()
  const flash = Math.sin(s * 1.35 + slot) * 0.5 + 0.5
  c.globalAlpha = full ? 0.9 : 0.58
  glow(c, w * u, h * v, h * 0.32, ink, flash * 0.44)
  star(c, w * u, h * v, flash * h * 0.076, pearl, s * 0.27)
  if (slot === 1) {
    butterfly(c, w * (0.9 + Math.cos(s * 0.53) * 0.058), h * (0.5 + Math.sin(s * 0.88) * 0.18),
      h * 0.053, s * 6, Math.sin(s) * 0.54)
  } else if (slot === 2) {
    c.save()
    c.translate(w * 0.71, h * 0.74)
    c.rotate(-0.31)
    for (let i = 0; i < 9; i++) {
      const a = s * 0.91 + turn * i / 9
      const px = Math.cos(a) * w * 0.21
      const py = Math.sin(a) * h * 0.12
      glow(c, px, py, 9, gold, 0.8)
      star(c, px, py, 7.5, pearl)
    }
    c.restore()
  } else if (slot === 3) {
    c.save()
    c.translate(w * 0.76, h * 0.82)
    c.scale(w / 770, h / 595)
    c.globalAlpha *= 0.55
    ribbons(c, s / 8, gold)
    c.restore()
  } else if (slot === 4) {
    for (let i = 0; i < 3; i++) {
      const t = (s / 3 + i / 3) % 1
      c.beginPath()
      c.ellipse(w * 0.53, h * 0.76, t * w * 0.205, t * h * 0.077, 0, 0, turn)
      c.strokeStyle = 'rgba(210,248,255,' + (1 - t) * 0.85 + ')'
      c.stroke()
    }
  }
  const snow = slot === 5
  for (let i = 0; i < (full ? 44 : 21); i++) {
    const f = (seed(i) + s * (0.062 + seed(i + 55) * 0.09)) % 1
    const px = w * (0.32 + seed(i + 3) * 0.68) + h * 0.06 * Math.cos(s + i)
    const py = h * (snow ? f : 1 - f)
    if (px > 0.52 * w && px < 0.81 * w && py < h * 0.64) continue
    c.globalAlpha = Math.sin(f * Math.PI) * (full ? 0.88 : 0.54)
    if (snow) glow(c, px, py, 1.8 + seed(i) * 3.5, pearl)
    else star(c, px, py, 1 + 4.6 * seed(i + 2), ink, s + i)
  }
  c.restore()
}

export function motion(api: Plugin) {
  const background = api.layer === 'background'
  const full = api.settings.themeMotion === 'full'
  const canvas = document.createElement('canvas')
  canvas.className = 'theme-motion-scene ' + (background ? 'am-air' : 'am-title-fx')
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none'
  document.body.append(canvas)
  const context = canvas.getContext('2d')
  if (!context) return
  const pen = context
  let headings: Layout['headings'] = []
  let active = true
  let task = 0
  let previous = 0
  function draw(time: number) {
    if (time - previous < (full && !background ? 32 : 48)) return
    previous = time
    pen.clearRect(0, 0, innerWidth, innerHeight)
    if (background) clouds(pen, time / 1000)
    else for (const heading of headings) cover(pen, heading, time / 1000, full)
  }
  function tick(time: number) {
    draw(time)
    task = requestAnimationFrame(tick)
  }
  function refresh() {
    const visible = background || headings.some(({ art: [, y, , h] }) => y + h > 0 && y < innerHeight)
    if (!active || !visible || document.hidden) {
      cancelAnimationFrame(task)
      task = 0
      if (!visible) pen.clearRect(0, 0, innerWidth, innerHeight)
      return
    }
    if (!task) task = requestAnimationFrame(tick)
  }
  function resize() {
    const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(2000000 / Math.max(1, innerWidth * innerHeight)))
    canvas.width = innerWidth * dpr
    canvas.height = innerHeight * dpr
    pen.setTransform(dpr, 0, 0, dpr, 0, 0)
    refresh()
  }
  api.listen(message => {
    if (message.type === 'active') active = message.value === true
    else if (message.type === 'layout') {
      headings = message.value.headings
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
      previous = 0
    } else return
    refresh()
  })
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', refresh)
  resize()
}
