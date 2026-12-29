import { beginTrailFrame, trailCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp, type Pen } from './api'
import { glint, glow, ink, jade, line, mint, shard } from './ink'

type Touch = Sample & { beat: number }

export function trace(c: Pen, points: Touch[], now: number, life: number, size: number) {
  const tip = points.at(-1)
  if (!tip) return
  const alpha = c.globalAlpha
  for (let i = 1; i < points.length; i++) {
    const p = points[i]
    const prev = points[i - 1]
    const a = Math.atan2(p.y - prev.y, p.x - prev.x)
    const age = clamp((now - p.time) / life)
    const lift = 19 * age * age
    const bow = 5 * Math.sin(p.beat * .47) * age
    c.globalAlpha = alpha * (1 - age)
    line(c, prev.x, prev.y + lift, p.x, p.y + lift, ink, size * (2.8 - age * 2))
    line(c, prev.x, prev.y + lift - 1, p.x, p.y + lift - 1, mint, size * 1.13)
    line(c, prev.x, prev.y + bow, p.x, p.y + bow, jade, size * .8)
    if (p.beat % 4 === 0) shard(c, p.x, p.y + lift + age * 14, size * 4, a + age * 2)
    if (p.beat % 7 === 1) glint(c, p.x, p.y - lift, size * 5, mint, a)
  }
  c.globalAlpha = alpha * (1 - clamp((now - tip.time) / life))
  glow(c, tip.x, tip.y, size * 9, '#1bd99b')
  glint(c, tip.x, tip.y, size * 7, jade, -.34)
  c.globalAlpha = alpha
}

export function sonido(full: boolean) {
  const points: Touch[] = []
  const width = full ? 608 : 386
  const life = full ? 396 : 264
  let frame = 0
  let beat = 0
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
    trace(pen, points, now, life, full ? 1 : .7)
    pen.restore()
    frame = requestAnimationFrame(tick)
  }
  function add(p: Sample) {
    if (!pen) pen = trailCanvas(width, 'move')
    if (!pen) return
    beat++
    points.push({ ...p, beat })
    if (points.length > 68) points.shift()
    if (!frame) frame = requestAnimationFrame(tick)
  }
  return { add, clear }
}
