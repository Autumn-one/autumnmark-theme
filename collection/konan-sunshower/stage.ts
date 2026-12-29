import { responseCanvas, type Point } from '../../src/themeInteraction/canvas'
import { durations, paint, type Effect, type Params } from './effects'
import { clamp, ramp } from './origami'

const wide = new Set<Effect>([
  'clockwise',
  'counterclockwise',
  'scene',
  'arrival',
  'departure',
  'milestone',
  'all',
  'focus'
])
const diameter: Partial<Record<Effect, number>> = {
  hover: 132,
  click: 350,
  dwell: 340,
  save: 440,
  task: 306,
  charge: 414,
  release: 870,
  wheel: 450,
  context: 624,
  middle: 640,
  combo: 605,
  flick: 830,
  heading: 810,
  double: 780
}

interface Playback {
  kind: Effect
  canvas: HTMLCanvasElement
  draw: (time: number) => void
}

export function stage(host: HTMLElement, full: boolean, gallery = false) {
  const tracks = new Set<Playback>()
  let frame = 0
  let paused = false

  function remove(item: Playback) {
    item.canvas.remove()
    tracks.delete(item)
  }

  function stop(...kinds: Effect[]) {
    for (const item of tracks) {
      if (!kinds.length || kinds.includes(item.kind)) remove(item)
    }
    if (!tracks.size) {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }

  function tick(now: number) {
    frame = 0
    for (const item of tracks) item.draw(now)
    if (tracks.size && !paused) frame = requestAnimationFrame(tick)
  }

  function play(kind: Effect, point: Point, params: Params = {}) {
    const big = wide.has(kind)
    const pointerTrail = kind === 'hover'
    const path = kind === 'stroke' || kind === 'selection'
    const { clientWidth: w, clientHeight: h } = host
    if (!w || !h) return
    if (gallery) stop()
    else if (!pointerTrail) stop(kind)
    if (big) stop('clockwise', 'counterclockwise', 'scene', 'milestone', 'dwell', 'flick')
    const idle = [...tracks].filter((item) => item.kind === 'hover')
    if (pointerTrail && idle.length >= 6) remove(idle[0])
    if (tracks.size >= 9) {
      const oldest = idle[0] ?? [...tracks][0]
      remove(oldest)
    }
    const fit = Math.min(1.3, w / 940, h / 600)
    const power = kind === 'release' ? 0.68 + (params.power ?? 1) * 0.32 : 1
    const zoom = gallery && pointerTrail ? 3 : 1
    const size = path ? 1 : (full ? 1 : 0.78) * power * zoom * (big || gallery ? fit : Math.min(1, w / 540))
    const radius = ((diameter[kind] ?? 1140) * size) / 2
    const left = big || path ? 0 : Math.max(0, Math.floor(point.x - radius))
    const top = big || path ? 0 : Math.max(0, Math.floor(point.y - radius))
    const width = big || path ? w : Math.min(w, Math.ceil(point.x + radius)) - left
    const height = big || path ? h : Math.min(h, Math.ceil(point.y + radius)) - top
    if (width < 1 || height < 1) return
    const pen = responseCanvas(width, height, kind, full ? 1_850_000 : 1_100_000, host)
    if (!pen) return
    const canvas = pen.canvas
    Object.assign(canvas.style, { position: 'absolute', maxHeight: 'none', left: left + 'px', top: top + 'px' })
    if (params.slot) canvas.dataset.slot = String(params.slot)
    if (kind === 'clockwise' || kind === 'counterclockwise')
      canvas.dataset.technique = kind === 'clockwise' ? 'wings' : 'ocean'
    const started = performance.now()
    const held = kind === 'charge' && !gallery
    const duration = gallery ? Math.max(1700, durations[kind]) : durations[kind]
    const track: Playback = {
      kind,
      canvas,
      draw(now) {
        const elapsed = Math.max(0, now - started)
        if (!gallery && !held && elapsed >= duration) {
          remove(track)
          return
        }
        // Hold a representative frame in the gallery until a replay or another choice.
        const holdAt = kind === 'charge' ? 1 : kind === 'release' ? 0.4 : 0.58
        const finished = gallery && elapsed >= duration
        const t = finished ? holdAt : clamp(elapsed / duration)
        if (finished) paused = true
        pen.clearRect(0, 0, width, height)
        pen.save()
        pen.translate(point.x - left, point.y - top)
        pen.scale(size, size)
        pen.lineJoin = 'round'
        pen.lineCap = 'round'
        pen.globalAlpha = finished ? 0.65 : (full ? 1 : 0.8) * (held ? 1 : 1 - ramp(t, 0.73, 1))
        paint(pen, kind, t, elapsed / 1000, params)
        pen.restore()
      }
    }
    paused = false
    tracks.add(track)
    if (!frame) frame = requestAnimationFrame(tick)
  }

  return { play, stop }
}
