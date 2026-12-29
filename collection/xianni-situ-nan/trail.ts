import { beginTrailFrame, trailCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp } from './api'
import { feather, frost, glow, gold, ivory, red, star, stroke, teal } from './brush'

export function featherTrail(full: boolean) {
  const points: (Sample & { beat: number })[] = []
  const width = full ? 550 : 324
  const life = full ? 445 : 276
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
    beginTrailFrame(pen, document.body, tip, width)
    pen.lineCap = 'round'
    for (let i = 1; i < points.length; i++) {
      const p = points[i]
      const prev = points[i - 1]
      const a = Math.atan2(p.y - prev.y, p.x - prev.x)
      const age = clamp((now - p.time) / life)
      const lift = -22 * age * age
      const bow = 9 * Math.sin(p.time / 56) * age
      pen.globalAlpha = (1 - age) * .92
      pen.beginPath()
      pen.moveTo(prev.x, prev.y + lift)
      pen.lineTo(p.x, p.y + lift)
      stroke(pen, red, 3 - age * 2)
      stroke(pen, gold, 1.2)
      pen.beginPath()
      pen.moveTo(prev.x, prev.y + bow)
      pen.lineTo(p.x, p.y + bow)
      stroke(pen, teal, .95)
      if (p.beat % 7 === 0) feather(pen, p.x, p.y + lift, 18 - 9 * age, a - age * 2)
      if (p.beat % 7 === 3) {
        glow(pen, p.x, p.y + bow, 5, frost)
        star(pen, p.x, p.y + bow, 3, ivory)
      }
    }
    glow(pen, tip.x, tip.y, 11, gold)
    star(pen, tip.x, tip.y, 7)
    pen.restore()
    frame = requestAnimationFrame(tick)
  }
  let beat = 0
  function add(p: Sample) {
    if (!pen) pen = trailCanvas(width, 'move')
    if (!pen) return
    beat++
    points.push({ ...p, beat })
    if (points.length > 60) points.shift()
    if (!frame) frame = requestAnimationFrame(tick)
  }
  return { add, clear }
}
