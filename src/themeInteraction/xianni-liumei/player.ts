import { responseCanvas } from '../canvas'
import { type Cast, type Spell, duration, render } from './effects'
import type { Pen } from './art'

type Layer = 'silk' | 'edge' | 'press' | 'selection' | 'wheel' | 'tap' | 'cast'
type Active = { pen: Pen; cast: Cast; start: number }

function layerFor(kind: Spell): Layer {
  switch (kind) {
    case 'hover':
    case 'stroke':
      return 'silk'
    case 'arrival':
    case 'departure':
      return 'edge'
    case 'charge':
      return 'press'
    case 'selection':
      return 'selection'
    case 'wheel':
      return 'wheel'
    case 'click':
    case 'double':
    case 'dwell':
    case 'flick':
    case 'reward':
    case 'save':
      return 'tap'
    default:
      return 'cast'
  }
}

export function player(host: HTMLElement, full: boolean) {
  const layers = new Map<Layer, Active>()
  let frame = 0

  function drop(key: Layer) {
    layers.get(key)?.pen.canvas.remove()
    layers.delete(key)
  }

  function clear() {
    cancelAnimationFrame(frame)
    frame = 0
    for (const key of layers.keys()) drop(key)
  }

  function draw(now: number) {
    frame = 0
    for (const [key, { pen, cast, start }] of layers) {
      const age = Math.max(0, now - start)
      if (age >= (cast.kind === 'charge' ? 12000 : duration[cast.kind])) {
        drop(key)
        continue
      }
      pen.clearRect(0, 0, innerWidth, innerHeight)
      render(pen, cast, age, innerWidth, innerHeight)
    }
    if (layers.size) frame = requestAnimationFrame(draw)
  }

  function play(cast: Cast) {
    const key = layerFor(cast.kind)
    const existing = layers.get(key)
    const pen =
      existing?.pen ??
      responseCanvas(innerWidth, innerHeight, cast.kind, full ? 2400000 : 1400000, host)
    if (!pen) return
    const circle = cast.kind === 'clockwise' || cast.kind === 'counterclockwise'
    pen.canvas.dataset.response = circle ? 'circle' : cast.kind
    pen.canvas.dataset.spell = cast.kind
    pen.globalAlpha = full ? 1 : 0.86
    layers.set(key, { pen, cast, start: performance.now() })
    if (!frame) frame = requestAnimationFrame(draw)
  }

  return { play, drop, clear, current: (layer: Layer) => layers.get(layer)?.cast.kind }
}
