import type { Point } from '../canvas'

export type Pen = CanvasRenderingContext2D
export const tau = Math.PI * 2
export const blue = '#529aff'
export const ice = '#a6f6ff'
export const violet = '#a254ff'
export const red = '#ff2948'
export const black = '#070311'
export const clamp = (v: number) => Math.min(1, Math.max(0, v))
export const rise = (v: number) => 1 - (1 - clamp(v)) ** 3
export const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v))

// Stable seeds keep flying fragments on the same trajectory at any frame rate.
export function noise(i: number) {
  const v = Math.sin(i * 73.771 + 17.21) * 43758.5453
  return v - Math.floor(v)
}

export function line(c: Pen, path: Path2D, color: string, width: number) {
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke(path)
}

export function fill(c: Pen, path: Path2D, color: string | CanvasGradient) {
  c.fillStyle = color
  c.fill(path)
}

export function light(c: Pen, path: Path2D, color: string, width: number) {
  line(c, path, color + '22', width * 8)
  line(c, path, color + '67', width * 3)
  line(c, path, color, width * 1.55)
  line(c, path, '#f6fcff', width * 0.64)
}

export function halo(c: Pen, x: number, y: number, radius: number, color: string, intensity = 1) {
  if (radius <= 0 || intensity <= 0) return
  c.save()
  c.globalAlpha *= clamp(intensity)
  c.globalCompositeOperation = 'lighter'
  const g = c.createRadialGradient(x, y, 0, x, y, radius)
  g.addColorStop(0, color)
  g.addColorStop(0.25, color + '93')
  g.addColorStop(0.57, color + '33')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  c.restore()
}

export function flash(c: Pen, r: number, color: string) {
  halo(c, 0, 0, r, color)
  c.save()
  c.scale(1, 0.055)
  halo(c, 0, 0, r * 2, '#ecfbff')
  c.restore()
  halo(c, 0, 0, r * 0.24, '#ffffff')
}

export function ring(r: number, ratio = 1, start = 0, sweep = tau) {
  const path = new Path2D()
  path.ellipse(0, 0, r, r * ratio, 0, start, start + sweep)
  return path
}

export function sparks(c: Pen, count: number, t: number, radius: number, color: string, inward = false) {
  const particles = new Path2D()
  const flecks = new Path2D()
  for (let i = 1; i <= count; i++) {
    const age = inward ? (noise(i * 5) + t) % 1 : clamp((t - noise(i * 5) * 0.2) * 1.3)
    const travel = inward ? 1 - age ** 2 : rise(age)
    const d = (0.2 + noise(i) * 0.8) * radius * travel
    const angle = i * 2.4 + noise(i + 30) * 0.7 + (inward ? age * 0.7 : 0)
    const a = Math.cos(angle)
    const b = Math.sin(angle)
    const s = Math.sin(age * Math.PI) * (0.4 + noise(i * 17))
    const tail = s * radius * (inward ? -0.14 : 0.12)
    const x = a * d
    const y = b * d + (inward ? 0 : 0.14 * radius * age ** 2)
    const path = i % 3 === 0 ? flecks : particles
    path.moveTo(x - b * s, y + a * s)
    path.lineTo(x - a * tail, y - b * tail)
    path.lineTo(x + b * s, y - a * s)
    path.closePath()
  }
  fill(c, particles, color)
  fill(c, flecks, '#ffffff')
}

function fork(path: Path2D, x: number, y: number, dx: number, dy: number, seed: number, rough: number, branches?: Path2D) {
  const n = Math.max(5, Math.min(34, Math.ceil(Math.hypot(dx, dy) / 9)))
  path.moveTo(x, y)
  for (let k = 1; k < n; k++) {
    const f = k / n
    const wobble = rough * Math.sin(Math.PI * f) *
      (Math.sin(f * 11 + seed) * 0.42 + noise(k + seed) - 0.5 + (noise(seed - k) - 0.5) * 0.36)
    const advance = f + (noise(k - seed) - 0.5) * 1.35 / n
    const px = x + dx * advance - dy * wobble
    const py = y + dy * advance + dx * wobble
    path.lineTo(px, py)
    if (branches && k % 6 === 3 && k < n - 2) {
      const slope = (k % 12 === 3 ? 1 : -1) * (0.09 + 0.17 * noise(seed - k))
      fork(branches, px, py, dx * 0.17 - dy * slope, dy * 0.17 + dx * slope, seed + k, 0.18)
    }
  }
  path.lineTo(x + dx, y + dy)
}

export function bolt(c: Pen, x: number, y: number, dx: number, dy: number, seed: number, color: string, width: number, rough = 0.16) {
  const path = new Path2D()
  const branches = width > 1.3 ? new Path2D() : undefined
  fork(path, x, y, dx, dy, seed, rough, branches)
  if (branches) light(c, branches, color, width * 0.38)
  light(c, path, color, width * 0.86)
}

export function corona(c: Pen, r: number, count: number, time: number, color: string) {
  const seed = Math.floor(time / 73)
  for (let i = 0; i < count; i++) {
    const a = (i + noise(seed + i) * 0.7) * tau / count + time / 850
    const len = r * (0.45 + 0.55 * noise(71 * i + seed))
    bolt(c, 0, 0, Math.cos(a) * len, Math.sin(a) * len, seed * 73 + i, color, 0.8 + 1.4 * noise(i * 5), 0.28)
  }
}

export function trace(c: Pen, points: Point[], center: Point, color: string, width: number, close = false) {
  const path = new Path2D()
  for (const p of points) path.lineTo(p.x - center.x, p.y - center.y)
  if (close) path.closePath()
  light(c, path, color, width)
}

const comma = new Path2D('M0 -8 A8 8 0 1 0 7 4 Q13 -9 -2 -17 Q4 -11 0 -8Z')

export function iris(c: Pen, r: number, angle: number, eye: 'sharingan' | 'rinnegan' | 'mangekyo') {
  if (r <= 0) return
  c.save()
  c.scale(r / 100, r / 100)
  c.rotate(angle)
  const purple = eye === 'rinnegan'
  const color = purple ? violet : red
  const base = c.createRadialGradient(0, 0, 4, 0, 0, 100)
  base.addColorStop(0, purple ? '#f7edff' : '#ff907d')
  base.addColorStop(0.6, purple ? '#b891e9' : '#fa1939')
  base.addColorStop(1, purple ? '#61369a' : '#660420')
  halo(c, 0, 0, 176, color, 0.8)
  fill(c, ring(100), base)
  line(c, ring(98), black, 7)
  line(c, ring(102), color, 1.6)
  if (eye === 'mangekyo') {
    fill(c, ring(93), black)
    for (let i = 0; i < 3; i++) {
      c.rotate(tau / 6)
      line(c, ring(86, 0.45), '#ff1834', 10)
      line(c, ring(86, 0.45), '#ff736d', 1.2)
    }
    fill(c, ring(32), '#e71430')
  } else {
    for (const orbit of purple ? [27, 51, 74, 90] : [56]) {
      line(c, ring(orbit), black, purple ? 2.6 : 1.9)
      if (orbit > 60) continue
      c.rotate(Math.PI / 3)
      for (let i = 0; i < 3; i++) {
        c.rotate(tau / 3)
        c.save()
        c.translate(orbit, 0)
        if (!purple) c.scale(1.65, 1.65)
        fill(c, comma, black)
        c.restore()
      }
    }
  }
  fill(c, ring(purple ? 12 : 21), black)
  c.restore()
}
