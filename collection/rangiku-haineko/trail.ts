import { beginTrailFrame, trailCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp, noise } from './api'
import { flash, line, palette, rose, shard, white, wine } from './ink'

export function ashTrail(full: boolean) {
  const samples: (Sample & { index: number })[] = []
  const size = full ? 560 : 340
  const life = full ? 420 : 290
  let pen: ReturnType<typeof trailCanvas>
  let index = 0
  let frame = 0

  function clear() {
    cancelAnimationFrame(frame)
    frame = 0
    pen?.canvas.remove()
    pen = undefined
    samples.length = 0
  }

  function tick(now: number) {
    while (samples.length && now - samples[0].time > life) samples.shift()
    const tip = samples.at(-1)
    if (!tip || !pen) {
      clear()
      return
    }
    beginTrailFrame(pen, document.body, tip, size)
    pen.lineCap = 'round'
    for (let i = 1; i < samples.length; i++) {
      const p = samples[i]
      const prev = samples[i - 1]
      const age = clamp((now - p.time) / life)
      const theta = Math.atan2(p.y - prev.y, p.x - prev.x)
      const curl = 15 * age * Math.sin(p.time / 55) - 17 * age * age
      pen.globalAlpha = (1 - age) * .86
      pen.beginPath()
      pen.moveTo(prev.x, prev.y + curl)
      pen.lineTo(p.x, p.y + curl)
      line(pen, p.index % 12 < 6 ? rose : wine, 2.4 + 4.3 * Math.sin(Math.PI * age))
      line(pen, white, 1.3)
      const lift = age * (19 + noise(p.index) * 37)
      const x = p.x + age * 26 * Math.cos(p.index)
      shard(pen, x, p.y - lift, 1 + 3 * noise(p.index + 2), theta + age * 5, palette[p.index % 7])
      if (p.index % 8 === 3) flash(pen, x, p.y + 12 * age, 4 - 2 * age)
    }
    pen.globalAlpha = 1 - clamp((now - tip.time) / life)
    flash(pen, tip.x, tip.y, full ? 8 : 5)
    pen.restore()
    frame = requestAnimationFrame(tick)
  }

  function add(p: Sample) {
    if (!pen) pen = trailCanvas(size, 'move')
    if (!pen) return
    index++
    samples.push({ ...p, index })
    if (samples.length > 60) samples.shift()
    if (!frame) frame = requestAnimationFrame(tick)
  }
  return { clear, add }
}
