import { beginTrailFrame, trailCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp } from './api'
import { gold, ice, lineLight, star, sword, teal } from './forge'

export function swordTrail(full: boolean) {
  const points: Sample[] = []
  const size = full ? 544 : 348
  const life = full ? 415 : 268
  let frame = 0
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
    let span = 0
    let next = 15
    for (let i = points.length - 1; i > 0; --i) {
      const p = points[i]
      const prev = points[i - 1]
      const age = clamp((now - p.time) / life)
      const a = Math.atan2(p.y - prev.y, p.x - prev.x)
      const d = Math.hypot(p.x - prev.x, p.y - prev.y)
      pen.globalAlpha = (1 - age) * (full ? .84 : .65)
      pen.beginPath()
      pen.moveTo(prev.x, prev.y)
      pen.lineTo(p.x, p.y)
      lineLight(pen, teal, 1.31 - age)
      if (span + d >= next) {
        const x = p.x - Math.cos(a) * (next - span)
        const y = p.y - Math.sin(a) * (next - span)
        sword(pen, x, y, a, (full ? 42 : 28) * (1 - age * .61), 9, 19)
        star(pen, x - 4, y - 9, (1 - age) * 7, gold)
        next = span + d + (full ? 47 : 57)
      }
      span += d
    }
    pen.globalAlpha = 1 - clamp((now - tip.time) / life)
    star(pen, tip.x, tip.y, 7, ice)
    pen.restore()
    frame = requestAnimationFrame(tick)
  }

  function add(p: Sample) {
    if (!pen) pen = trailCanvas(size, 'move')
    if (!pen) return
    points.push(p)
    if (points.length > 72) points.shift()
    if (!frame) frame = requestAnimationFrame(tick)
  }
  return { add, clear }
}
