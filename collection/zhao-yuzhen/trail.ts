import { beginTrailFrame, trailCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp } from './api'
import { blossom, jade, petal, star, stroke } from './brush'

export function petalTrail(full: boolean) {
  const points: (Sample & { order: number })[] = []
  const size = full ? 544 : 348
  const life = full ? 508 : 292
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
      const fall = 55 * age ** 2
      const drift = 11 * Math.sin(age * 4 + p.order)
      pen.globalAlpha = (1 - age) * .85
      pen.beginPath()
      pen.moveTo(prev.x, prev.y + fall * .3)
      pen.lineTo(p.x, p.y + fall * .3)
      stroke(pen, jade + '3a', 4.2 - age * 3.8)
      stroke(pen, jade, 1.4 - age * 1.3)
      if (p.order % 4 === 1) petal(pen, p.x + drift, p.y + fall, 13 - age * 7, p.order + age * 4)
      if (p.order % 5 === 2) star(pen, p.x - drift * .47, p.y - fall * .49, 5.8)
    }
    pen.globalAlpha = 1 - clamp((now - tip.time) / life)
    blossom(pen, tip.x, tip.y, 7, now / 330)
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
