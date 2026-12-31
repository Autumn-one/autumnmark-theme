import { distance, type Sample } from '../../src/themeInteraction/pointerPath'
import { type Pen, type Rect, resize, surface } from './api'
import { clamp, glow, gold, leaf, noise, rose, spark, stroke, violet } from './ornament'

export function ribbon(c: Pen, samples: Sample[], now: number, drawing: boolean) {
  const duration = drawing ? 820 : 420
  const color = drawing ? violet : rose
  const width = drawing ? 8 : 4
  for (let i = 1; i < samples.length; i++) {
    const here = samples[i]
    const age = (now - here.time) / duration
    if (age > 1 || age < 0) continue
    const last = samples[i - 1]
    const length = distance(here, last)
    const angle = Math.atan2(here.y - last.y, here.x - last.x)
    const power = 1 - age
    const offset = (time: number) => Math.sin(time * .024 + now * .004) * width * age * 2
    c.save()
    c.globalAlpha *= power
    c.translate(last.x, last.y)
    c.rotate(angle)
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(0, offset(last.time))
    c.lineTo(length, offset(here.time))
    stroke(c, color + '42', width * 2.6 * power)
    stroke(c, color, width * .62 * power)
    c.beginPath()
    c.moveTo(0, -offset(last.time))
    c.lineTo(length, -offset(here.time))
    stroke(c, gold, 1.6)
    const drift = (noise(Math.round(here.time)) - .5) * age * 71
    if (Math.floor(here.time / 53) !== Math.floor(last.time / 53)) {
      leaf(c, length, drift, age * 3 - .5, (drawing ? 22 : 13) * power, color)
    }
    spark(c, length, drift, 5.5 * power, drawing ? gold : '#af3772')
    c.restore()
  }
  const head = samples.at(-1)
  if (!head) return
  const alpha = clamp(1 - (now - head.time) / duration)
  glow(c, head.x, head.y, 15, color, .76 * alpha)
  spark(c, head.x, head.y, 8 * alpha)
}

export function trim(c: Pen, rows: Rect[]) {
  for (const [x, y, w, h] of rows) {
    if (w < 3 || h < 3 || h > 96) continue
    const b = y + h + 1
    c.beginPath()
    c.moveTo(x, b)
    c.lineTo(x + w, b)
    stroke(c, '#a65180', 1.5)
    if (w > 42) {
      for (let i = 0; i < w - 6; i += 32) {
        leaf(c, x + i, b, 1.16, 9, '#b96389')
      }
    }
    spark(c, x + w, b, 6.5, gold)
  }
}

export function trails(host: HTMLElement) {
  const c = surface(host, 'silk-thread')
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
      const previous = path.at(-1)
      if (previous && (point.time - previous.time > 125 || distance(previous, point) > 190)) path = []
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
