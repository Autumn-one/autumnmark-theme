import { beginTrailFrame, trailCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp } from './api'
import { blossom, gold, jade, leaf, rose, star, stroke } from './brush'

export function windTrail(full: boolean) {
  const points: (Sample & { angle: number; order: number })[] = []
  const size = full ? 578 : 390
  const life = full ? 437 : 288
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
    for (const side of [-1, 1]) {
      let x = points[0].x
      let y = points[0].y
      for (let i = 1; i < points.length; i++) {
        const p = points[i]
        const age = clamp((now - p.time) / life)
        const delay = (points.length - i) / points.length
        const wave = Math.sin(delay * 6.2 + age * 5) * (4 + delay * 6) * side
        pen.globalAlpha = (1 - age) * (1 - delay * .87)
        pen.beginPath()
        pen.moveTo(x, y)
        x = p.x - Math.sin(p.angle) * wave
        y = p.y + Math.cos(p.angle) * wave + age * age * 14
        pen.lineTo(x, y)
        stroke(pen, side < 0 ? jade : rose, .65 + 2.6 * (1 - delay) * (1 - age))
        stroke(pen, side < 0 ? '#c1fff9' : '#ffe08d', .72)
        if (p.order % 9 === 2 && side < 0) leaf(pen, x, y, 10 * (1 - age), p.angle + age * 2.5)
        if (p.order % 7 === 4 && side > 0) blossom(pen, x, y, 9 * (1 - age), p.angle - age * 3, true)
      }
    }
    pen.globalAlpha = 1 - clamp((now - tip.time) / life)
    star(pen, tip.x, tip.y, 8, gold)
    pen.restore()
    frame = requestAnimationFrame(tick)
  }

  function add(p: Sample) {
    if (!pen) pen = trailCanvas(size, 'move')
    if (!pen) return
    const prev = points.at(-1) ?? p
    points.push({ ...p, order, angle: Math.atan2(p.y - prev.y, p.x - prev.x) })
    order++
    if (points.length > 64) points.shift()
    if (!frame) frame = requestAnimationFrame(tick)
  }
  return { add, clear }
}
