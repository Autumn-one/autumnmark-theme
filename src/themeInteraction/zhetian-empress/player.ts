import { responseCanvas } from '../canvas'
import { createPainter } from './effects'
import { duration, type Cast, type Cue, type Effect, type Plugin } from './host'

type Channel = 'arrival' | 'departure' | 'trail' | 'wheel' | 'flick' | 'writing' | 'spell'
const channels: Partial<Record<Effect, Channel>> = {
  arrival: 'arrival', departure: 'departure', hover: 'trail', stroke: 'trail', dwell: 'trail',
  wheel: 'wheel', flick: 'flick', type: 'writing', selection: 'writing', save: 'writing', reward: 'writing'
}

interface Frame {
  pen: CanvasRenderingContext2D
  start: number
  kind: Effect
  cast: Cast
}

// Scrolling and fast pointer crossings can produce several kinds of events in one frame.
export function player(api: Plugin, host: HTMLElement) {
  const active = new Map<Channel, Frame>()
  const paint = createPainter(api)
  const full = api.settings.level === 'full'
  let raf = 0

  function stop(...keys: Channel[]) {
    for (const key of keys) {
      active.get(key)?.pen.canvas.remove()
      active.delete(key)
    }
    if (!active.size) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }

  function render(now: number) {
    raf = 0
    for (const [key, { pen, start, kind, cast }] of active) {
      const age = Math.max(0, now - start)
      if (age >= duration[kind] && kind !== 'charge') {
        stop(key)
        continue
      }
      pen.clearRect(0, 0, innerWidth, innerHeight)
      paint(pen, kind, cast, age, innerWidth, innerHeight, full)
    }
    if (active.size) raf = requestAnimationFrame(render)
  }

  function play(kind: Effect, cast: Cast, cue?: Cue) {
    if (!innerWidth || !innerHeight) return
    const key = channels[kind] ?? 'spell'
    const current = active.get(key)
    const now = performance.now()
    if (current?.kind === kind) {
      current.cast = cast
      if (kind === 'wheel') {
        if (now - current.start > 610) current.start = now - 370
        return
      }
      current.start = now
    } else {
      stop(key)
      const pen = responseCanvas(innerWidth, innerHeight, kind, key === 'trail' ? 1_100_000 : 2_000_000, host)
      if (!pen) return
      pen.canvas.style.opacity = full ? '1' : '0.79'
      active.set(key, { pen, kind, start: now, cast })
    }
    if (!raf) raf = requestAnimationFrame(render)
    if (cue) api.send('cue', cue)
  }

  return {
    play, stop,
    current: () => active.get('spell')?.kind,
    clear: () => stop(...active.keys())
  }
}
