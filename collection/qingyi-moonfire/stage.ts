import { responseCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { api, type Pen, type Point, type Rect } from './api'
import { arts, group, type Art } from './arts'
import { clamp, place, star, tau } from './jade'
import { ribbon } from './water'

type Cast = { angle?: number; radius?: number; power?: number; delay?: number }

export function render(c: Pen, art: Art, point: Point, radius: number, t: number, angle: number, power: number) {
  place(c, point.x, point.y, 0, radius / 220)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  if (art !== 'charge') c.globalAlpha *= Math.min(1, t * 15, (1 - t) * 4.5)
  arts[art].paint(c, t, angle, power)
  c.restore()
}

export function stage(host: HTMLElement) {
  const full = api.settings.level === 'full'
  const running = new Map<string, { pen: Pen; draw: (now: number) => void }>()
  let frame = 0
  let history: Sample[] = []

  function stop(key: string) {
    running.get(key)?.pen.canvas.remove()
    running.delete(key)
  }

  function tick() {
    const now = performance.now()
    for (const effect of running.values()) effect.draw(now)
    frame = running.size ? requestAnimationFrame(tick) : 0
  }

  function clear() {
    cancelAnimationFrame(frame)
    frame = 0
    history = []
    for (const key of running.keys()) stop(key)
  }

  function resize() {
    // The scrollbar can disappear between documents while the two transitions are in flight.
    for (const [key, { pen }] of running) {
      if (!key.startsWith('document-')) {
        stop(key)
        continue
      }
      const canvas = pen.canvas
      canvas.style.width = '100%'
      canvas.style.height = '100%'
      pen.setTransform(canvas.width / Math.max(1, innerWidth), 0, 0, canvas.height / Math.max(1, innerHeight), 0, 0)
    }
  }

  function layer(key: string, draw: (c: Pen, now: number) => void) {
    stop(key)
    if (running.size >= 5) {
      const oldest = running.keys().next().value
      if (oldest) stop(oldest)
    }
    const pen = responseCanvas(innerWidth, innerHeight, key, full ? 1850000 : 960000, host)
    if (!pen) return
    running.set(key, { pen, draw(now) {
      pen.clearRect(0, 0, innerWidth, innerHeight)
      draw(pen, now)
    } })
    if (!frame) frame = requestAnimationFrame(tick)
    return pen.canvas
  }

  function play(art: Art, point: Point, options: Cast = {}) {
    const key = group(art)
    if (['circle', 'middle', 'release', 'combo', 'scene'].includes(key)) clear()
    const started = performance.now() + (options.delay ?? 0)
    const recipe = arts[art]
    const scale = (options.radius ?? recipe.radius) * (full ? 1 : .78)
    const canvas = layer(key, (c, now) => {
      const radius = Math.min(scale, Math.min(innerWidth, innerHeight) * .6)
      const origin = key.startsWith('document-') ? { x: innerWidth / 2, y: innerHeight / 2 } : point
      const ms = now - started
      if (ms < 0) return
      if (art === 'charge') {
        render(c, art, point, radius, (ms / 1140) % 1, ms * .003, clamp(ms / 1140))
      } else if (ms < recipe.duration) {
        render(c, art, origin, radius, ms / recipe.duration, options.angle ?? 0, options.power ?? 1)
      } else stop(key)
    })
    if (canvas) {
      canvas.dataset.technique = art
      if (key === 'circle') canvas.dataset.direction = art
    }
  }

  function resetTrail() {
    history = []
    stop('stroke')
    stop('hover')
  }

  function trace(p: Sample, drag: boolean) {
    const key = drag ? 'stroke' : 'hover'
    if (!running.has(key)) {
      resetTrail()
      layer(key, (c, now) => {
        const age = now - (history.at(-1)?.time ?? 0)
        if (age >= 310 || !history.length) {
          resetTrail()
          return
        }
        history = history.filter(item => now - item.time < 310)
        ribbon(c, history, 1 - age / 310, drag)
      })
    }
    history.push(p)
    if (history.length > 34) history.shift()
  }

  function underline(rows: Rect[]) {
    stop('underline')
    if (!rows.length) return
    const start = performance.now()
    layer('underline', (c, now) => {
      const t = (now - start) / 970
      if (t > 1) {
        stop('underline')
        return
      }
      c.save()
      c.globalAlpha = Math.min(1, 3 * (1 - t))
      c.strokeStyle = '#0e97ae'
      c.lineWidth = 1.3
      for (const [x, y, w, h] of rows.slice(-48)) {
        if (w < 2) continue
        const end = x + w * clamp(t * 3)
        c.beginPath()
        c.moveTo(x, y + h)
        c.quadraticCurveTo(x + w / 2, y + h + Math.sin(t * tau) * 3, end, y + h)
        c.stroke()
        star(c, end, y + h, 6)
      }
      c.restore()
    })
  }
  return { play, stop, clear, resize, resetTrail, trace, underline }
}
