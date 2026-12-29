import { responseCanvas, type Point } from '../../src/themeInteraction/canvas'
import { api } from './api'
import { duration, paint, type Art } from './arts'

type Cast = { delay?: number; angle?: number; cue?: string }

export function stage(host: HTMLElement) {
  const playing = new Map<string, HTMLCanvasElement>()
  const strength = api.settings.level === 'full' ? 1 : 0.76

  function stop(key: string) {
    playing.get(key)?.remove()
    playing.delete(key)
  }
  function clear() {
    for (const key of playing.keys()) stop(key)
  }
  function cast(key: string, art: Art, p: Point, radius: number, options: Cast = {}) {
    stop(key)
    if (playing.size >= 6) {
      const oldest = Array.from(playing.keys()).find((k) => k !== 'charge')
      if (oldest) stop(oldest)
    }
    const r = Math.min(radius, Math.min(innerWidth, innerHeight) * 0.58) * strength
    const full = ['circle', 'middle', 'release', 'all'].includes(key)
    const w = full ? innerWidth : Math.ceil(r * 3)
    const h = full ? innerHeight : w
    const c = responseCanvas(w, h, key, 1900000, host)
    if (!c) return
    const el = c.canvas
    el.dataset.technique = art
    if (key === 'circle') el.dataset.direction = art === 'domain' ? 'clockwise' : 'counterclockwise'
    playing.set(key, el)
    const x = full ? p.x : w / 2,
      y = full ? p.y : h / 2
    el.style.left = p.x - x + 'px'
    el.style.top = p.y - y + 'px'
    c.translate(x, y)
    const start = performance.now() + (options.delay ?? 0)
    if (options.cue) api.send('cue', options.cue)
    function draw(now: number) {
      if (!el.isConnected || !c) return
      const elapsed = now - start
      if (art !== 'gather' && elapsed >= duration[art]) {
        stop(key)
        return
      }
      if (elapsed >= 0) {
        c.clearRect(-x, -y, w, h)
        paint(c, art, elapsed, r, options.angle)
      }
      requestAnimationFrame(draw)
    }
    requestAnimationFrame(draw)
  }

  return {
    cast,
    stop,
    clear,
    transitioning: () => playing.has('document-enter') || playing.has('document-leave')
  }
}
