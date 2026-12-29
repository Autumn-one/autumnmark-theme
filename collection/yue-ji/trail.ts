import { beginTrailFrame, trailCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp } from './api'
import { beam, flare, frost, gold, lilac, line, petal, violet } from './light'

export function sashTrail(full: boolean) {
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
      const lift = 18 * age ** 2
      const drift = 6 * Math.sin(age * 6 + p.order * .29)
      pen.globalAlpha = (1 - age) * .86
      pen.beginPath()
      pen.moveTo(prev.x, prev.y - lift)
      pen.lineTo(p.x, p.y - lift)
      beam(pen, violet, 1.9 * (1 - age) + .2)
      pen.beginPath()
      pen.moveTo(prev.x, prev.y + drift)
      pen.lineTo(p.x, p.y + drift)
      line(pen, p.order % 8 < 3 ? gold : frost, .85)
      if (p.order % 8 === 3) petal(pen, p.x + drift, p.y + age ** 2 * 28, 9 - age * 5, p.order + age * 3)
      if (p.order % 6 === 5) flare(pen, p.x - drift, p.y - lift, 6, lilac)
    }
    pen.globalAlpha = 1 - clamp((now - tip.time) / life)
    flare(pen, tip.x, tip.y, 9, frost)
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
