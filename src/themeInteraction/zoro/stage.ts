import { responseCanvas, type Point } from '../canvas'
import type { Sample } from '../pointerPath'
import { fade, glint, gold, ice, mint, violet, type Pen } from './blade'
import { duration, render, type Cast } from './effects'

function trace(c: Pen, samples: Sample[], now: number, stroke: boolean) {
  const end = samples.at(-1)
  if (!end) return
  const ttl = stroke ? 360 : 215
  const strength = fade((now - end.time) / ttl, 0.18)
  c.save()
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1]
    const b = samples[i]
    const p = (1 - (now - b.time) / ttl) * strength
    if (p <= 0) continue
    c.save()
    c.globalAlpha *= p * (stroke ? 0.95 : 0.73)
    c.translate(a.x, a.y)
    c.rotate(Math.atan2(b.y - a.y, b.x - a.x))
    const span = Math.hypot(b.x - a.x, b.y - a.y)
    const gap = (stroke ? 12 : 6) * (1 - p) + 1
    for (let j = -1; j <= 1; j++) {
      c.fillStyle = [mint, ice, violet][j + 1]
      c.fillRect(-0.5, j * gap, span + 1.5, j === 0 ? p * 2.4 : 1)
    }
    if (i % 4 === 0) glint(c, 0, -gap * 1.8, 4 * p, gold)
    c.restore()
  }
  c.restore()
}

type Playing = Cast & { started: number }

// A weapon can outlive pointerleave, autoscroll and the short-lived trail on the same pane.
export function stage(pane: HTMLElement, full: boolean) {
  let c: Pen | undefined
  let frame = 0
  const trail: Sample[] = []
  let dragging = false
  let weapon: Playing | undefined
  let wind: Playing | undefined

  function paint(now: number, effect: Playing) {
    if (!c) return
    const { move, started, radius = 95 } = effect
    const elapsed = Math.max(0, now - started)
    if (elapsed >= duration[move] && move !== 'charge') return
    let scale = full ? 1 : 0.82
    if (move === 'asura' || move === 'tornado') {
      scale *= Math.min(1.45, Math.max(0.78, radius / 105))
    }
    const limit = Math.min(innerWidth / 495, innerHeight / 425)
    if (move !== 'selection') scale = Math.min(scale, Math.max(0.52, limit))
    render(c, effect, elapsed, scale)
    return effect
  }

  function tick(time: number) {
    frame = 0
    if (!c) return
    c.clearRect(0, 0, innerWidth, innerHeight)
    while (trail.length && time - trail[0].time > (dragging ? 360 : 215)) trail.shift()
    if (wind) wind = paint(time, wind)
    if (trail.length) trace(c, trail, time, dragging)
    if (weapon) weapon = paint(time, weapon)
    const active = wind ?? weapon
    if (!active && !trail.length) {
      c.canvas.remove()
      c = undefined
      return
    }
    const move = active?.move ?? (dragging ? 'stroke' : 'hover')
    c.canvas.dataset.response = move === 'asura' || move === 'tornado' ? 'circle' : move
    c.canvas.dataset.technique = move
    frame = requestAnimationFrame(tick)
  }

  function queue() {
    if (!c) c = responseCanvas(innerWidth, innerHeight, 'hover', 2800000, pane)
    if (c && !frame) frame = requestAnimationFrame(tick)
  }

  function clear() {
    weapon = wind = undefined
    trail.length = 0
    cancelAnimationFrame(frame)
    frame = 0
    c?.canvas.remove()
    c = undefined
  }

  return {
    clear,
    current: () => weapon?.move,
    play(cast: Cast, started = performance.now()) {
      const effect = { ...cast, started }
      if (cast.move === 'wheel') wind = effect
      else {
        weapon = effect
        wind = undefined
        trail.length = 0
      }
      queue()
    },
    cancelHold() {
      if (weapon?.move === 'charge') weapon = undefined
    },
    cancelFlick() {
      if (weapon?.move === 'flick') weapon = undefined
    },
    endTrail() {
      trail.length = 0
    },
    follow(point: Point, stroke: boolean) {
      const last = trail.at(-1)
      if (last && Math.hypot(point.x - last.x, point.y - last.y) < 2) return
      if (dragging !== stroke) trail.length = 0
      dragging = stroke
      trail.push({ ...point, time: performance.now() })
      if (trail.length > 58) trail.shift()
      queue()
    }
  }
}
