import { responseCanvas } from '../canvas'
import { draw, durations, type Cast, type Effect } from './techniques'

interface Animation {
  cast: Cast
  start: number
  pen: CanvasRenderingContext2D
}

// Independent lifetimes let a fast crossing play both the boundary seal and the sword stroke.
export function stage(host: HTMLElement, full: boolean) {
  const active = new Map<Effect, Animation>()
  let frame = 0

  function stop(kind: Effect) {
    active.get(kind)?.pen.canvas.remove()
    active.delete(kind)
  }

  function clear() {
    cancelAnimationFrame(frame)
    frame = 0
    for (const kind of active.keys()) stop(kind)
  }

  function tick(now: number) {
    frame = 0
    for (const [kind, { cast, start, pen }] of active) {
      const elapsed = Math.max(0, now - start)
      if (kind !== 'charge' && elapsed >= durations[kind]) {
        stop(kind)
        continue
      }
      const w = host.clientWidth
      const h = host.clientHeight
      pen.clearRect(0, 0, w, h)
      draw(pen, cast, elapsed, w, h, full)
    }
    if (active.size) frame = requestAnimationFrame(tick)
  }

  function play(cast: Cast) {
    const { kind } = cast
    const w = host.clientWidth
    const h = host.clientHeight
    if (!w || !h) return
    const pen = active.get(kind)?.pen ?? responseCanvas(w, h, kind, full ? 1440000 : 920000, host)
    if (!pen) return
    pen.canvas.style.position = 'absolute'
    if (kind === 'circle') pen.canvas.dataset.technique = cast.spin === -1 ? 'kagutsuchi' : 'indra'
    active.set(kind, { pen, cast, start: performance.now() })
    if (!frame) frame = requestAnimationFrame(tick)
  }

  window.addEventListener('resize', clear)
  return { play, stop, clear, playing: (kind: Effect) => active.has(kind) }
}
