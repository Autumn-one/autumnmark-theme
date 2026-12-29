import { beginTrailFrame, trailCanvas, type Point } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp, type Pen } from './api'
import { foam, gold, jade, line, oval, pearl, petal, star, wine } from './ink'

interface Bead extends Sample { index: number }

export function drawTrail(c: Pen, points: Bead[], now: number, life: number) {
  const tip = points.at(-1)
  if (!tip) return
  c.save()
  c.lineCap = 'round'
  const alpha = c.globalAlpha
  let prevX = points[0].x
  let prevY = points[0].y
  let prevWave = 0
  for (const p of points) {
    const age = clamp((now - p.time) / life)
    const x = p.x - 15 * age
    const y = p.y + age ** 2 * 27
    const wave = Math.sin(p.time / 57 + age * 8) * (4 + 16 * age)
    c.globalAlpha = alpha * (1 - age)
    line(c, prevX, prevY, x, y, jade, 4.6 - 4 * age)
    line(c, prevX, prevY, x, y, foam, 2.8 - 2.4 * age)
    line(c, prevX, prevY + prevWave, x, y + wave, wine, 1.3 - age)
    if (p.index % 4 === 0) {
      oval(c, x, y + wave, 2.5 - age, 3 - age, gold, wine, .63)
      star(c, x + .6, y + wave - 1, 2, pearl)
    }
    if (p.index % 9 === 0) petal(c, x, y - wave * 1.4, 5 - age * 2, p.index + age * 4)
    prevX = x
    prevY = y
    prevWave = wave
  }
  c.globalAlpha = alpha * (1 - clamp((now - tip.time) / life))
  star(c, tip.x, tip.y, 7)
  c.restore()
}

export function wineTrail(full: boolean) {
  const points: Bead[] = []
  const size = full ? 544 : 352
  const life = full ? 518 : 325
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
    const tip: Point | undefined = points.at(-1)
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
    index++
    points.push({ ...p, index })
    if (points.length > 64) points.shift()
    if (!frame) frame = requestAnimationFrame(tick)
  }
  return { add, clear }
}
