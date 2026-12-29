import { beginTrailFrame, trailCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp } from './api'
import { gold, halo, ivory, jade, leaf, line, star } from './ink'

export function seaBreeze(full: boolean) {
  const samples: (Sample & { index: number })[] = []
  const size = full ? 560 : 356
  const life = full ? 470 : 280
  let pen: ReturnType<typeof trailCanvas>
  let frame = 0
  let counter = 0

  function clear() {
    cancelAnimationFrame(frame)
    frame = 0
    pen?.canvas.remove()
    pen = undefined
    samples.length = 0
  }

  function paint(now: number) {
    while (samples.length && now - samples[0].time > life) samples.shift()
    const tip = samples.at(-1)
    if (!pen || !tip) {
      clear()
      return
    }
    beginTrailFrame(pen, document.body, tip, size)
    pen.lineCap = 'round'
    const lift = (p: Sample) => 16 * clamp((now - p.time) / life) * Math.sin(p.time / 59)
    for (let i = 1; i < samples.length; i++) {
      const p = samples[i]
      const prev = samples[i - 1]
      const t = clamp((now - p.time) / life)
      const dy = lift(p)
      const a = Math.atan2(p.y - prev.y, p.x - prev.x)
      pen.globalAlpha = (1 - t) * .85
      line(pen, prev.x, prev.y + lift(prev), p.x, p.y + dy, jade, 3.5 - t * 3)
      line(pen, prev.x, prev.y - lift(prev), p.x, p.y - dy, gold, 1.3)
      if (p.index % 6 === 0) leaf(pen, p.x, p.y + dy + t * 26, 9 - t * 5, a + t * 4)
      if (p.index % 6 === 3) star(pen, p.x, p.y - dy, 4, gold)
    }
    halo(pen, tip.x, tip.y, 11, jade, ivory)
    star(pen, tip.x, tip.y, 5, ivory)
    pen.restore()
    frame = requestAnimationFrame(paint)
  }

  function add(p: Sample) {
    if (!pen) pen = trailCanvas(size, 'move')
    if (!pen) return
    counter++
    samples.push({ ...p, index: counter })
    if (samples.length > 72) samples.shift()
    if (!frame) frame = requestAnimationFrame(paint)
  }

  return { add, clear }
}
