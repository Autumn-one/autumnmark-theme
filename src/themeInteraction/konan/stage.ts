import { responseCanvas } from '../canvas'
import type { Plugin } from './api'
import { duration, paint, type Cast, type Effect } from './effects'
import type { Pen } from './paper'

type Layer = 'edge' | 'path' | 'wheel' | 'flick' | 'note' | 'gesture'
// Scrolling and fast movement often arrive in the same frame as a document transition.
const layers: Partial<Record<Effect, Layer>> = {
  arrival: 'edge', departure: 'edge', hover: 'path', stroke: 'path', dwell: 'path',
  wheel: 'wheel', flick: 'flick', type: 'note', selection: 'note', reward: 'note', save: 'note'
}
interface Run {
  kind: Effect
  cast: Cast
  start: number
  pen: Pen
}

export function stage(api: Plugin, pane: HTMLElement) {
  const active = new Map<Layer, Run>()
  const full = api.settings.level === 'full'
  let frame = 0

  function stop(...keys: Layer[]) {
    for (const key of keys) {
      active.get(key)?.pen.canvas.remove()
      active.delete(key)
    }
    if (!active.size) {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }

  function tick(time: number) {
    frame = 0
    for (const [key, run] of active) {
      const age = Math.max(0, time - run.start)
      if (run.kind !== 'charge' && age >= duration[run.kind]) {
        stop(key)
        continue
      }
      run.pen.clearRect(0, 0, innerWidth, innerHeight)
      paint(run.pen, run.kind, run.cast, age, innerWidth, innerHeight, full ? 1 : 0.81)
    }
    if (active.size) frame = requestAnimationFrame(tick)
  }

  function play(kind: Effect, cast: Cast, cue?: string) {
    if (!innerWidth || !innerHeight) return
    const key = layers[kind] ?? 'gesture'
    const now = performance.now()
    const current = active.get(key)
    if (current?.kind === kind) {
      current.cast = cast
      if (key === 'wheel') {
        if (now - current.start > 540) current.start = now - 290
        return
      }
      current.start = now
    } else {
      stop(key)
      const budget = key === 'path' || key === 'note' ? 1_100_000 : 2_100_000
      const pen = responseCanvas(innerWidth, innerHeight, kind, budget, pane)
      if (!pen) return
      if (!full) pen.canvas.style.opacity = '0.8'
      active.set(key, { kind, cast, start: now, pen })
    }
    if (cue) api.send('cue', cue)
    if (!frame) frame = requestAnimationFrame(tick)
  }

  return {
    play, stop,
    current: () => active.get('gesture')?.kind,
    reset: () => stop(...active.keys())
  }
}
