import { beginTrailFrame, trailCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp } from './api'
import { shine, glow, gold, shard, petal, rose, stroke } from './ink'

export function shardTrail(full: boolean) {
  const points: (Sample & { beat: number })[] = []
  const width = full ? 550 : 324
  const life = full ? 390 : 245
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
      const lift = 18 * age * age
      const bow = 7 * Math.sin(p.time / 49) * age
      pen.globalAlpha = (1 - age) * .92
      pen.beginPath()
      pen.moveTo(prev.x, prev.y + lift)
      pen.lineTo(p.x, p.y + lift)
      stroke(pen, rose, 2.6 - age * 2)
      pen.beginPath()
      pen.moveTo(prev.x, prev.y + bow)
      pen.lineTo(p.x, p.y + bow)
      stroke(pen, '#219981', 1.1)
      if (p.beat % 7 === 0) petal(pen, p.x, p.y + lift + age * 10, 8 - 5 * age, a + age * 4)
      if (p.beat % 7 === 3) {
        shard(pen, p.x, p.y + bow - age * 18, 12 - 8 * age, a + age * 4.5)
        shine(pen, p.x + 5, p.y + bow - age * 15, 5, gold)
      }
    }
    glow(pen, tip.x, tip.y, 11, gold)
    shine(pen, tip.x, tip.y, 7)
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
