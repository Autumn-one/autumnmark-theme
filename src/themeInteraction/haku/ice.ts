import { dot, ease, glint, trace, turn, unit, wash, type Pen } from '../arcs/ink'

const { abs, cos, sin, PI } = Math

export function noise(i: number) {
  const n = sin(i * 27.17 + 1.61) * 47371.51
  return n - Math.floor(n)
}

export function pulse(t: number) {
  return sin(PI * unit(t))
}

export function polygon(coords: number[]) {
  const path = new Path2D()
  path.moveTo(coords[0], coords[1])
  for (let i = 2; i < coords.length; i += 2) path.lineTo(coords[i], coords[i + 1])
  path.closePath()
  return path
}

const blueShard = polygon([-0.82, -0.17, 1, 0, -0.52, 0.64])
const whiteShard = polygon([-0.82, -0.17, 1, 0, -0.56, -0.69])
const shaft = polygon([0, 0, -28, -1.35, -79, -1, -81, 0, -78, 1.5, -31, 1.65])
const bevel = polygon([0, 0, -32, -1.1, -79, -0.6, -66, 0.45, -29, 0])

export function gleam(c: Pen, x: number, y: number, r: number) {
  if (r < 0.4) return
  c.save()
  c.translate(x, y)
  wash(c, 0, 0, r * 1.7, '#c5ffffdd')
  glint(c, 0, 0, r, '#ffffff')
  c.scale(2.6, 0.13)
  glint(c, 0, 0, r, '#ffffff')
  c.restore()
}

export function pool(c: Pen, x: number, y: number, width: number, height: number, phase: number) {
  c.save()
  c.translate(x, y)
  c.scale(1, height / width)
  wash(c, 0, 0, width * 1.2, '#2593ac65')
  for (let i = 0; i < (width < 58 ? 5 : 19); i++) {
    const d = noise(i) * 0.7 + 0.3
    const a = i * 2.4 + phase * (0.3 + noise(i + 41))
    const r = width * d * (1 - 0.045 * cos(phase * 16 + i))
    c.beginPath()
    c.arc(0, 0, r, a, a + 0.12 + noise(i + 91) * 1.1)
    trace(c, i % 3 ? '#4295ae7a' : '#d3ffffdc', (0.2 + noise(i + 33)) * width * 0.018)
  }
  c.restore()
}

export function spindrift(c: Pen, t: number, r: number, count: number, angle = 0) {
  if (t <= 0 || t >= 1) return
  const alpha = c.globalAlpha
  c.save()
  for (let i = 0; i < count; i++) {
    const q = unit((t - noise(i + 51) * 0.17) * (1.21 + 0.35 * noise(i + 2)))
    if (!q || q === 1) continue
    const theta = angle + 2.4 * i
    const d = r * (0.25 + 0.74 * noise(i)) * ease(q)
    const x = d * cos(theta)
    const y = d * sin(theta) * 0.72 + r * (0.67 * q * q - 0.39 * q)
    const length = r * (0.013 + 0.078 * noise(i + 17) ** 3)
    c.globalAlpha = alpha * unit(q * 14) * (1 - q ** 3)
    c.save()
    c.translate(x, y)
    c.rotate(theta + q * (noise(i + 58) - 0.5) * 8)
    c.scale(length, length * (0.16 + 0.5 * abs(sin(i + 6 * q))))
    c.fillStyle = i % 3 ? '#52bad3' : '#21688c'
    c.fill(blueShard)
    c.fillStyle = '#ddffff'
    c.fill(whiteShard)
    c.restore()
    if (i % 6 === 0) gleam(c, x, y, 9 * pulse(q * 1.7))
  }
  c.restore()
}

// The local origin is the tip. Foreshortening the shaft keeps the hit anchored as it leaves the mirror.
export function senbon(c: Pen, x: number, y: number, angle: number, length: number, wake = 0) {
  if (length <= 0.1) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  if (wake > 0) {
    const trail = c.createLinearGradient(-wake, 0, 0, 0)
    trail.addColorStop(0, '#3190bd00')
    trail.addColorStop(0.74, '#36bad7ae')
    trail.addColorStop(1, '#eaffff')
    c.fillStyle = trail
    const w = Math.min(2.7, length / 19)
    c.fill(polygon([-wake, -w, 0, 0, -wake, w]))
    c.fillStyle = '#deffffb8'
    c.fill(polygon([-wake * 0.71, -1, 0, 0, -wake * 0.71, 0.5]))
  }
  c.scale(length / 80, Math.min(1.5, length / 54))
  c.fillStyle = '#154662'
  c.fill(shaft)
  c.fillStyle = '#cbfcff'
  c.fill(bevel)
  c.fillStyle = '#5895ac'
  for (let i = 0; i < 5; i++) c.fillRect(-76 + 2 * i, -1.25, 1, 2.68)
  c.restore()
}

export function volley(c: Pen, ax: number, ay: number, bx: number, by: number, t: number, count = 3) {
  if (t <= 0 || t >= 1) return
  const angle = Math.atan2(by - ay, bx - ax)
  const span = Math.hypot(by - ay, bx - ax)
  c.save()
  c.translate(ax, ay)
  c.rotate(angle)
  gleam(c, 0, 0, 20 * pulse(t * 2.6))
  for (let i = 0; i < count; i++) {
    const p = unit((t - i * 0.23 / count) / 0.68)
    if (p === 0 || p === 1) continue
    const slope = (i - (count - 1) / 2) * 0.066
    const d = span * p
    const len = Math.min(68, d, span * (1 - p) * 1.9)
    senbon(c, d, (span - d) * slope, -slope, len, Math.min(d, 142, len * 4))
  }
  gleam(c, span, 0, 19 * pulse((t - 0.6) * 2.5))
  c.restore()
}

export function spray(c: Pen, x: number, y: number, r: number, phase: number) {
  if (r < 1) return
  c.save()
  c.translate(x, y)
  for (let i = 0; i < 7; i++) {
    const a = i * turn / 7 + phase + sin(i * 7)
    const d = r * (0.23 + 0.77 * noise(i + 37))
    const size = 0.52 + noise(i + 16) * 1.53
    dot(c, d * cos(a), d * sin(a), size, '#308ba9b0')
    dot(c, d * cos(a), d * sin(a) - size * 0.42, size * 0.64, '#eaffff')
  }
  c.restore()
}
