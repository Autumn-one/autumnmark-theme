import type { Point } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { api, size, surface, type Pen } from './api'
import { clamp } from './art'
import { effects, paint, trailPoint, type Kind, type Pose } from './effects'

type Layer = 'action' | 'boundary' | 'wake' | 'text' | 'reward'
interface Shot extends Point, Pose {
  kind: Kind
  start: number
  scale: number
}
interface Mark extends Sample {
  kind: 'hover' | 'stroke'
  angle: number
  index: number
}

export function stage() {
  const pen = surface(document.body)
  const canvas = pen.canvas
  canvas.id = 'pane'
  canvas.className = 'theme-response'
  const full = api.settings.level === 'full'
  // A flick on the way in and a scroll over text must not interrupt the boundary animation.
  let edge: Pen | undefined
  const shots = new Map<Layer, Shot>()
  const trail: Mark[] = []
  let frame = 0
  let index = 0

  function resize() {
    size(pen, innerWidth, innerHeight)
    if (edge) size(edge, innerWidth, innerHeight)
  }
  resize()
  addEventListener('resize', resize)

  function draw(now: number) {
    frame = 0
    pen.clearRect(0, 0, innerWidth, innerHeight)
    while (trail.length && now - trail[0].time > 445) trail.shift()
    pen.globalAlpha = full ? 1 : .72
    for (const mark of trail) {
      trailPoint(pen, mark.kind, mark.x, mark.y, mark.angle, (now - mark.time) / 445, mark.index)
    }
    const visible: Kind[] = []
    if (trail.length) visible.push(trail[trail.length - 1].kind)
    for (const [layer, shot] of shots) {
      const elapsed = now - shot.start
      if (elapsed < 0) continue
      const t = clamp(elapsed / effects[shot.kind][0])
      if (shot.kind !== 'charge' && t >= 1) {
        shots.delete(layer)
        continue
      }
      const target = layer === 'boundary' && edge ? edge : pen
      if (target === pen) visible.push(shot.kind)
      else target.clearRect(0, 0, innerWidth, innerHeight)
      target.save()
      target.translate(shot.x, shot.y)
      target.scale(shot.scale, shot.scale)
      paint(target, shot.kind, t, { ...shot, time: elapsed / 1000 })
      target.restore()
    }
    if (edge && !shots.has('boundary')) {
      edge.canvas.remove()
      edge = undefined
    }
    const names = visible.join(' ')
    if (names !== canvas.dataset.effects) {
      canvas.dataset.effects = names
      canvas.dataset.response = visible.at(-1) ?? ''
    }
    if (shots.size || trail.length) frame = requestAnimationFrame(draw)
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function play(kind: Kind, point: Point, pose: Pose = {}, scale = 1, layer: Layer = 'action', delay = 0) {
    const fit = Math.min(1.32, innerWidth / 500, innerHeight / 436)
    const factor = layer === 'text' ? 1 : Math.max(.36, fit) * (full ? 1 : .76)
    if (layer === 'boundary') {
      if (!edge) {
        edge = surface(document.body)
        size(edge, innerWidth, innerHeight)
      }
      edge.globalAlpha = full ? 1 : .72
      edge.canvas.dataset.response = kind
      edge.canvas.dataset.effects = kind
    }
    shots.delete(layer)
    shots.set(layer, { ...pose, kind, x: point.x, y: point.y, start: performance.now() + delay, scale: scale * factor })
    schedule()
  }
  function trace(point: Sample, kind: Mark['kind']) {
    const previous = trail.at(-1)
    const dx = previous ? point.x - previous.x : 0
    const dy = previous ? point.y - previous.y : 0
    const length = Math.hypot(dx, dy)
    if (previous && length < 4 && point.time - previous.time < 60) return
    const count = previous && previous.kind === kind ? Math.min(10, Math.max(1, Math.round(length / 8))) : 1
    for (let i = 1; i <= count; i++) {
      trail.push({
        x: point.x - (1 - i / count) * dx, y: point.y - (1 - i / count) * dy,
        time: point.time, index: index++, angle: Math.atan2(dy, dx), kind
      })
    }
    if (trail.length > 80) trail.splice(0, trail.length - 80)
    schedule()
  }
  function stop(kind: Kind) {
    for (const [layer, shot] of shots) {
      if (shot.kind === kind) shots.delete(layer)
    }
  }
  function clear() {
    shots.clear()
    edge?.canvas.remove()
    edge = undefined
    trail.length = 0
    cancelAnimationFrame(frame)
    frame = 0
    pen.clearRect(0, 0, innerWidth, innerHeight)
    canvas.dataset.effects = ''
    canvas.dataset.response = ''
  }
  return { play, trace, stop, clear, action: () => shots.get('action')?.kind }
}
