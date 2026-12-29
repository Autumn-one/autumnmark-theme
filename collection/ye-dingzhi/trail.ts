import { beginTrailFrame, trailCanvas, type Point } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp, type Pen } from './api'
import { gleam, gold, ice, leaf, line, red, white } from './ink'

interface Knot extends Sample { index: number }

export function drawTrail(c: Pen, points: Knot[], now: number, life: number) {
  const tip = points.at(-1)
  if (!tip) return
  c.save()
  c.lineCap = 'round'
  const alpha = c.globalAlpha
  for (let i = 1; i < points.length; i++) {
    const p = points[i]
    const prev = points[i - 1]
    const age = clamp((now - p.time) / life)
    const t = 1 - age
    const swirl = (q: Knot) => Math.sin(q.time / 56) * (3 + age * 7)
    const x = Math.cos(p.time / 69) * age * 9
    const y = age * 15
    const s = swirl(p)
    const a = swirl(prev)
    c.globalAlpha = alpha * t
    line(c, prev.x + x, prev.y - a + y, p.x + x, p.y - s + y, red, 2.9 * t)
    line(c, prev.x - x, prev.y + a + y, p.x - x, p.y + s + y, '#1962b1', 4 * t)
    line(c, prev.x - x, prev.y + a + y, p.x - x, p.y + s + y, ice, 1.3 * t)
    if (p.index % 5 === 0) gleam(c, p.x + x, p.y - s - 29 * age, 7 * t, gold)
    if (p.index % 11 === 3) leaf(c, p.x + x, p.y + 67 * age ** 2, 7 * t, i + 3 * age)
  }
  c.globalAlpha = alpha * (1 - clamp((now - tip.time) / life))
  gleam(c, tip.x, tip.y, 9, '#2761ae')
  gleam(c, tip.x, tip.y, 5, white)
  c.restore()
}

export function swordTrail(full: boolean) {
  const points: Knot[] = []
  const size = full ? 544 : 352
  const life = full ? 610 : 380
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
