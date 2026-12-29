import { beginTrailFrame, trailCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp } from './api'
import { glint, gold, pearl, petal, red, stroke } from './brush'

export function silkTrail(full: boolean) {
  const points: (Sample & { order: number })[] = []
  const size = full ? 544 : 348
  const life = full ? 485 : 285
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
      const drift = 21 * age ** 2
      const width = (full ? 4.5 : 2.3) * (1 - age)
      const span = Math.hypot(p.y - prev.y, p.x - prev.x)
      if (span > 174) continue
      pen.globalAlpha = (1 - age) * .82
      pen.beginPath()
      pen.moveTo(prev.x, prev.y + drift)
      pen.lineTo(p.x, p.y + drift)
      stroke(pen, red, width + .3)
      stroke(pen, gold, width * .28 + .24)
      if (p.order % 5 === 0) pearl(pen, p.x, p.y + drift, width + .5, p.order % 3 === 0)
      if (p.order % 8 === 1) petal(pen, p.x - Math.sin(p.order) * drift, p.y + 2 * drift, 3 * width, age * 5 + p.order)
    }
    pen.globalAlpha = 1 - clamp((now - tip.time) / life)
    glint(pen, tip.x, tip.y, 9)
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
