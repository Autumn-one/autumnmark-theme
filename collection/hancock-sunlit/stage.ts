import type { Point } from '../../src/themeInteraction/canvas'
import { distance, type Sample } from '../../src/themeInteraction/pointerPath'
import { api, resize, surface } from './api'
import { clamp } from './art'
import { effects, paint, trailMark, type Kind, type Pose, type Trail } from './effects'

interface Shot extends Pose, Point {
  kind: Kind
  start: number
  scale: number
}

interface Mark extends Sample {
  kind: Trail
  index: number
  angle: number
}

type Lane = 'boundary' | 'arrival' | 'gesture' | 'wheel' | 'text' | 'reward'

export function stage() {
  const c = surface()
  const { canvas } = c
  canvas.className = 'theme-response'
  canvas.id = 'pane'
  resize(c)
  const full = api.settings.level === 'full'
  const shots = new Map<Lane, Shot>()
  const trail: Mark[] = []
  let tide: typeof c | undefined
  let frame = 0
  let serial = 0
  addEventListener('resize', () => {
    resize(c)
    if (tide) resize(tide)
  })

  function draw(now: number) {
    frame = 0
    c.clearRect(0, 0, innerWidth, innerHeight)
    const visible: Kind[] = []
    const crossings: Kind[] = []
    tide?.clearRect(0, 0, innerWidth, innerHeight)
    while (trail.length && now - trail[0].time > 415) trail.shift()
    c.globalAlpha = full ? 1 : .77
    for (const mark of trail) {
      c.save()
      c.translate(mark.x, mark.y)
      trailMark(c, mark.kind, mark.index, (now - mark.time) / 415, mark.angle)
      c.restore()
    }
    if (trail.length) visible.push(trail[trail.length - 1].kind)
    for (const [lane, shot] of shots) {
      const time = now - shot.start
      if (time < 0) continue
      const t = clamp(time / effects[shot.kind][0])
      if (t === 1 && shot.kind !== 'charge') {
        shots.delete(lane)
        continue
      }
      const crossing = lane === 'boundary' || lane === 'arrival'
      const target = crossing && tide ? tide : c
      target.save()
      target.globalAlpha = c.globalAlpha
      target.translate(shot.x, shot.y)
      target.scale(shot.scale, shot.scale)
      paint(target, shot.kind, t, { ...shot, time: time / 1000 })
      target.restore()
      if (crossing) crossings.push(shot.kind)
      else visible.push(shot.kind)
    }
    if (tide) {
      if (!shots.has('boundary') && !shots.has('arrival')) {
        tide.canvas.remove()
        tide = undefined
      } else {
        tide.canvas.dataset.effects = crossings.join(' ')
        tide.canvas.dataset.response = crossings.at(-1) ?? ''
      }
    }
    const names = visible.join(' ')
    if (canvas.dataset.effects !== names) {
      canvas.dataset.effects = names
      const response = visible.at(-1) ?? ''
      const circle = response === 'clockwise' || response === 'counterclockwise'
      canvas.dataset.response = circle ? 'circle' : response
      canvas.dataset.direction = circle ? response : ''
    }
    if (shots.size || trail.length) schedule()
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw)
  }

  function play(kind: Kind, point: Point, pose: Pose = {}, scale = 1, lane: Lane = 'gesture', delay = 0) {
    const fit = Math.min(1.38, innerHeight / 450, innerWidth / 480)
    const factor = lane === 'text' ? 1 : Math.max(.34, fit) * (full ? 1 : .77)
    const crossing = lane === 'boundary' || lane === 'arrival'
    if (crossing && !tide) {
      tide = surface()
      resize(tide)
    }
    const span = crossing ? innerWidth / factor : pose.span
    shots.delete(lane)
    shots.set(lane, { kind, x: point.x, y: point.y, start: performance.now() + delay,
      ...pose, span, scale: scale * factor })
    schedule()
  }

  function trace(point: Sample, kind: Trail) {
    const last = trail.at(-1)
    const previous = last && last.kind === kind && point.time - last.time < 110 ? last : point
    const length = distance(previous, point)
    if (last === previous && length < 4) return
    const steps = Math.max(1, Math.min(12, Math.ceil(length / 7)))
    const dx = point.x - previous.x
    const dy = point.y - previous.y
    for (let i = 1; i <= steps; i++) {
      trail.push({ x: previous.x + dx * i / steps, y: previous.y + dy * i / steps, time: point.time,
        angle: Math.atan2(dy, dx), kind, index: serial++ })
    }
    if (trail.length > 72) trail.splice(0, trail.length - 72)
    schedule()
  }

  function stop(kind: Kind) {
    for (const [lane, shot] of shots) {
      if (shot.kind === kind) shots.delete(lane)
    }
  }
  function clear() {
    shots.clear()
    trail.length = 0
    cancelAnimationFrame(frame)
    draw(performance.now())
  }
  return { play, trace, clear, stop, action: () => shots.get('gesture')?.kind }
}
