import { responseCanvas, type Point } from '../canvas'
import type { Box } from './api'
import { clamp, glow, gold, line, snake, violet } from './ink'
import { durations, paint, type Cast, type Technique } from './techniques'
import type { Loop, Sample } from '../pointerPath'

type Lane = 'entrance' | 'exit' | 'gesture' | 'strike' | 'scroll' | 'glide' | 'note' | 'trail' | 'selection'
interface Surface {
  canvas: HTMLCanvasElement
  frame: number
}

export function stage(host: HTMLElement, full: boolean) {
  const surfaces = new Map<Lane, Surface>()
  const strength = full ? 1 : 0.78

  function stop(lane: Lane) {
    const effect = surfaces.get(lane)
    if (!effect) return
    cancelAnimationFrame(effect.frame)
    effect.canvas.remove()
    surfaces.delete(lane)
  }

  function play(lane: Lane, kind: Technique, point: Point, size: number, cast: Cast = {}, loop?: Loop) {
    stop(lane)
    const scale = Math.min(size * strength, innerWidth / 485, innerHeight / 485)
    const span = Math.max(325 * scale, loop ? loop.radius * 1.62 : 0)
    const width = Math.ceil(span * 2)
    const c = responseCanvas(width, width, loop ? 'circle' : kind, 1100000, host)
    if (!c) return
    const { canvas } = c
    canvas.dataset.technique = kind
    canvas.style.left = Math.round(point.x - width / 2) + 'px'
    canvas.style.top = Math.round(point.y - width / 2) + 'px'
    const effect = { canvas, frame: 0 }
    const start = performance.now()
    surfaces.set(lane, effect)
    const frame = (now: number) => {
      const t = Math.max(0, now - start) / durations[kind]
      if (t >= 1 && kind !== 'charge') {
        stop(lane)
        return
      }
      c.clearRect(0, 0, width, width)
      c.save()
      c.translate(width / 2, width / 2)
      if (loop?.trace && t < 0.44) {
        c.save()
        c.globalAlpha *= clamp(1 - t / 0.44)
        c.beginPath()
        for (const p of loop.trace) c.lineTo(p.x - point.x, p.y - point.y)
        c.closePath()
        line(c, loop.spin > 0 ? '#b47cffae' : '#ff8054b2', 8)
        line(c, '#fff8c7', 2)
        c.restore()
      }
      c.scale(scale, scale)
      paint(c, kind, t, cast)
      c.restore()
      effect.frame = requestAnimationFrame(frame)
    }
    frame(start)
  }

  let tail: Sample[] = []
  function follow(p: Sample, drag: boolean) {
    const kind = drag ? 'stroke' : 'hover'
    const old = surfaces.get('trail')
    if (old?.canvas.dataset.response !== kind) stop('trail')
    const last = tail.at(-1)
    if (!last || p.time - last.time > 110 || !surfaces.has('trail')) tail = []
    if (last && tail.length && Math.hypot(last.x - p.x, last.y - p.y) < 2) return
    tail.push(p)
    if (tail.length > 84) tail.shift()
    if (surfaces.has('trail')) return
    const pen = responseCanvas(innerWidth, innerHeight, kind, 1450000, host)
    if (!pen) return
    const effect = { canvas: pen.canvas, frame: 0 }
    surfaces.set('trail', effect)
    const width = innerWidth
    const height = innerHeight
    const frame = (time: number) => {
      const age = (time - tail[tail.length - 1].time) / durations[kind]
      if (age > 1) {
        stop('trail')
        return
      }
      pen.clearRect(0, 0, width, height)
      pen.save()
      pen.globalAlpha = clamp(1 - age) * (drag ? 0.93 : 0.78)
      let length = 0
      const track: Point[] = []
      for (let i = tail.length - 1; i > 0 && length < (drag ? 420 : 144); i--) {
        const a = tail[i]
        const b = tail[i - 1]
        const dist = Math.hypot(b.x - a.x, b.y - a.y)
        const steps = Math.ceil(dist / 5)
        for (let j = 0; j < steps; j++) {
          const wave = Math.sin(length / 16 + time / 91) * Math.min(6, length / 9)
          track.push({
            x: a.x + (b.x - a.x) * j / steps - (b.y - a.y) / dist * wave,
            y: a.y + (b.y - a.y) * j / steps + (b.x - a.x) / dist * wave
          })
          length += dist / steps
        }
      }
      snake(pen, track.reverse(), (drag ? 7.5 : 4.1) * strength, drag, 0.2)
      for (let i = 0; i < track.length; i += 6) {
        const { x, y } = track[i]
        glow(pen, x, y - age * 35, 7, i % 4 ? gold : violet, 0.85)
      }
      pen.restore()
      effect.frame = requestAnimationFrame(frame)
    }
    effect.frame = requestAnimationFrame(frame)
  }

  function select(rows: Box[]) {
    stop('selection')
    if (!rows.length) return
    const c = responseCanvas(innerWidth, innerHeight, 'selection', 1200000, host)
    if (!c) return
    for (const [x, y, w, h] of rows) {
      if (w < 3) continue
      c.fillStyle = '#d8aaeead'
      c.fillRect(x, y + h, w, 1.5)
      for (let i = 0; i < w; i += 11) {
        c.beginPath()
        c.arc(x + i + 4, y + h - 3, 4, 0.22, 2.9)
        line(c, '#ffd58aab', 1)
      }
    }
    const animation = c.canvas.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: durations.selection })
    animation.onfinish = () => c.canvas.remove()
    surfaces.set('selection', { canvas: c.canvas, frame: 0 })
  }

  function reset() {
    for (const lane of surfaces.keys()) stop(lane)
    tail = []
  }
  return { play, follow, select, stop, reset, current: (lane: Lane) => surfaces.get(lane)?.canvas.dataset.response }
}
