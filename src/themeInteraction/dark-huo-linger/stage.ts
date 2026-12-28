import { responseCanvas, type Point } from '../canvas'
import type { Sample } from '../pointerPath'
import { draw, duration, type Cast, type Kind } from './effects'
import { clamp, feather, flare, type Pen } from './ornaments'

const reach: Partial<Record<Kind, number>> = {
  click: 95,
  double: 139,
  context: 136,
  writing: 44,
  task: 95,
  save: 96,
  dwell: 96,
  charge: 164,
  combo: 190,
  milestone: 190,
  middle: 436,
  circle: 353,
  heading: 255,
  release: 398
}

function bounded(x: number, length: number, pad: number) {
  const safe = Math.min(length * 0.5, pad)
  return Math.max(safe, Math.min(length - safe, x))
}

export function stage(host: HTMLElement, full: boolean) {
  const actors = new Map<Kind, { pen: Pen; last: number; age: number; effect: Cast }>()
  const trail: Sample[] = []
  let thread: Pen | undefined
  let frame = 0

  function remove(kind: Kind) {
    actors.get(kind)?.pen.canvas.remove()
    actors.delete(kind)
  }
  function clearTrail() {
    trail.length = 0
    thread?.canvas.remove()
    thread = undefined
  }
  function clear() {
    cancelAnimationFrame(frame)
    frame = 0
    for (const key of actors.keys()) remove(key)
    clearTrail()
  }

  function wake() {
    if (!frame) frame = requestAnimationFrame(paint)
  }

  function cast(at: Point, effect: Cast, size = 1) {
    const { kind } = effect
    const width = innerWidth
    const height = innerHeight
    if (!width || !height) return
    const main = ['release', 'circle', 'middle', 'arrival', 'scene', 'departure', 'milestone'].includes(kind)
    const scale =
      (kind === 'selection' ? 1 : size * (full ? 1.08 : 0.86)) *
      (main ? Math.min(1.4, width / 505, height / 400) : 1)
    const r = Math.ceil(((effect.span ?? 0) / 2 + (reach[kind] ?? 290)) * scale)
    const pad = main && kind !== 'middle' && kind !== 'circle' ? 178 * scale : 0
    const x = bounded(at.x, width, pad)
    const y = bounded(at.y, height, pad * 0.7)
    const left = Math.max(0, x - r)
    const top = Math.max(0, y - r)
    const w = Math.min(width, x + r) - left
    const h = Math.min(height, y + r) - top

    remove(kind)
    if (actors.size >= 5) {
      const oldest = [...actors.keys()].find((k) => k !== 'charge' && k !== 'circle' && k !== 'middle')
      if (oldest) remove(oldest)
    }
    const pen = responseCanvas(w, h, kind, full ? 1600000 : 850000, host)
    if (!pen) return
    const canvas = pen.canvas
    canvas.style.left = left + 'px'
    canvas.style.top = top + 'px'
    if (kind === 'circle') canvas.dataset.spin = effect.spin === 1 ? 'clockwise' : 'counterclockwise'
    if (kind === 'release') canvas.dataset.power = String(effect.power)
    pen.translate(x - left, y - top)
    pen.scale(scale, scale)
    actors.set(kind, { pen, last: performance.now(), age: 0, effect })
    wake()
  }

  function follow(p: Sample, stroke: boolean) {
    if (actors.has('circle') || actors.has('release') || actors.has('middle')) return
    const last = trail.at(-1)
    if (last && last.time + 150 < p.time) clearTrail()
    if (!thread) {
      thread = responseCanvas(innerWidth, innerHeight, stroke ? 'stroke' : 'hover', 1300000, host)
      if (!thread) return
    }
    if (trail.length >= 70) trail.shift()
    trail.push(p)
    wake()
  }

  function paintThread(c: Pen, now: number) {
    const stroke = c.canvas.dataset.response === 'stroke'
    const life = stroke ? 640 : full ? 380 : 275
    while (trail[0]?.time < now - life) trail.shift()
    if (!trail.length) {
      clearTrail()
      return
    }
    c.clearRect(0, 0, innerWidth, innerHeight)
    c.lineCap = 'round'
    for (let i = 0; i < trail.length; i++) {
      const p = trail[i]
      const q = trail[i + 1] ?? p
      const t = clamp((now - p.time) / life)
      c.globalAlpha = (1 - t) ** 1.4
      c.beginPath()
      c.moveTo(p.x, p.y)
      c.lineTo(q.x, q.y)
      c.lineWidth = (stroke ? 9 : 5) * (1 - t) + 0.2
      c.strokeStyle = '#ff441950'
      c.stroke()
      c.lineWidth = (stroke ? 2.5 : 1.3) * (1 - t) + 0.1
      c.strokeStyle = '#ffce64'
      c.stroke()
      c.fillStyle = '#ff7a2f'
      c.fillRect(p.x + t * Math.sin(p.time) * 12, p.y - t * 28, 2, 2.5)
    }
    const tip = trail.at(-1)!
    if (stroke) feather(c, tip.x, tip.y, -0.69, 40)
    flare(c, tip.x, tip.y, stroke ? 17 : 10)
    c.globalAlpha = 1
  }

  function paint(now: number) {
    frame = 0
    for (const [kind, actor] of actors) {
      // Loading a page can stall the first frame. Only a held press needs wall-clock timing.
      const delta = Math.max(0, now - actor.last)
      actor.age += kind === 'charge' ? delta : Math.min(95, delta)
      actor.last = now
      const { age, effect, pen } = actor
      if (age >= duration[kind] && kind !== 'charge') {
        remove(kind)
        continue
      }
      pen.save()
      pen.resetTransform()
      pen.clearRect(0, 0, pen.canvas.width, pen.canvas.height)
      pen.restore()
      draw(pen, effect, age)
    }
    if (thread) paintThread(thread, now)
    if (actors.size || thread) wake()
  }
  return { cast, remove, clear, clearTrail, follow, has: (kind: Kind) => actors.has(kind) }
}
