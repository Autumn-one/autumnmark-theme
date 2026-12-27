import { responseCanvas, type Point } from '../canvas'
import type { Sample } from '../pointerPath'
import { durations, paint, type Move } from './effects'
import { clamp, gem, glint, gold, rose, type Pen } from './jewels'

interface Burst {
  kind: string
  move: Move
  at: Point
  scale?: number
  angle?: number
  power?: number
}

const extent: Record<Move, number> = {
  kiss: 125, kick: 256, charge: 180, mellow: 450, haki: 562, volley: 575, fracture: 516,
  arrival: 330, departure: 315, wheel: 253, flick: 170, dwell: 42, bloom: 159, sparkle: 48
}

export function stage(host: HTMLElement, full: boolean) {
  const active = new Map<string, () => void>()
  const path: Sample[] = []
  let trail: Pen | undefined
  let frame = 0
  let dragging = false

  function stop(kind: string) {
    active.get(kind)?.()
    active.delete(kind)
  }

  function play({ kind, move, at, scale = 1, angle = 0, power }: Burst) {
    stop(kind)
    const factor = scale * (full ? 1 : 0.72)
    const radius = Math.ceil(extent[move] * factor)
    const x = Math.max(0, at.x - radius)
    const y = Math.max(0, at.y - radius)
    const w = Math.min(innerWidth, at.x + radius) - x
    const h = Math.min(innerHeight, at.y + radius) - y
    if (w < 1 || h < 1) return
    const pen = responseCanvas(w, h, kind, 1600000, host)
    if (!pen) return
    const canvas = pen.canvas
    canvas.dataset.move = move
    canvas.dataset.design = 'boa-hancock'
    canvas.style.transform = 'translate(' + x + 'px,' + y + 'px)'
    const start = performance.now()
    let ticket = 0
    function draw(c: Pen, now: number) {
      const ms = Math.max(0, now - start)
      if (ms >= durations[move]) {
        stop(kind)
        return
      }
      c.clearRect(0, 0, w, h)
      c.save()
      c.translate(at.x - x, at.y - y)
      c.scale(factor, factor)
      paint(c, move, ms, power, angle)
      c.restore()
      ticket = requestAnimationFrame(t => draw(c, t))
    }
    active.set(kind, () => {
      cancelAnimationFrame(ticket)
      canvas.remove()
    })
    draw(pen, start)
  }

  function clearTrail() {
    cancelAnimationFrame(frame)
    frame = 0
    path.length = 0
    trail?.canvas.remove()
    trail = undefined
  }

  function ribbon(now: number) {
    const c = trail
    if (!c) return
    const lifetime = dragging ? 490 : 315
    while (path.length && now - path[0].time > lifetime) path.shift()
    if (!path.length) {
      clearTrail()
      return
    }
    c.clearRect(0, 0, innerWidth, innerHeight)
    c.lineCap = 'round'
    for (let i = 0; i < path.length; i++) {
      const point = path[i]
      const alpha = clamp(1 - (now - point.time) / lifetime)
      const prev = path[i - 1]
      c.globalAlpha = alpha
      if (prev && point.time - prev.time < 90) {
        c.beginPath()
        c.moveTo(prev.x, prev.y)
        c.lineTo(point.x, point.y)
        c.lineWidth = (dragging ? 7 : 4) * alpha
        c.strokeStyle = rose + '62'
        c.stroke()
        c.lineWidth = 1.1
        c.strokeStyle = '#ffe3b8cd'
        c.stroke()
      }
      if (i % 5 === 0) {
        c.save()
        c.translate(point.x, point.y - (1 - alpha) * 23)
        c.rotate(1 - alpha)
        gem(c, (dragging ? 8 : 5) * alpha)
        c.restore()
      } else glint(c, point.x, point.y + 10 * (1 - alpha), 6 * alpha, gold)
    }
    frame = requestAnimationFrame(ribbon)
  }

  function trace(point: Sample, pressed: boolean) {
    if (dragging !== pressed) clearTrail()
    dragging = pressed
    if (!trail) trail = responseCanvas(innerWidth, innerHeight, pressed ? 'stroke' : 'hover', 1400000, host)
    if (!trail) return
    path.push(point)
    if (path.length > 54) path.shift()
    if (!frame) frame = requestAnimationFrame(ribbon)
  }

  function clear() {
    clearTrail()
    for (const kind of active.keys()) stop(kind)
  }

  return { play, stop, clear, trace, clearTrail, has: (kind: string) => active.has(kind) }
}
