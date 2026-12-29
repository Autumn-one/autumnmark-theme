import { beginTrailFrame, trailCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp, type Pen } from './api'
import { gold, jade, leaf, petal, star, stroke } from './brush'

export function silkTrail(full: boolean) {
  const path: (Sample & { order: number })[] = []
  const width = full ? 568 : 342
  const life = full ? 440 : 284
  let frame = 0
  let index = 0
  let c: Pen | undefined

  function clear() {
    cancelAnimationFrame(frame)
    frame = 0
    path.length = 0
    c?.canvas.remove()
    c = undefined
  }

  function tick(now: number) {
    while (path.length && now - path[0].time > life) path.shift()
    const tip = path.at(-1)
    if (!tip || !c) {
      clear()
      return
    }
    beginTrailFrame(c, document.body, tip, width)
    c.lineCap = 'round'
    for (let i = 1; i < path.length; i++) {
      const p = path[i]
      const q = path[i - 1]
      const age = clamp((now - p.time) / life)
      const a = Math.atan2(p.y - q.y, p.x - q.x)
      const lift = age * age * 29
      const sway = age * Math.sin(p.time / 56) * 17
      c.globalAlpha = (1 - age) * .72
      c.beginPath()
      c.moveTo(q.x, q.y + lift)
      c.lineTo(p.x, p.y + lift)
      stroke(c, jade, 3.2 - 2.4 * age)
      c.beginPath()
      c.moveTo(q.x, q.y + sway)
      c.lineTo(p.x, p.y + sway)
      stroke(c, gold, 1.3)
      if (p.order % 8 === 0) petal(c, p.x, p.y + lift, a + age * 5, 14 - age * 7)
      else if (p.order % 8 === 4) leaf(c, p.x, p.y + sway, a + age, 7)
      else if (p.order % 8 === 2) star(c, p.x, p.y + sway, 4)
    }
    c.globalAlpha = .94 * (1 - clamp((now - tip.time) / life))
    star(c, tip.x, tip.y, 7)
    c.restore()
    frame = requestAnimationFrame(tick)
  }

  function add(point: Sample) {
    if (!c) c = trailCanvas(width, 'move')
    if (!c) return
    index++
    path.push({ ...point, order: index })
    if (path.length > 56) path.shift()
    if (!frame) frame = requestAnimationFrame(tick)
  }

  return { add, clear }
}
