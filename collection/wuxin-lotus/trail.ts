import { beginTrailFrame, trailCanvas } from '../../src/themeInteraction/canvas'
import { distance, type Sample } from '../../src/themeInteraction/pointerPath'
import { clamp } from './api'
import { cinnabar, glow, gold, jade, lotus, pearl, ripple, star } from './ink'

export function waterTrail(full: boolean) {
  const points: (Sample & { step: boolean })[] = []
  const size = full ? 544 : 336
  const life = full ? 640 : 405
  let frame = 0
  let travel = 0
  let pen: ReturnType<typeof trailCanvas>
  function clear() {
    cancelAnimationFrame(frame)
    travel = frame = 0
    points.length = 0
    pen?.canvas.remove()
    pen = undefined
  }
  function tick(now: number) {
    while (points.length && now - points[0].time > life) points.shift()
    const tip = points.at(-1)
    const c = pen
    if (!tip || !c) {
      clear()
      return
    }
    beginTrailFrame(c, document.body, tip, size)
    c.lineCap = 'round'
    for (const [i, p] of points.entries()) {
      const u = clamp((now - p.time) / life)
      const prev = points[i - 1]
      c.globalAlpha = (1 - u) * (full ? .87 : .56)
      if (prev && p.time - prev.time < 70) {
        c.strokeStyle = jade
        c.lineWidth = 2.1 - 1.8 * u
        c.beginPath()
        c.moveTo(prev.x, prev.y)
        c.lineTo(p.x, p.y)
        c.stroke()
        c.strokeStyle = gold
        c.lineWidth = 1
        c.beginPath()
        c.moveTo(prev.x, prev.y + 8 * Math.cos(prev.time * .025) * u)
        c.lineTo(p.x, p.y + 8 * Math.cos(p.time * .025) * u)
        c.stroke()
      }
      if (p.step) {
        ripple(c, p.x, p.y, full ? 32 : 21, u)
        if (full) lotus(c, p.x, p.y - 10 * u, 4 + 10 * u, u * 2.3)
        else pearl(c, p.x, p.y, 2.7, cinnabar)
      }
    }
    glow(c, tip.x, tip.y, 13)
    star(c, tip.x, tip.y, 8, gold)
    c.restore()
    frame = requestAnimationFrame(tick)
  }
  function add(p: Sample) {
    if (!pen) pen = trailCanvas(size, 'move')
    if (!pen) return
    const prev = points.at(-1)
    if (prev) travel += distance(prev, p)
    const step = !prev || travel >= 49
    if (step) travel = 0
    points.push({ ...p, step })
    if (points.length > 64) points.shift()
    if (!frame) frame = requestAnimationFrame(tick)
  }
  return { add, clear }
}
