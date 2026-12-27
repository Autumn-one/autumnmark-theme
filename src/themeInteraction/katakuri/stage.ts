import { responseCanvas, type Point } from '../canvas'
import { clamp } from './art'
import { paint, times, type Move, type Params } from './effects'

interface Sprite {
  c: CanvasRenderingContext2D
  point: Point
  params: Params
  scale: number
  start: number
}

const isPath = (name: Move) => name === 'hover' || name === 'stroke' || name === 'selection'
const radii: Partial<Record<Move, number>> = {
  click: 133, charge: 182, release: 395, context: 490, reverseCircle: 480, flick: 490,
  middle: 310, arrival: 325, departure: 320, wheel: 190, type: 60, task: 168, dwell: 168, save: 148
}

export function stage(full: boolean, pane: HTMLElement) {
  const visible = new Map<Move, Sprite>()
  let frame = 0

  function cancel(...names: Move[]) {
    for (const name of names) {
      visible.get(name)?.c.canvas.remove()
      visible.delete(name)
    }
  }

  function clear() {
    cancelAnimationFrame(frame)
    frame = 0
    cancel(...visible.keys())
  }

  function draw(time: number) {
    frame = 0
    for (const [kind, sprite] of visible) {
      const { start, params, c, point, scale } = sprite
      const elapsed = Math.max(0, time - start)
      const t = elapsed / times[kind]
      if (kind !== 'charge' && t >= 1) {
        cancel(kind)
        continue
      }
      c.save()
      c.resetTransform()
      c.clearRect(0, 0, c.canvas.width, c.canvas.height)
      c.restore()
      c.save()
      c.translate(point.x, point.y)
      c.scale(scale, scale)
      paint(c, kind, t, params, elapsed / 1000)
      c.restore()
    }
    if (visible.size) frame = requestAnimationFrame(draw)
  }

  function show(kind: Move, at: Point, params: Params = {}, factor = 1) {
    const start = performance.now()
    const live = visible.get(kind)
    if (live && isPath(kind)) {
      live.params = params
      live.start = start
      return
    }
    cancel(kind)
    const fit = clamp(Math.min(innerWidth, innerHeight) / 525, .49, 1.24)
    const scale = isPath(kind) ? 1 : fit * factor * (full ? 1 : .75)
    const radius = (radii[kind] ?? 300) * scale
    const left = isPath(kind) ? 0 : Math.max(0, Math.floor(at.x - radius))
    const top = isPath(kind) ? 0 : Math.max(0, Math.floor(at.y - radius))
    const width = isPath(kind) ? innerWidth : Math.min(innerWidth - left, Math.ceil(radius * 2))
    const height = isPath(kind) ? innerHeight : Math.min(innerHeight - top, Math.ceil(radius * 2))
    if (width <= 0 || height <= 0) return
    const c = responseCanvas(width, height, kind, 2_100_000, pane)
    if (!c) return
    c.canvas.style.left = left + 'px'
    c.canvas.style.top = top + 'px'
    if (!full) c.canvas.style.opacity = '.82'
    const point = { x: at.x - left, y: at.y - top }
    visible.set(kind, { c, point, scale, params, start })
    if (!frame) frame = requestAnimationFrame(draw)
  }

  return { show, cancel, clear }
}
