import { responseCanvas } from '../canvas'
import { moves, type Layer, type Move, type Origin, type Plugin } from './api'
import { paint } from './effects'

interface Run {
  move: Move
  origin: Origin
  start: number
  pen: CanvasRenderingContext2D
}

export function stage(api: Plugin, pane: HTMLElement) {
  const runs = new Map<Layer, Run>()
  let frame = 0
  const full = api.settings.level === 'full'

  function stop(layer: Layer) {
    runs.get(layer)?.pen.canvas.remove()
    runs.delete(layer)
    if (!runs.size) {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }

  function render(now: number) {
    frame = 0
    for (const [layer, { move, pen, origin, start }] of runs) {
      const age = Math.max(0, now - start)
      if (age >= moves[move][0] && move !== 'charge') {
        stop(layer)
        continue
      }
      pen.clearRect(0, 0, innerWidth, innerHeight)
      paint(pen, move, origin, age, innerWidth, innerHeight, full ? 1 : 0.8)
    }
    if (runs.size) frame = requestAnimationFrame(render)
  }

  function play(move: Move, origin: Origin, cue?: string) {
    if (!innerWidth || !innerHeight) return
    const layer = moves[move][1]
    const now = performance.now()
    const last = runs.get(layer)
    if (last?.move === move) {
      const sustained = move === 'wheel' && origin.strength === last.origin.strength
      last.origin = origin
      if (sustained && now - last.start < 700) return
      last.start = sustained ? now - 240 : now
    } else {
      stop(layer)
      const budget = layer === 'spell' || layer === 'edge' ? 2_100_000 : 1_100_000
      const pen = responseCanvas(innerWidth, innerHeight, move, budget, pane)
      if (!pen) return
      runs.set(layer, { move, origin, start: now, pen })
    }
    if (cue) api.send('cue', cue)
    if (!frame) frame = requestAnimationFrame(render)
  }

  function reset() {
    for (const layer of runs.keys()) stop(layer)
  }

  return { play, stop, reset, current: () => runs.get('spell')?.move }
}
