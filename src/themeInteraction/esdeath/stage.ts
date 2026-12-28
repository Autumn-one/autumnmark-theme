import { responseCanvas } from '../canvas'
import { techniques, type Layer, type Effect, type Cast, type Plugin } from './api'
import { frozen, paint } from './effects'
import type { Pen } from './ice'

interface Animation {
  effect: Effect
  cast: Cast
  start: number
  c: Pen
  frozen?: boolean
}

export function stage(api: Plugin, pane: HTMLElement) {
  // Edge and wheel animations must survive pointer motion and selection updates.
  const layers = new Map<Layer, Animation>()
  const full = api.settings.level === 'full'
  let frame = 0

  function stop(layer: Layer) {
    layers.get(layer)?.c.canvas.remove()
    layers.delete(layer)
    if (!layers.size) {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }

  function tick(now: number) {
    frame = 0
    for (const [layer, run] of layers) {
      const { effect, c, cast, start } = run
      const age = Math.max(0, now - start)
      if (effect !== 'charge' && age >= techniques[effect][0]) {
        stop(layer)
        continue
      }
      const hold = frozen(effect, age)
      if (hold && run.frozen) continue
      run.frozen = hold
      c.clearRect(0, 0, innerWidth, innerHeight)
      paint(c, effect, cast, age, innerWidth, innerHeight, full ? 1 : 0.82)
    }
    if (layers.size) frame = requestAnimationFrame(tick)
  }

  function play(effect: Effect, cast: Cast, sound?: string) {
    if (!innerWidth || !innerHeight) return
    if (effect === 'circle') {
      stop('trail')
      stop('dash')
    }
    const layer = techniques[effect][1]
    const running = layers.get(layer)
    const now = performance.now()
    if (running?.effect === effect) {
      running.cast = cast
      running.frozen = false
      if (effect === 'wheel') {
        if (now - running.start > 610) running.start = now - 260
        return
      }
      running.start = now
    } else {
      stop(layer)
      const budget = layer === 'trail' || layer === 'ink' ? 1_050_000 : 2_100_000
      const c = responseCanvas(innerWidth, innerHeight, effect, budget, pane)
      if (!c) return
      if (!full) c.canvas.style.opacity = '0.81'
      layers.set(layer, { effect, cast, start: now, c })
    }
    if (sound) api.send('cue', sound)
    if (!frame) frame = requestAnimationFrame(tick)
  }

  function reset() {
    for (const key of layers.keys()) stop(key)
  }

  return { play, reset, stop, current: () => layers.get('cast')?.effect }
}
