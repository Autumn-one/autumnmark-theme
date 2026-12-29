import { responseCanvas, type Point } from '../../src/themeInteraction/canvas'
import { api } from './api'
import { paint, type Spell, duration } from './spells'

interface Cast {
  angle?: number
  delay?: number
  cue?: string
}

export function stage(host: HTMLElement) {
  const active = new Map<string, HTMLCanvasElement>()
  const strength = api.settings.level === 'full' ? 1 : .7
  function stop(kind: string) {
    active.get(kind)?.remove()
    active.delete(kind)
  }
  function clear() {
    for (const key of active.keys()) stop(key)
  }
  function cast(kind: string, spell: Spell, point: Point, radius: number, options: Cast = {}) {
    stop(kind)
    if (active.size >= 6) {
      const oldest = Array.from(active.keys()).find(key => key !== 'charge')
      if (oldest) stop(oldest)
    }
    const size = Math.min(radius, Math.min(innerWidth, innerHeight) * .53) * strength
    const side = Math.ceil(size * 2.75)
    const wide = spell === 'bestiary' || kind === 'middle' || kind === 'circle' || spell === 'dragon' || spell === 'tiger'
    const width = wide ? innerWidth : side
    const height = wide ? innerHeight : side
    const c = responseCanvas(width, height, kind, 1600000, host)
    if (!c) return
    const canvas = c.canvas
    active.set(kind, canvas)
    canvas.dataset.technique = spell
    if (kind === 'circle') canvas.dataset.direction = spell === 'bestiary' ? 'clockwise' : 'counterclockwise'
    if (!wide) {
      canvas.style.left = point.x - side / 2 + 'px'
      canvas.style.top = point.y - side / 2 + 'px'
    }
    const x = wide ? point.x : side / 2
    const y = wide ? point.y : side / 2
    c.translate(x, y)
    const start = performance.now() + (options.delay ?? 0)
    if (options.cue) api.send('cue', options.cue)
    const frame = (now: number) => {
      if (!canvas.isConnected) return
      const elapsed = now - start
      if (elapsed >= duration[spell] && spell !== 'gather') {
        stop(kind)
        return
      }
      if (elapsed < 0) {
        requestAnimationFrame(frame)
        return
      }
      c.clearRect(-x, -y, width, height)
      paint(c, spell, elapsed, size, options.angle)
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }

  return { clear, stop, cast, transitioning: () => active.has('document-leave') || active.has('document-enter') }
}
