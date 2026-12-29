import { beginTrailFrame, trailCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp } from './api'
import { flame, fuse, spark } from './brush'

export function emberTrail(full: boolean) {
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
      const lift = 30 * age ** 2
      const drift = 8 * Math.sin(age * 4 + p.order)
      pen.globalAlpha = (1 - age) * .86
      pen.beginPath()
      pen.moveTo(prev.x, prev.y - lift)
      pen.lineTo(p.x, p.y - lift)
      fuse(pen, false, .83 - .62 * age)
      if (p.order % 6 === 2) flame(pen, p.x + drift, p.y - lift, 18 - age * 12, p.order + age)
      if (p.order % 6 === 5) spark(pen, p.x - drift, p.y + lift * .34, 5.8, true)
    }
    pen.globalAlpha = 1 - clamp((now - tip.time) / life)
    spark(pen, tip.x, tip.y, 8)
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
