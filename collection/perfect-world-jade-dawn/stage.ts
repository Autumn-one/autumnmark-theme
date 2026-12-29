import { responseCanvas } from '../../src/themeInteraction/canvas'
import { api, fit, type Point } from './api'
import { duration, paint, type Art } from './arts'
import { clamp } from './brush'

export function stage(host: HTMLElement) {
  const active = new Map<string, () => void>()

  function stop(kind: string) {
    active.get(kind)?.()
  }

  function clear() {
    for (const dispose of [...active.values()]) dispose()
  }

  function cast(kind: string, art: Art, point: Point, radius: number, cue?: string, angle = 0, delay = 0) {
    stop(kind)
    // Keep a held seed alive when a wheel burst or a chapter change has filled the other layers.
    if (active.size >= 5) {
      const first = [...active.keys()].find(key => key !== 'charge')
      if (first) stop(first)
    }
    const c = responseCanvas(innerWidth, innerHeight, kind, 1490000, host)
    if (!c) return
    const canvas = c.canvas
    canvas.dataset.technique = art
    if (kind === 'circle') canvas.dataset.direction = art === 'worlds' ? 'clockwise' : 'counterclockwise'
    c.lineCap = c.lineJoin = 'round'
    const documentChange = kind === 'document-leave' || kind === 'document-enter'
    let width = innerWidth
    let height = innerHeight
    const strength = api.settings.level === 'gentle' ? .76 : 1
    const start = performance.now() + delay
    let frame = 0
    let timer = 0
    function dispose() {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      canvas.remove()
      active.delete(kind)
    }
    function draw(now: number) {
      const age = Math.max(0, now - start)
      const progress = clamp(age / duration[art])
      if (progress >= 1 && art !== 'seed') {
        dispose()
        return
      }
      if (!c) return
      // Opening the second tab changes both the tab bar height and the scrollbar during the transition.
      if (width !== innerWidth || height !== innerHeight) {
        width = innerWidth
        height = innerHeight
        canvas.style.width = width + 'px'
        canvas.style.height = height + 'px'
        fit(c)
      }
      const size = Math.min(radius, Math.min(width, height) * .46) * strength
      c.clearRect(0, 0, width, height)
      c.save()
      if (documentChange) c.translate(width / 2, height * .46)
      else c.translate(point.x, point.y)
      paint(c, art, progress, size, angle, age / 1000)
      c.restore()
      frame = requestAnimationFrame(draw)
    }
    function begin() {
      if (cue) api.send('cue', cue)
      frame = requestAnimationFrame(draw)
    }
    active.set(kind, dispose)
    if (delay) timer = window.setTimeout(begin, delay)
    else begin()
  }

  return { cast, stop, clear }
}
