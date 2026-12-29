import { beginTrailFrame, trailCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp } from './api'
import { blue, flake, mist, petal, star, stroke } from './brush'

export function swordTrail(full: boolean) {
  const points: (Sample & { order: number })[] = []
  const size = full ? 544 : 348
  const life = full ? 412 : 268
  let frame = 0
  let order = 0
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
    pen.lineCap = 'round'
    for (let i = 1; i < points.length; i++) {
      const p = points[i]
      const prev = points[i - 1]
      const age = clamp((now - p.time) / life)
      const lift = 26 * age ** 2
      const drift = 15 * Math.sin(age * 3 + p.order)
      pen.globalAlpha = (1 - age) * .86
      pen.beginPath()
      pen.moveTo(prev.x, prev.y)
      pen.lineTo(p.x, p.y)
      stroke(pen, blue, 3.4 - 2.4 * age)
      stroke(pen, mist, 1.7 - age)
      if (p.order % 7 === 2) petal(pen, p.x + drift, p.y + lift, 7.4 - age * 3.5, p.order + age * 4)
      else if (p.order % 7 === 5) flake(pen, p.x, p.y - lift, 5.2, age * 3)
    }
    pen.globalAlpha = 1 - clamp((now - tip.time) / life)
    star(pen, tip.x, tip.y, 8, blue)
    pen.restore()
    frame = requestAnimationFrame(tick)
  }

  function add(p: Sample) {
    if (!pen) pen = trailCanvas(size, 'move')
    if (!pen) return
    order++
    points.push({ ...p, order })
    if (points.length > 64) points.shift()
    if (!frame) frame = requestAnimationFrame(tick)
  }
  return { add, clear }
}
