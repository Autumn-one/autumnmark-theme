import { responseCanvas, type Point } from '../canvas'
import { distance, type Sample } from '../pointerPath'
import { butterfly, clamp, glow, gold, lilac, pearl, star, type Pen } from './brush'
import { effects, paint, type Cast, type Effect } from './effects'

interface Layer {
  pen: Pen
  begin: number
  draw: (t: number) => void
}

export function stage(full: boolean) {
  const layers = new Map<Effect, Layer>()
  let raf = 0
  const samples: Sample[] = []
  let trail: Pen | undefined

  function stop(kind: Effect) {
    layers.get(kind)?.pen.canvas.remove()
    layers.delete(kind)
  }

  function stopTrail() {
    samples.length = 0
    trail?.canvas.remove()
    trail = undefined
  }

  function reset() {
    for (const kind of layers.keys()) stop(kind)
    stopTrail()
    cancelAnimationFrame(raf)
    raf = 0
  }

  function drawTrail(c: Pen, now: number) {
    while (samples.length && now - samples[0].time > 440) samples.shift()
    if (samples.length < 2 && (!samples.length || now - samples[0].time > 80)) {
      stopTrail()
      return
    }
    c.clearRect(0, 0, innerWidth, innerHeight)
    const last = samples[samples.length - 1]
    const previous = samples.at(-2) ?? last
    const angle = Math.atan2(last.y - previous.y, last.x - previous.x)
    c.save()
    c.lineCap = 'round'
    c.globalCompositeOperation = 'lighter'
    for (let i = 1; i < samples.length; i++) {
      const a = samples[i - 1]
      const b = samples[i]
      const fade = 1 - (now - a.time) / 440
      const d = Math.max(1, distance(a, b))
      const x = (b.x - a.x) / d
      const y = (b.y - a.y) / d
      c.globalAlpha = fade * 0.74
      for (const side of [-1, 1]) {
        const offset = (time: number) => side * Math.sin(time / 63) * (2 + 8 * (1 - fade))
        c.beginPath()
        c.moveTo(a.x - y * offset(a.time), a.y + x * offset(a.time))
        c.lineTo(b.x - y * offset(b.time), b.y + x * offset(b.time))
        c.strokeStyle = side === 1 ? gold : lilac
        c.lineWidth = fade * (side === 1 ? 1.2 : 3)
        c.stroke()
      }
      if (Math.floor(b.time / 36) !== Math.floor(a.time / 36)) {
        star(c, b.x, b.y - (1 - fade) * 21, 5.4 * fade, pearl, b.time)
      }
    }
    c.globalAlpha = clamp(1 - (now - last.time) / 370)
    const wing = samples[Math.floor(samples.length * 0.66)]
    butterfly(c, wing.x, wing.y - 9, full ? 13 : 9, now / 58, angle + Math.PI / 2)
    glow(c, last.x, last.y, 9, lilac, 0.52)
    c.restore()
  }

  function frame(now: number) {
    raf = 0
    if (trail) drawTrail(trail, now)
    for (const [kind, layer] of layers) {
      const t = Math.max(0, now - layer.begin) / effects[kind][0]
      if (t >= 1 && kind !== 'charge') stop(kind)
      else layer.draw(t)
    }
    if (layers.size || trail) raf = requestAnimationFrame(frame)
  }

  function start() {
    if (!raf) raf = requestAnimationFrame(frame)
  }

  function move(point: Sample) {
    if (!trail) trail = responseCanvas(innerWidth, innerHeight, 'hover', 1500000)
    if (!trail) return
    if (samples.length >= 54) samples.shift()
    samples.push(point)
    start()
  }

  function play(cast: Cast, at: Point, size?: number) {
    const { kind } = cast
    stop(kind)
    if (layers.size >= 5) {
      const oldest = Array.from(layers.keys()).find(key => key !== 'arrival' && key !== 'charge')
      if (oldest) stop(oldest)
    }
    const radius = Math.min(size ?? effects[kind][1], Math.max(72, Math.min(innerWidth, innerHeight) * 0.52)) *
      (full ? 1 : 0.78)
    const pen = responseCanvas(radius * 2, radius * 2, kind, 1130000)
    if (!pen) return
    pen.canvas.style.left = at.x - radius + 'px'
    pen.canvas.style.top = at.y - radius + 'px'
    if (kind === 'clockwise' || kind === 'counterclockwise') {
      pen.canvas.dataset.response = 'circle'
      pen.canvas.dataset.spin = kind
    }
    pen.translate(radius, radius)
    pen.scale(radius / 240, radius / 240)
    const draw = (t: number) => {
      pen.clearRect(-240, -240, 480, 480)
      paint(pen, cast, t, full)
    }
    layers.set(kind, { begin: performance.now(), pen, draw })
    start()
  }

  window.addEventListener('resize', reset)
  return { play, stop, reset, move, stopTrail }
}
