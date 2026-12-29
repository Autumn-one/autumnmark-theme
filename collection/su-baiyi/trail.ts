import { beginTrailFrame, trailCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp, type Pen } from './api'
import { blue, crystal, flake, flare, gold, line } from './brush'

interface Trace extends Sample { index: number }

export function frost(c: Pen, points: Trace[], now: number, life: number) {
  const tip = points.at(-1)
  if (!tip) return
  c.save()
  c.lineCap = 'round'
  const alpha = c.globalAlpha
  for (let i = 1; i < points.length; i++) {
    const p = points[i]
    const last = points[i - 1]
    const age = clamp((now - p.time) / life)
    const wave = Math.sin(p.index * .43) * (4 + 6 * age)
    const angle = Math.atan2(p.y - last.y, p.x - last.x)
    c.globalAlpha = alpha * (1 - age)
    line(c, last.x, last.y, p.x, p.y, '#4ecdf252', 8 - 6 * age)
    line(c, last.x, last.y, p.x, p.y, blue, 3.1 - 2 * age)
    line(c, last.x, last.y, p.x, p.y, '#dbfdff', 1.6 - age)
    line(c, last.x, last.y + wave, p.x, p.y + wave, gold, .93)
    if (p.index % 4 === 0) crystal(c, p.x, p.y - wave + 12 * age, 4, angle + age * 2)
    if (p.index % 12 === 0) flake(c, p.x, p.y + wave + 27 * age ** 2, 7.6 - 3 * age, age)
  }
  c.globalAlpha = alpha * (1 - clamp((now - tip.time) / life))
  flare(c, tip.x, tip.y, 7)
  c.restore()
}

export function frostTrail(full: boolean) {
  const points: Trace[] = []
  const size = full ? 548 : 356
  const life = full ? 458 : 320
  let frame = 0
  let index = 0
  let pen: ReturnType<typeof trailCanvas>
  function clear() {
    cancelAnimationFrame(frame)
    frame = 0
    points.length = 0
    pen?.canvas.remove()
    pen = undefined
  }
  function tick(now: number) {
    while (points.length && now - points[0].time > life) points.shift()
    const tip = points.at(-1)
    if (!tip || !pen) {
      clear()
      return
    }
    beginTrailFrame(pen, document.body, tip, size)
    frost(pen, points, now, life)
    pen.restore()
    frame = requestAnimationFrame(tick)
  }
  function add(p: Sample) {
    if (!pen) pen = trailCanvas(size, 'move')
    if (!pen) return
    index++
    points.push({ ...p, index })
    if (points.length > 72) points.shift()
    if (!frame) frame = requestAnimationFrame(tick)
  }
  return { add, clear }
}
