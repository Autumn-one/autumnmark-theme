import { api, type Point, type Rect, size, surface } from './api'
import { clamp, fleck, glint, gold, halo, noise, rose, stroke } from './ink'
import { duration, paint, type Spell } from './spells'
import type { Sample } from '../../src/themeInteraction/pointerPath'

type CastOptions = {
  angle?: number
  cue?: string
  delay?: number
  direction?: 'clockwise' | 'counterclockwise'
}

export function stage() {
  const host = document.createElement('div')
  host.id = 'pane'
  document.body.append(host)
  const gentle = api.settings.level === 'gentle'
  const active = new Map<string, ReturnType<typeof surface>>()
  const trail = surface(host, 'fox-trail')
  const selection = surface(host, 'fox-selection')
  const samples: Sample[] = []
  let dragging = false
  let frame = 0

  function stop(kind: string) {
    active.get(kind)?.canvas.remove()
    active.delete(kind)
  }

  function cast(kind: string, spell: Spell, p: Point, radius: number, options: CastOptions = {}) {
    stop(kind)
    const oldest = active.keys().next().value
    if (active.size >= 4 && oldest) stop(oldest)
    const c = surface(host, 'theme-response')
    size(c)
    active.set(kind, c)
    const transition = kind.startsWith('document-')
    c.canvas.dataset.response = kind
    c.canvas.dataset.technique = spell
    if (options.direction) c.canvas.dataset.direction = options.direction
    const start = performance.now() + (options.delay ?? 0)
    if (options.cue) api.send('cue', options.cue)
    function draw(now: number) {
      if (!c.canvas.isConnected) return
      const t = (now - start) / duration[spell]
      if (t >= 1 && spell !== 'gather') {
        stop(kind)
        return
      }
      if (t >= 0) {
        c.clearRect(0, 0, innerWidth, innerHeight)
        c.globalAlpha = gentle ? .8 : 1
        const radiusLimit = Math.max(100, Math.min(innerWidth, innerHeight) * .47)
        const scale = Math.min(radius, radiusLimit) * (gentle ? .77 : 1)
        const x = transition ? innerWidth / 2 : p.x
        const y = transition ? innerHeight * .47 : p.y
        paint(c, spell, x, y, scale, clamp(t), options.angle)
      }
      if (t < 1) requestAnimationFrame(draw)
    }
    requestAnimationFrame(draw)
  }

  function drawTrail(now: number) {
    frame = 0
    const life = dragging ? 490 : 356
    while (samples.length && now - samples[0].time > life) samples.shift()
    trail.clearRect(0, 0, innerWidth, innerHeight)
    if (!samples.length) return
    trace(trail, samples, now, life, dragging, gentle)
    frame = requestAnimationFrame(drawTrail)
  }

  function follow(p: Sample, pressed: boolean) {
    samples.push(p)
    if (samples.length > 96) samples.shift()
    dragging = pressed
    if (!frame) frame = requestAnimationFrame(drawTrail)
  }

  function select(rows: Rect[]) {
    selection.clearRect(0, 0, innerWidth, innerHeight)
    underline(selection, rows)
  }

  function clearTrail() {
    cancelAnimationFrame(frame)
    frame = 0
    samples.length = 0
    trail.clearRect(0, 0, innerWidth, innerHeight)
  }

  function clear() {
    for (const key of active.keys()) stop(key)
    clearTrail()
    select([])
  }

  function fit() {
    // Opening the second tab can shrink the pane after the document transition starts.
    for (const [kind, c] of active) {
      if (kind.startsWith('document-')) size(c)
      else stop(kind)
    }
    clearTrail()
    size(trail)
    size(selection)
  }
  fit()
  addEventListener('resize', fit)
  return { stop, cast, clear, follow, select, clearTrail, switching: () => active.has('document-enter') || active.has('document-leave') }
}

export function trace(trail: CanvasRenderingContext2D, samples: Sample[], now: number, life: number, dragging: boolean, gentle = false) {
  const color = dragging ? '#9661cc' : rose
  trail.save()
  const head = samples[samples.length - 1]
  for (const [i, point] of samples.entries()) {
    const t = clamp((now - point.time) / life)
    const a = 1 - t
    const prev = samples[i - 1]
    trail.globalAlpha = a * (gentle ? .54 : .89)
    if (prev && Math.hypot(prev.x - point.x, prev.y - point.y) < 125) {
      const normal = Math.atan2(point.y - prev.y, point.x - prev.x) + Math.PI / 2
      for (let k = -1; k <= 1; k++) {
        const wave = k * 8 * Math.sin(t * 7)
        const dx = Math.cos(normal) * wave
        const dy = Math.sin(normal) * wave
        trail.beginPath()
        trail.moveTo(prev.x + dx, prev.y + dy)
        trail.lineTo(point.x + dx, point.y + dy)
        stroke(trail, k === 0 ? color : k === 1 ? gold : '#ed7bbc', a * (k === 0 ? 3 : 1.1))
      }
    }
    if (i % 3 === 0) {
      const n = noise(Math.floor(point.time))
      fleck(trail, point.x + t * (n - .5) * 58, point.y - t * (18 + 18 * n), a * (3 + n * 6), t * 5, n > .35 ? color : gold, n > .35)
    }
  }
  halo(trail, head.x, head.y, 13, color)
  glint(trail, head.x, head.y, 8)
  trail.restore()
}

export function underline(selection: CanvasRenderingContext2D, rows: Rect[]) {
  for (const [x, y, w, h] of rows) {
    if (w < 4 || !h) continue
    selection.beginPath()
    selection.moveTo(x, y + h)
    selection.quadraticCurveTo(x + w * .5, y + h + 1.5, x + w, y + h)
    stroke(selection, '#c06080b5', 1.2)
    fleck(selection, x + w, y + h, 4, 0, gold)
  }
}
