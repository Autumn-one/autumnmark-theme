import { api, drawingSurface, resize, type Cue } from './api'
import { arts, cueFor, type Kind } from './arts'
import { paint, type Cast } from './paint'

interface Playing {
  pen: CanvasRenderingContext2D
  start: number
  cast: Cast
}

// Keep independent layers for overlapping gestures, but cap the total backing-store size on large screens.
export function stage() {
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  const playing = new Map<Kind, Playing>()
  const gentle = api.settings.level === 'gentle'
  const budget = gentle ? 850000 : 1600000
  let frame = 0
  let width = innerWidth
  let height = innerHeight

  function stop(...keys: Kind[]) {
    for (const key of keys) {
      playing.get(key)?.pen.canvas.remove()
      playing.delete(key)
    }
    if (!playing.size) {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }

  function clear() {
    stop(...playing.keys())
  }

  // A tab switch can change both the tab strip and scrollbar after the transition has begun.
  function refit() {
    for (const [kind, { pen, cast }] of playing) {
      if (kind !== 'arrival' && kind !== 'departure') {
        stop(kind)
        continue
      }
      cast.x *= innerWidth / Math.max(1, width)
      cast.y *= innerHeight / Math.max(1, height)
      resize(pen, innerWidth, innerHeight, budget)
    }
    width = innerWidth
    height = innerHeight
  }

  function tick(now: number) {
    frame = 0
    let moving = false
    for (const [kind, item] of playing) {
      const { pen, start, cast } = item
      const t = Math.max(0, now - start) / arts[kind].ms
      if (t >= 1 && kind !== 'charge') {
        stop(kind)
        continue
      }
      if (t < 1) moving = true
      pen.clearRect(0, 0, innerWidth, innerHeight)
      const scale = Math.max(.48, Math.min(innerWidth / 650, innerHeight / 550, 1.25)) * (gentle ? .77 : 1)
      paint(pen, kind, Math.min(1, t), cast, scale, gentle)
    }
    if (moving) frame = requestAnimationFrame(tick)
  }

  function play(kind: Kind, cast: Cast, cue: Cue | undefined = cueFor(kind)) {
    let pen = playing.get(kind)?.pen
    if (!pen) {
      if (playing.size >= 4) {
        const oldest = [...playing.keys()].find(key => key !== 'charge')
        if (oldest) stop(oldest)
      }
      pen = drawingSurface(pane, 'theme-response')
      pen.canvas.dataset.response = kind
      resize(pen, innerWidth, innerHeight, budget)
    }
    playing.delete(kind)
    playing.set(kind, { pen, start: performance.now(), cast })
    if (cue) api.send('cue', cue)
    if (!frame) frame = requestAnimationFrame(tick)
  }

  return { play, clear, stop, refit }
}
