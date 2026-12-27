import { responseCanvas, type Point } from '../canvas'
import { clamp, type Pen } from './ink'
import { draw, duration, type Stage, type Technique } from './techniques'

interface Cast {
  c: Pen
  kind: Technique
  stage: Stage
  start: number
}

export function stagePlayer(host: HTMLElement, full: boolean) {
  const live = new Map<Technique, Cast>()
  let pending = 0

  function stop(kind: Technique) {
    live.get(kind)?.c.canvas.remove()
    live.delete(kind)
  }

  function reset() {
    cancelAnimationFrame(pending)
    pending = 0
    for (const kind of live.keys()) stop(kind)
  }

  function paint(now: number) {
    pending = 0
    for (const [kind, { c, stage, start }] of live) {
      const elapsed = Math.max(0, now - start)
      const hold = kind === 'charge'
      const t = clamp(elapsed / duration[kind])
      if (t >= 1 && !hold) {
        stop(kind)
        continue
      }
      stage.clock = elapsed / 1000
      c.clearRect(0, 0, stage.width, stage.height)
      draw(c, kind, t, stage)
    }
    if (live.size) pending = requestAnimationFrame(paint)
  }

  function cast(kind: Technique, point: Point, props: Partial<Stage> = {}) {
    const width = innerWidth
    const height = innerHeight
    if (!width || !height) return
    const previous = live.get(kind)
    if (previous && (kind === 'arrival' || kind === 'departure')) return
    if (previous && kind === 'wheel') props.flow = (previous.stage.flow ?? 0) + (props.flow ?? 0)
    if (kind === 'circle' || kind === 'reverseCircle') {
      stop('flick')
      stop('hover')
      stop('stroke')
      stop('dwell')
      stop(kind === 'circle' ? 'reverseCircle' : 'circle')
    }
    // A pointer crossing and a fast flick can start on the same frame. Give each its own lifetime.
    if (!previous && live.size >= 6) {
      const oldest = live.keys().next().value
      if (oldest) stop(oldest)
    }
    const c = previous?.c ?? responseCanvas(width, height, kind, full ? 1550000 : 950000, host)
    if (!c) return
    const stage = { width, height, x: point.x, y: point.y, full, ...props }
    const lead = kind === 'hover' || kind === 'stroke' || kind === 'wheel' ? 64 : 0
    live.set(kind, { c, stage, kind, start: performance.now() - lead })
    if (!pending) pending = requestAnimationFrame(paint)
  }
  return { reset, stop, cast, has: (kind: Technique) => live.has(kind) }
}
