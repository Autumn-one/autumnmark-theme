import { responseCanvas } from '../canvas'
import type { Plugin } from './main'
import { duration, paint, type Cast, type Effect } from './effects'

type Channel = 'edge' | 'gesture' | 'trail' | 'wheel' | 'note' | 'flick'
interface Animation {
  kind: Effect
  pen: CanvasRenderingContext2D
  start: number
  cast: Cast
}

// A fast crossing is both a boundary transition and a flick. Keep the canvases independent.
function channel(kind: Effect): Channel {
  switch (kind) {
    case 'arrival':
    case 'departure': return 'edge'
    case 'type':
    case 'reward':
    case 'save':
    case 'selection': return 'note'
    case 'stroke':
    case 'hover':
    case 'dwell': return 'trail'
    case 'wheel':
    case 'flick': return kind
    default: return 'gesture'
  }
}

export function player(api: Plugin, pane: HTMLElement) {
  const full = api.settings.level === 'full'
  const active = new Map<Channel, Animation>()
  let frame = 0

  function stop(...keys: Channel[]) {
    for (const key of keys) {
      active.get(key)?.pen.canvas.remove()
      active.delete(key)
    }
    if (!active.size) {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }

  function draw(now: number) {
    frame = 0
    for (const [key, { kind, start, pen, cast }] of active) {
      const age = Math.max(0, now - start)
      if (age >= duration[kind] && kind !== 'charge') {
        stop(key)
        continue
      }
      pen.clearRect(0, 0, innerWidth, innerHeight)
      paint(pen, kind, cast, age, innerWidth, innerHeight, full ? 1 : 0.83)
    }
    if (active.size) frame = requestAnimationFrame(draw)
  }

  function play(kind: Effect, cast: Cast, cue?: string) {
    if (innerWidth < 1 || innerHeight < 1) return
    const key = channel(kind)
    const now = performance.now()
    const current = active.get(key)
    if (current?.kind === kind) {
      current.cast = cast
      if (key === 'wheel') {
        if (now - current.start > 470) current.start = now - 240
        return
      }
      current.start = now
    } else {
      stop(key)
      const pen = responseCanvas(innerWidth, innerHeight, kind, key === 'trail' ? 1_150_000 : 2_100_000, pane)
      if (!pen) return
      pen.canvas.style.opacity = full ? '1' : '0.83'
      active.set(key, { kind, cast, start: now, pen })
    }
    if (!frame) frame = requestAnimationFrame(draw)
    if (cue) api.send('cue', cue)
  }

  return {
    play, stop,
    gesture: () => active.get('gesture')?.kind,
    clear: () => stop(...active.keys())
  }
}
