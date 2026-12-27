import type { Point } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { api, size, surface, type Rect } from './api'
import { clamp, gold, ice, line, star, sword, tint, type Pen } from './art'
import { draw, durations, type Cast, type Effect } from './effects'

const radius: Record<Effect, number> = {
  click: 109, context: 185, double: 159, middle: 364, charge: 169, release: 356, clockwise: 340,
  counterclockwise: 323, arrival: 266, departure: 238, dwell: 93, flick: 189, stroke: 135, hover: 100,
  selection: 120, wheel: 236, combo: 243, save: 122, reward: 152,
}

type Channel = 'edge' | 'transition' | 'attack' | 'trail' | 'scroll' | 'cast' | 'selection'
interface Options extends Cast {
  channel?: Channel
  radius?: number
  name?: string
  delay?: number
  trace?: Point[]
}

export function createStage() {
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  const full = api.settings.level === 'full'
  const layers = new Map<Channel, { pen: Pen; until: number; render: (time: number) => void }>()
  let frame = 0

  function clear(key: Channel, kind?: Effect) {
    if (kind && layers.get(key)?.pen.canvas.dataset.effect !== kind) return
    layers.get(key)?.pen.canvas.remove()
    layers.delete(key)
  }
  function reset() {
    cancelAnimationFrame(frame)
    frame = 0
    for (const key of layers.keys()) clear(key)
  }
  function paint(time: number) {
    frame = 0
    for (const [key, layer] of layers) {
      if (time > layer.until) clear(key)
      else layer.render(time)
    }
    if (layers.size) frame = requestAnimationFrame(paint)
  }

  function layer(key: Channel, name: string, box: Rect, drawFrame: (c: Pen, age: number) => void, duration: number) {
    clear(key)
    const [x, y, w, h] = box
    const pen = surface(pane, 'theme-response')
    const canvas = pen.canvas
    canvas.dataset.response = name
    canvas.style.left = x + 'px'
    canvas.style.top = y + 'px'
    canvas.style.opacity = full ? '1' : '.83'
    size(pen, w, h, full ? 1350000 : 800000)
    const start = performance.now()
    function render(now: number) {
      const age = Math.max(0, now - start)
      pen.clearRect(0, 0, w, h)
      pen.save()
      drawFrame(pen, age)
      pen.restore()
    }
    layers.set(key, { pen, render, until: start + duration })
    if (!frame) frame = requestAnimationFrame(paint)
    return canvas
  }

  function cast(kind: Effect, point: Point, options: Options = {}) {
    const r = Math.min(options.radius ?? radius[kind] * (full ? 1 : .78), Math.max(100, Math.min(innerWidth, innerHeight) * .56))
    const center = r * 1.2
    const scale = r / 220
    const trace = options.trace?.map(p => ({ x: (p.x - point.x) / scale, y: (p.y - point.y) / scale }))
    const spin = kind === 'clockwise' || kind === 'counterclockwise'
    const name = options.name ?? (spin ? 'circle' : kind)
    const hold = kind === 'charge'
    const delay = options.delay ?? 0
    const box: Rect = [point.x - center, point.y - center, center * 2, center * 2]
    const canvas = layer(options.channel ?? 'attack', name, box, (c, age) => {
      if (age < delay) return
      const t = (age - delay) / durations[kind]
      c.translate(center, center)
      c.scale(scale, scale)
      draw(c, kind, t, { angle: options.angle, power: hold ? clamp(t) : options.power, trace })
    }, hold ? Infinity : delay + durations[kind])
    canvas.dataset.effect = kind
    if (spin) canvas.dataset.direction = kind
    canvas.style.maskImage = 'radial-gradient(closest-side,black 75%,transparent 100%)'
  }

  let tail: Sample[] = []
  function follow(point: Sample, drag: boolean) {
    const name = drag ? 'stroke' : 'hover'
    if (layers.get('trail')?.pen.canvas.dataset.response !== name) {
      tail = []
      const color = drag ? gold : ice
      layer('trail', name, [0, 0, innerWidth, innerHeight], (c) => {
        const now = performance.now()
        tail = tail.filter(item => now - item.time < 330)
        if (tail.length === 0) {
          clear('trail')
          return
        }
        c.lineCap = 'round'
        for (let i = 1; i < tail.length; i++) {
          const a = tail[i - 1]
          const b = tail[i]
          const f = 1 - (now - b.time) / 330
          line(c, tint(color, .18 * f), 7 * f, a.x, a.y, b.x, b.y)
          line(c, tint(color, .94 * f), f * 1.6, a.x, a.y, b.x, b.y)
          if (i % 4 === 0) star(c, a.x, a.y + 14 * (1 - f), 3 * f, gold)
        }
        const b = tail[tail.length - 1]
        const a = tail.at(-3) ?? tail[0]
        const angle = Math.atan2(b.y - a.y, b.x - a.x)
        c.globalAlpha *= clamp(1 - (now - b.time) / 330)
        sword(c, b.x - Math.cos(angle) * 21, b.y - Math.sin(angle) * 21, angle, drag ? 62 : 37, color, 7)
      }, Infinity)
    }
    tail.push(point)
    if (tail.length > 55) tail.shift()
  }

  function selection(rows: Rect[]) {
    layer('selection', 'selection', [0, 0, innerWidth, innerHeight], (c, age) => {
      const t = age / durations.selection
      c.globalAlpha = clamp((1 - t) * 2)
      for (const [x, y, w, h] of rows) {
        if (w < 2) continue
        line(c, ice, 1, x, y + h, x + w * t, y + h)
        star(c, x + w * t, y + h, 6, gold)
      }
    }, durations.selection)
  }
  return { clear, reset, cast, follow, selection }
}
