import type { Point } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { api, fit, surface, type Pen, type Rect } from './api'
import { amber, clamp, flower, glint, teal } from './art'
import { draw, moves, trailMark, type Move } from './effects'

type Layer = 'cast' | 'small' | 'wheel' | 'arrival' | 'departure' | 'trail' | 'selection'

interface Cast {
  angle?: number

  trace?: Point[]
  radius?: number
  delay?: number
}

export function stage() {
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  const layers = new Map<Layer, { pen: Pen; paint: (now: number) => void }>()
  const full = api.settings.level === 'full'
  const trail: Sample[] = []
  let frame = 0
  let index = 0

  function render(now: number) {
    frame = 0
    for (const layer of layers.values()) {
      layer.pen.clearRect(0, 0, innerWidth, innerHeight)
      layer.paint(now)
    }
    if (layers.size) frame = requestAnimationFrame(render)
  }

  function clear(layer: Layer) {
    layers.get(layer)?.pen.canvas.remove()
    layers.delete(layer)
    if (layer === 'trail') trail.length = 0
  }

  function reset() {
    cancelAnimationFrame(frame)
    frame = 0
    for (const layer of layers.keys()) clear(layer)
  }

  function start(layer: Layer, kind: Move, paint: (c: Pen, elapsed: number) => void) {
    clear(layer)
    const pen = surface(pane, 'theme-response')
    const canvas = pen.canvas
    const loop = kind === 'clockwise' || kind === 'counterclockwise'
    canvas.dataset.response = loop ? 'circle' : kind
    if (loop) canvas.dataset.direction = kind
    canvas.style.zIndex = layer === 'cast' ? '2' : '1'
    fit(pen, innerWidth, innerHeight)
    const startTime = performance.now()
    layers.set(layer, { pen, paint: (now) => paint(pen, Math.max(0, now - startTime)) })
    if (!frame) frame = requestAnimationFrame(render)
  }

  function cast(kind: Move, point: Point, layer: Layer = 'small', options: Cast = {}) {
    const spec = moves[kind]
    const radius = Math.min(
      (options.radius ?? spec.radius) * (full ? 1 : 0.78),
      Math.min(innerWidth, innerHeight) * 0.53
    )
    const { angle = 0, delay = 0, trace } = options
    start(layer, kind, (c, elapsed) => {
      if (elapsed < delay) return
      const t = (elapsed - delay) / spec.duration
      if (kind !== 'charge' && t >= 1) {
        clear(layer)
        return
      }
      c.save()
      c.globalAlpha = full ? 1 : 0.87
      if (trace?.length && t < 0.29) {
        c.save()
        c.globalAlpha *= 1 - t / 0.29
        const color = kind === 'clockwise' ? amber : teal
        c.strokeStyle = color
        c.lineWidth = 3
        c.beginPath()
        trace.forEach(({ x, y }) => c.lineTo(x, y))
        c.closePath()
        c.stroke()
        const tip = trace[Math.floor((trace.length * t) / 0.29)]
        glint(c, tip.x, tip.y, 16, color)
        c.restore()
      }
      c.translate(point.x, point.y)
      c.scale(radius / 240, radius / 240)
      draw(c, kind, t, angle, clamp(t))
      c.restore()
    })
  }

  function follow(point: Sample, hot: boolean) {
    const kind = hot ? 'stroke' : 'hover'
    if (layers.get('trail')?.pen.canvas.dataset.response !== kind) {
      start('trail', kind, (c) => {
        const now = performance.now()
        const lifetime = hot ? 390 : 470
        while (trail.length && now - trail[0].time > lifetime) trail.shift()
        if (!trail.length) {
          clear('trail')
          return
        }
        c.save()
        c.globalAlpha = full ? 0.95 : 0.61
        trail.forEach(({ x, y, time }, i) => {
          const f = clamp(1 - (now - time) / lifetime)
          const last = trail[i - 1]
          if (last && Math.hypot(last.x - x, last.y - y) < 70) {
            c.strokeStyle = hot ? '#f18d318f' : '#32bda690'
            c.lineWidth = (hot ? 4 : 1.7) * f
            c.beginPath()
            c.moveTo(last.x, last.y)
            c.lineTo(x, y)
            c.stroke()
          }
          trailMark(c, x, y - (1 - f) * (hot ? 25 : 9), f, index - trail.length + i, hot)
        })
        c.restore()
      })
    }
    index++
    trail.push(point)
    if (trail.length > 44) trail.shift()
  }

  function selection(rows: Rect[]) {
    start('selection', 'selection', (c, elapsed) => {
      const t = elapsed / moves.selection.duration
      if (t >= 1) {
        clear('selection')
        return
      }
      c.save()
      c.globalAlpha = 0.83 * clamp((1 - t) * 2)
      c.strokeStyle = amber
      c.lineWidth = 1.4
      for (const [x, y, w, h] of rows.slice(-36)) {
        const end = x + w * clamp(t * 3)
        c.beginPath()
        c.moveTo(x, y + h)
        c.lineTo(end, y + h)
        c.stroke()
      }
      const [x, y, w, h] = rows[rows.length - 1]
      flower(c, x + w * clamp(t * 3), y + h, 8, t * 2)
      c.restore()
    })
  }

  return { cast, clear, follow, selection, reset, casting: () => layers.has('cast') }
}
