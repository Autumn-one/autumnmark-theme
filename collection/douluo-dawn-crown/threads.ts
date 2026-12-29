import { api, resize, surface, type Pen, type Rect } from './api'
import { clamp, gold, haze, jade, jewel, star, violet } from './jewels'
import type { Sample } from '../../src/themeInteraction/pointerPath'

const life = 510
export function silk(c: Pen, trace: Sample[], now: number, drag: boolean) {
  const tip = trace.at(-1)
  if (!tip) return
  c.save()
  c.lineCap = 'round'
  const opacity = c.globalAlpha
  const span = drag ? 16 : 9
  for (const sign of [-1, 0, 1]) {
    const color = sign === 0 ? violet : sign === 1 ? gold : jade
    c.strokeStyle = color
    let x = trace[0].x,
      y = trace[0].y
    for (const [i, p] of trace.entries()) {
      const age = clamp((now - p.time) / life)
      const phase = age * 12 + sign * 0.43
      const nx = p.x + sign * span * Math.cos(phase) * age
      const ny = p.y + sign * span * Math.sin(phase) - 19 * age
      c.globalAlpha = opacity * (1 - age) ** 1.18 * (sign ? 0.81 : 0.98)
      c.lineWidth = sign ? 1.15 : drag ? 3.2 : 1.95
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(nx, ny)
      c.stroke()
      if (!sign && i % 5 === 0) {
        jewel(c, nx, ny, (drag ? 8 : 5.8) * (1 - age), i % 10 ? violet : gold, age * 2)
        star(c, nx + Math.sin(phase) * 12, ny - 7 - age * 14, 4 * (1 - age), gold, phase)
      }
      x = nx
      y = ny
    }
  }
  c.globalAlpha = opacity * (1 - clamp((now - tip.time) / life))
  haze(c, tip.x, tip.y, drag ? 23 : 16, violet, 0.9)
  star(c, tip.x, tip.y, 12, '#fff7d8', now * 0.004)
  c.restore()
}

export function selection(c: Pen, rows: Rect[], t: number) {
  c.save()
  for (const [x, y, w, h] of rows) {
    if (w < 4 || h < 4) continue
    const bottom = y + h
    const end = x + w * t
    c.lineWidth = 1.15
    c.strokeStyle = '#9050bdc7'
    c.beginPath()
    c.moveTo(x, bottom)
    c.quadraticCurveTo((x + end) * 0.5, bottom + 3, end, bottom)
    c.stroke()
    jewel(c, x, bottom, 3, gold)
    jewel(c, end, bottom, 4, violet)
  }
  c.restore()
}

export function threads(host: HTMLElement) {
  const c = surface(host, 'silk')
  const trace: Sample[] = []
  let rows: Rect[] = []
  let dragging = false
  let raf = 0
  const scale = api.settings.level === 'full' ? 1 : 0.72

  function draw(now: number) {
    raf = 0
    c.clearRect(0, 0, innerWidth, innerHeight)
    while (trace.length && now - trace[0].time >= life) trace.shift()
    c.globalAlpha = scale
    selection(c, rows, 1)
    silk(c, trace, now, dragging)
    if (trace.length) raf = requestAnimationFrame(draw)
  }
  function refresh() {
    if (!raf) raf = requestAnimationFrame(draw)
  }
  function clear() {
    rows = []
    trace.length = 0
    cancelAnimationFrame(raf)
    raf = 0
    c.clearRect(0, 0, innerWidth, innerHeight)
  }
  function fit() {
    clear()
    resize(c, innerWidth, innerHeight)
  }
  fit()
  addEventListener('resize', fit)
  return {
    clear,
    select(next: Rect[]) {
      rows = next
      refresh()
    },
    follow(p: Sample, drag: boolean) {
      const previous = trace.at(-1)
      if (dragging !== drag || (previous && p.time - previous.time > 145)) trace.length = 0
      dragging = drag
      trace.push(p)
      if (trace.length > 72) trace.shift()
      refresh()
    }
  }
}
