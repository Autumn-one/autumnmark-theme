import type { Pen } from './api'
import { arts, draw, type Art } from './arts'
import { responseCanvas, type Point } from '../../src/themeInteraction/canvas'

const large = new Set(['circle', 'middle', 'scene', 'selection', 'charge', 'release', 'combo', 'five', 'context', 'double'])
type Play = { angle?: number; radius?: number; delay?: number }

export function stage(host: HTMLElement, full: boolean) {
  const active = new Map<string, { c: Pen; frame: number }>()

  function stop(kind: string) {
    const item = active.get(kind)
    if (!item) return
    cancelAnimationFrame(item.frame)
    item.c.canvas.remove()
    active.delete(kind)
  }
  function clear() {
    for (const kind of active.keys()) stop(kind)
  }
  function play(kind: string, key: Art, p: Point, options: Play = {}) {
    const { ms, radius } = arts[key]
    if (large.has(kind)) clear()
    stop(kind)
    if (active.size >= 4) {
      const keys = [...active.keys()]
      stop(keys.find(k => !large.has(k)) ?? keys[0])
    }
    const width = innerWidth
    const height = innerHeight
    if (!width || !height) return
    const size = Math.min(options.radius ?? radius, width * .48, height * .54) * (full ? 1 : .81)
    const c = responseCanvas(width, height, kind, full ? 1600000 : 960000, host)
    if (!c) return
    c.canvas.dataset.technique = key
    c.canvas.dataset.radius = String(size)
    if (kind === 'circle') c.canvas.dataset.direction = key
    const run = { c, frame: 0 }
    const created = performance.now()
    let last = -Infinity
    const start = created + (options.delay ?? 0)
    active.set(kind, run)
    function render(time: number) {
      const f = (time - start) / ms
      if (key !== 'charge' && f >= 1) {
        stop(kind)
        return
      }
      if (f >= 0 && time - last >= (full ? 15 : 32)) {
        last = time
        run.c.clearRect(0, 0, width, height)
        run.c.globalAlpha = full ? 1 : .82
        draw(run.c, key, p, size, f, options.angle)
      }
      run.frame = requestAnimationFrame(render)
    }
    run.frame = requestAnimationFrame(render)
  }
  function clearGestures() {
    for (const kind of active.keys()) {
      if (!kind.startsWith('document-')) stop(kind)
    }
  }
  return { play, clear, stop, clearGestures }
}
