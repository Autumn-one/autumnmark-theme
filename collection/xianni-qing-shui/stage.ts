import { responseCanvas, type Point } from '../../src/themeInteraction/canvas'
import type { Loop, Sample } from '../../src/themeInteraction/pointerPath'
import { api, type Rect, type Pen } from './api'
import { arts, chapters, type Art } from './arts'
import { clamp, gold, line, blue, tint } from './ink'
import { draw, trail, underline } from './effects'

type Layer = 'edge' | 'arrival' | 'attack' | 'cast' | 'trail' | 'selection' | 'wheel'
type Animation = { canvas: HTMLCanvasElement; render(now: number): void; until: number }
interface Cast {
  layer?: Layer
  delay?: number
  angle?: number
  power?: number
  loop?: Loop
}

export function stage() {
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  const full = api.settings.level === 'full'
  const layers = new Map<Layer, Animation>()
  let frame = 0
  const path: Sample[] = []

  function clear(layer: Layer) {
    layers.get(layer)?.canvas.remove()
    layers.delete(layer)
    if (layer === 'trail') path.length = 0
  }

  function reset() {
    cancelAnimationFrame(frame)
    frame = 0
    for (const key of layers.keys()) clear(key)
  }

  function tick(now: number) {
    frame = 0
    for (const [key, item] of layers) {
      if (now >= item.until) clear(key)
      else item.render(now)
    }
    if (layers.size) frame = requestAnimationFrame(tick)
  }

  function play(layer: Layer, art: Art, bounds: Rect, duration: number, paint: (c: Pen, age: number) => void) {
    clear(layer)
    const [x, y, w, h] = bounds
    if (w <= 0 || h <= 0) return
    const circle = art === 'clockwise' || art === 'counterclockwise'
    const response = circle ? 'circle' : chapters.includes(art) ? 'scene' : art
    const pen = responseCanvas(w, h, response, full ? 1500000 : 860000, pane)
    if (!pen) return
    const { canvas } = pen
    canvas.dataset.effect = art
    if (circle) canvas.dataset.direction = art
    canvas.style.left = x + 'px'
    canvas.style.top = y + 'px'
    canvas.style.opacity = full ? '1' : '.9'
    if (layer !== 'trail' && layer !== 'selection') {
      canvas.style.maskImage = 'radial-gradient(closest-side, black 82%, transparent)'
    }
    const start = performance.now()
    layers.set(layer, {
      canvas,
      until: start + duration,
      render(now) {
        pen.clearRect(0, 0, w, h)
        pen.save()
        paint(pen, Math.max(0, now - start))
        pen.restore()
      }
    })
    if (!frame) frame = requestAnimationFrame(tick)
  }

  function cast(art: Art, point: Point, options: Cast = {}) {
    const { loop, power = 1, angle, delay = 0, layer = 'attack' } = options
    const { duration, radius } = arts[art]
    const intensity = art === 'release' ? .64 + .63 * power : 1
    const limit = Math.max(100, Math.min(innerWidth, innerHeight) * .58)
    const r = Math.min(limit, Math.max(radius * intensity * (full ? 1 : .76), (loop?.radius ?? 0) * 1.72))
    const half = r * 1.14
    const box: Rect = [point.x - half, point.y - half, 2 * half, 2 * half]
    const trace = loop?.trace?.flatMap(p => [p.x - point.x, p.y - point.y])
    play(layer, art, box, art === 'charge' ? Infinity : delay + duration, (c, age) => {
      if (age < delay) return
      c.translate(half, half)
      const t = (age - delay) / duration
      if (trace && trace.length > 2 && t < .28) {
        line(c, tint(art === 'clockwise' ? gold : blue, 1 - t / .28), 2.8, ...trace, trace[0], trace[1])
      }
      c.scale(r / 220, r / 220)
      draw(c, art, t, power, angle ?? loop?.origin)
    })
  }

  function follow(point: Sample, dragging: boolean) {
    const kind = dragging ? 'stroke' : 'hover'
    const life = arts[kind].duration
    if (layers.get('trail')?.canvas.dataset.effect !== kind) {
      play('trail', kind, [0, 0, innerWidth, innerHeight], Infinity, c => {
        const now = performance.now()
        while (path.length && now - path[0].time > life) path.shift()
        if (!path.length) {
          clear('trail')
          return
        }
        trail(c, dragging, path.map(({ x, y, time }) => ({ x, y, opacity: clamp(1 - (now - time) / life) })))
      })
    }
    path.push(point)
    if (path.length > 64) path.shift()
  }

  function selection(rows: Rect[]) {
    const { duration } = arts.selection
    play('selection', 'selection', [0, 0, innerWidth, innerHeight], duration, (c, age) => {
      const t = age / duration
      c.globalAlpha = clamp((1 - t) * 2)
      for (const [x, y, w, h] of rows) {
        if (w > 2) underline(c, x, y + h, w, t)
      }
    })
  }

  return { clear, reset, cast, follow, selection }
}
