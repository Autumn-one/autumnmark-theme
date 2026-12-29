import { beginTrailFrame, trailCanvas, type Point } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp, type Pen } from './api'
import { drop, ink, line, silver, star, vermilion } from './ink'
import { blade } from './weapons'

interface Bead extends Sample { index: number }

export function drawTrail(c: Pen, points: Bead[], now: number, life: number) {
  const tip = points.at(-1)
  if (!tip) return
  c.save()
  c.lineCap = 'round'
  const alpha = c.globalAlpha
  for (let i = 1; i < points.length; i++) {
    const p = points[i]
    const last = points[i - 1]
    const age = clamp((now - p.time) / life)
    const sag = 17 * age ** 2
    const wave = Math.sin(p.time / 38) * (6 + 12 * age)
    const angle = Math.atan2(p.y - last.y, p.x - last.x)
    c.globalAlpha = alpha * (1 - age)
    line(c, last.x, last.y + sag, p.x, p.y + sag, ink, 2.7 - 1.6 * age)
    line(c, last.x, last.y + sag, p.x, p.y + sag, silver, 1.16 - age)
    line(c, last.x, last.y + wave, p.x, p.y + wave, vermilion, .88)
    if (p.index % 5 === 0) drop(c, p.x, p.y + 39 * age ** 2, 2.35 - age, age - .32)
    if (p.index % 11 === 0) blade(c, p.x, p.y + wave, 24 * (1 - age), angle)
  }
  c.globalAlpha = alpha * (1 - clamp((now - tip.time) / life))
  star(c, tip.x, tip.y, 7, silver)
  c.restore()
}

export function silkTrail(full: boolean) {
  const points: Bead[] = []
  const size = full ? 544 : 352
  const life = full ? 455 : 310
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
    const tip: Point | undefined = points.at(-1)
    if (!tip || !pen) {
      clear()
      return
    }
    beginTrailFrame(pen, document.body, tip, size)
    drawTrail(pen, points, now, life)
    pen.restore()
    frame = requestAnimationFrame(tick)
  }
  function add(p: Sample) {
    if (!pen) pen = trailCanvas(size, 'move')
    if (!pen) return
    index++
    points.push({ ...p, index })
    if (points.length > 64) points.shift()
    if (!frame) frame = requestAnimationFrame(tick)
  }
  return { add, clear }
}
