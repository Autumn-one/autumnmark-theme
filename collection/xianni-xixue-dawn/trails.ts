import type { Sample } from '../../src/themeInteraction/pointerPath'
import { type Pen, type Rect, resize, surface } from './api'
import { blue, bronze, butterfly, clamp, coral, glint, gold, line, noise, ruby, shard } from './jade'

export function ribbon(c: Pen, samples: Sample[], now: number, stroke: boolean) {
  const lifetime = stroke ? 820 : 420
  for (let i = 1; i < samples.length; i++) {
    const { x, y, time } = samples[i]
    const age = (now - time) / lifetime
    if (age > 1 || age < 0) continue
    const last = samples[i - 1]
    const length = Math.hypot(y - last.y, x - last.x)
    if (length > 148) continue
    const power = 1 - age
    const wave = (v: number) => Math.sin(v / 59 + age * 3.7) * (stroke ? 8 : 4) * power
    c.save()
    c.globalAlpha *= power
    c.translate(last.x, last.y)
    c.rotate(Math.atan2(y - last.y, x - last.x))
    line(c, 0, 0, length, 0, '#e6435144', power * (stroke ? 13 : 7))
    line(c, 0, wave(last.time), length, wave(time), ruby, power * (stroke ? 3.2 : 1.45))
    line(c, 0, -wave(last.time), length, -wave(time), stroke ? blue : bronze, power * 1.5)
    const drift = (noise(Math.round(time)) - 0.5) * age * 54
    glint(c, length, drift, 2 + power * 3, i % 2 ? coral : gold)
    if (stroke) shard(c, length, 0, power * 12, age * 3)
    c.restore()
  }
  const head = samples.at(-1)
  if (!head) return
  const alpha = clamp(1 - (now - head.time) / lifetime)
  glint(c, head.x, head.y, 6 * alpha, ruby)
  butterfly(c, head.x + 9, head.y - 8, 12 * alpha, now / 77, 0.44, stroke)
}

export function trim(c: Pen, rows: Rect[]) {
  for (const [x, y, w, h] of rows) {
    if (w < 3 || h < 3 || h > 100) continue
    const bottom = y + h + 1
    line(c, x, bottom, x + w, bottom, '#a91e41a8', 1.3)
    glint(c, x, bottom, 5, bronze)
    glint(c, x + w, bottom, 5, ruby)
  }
}

export function trails(host: HTMLElement) {
  const c = surface(host, 'silk')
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
    path = path.filter((p) => now - p.time < lifetime)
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
