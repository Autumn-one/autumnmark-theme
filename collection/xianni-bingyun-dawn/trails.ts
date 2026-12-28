import type { Sample } from '../../src/themeInteraction/pointerPath'
import { type Pen, type Rect, resize, surface } from './api'
import { blue, clamp, gold, halo, line, noise, prism, red, star } from './crystal'

export function ribbon(c: Pen, samples: Sample[], now: number, stroke: boolean) {
  const duration = stroke ? 820 : 420
  for (let i = 1; i < samples.length; i++) {
    const { x, y, time } = samples[i]
    const age = (now - time) / duration
    if (age > 1 || age < 0) continue
    const last = samples[i - 1]
    const angle = Math.atan2(y - last.y, x - last.x)
    const power = 1 - age
    c.save()
    c.globalAlpha *= power
    c.translate(last.x, last.y)
    c.rotate(angle)
    const length = Math.hypot(y - last.y, x - last.x)
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(length + 1, 0)
    line(c, stroke ? '#ec819456' : '#68d9f166', power * 8)
    line(c, stroke ? red : blue, power * 1.65)
    c.translate(length, 0)
    const drift = (noise(Math.round(time)) - .5) * age * 57
    star(c, 0, drift, 2 + power * 4, stroke ? gold : '#1387b1')
    if (stroke) prism(c, 0, 0, -age * 2.5, power * 13, 1.6, true)
    c.restore()
  }
  const head = samples.at(-1)
  if (!head) return
  const alpha = clamp(1 - (now - head.time) / duration)
  halo(c, head.x, head.y, 14, stroke ? '#ff9b7f' : '#7fd8ff', alpha)
  star(c, head.x, head.y, 8 * alpha)
}

export function trim(c: Pen, rows: Rect[]) {
  for (const [x, y, w, h] of rows) {
    if (w < 3 || h < 3 || h > 100) continue
    const b = y + h - 1
    c.save()
    c.fillStyle = '#72d6ff24'
    c.fillRect(x, y, w, h)
    c.beginPath()
    c.moveTo(x, b)
    c.lineTo(x + w, b)
    line(c, '#2190ae', 1.4)
    for (let i = 0; i < w - 4; i += 9) {
      prism(c, x + i + 2, b, noise(i) - .5, 3 + 5 * noise(i + 1), 1.5)
    }
    star(c, x + w, b, 6, gold)
    c.restore()
  }
}

export function trails(host: HTMLElement) {
  const c = surface(host, 'ice-thread')
  let path: Sample[] = []
  let rows: Rect[] = []
  let stroke = false
  let pending = 0

  function draw() {
    pending = 0
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (rows.length) trim(c, rows)
    const now = performance.now()
    const lifetime = stroke ? 820 : 420
    path = path.filter(p => now - p.time < lifetime)
    if (path.length) {
      ribbon(c, path, now, stroke)
      pending = requestAnimationFrame(draw)
    }
  }
  function schedule() {
    if (!pending) pending = requestAnimationFrame(draw)
  }
  function fit() {
    resize(c, innerWidth, innerHeight)
    schedule()
  }
  addEventListener('resize', fit)
  fit()

  return {
    follow(point: Sample, drawing: boolean) {
      if (drawing !== stroke) path = []
      stroke = drawing
      path.push(point)
      if (path.length > 110) path.shift()
      schedule()
    },
    select(rects: Rect[]) {
      rows = rects
      if (rows.length) path = []
      schedule()
    },
    clear() {
      rows = []
      path = []
      schedule()
    }
  }
}
