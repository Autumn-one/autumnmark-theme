import { type Point, responseCanvas } from '../../src/themeInteraction/canvas'
import { arts, draw, type Art } from './arts'
import type { Pen } from './api'

const prominent = new Set(['circle', 'middle', 'scene', 'selection', 'charge', 'release', 'combo'])
type Play = { angle?: number; radius?: number; delay?: number }

export function stage(host: HTMLElement, full: boolean) {
  const running = new Map<string, { c: Pen; frame: number }>()

  function stop(kind: string) {
    const run = running.get(kind)
    if (!run) return
    cancelAnimationFrame(run.frame)
    run.c.canvas.remove()
    running.delete(kind)
  }

  function clear() {
    for (const key of running.keys()) stop(key)
  }

  function play(kind: string, key: Art, point: Point, options: Play = {}) {
    if (!innerWidth || !innerHeight) return
    if (prominent.has(kind)) clear()
    stop(kind)
    if (running.size >= 4) {
      const oldest = Array.from(running.keys()).find(item => !prominent.has(item))
      if (!oldest) return
      stop(oldest)
    }
    const { ms, radius } = arts[key]
    const size = Math.min(options.radius ?? radius, innerWidth * .47, innerHeight * .47) * (full ? 1 : .78)
    // A keystroke or a single spark should not allocate a viewport-sized buffer.
    const local = size <= 165 && kind !== 'circle' && kind !== 'middle'
    const w = local ? Math.ceil(size * 3.9) : innerWidth
    const h = local ? w : innerHeight
    const c = responseCanvas(w, h, kind, full ? 1850000 : 960000, host)
    if (!c) return
    if (local) {
      c.canvas.style.left = point.x - w / 2 + 'px'
      c.canvas.style.top = point.y - h / 2 + 'px'
    }
    const center = local ? { x: w / 2, y: h / 2 } : point
    c.canvas.dataset.technique = key
    if (kind === 'circle') c.canvas.dataset.direction = key
    const run = { c, frame: 0 }
    const start = performance.now() + (options.delay ?? 0)
    running.set(kind, run)
    function render(now: number) {
      const t = (now - start) / ms
      if (key !== 'charge' && t >= 1) {
        stop(kind)
        return
      }
      if (t >= 0) {
        run.c.clearRect(0, 0, w, h)
        run.c.globalAlpha = full ? 1 : .82
        draw(run.c, key, center, size, t, options.angle)
      }
      run.frame = requestAnimationFrame(render)
    }
    render(performance.now())
  }

  function resize() {
    // A scrollbar can appear while the new document is entering.
    for (const kind of running.keys()) {
      if (!kind.startsWith('document-')) stop(kind)
    }
  }
  return { play, clear, stop, resize }
}
