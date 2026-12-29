import { beginTrailFrame, trailCanvas, type Point } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp, type Pen } from './api'
import { aqua, butterfly, gold, iris, jade, line, star } from './ink'

interface Bead extends Sample { index: number }

export function drawTrail(c: Pen, points: Bead[], now: number, life: number) {
  const tip = points.at(-1)
  if (!tip) return
  c.save()
  c.lineCap = 'round'
  const alpha = c.globalAlpha
  for (let i = 1; i < points.length; i++) {
    const p = points[i]
    const prev = points[i - 1]
    const age = clamp((now - p.time) / life)
    const sway = (time: number) => Math.sin(time / 62 + age * 4) * (4 + 16 * age)
    const a = sway(prev.time)
    const b = sway(p.time)
    c.globalAlpha = alpha * (1 - age)
    line(c, prev.x, prev.y + a, p.x, p.y + b, jade, 3.4 - 2 * age)
    line(c, prev.x, prev.y + a, p.x, p.y + b, aqua, 1.5 - age)
    line(c, prev.x, prev.y - a, p.x, p.y - b, iris, 1.6 - age)
    if (p.index % 4 === 0) star(c, p.x, p.y + b * 1.72, 5 - age * 2, gold, age)
    if (p.index % 13 === 0) butterfly(c, p.x, p.y - b - age * 24, 18 - age * 11, b * .057, age * 5)
  }
  c.globalAlpha = alpha * (1 - clamp((now - tip.time) / life))
  star(c, tip.x, tip.y, 8, iris)
  c.restore()
}

export function waterTrail(full: boolean) {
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
