import { responseCanvas } from '../canvas'
import { draw, durations, type Cast, type Kind } from './effects'
import type { Brush } from './light'

interface Layer {
  c: Brush
  cast: Cast
  start: number
}

// A crossing and a flick often arrive in the same frame. Give each its own lifetime.
const groups: Kind[][] = [
  ['click', 'double', 'combo', 'scene', 'context', 'task'],
  ['charge', 'release', 'middle', 'circle'],
  ['hover', 'stroke', 'flick', 'dwell'],
  ['writing', 'save', 'milestone', 'focus']
]

export function stage(full: boolean, pane: HTMLElement) {
  const layers = new Map<Kind, Layer>()
  const group = (kind: Kind) => groups.find(list => list.includes(kind))?.[0] ?? kind
  let frame = 0

  function has(kind: Kind) {
    return layers.get(group(kind))?.cast.kind === kind
  }
  function stop(kind: Kind) {
    const key = group(kind)
    const layer = layers.get(key)
    if (layer?.cast.kind !== kind) return
    layer.c.canvas.remove()
    layers.delete(key)
  }
  function reset() {
    cancelAnimationFrame(frame)
    frame = 0
    for (const layer of layers.values()) layer.c.canvas.remove()
    layers.clear()
  }
  function paint(now: number) {
    frame = 0
    for (const { c, start, cast } of layers.values()) {
      const age = Math.max(0, now - start)
      if (cast.kind !== 'charge' && age >= durations[cast.kind]) {
        stop(cast.kind)
        continue
      }
      c.clearRect(0, 0, innerWidth, innerHeight)
      draw(c, cast, age)
    }
    if (layers.size) frame = requestAnimationFrame(paint)
  }
  function play(cast: Cast) {
    const key = group(cast.kind)
    const current = layers.get(key)
    const c = current?.c ?? responseCanvas(innerWidth, innerHeight, cast.kind, full ? 2400000 : 1500000, pane)
    if (!c) return
    c.globalAlpha = full ? 1 : 0.81
    c.canvas.dataset.response = cast.kind
    if (cast.kind === 'circle') c.canvas.dataset.direction = cast.spin === 1 ? 'clockwise' : 'counterclockwise'
    else delete c.canvas.dataset.direction
    layers.set(key, { c, cast, start: performance.now() })
    if (!frame) frame = requestAnimationFrame(paint)
  }
  return { has, play, stop, reset }
}
