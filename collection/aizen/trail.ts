import { beginTrailFrame, trailCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp, type Pen } from './api'
import { glint, ice, line, shard, teal, violet, white } from './optics'

interface Trace extends Sample { index: number }

export function drawTrail(c: Pen, points: Trace[], now: number, life: number) {
  const tip = points.at(-1)
  if (!tip) return
  c.save()
  const alpha = c.globalAlpha
  for (let i = 1; i < points.length; i++) {
    const p = points[i]
    const prev = points[i - 1]
    const age = clamp((now - p.time) / life)
    const offset = Math.sin(p.time / 55) * 14 * age
    const a = Math.atan2(p.y - prev.y, p.x - prev.x)
    c.globalAlpha = alpha * (1 - age)
    line(c, prev.x, prev.y, p.x, p.y, teal, 3.1 - age * 2)
    line(c, prev.x, prev.y, p.x, p.y, white, 1.33 - age)
    line(c, prev.x + offset, prev.y - offset, p.x + offset, p.y - offset, violet, .84)
    if (p.index % 4 === 0) {
      const y = p.y + 33 * age * Math.sin(p.index)
      shard(c, p.x + offset, y, 8 * (1 - age), a + 4 * age, p.index % 12 === 0)
    }
  }
  c.globalAlpha = alpha * (1 - clamp((now - tip.time) / life))
  glint(c, tip.x, tip.y, 8, ice)
  c.restore()
}

export function mirrorTrail(full: boolean) {
  const points: Trace[] = []
  const size = full ? 560 : 360
  const life = full ? 465 : 325
  let frame = 0
  let index = 0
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
    drawTrail(pen, points, now, life)
    pen.restore()
    frame = requestAnimationFrame(tick)
  }

  function add(p: Sample) {
    if (!pen) pen = trailCanvas(size, 'move')
    if (!pen) return
    points.push({ ...p, index })
    index++
    if (points.length > 64) points.shift()
    if (!frame) frame = requestAnimationFrame(tick)
  }
  return { add, clear }
}
