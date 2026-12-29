import { beginTrailFrame, trailCanvas, type Point } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp, type Pen } from './api'
import { flash, gold, line, pearl, petal, plum } from './ink'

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
    const dy = Math.sin(p.time / 75) * (4 + 10 * age) - 9 * age
    const lift = Math.sin(last.time / 75) * (4 + 10 * age) - 9 * age
    c.globalAlpha = alpha * (1 - age)
    line(c, last.x, last.y + lift, p.x, p.y + dy, '#6592ca99', 4.4 - 3 * age)
    line(c, last.x, last.y + lift, p.x, p.y + dy, pearl, 1.3 - age)
    line(c, last.x, last.y - lift * .59, p.x, p.y - dy * .59, '#bd35658c', 1)
    if (p.index % 4 === 1) petal(c, p.x + age * 11, p.y + dy + 49 * age ** 2, 8.6 - age * 3, p.index + age * 5)
    if (p.index % 5 === 0) flash(c, p.x, p.y + dy - 16 * age, 5 * (1 - age), gold)
    if (p.index % 17 === 0) plum(c, p.x, p.y + dy, 7 * Math.sin(Math.PI * age), p.index + age)
  }
  c.globalAlpha = alpha * (1 - clamp((now - tip.time) / life))
  flash(c, tip.x, tip.y, 7, '#427ca5')
  flash(c, tip.x, tip.y, 4)
  c.restore()
}

export function plumTrail(full: boolean) {
  const points: Bead[] = []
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
