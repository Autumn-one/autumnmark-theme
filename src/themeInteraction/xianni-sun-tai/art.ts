import type { Point } from '../canvas'

export type Pen = CanvasRenderingContext2D
export const turn = Math.PI * 2
export const jade = '#47fcd4'
export const gold = '#ffc56b'
export const violet = '#b381ff'
export const red = '#ff394d'
export const ice = '#a0dfff'
export const clamp = (n: number) => Math.max(0, Math.min(1, n))
export const out = (n: number) => 1 - (1 - clamp(n)) ** 3
export const polar = (a: number, r: number) => ({ x: Math.cos(a) * r, y: Math.sin(a) * r })

// Particle identity must survive frame skips and replay at a different refresh rate.
export function noise(seed: number) {
  const n = Math.sin(54.239 * seed + 1.49) * 38291.38
  return n - Math.floor(n)
}

export function glow(p: Pen, x: number, y: number, radius: number, color: string, opacity = 1) {
  if (radius <= 0 || opacity <= 0) return
  const field = p.createRadialGradient(x, y, 0, x, y, radius)
  field.addColorStop(0, color)
  field.addColorStop(0.17, color + 'a0')
  field.addColorStop(0.5, color + '33')
  field.addColorStop(1, color + '00')
  const previous = p.globalAlpha
  p.globalAlpha *= clamp(opacity)
  p.fillStyle = field
  p.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  p.globalAlpha = previous
}

export function line(p: Pen, path: Path2D, color: string | CanvasGradient, width = 1) {
  p.strokeStyle = color
  p.lineWidth = width
  p.stroke(path)
}

export function light(p: Pen, path: Path2D, color: string, width = 1) {
  line(p, path, color + '23', width * 11)
  line(p, path, color + '65', width * 4)
  line(p, path, color, width * 1.8)
  line(p, path, '#fffaff', width * 0.72)
}

export function ring(p: Pen, r: number, color: string, width = 1) {
  const path = new Path2D()
  path.arc(0, 0, r, 0, turn)
  line(p, path, color, width)
}

export function bead(p: Pen, x: number, y: number, r: number, color = jade) {
  const orb = p.createRadialGradient(x - r * 0.3, y - r * 0.38, 0, x, y, r)
  orb.addColorStop(0, '#ffffff')
  orb.addColorStop(0.17, color)
  orb.addColorStop(0.48, '#16373b')
  orb.addColorStop(0.7, '#061520')
  orb.addColorStop(0.96, color)
  orb.addColorStop(1, '#fff5d5')
  p.fillStyle = orb
  p.beginPath()
  p.arc(x, y, r, 0, turn)
  p.fill()
}

export function star(p: Pen, x: number, y: number, r: number, color = gold) {
  glow(p, x, y, r * 1.6, color, 0.62)
  p.beginPath()
  p.moveTo(x, y - r)
  for (let j = 1; j <= 4; j++) {
    const a = ((j - 1) * turn) / 4
    p.quadraticCurveTo(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r)
  }
  p.fillStyle = '#fffde8'
  p.fill()
}

export function sparks(p: Pen, t: number, r: number, color: string, count: number) {
  if (t <= 0 || t >= 1) return
  p.save()
  p.globalAlpha *= 1 - t * t
  const spray = new Path2D()
  for (let i = 0; i < count; i++) {
    const speed = 0.23 + noise(i) * 0.98
    const a = i * 2.39996 + noise(i + 5) * 0.58
    const d = speed * r * (1 - (1 - t) ** 2)
    const head = polar(a, d)
    const tail = polar(a, d * (0.83 + noise(i + 13) * 0.15))
    const fall = r * t * t * (0.09 + speed * 0.16)
    spray.moveTo(tail.x, tail.y + fall)
    spray.lineTo(head.x, head.y + fall)
    if (i % 6 === 0) star(p, head.x, head.y + fall, 1 + speed * 4, color)
  }
  line(p, spray, color + '44', 3)
  line(p, spray, color, 1.15)
  p.restore()
}

export function bolt(p: Pen, from: Point, to: Point, seed: number, color: string, width = 1.4) {
  const main = new Path2D()
  const branches = new Path2D()
  const length = Math.hypot(to.x - from.x, to.y - from.y)
  const n = Math.max(8, Math.min(52, Math.ceil(length / 6)))
  const a = Math.atan2(to.y - from.y, to.x - from.x)
  p.save()
  p.translate(from.x, from.y)
  p.rotate(a)
  main.moveTo(0, 0)
  for (let i = 1; i <= n; i++) {
    const f = i / n
    const x = length * f
    const wave = Math.sin(15 * f + seed) + 0.55 * Math.sin(28 * f + seed * 3)
    const y =
      Math.min(length * 0.058, 37) * Math.sin(Math.PI * f) * (wave + 1.35 * noise(seed + i) - 0.65)
    main.lineTo(x, y)
    if (i % 7 !== 3 || i > n - 4) continue
    const sign = noise(i * 0.34 + seed) < 0.5 ? -1 : 1
    const size = Math.min(length * 0.22, 74) * (0.45 + noise(i + seed))
    branches.moveTo(x, y)
    for (let j = 1; j <= 7; j++) {
      branches.lineTo(
        x + ((j + noise(j * 3 + i)) * size) / 7,
        y + (sign * (j + 1.8 * noise(j + i + seed) - 0.9) * size) / 9
      )
    }
  }
  line(p, branches, color + '55', width * 2.5)
  line(p, branches, '#eee4ff', width * 0.46)
  light(p, main, color, width)
  p.restore()
}

export function seal(p: Pen, radius: number, angle: number, color: string) {
  p.save()
  p.rotate(angle)
  p.scale(radius / 100, radius / 100)
  ring(p, 100, color, 0.75)
  ring(p, 97, color + '80', 0.8)
  ring(p, 76, gold, 0.75)
  ring(p, 71, color + '99', 1.3)
  const spokes = new Path2D()
  const starPath = new Path2D()
  for (let i = 0; i < 96; i++) {
    const a = (i * turn) / 96
    const start = polar(a, i % 3 === 0 ? 93 : 96)
    const end = polar(a, 100)
    spokes.moveTo(start.x, start.y)
    spokes.lineTo(end.x, end.y)
  }
  for (let i = 0; i < 8; i++) {
    const tip = polar((i * turn * 3) / 8, 70)
    starPath.lineTo(tip.x, tip.y)
    p.rotate(turn / 8)
    p.fillStyle = i % 2 === 0 ? color : '#ffdd9f'
    for (let k = 0; k < 3; k++) {
      const y = 80 + 4.4 * k
      if (i & (1 << k)) p.fillRect(-11, y, 22, 2.3)
      else {
        p.fillRect(-11, y, 9, 2.3)
        p.fillRect(2, y, 9, 2.3)
      }
    }
    bead(p, 33.3, 80.4, 4.2, color)
  }
  starPath.closePath()
  line(p, starPath, color + '9f', 0.7)
  line(p, spokes, gold, 1.15)
  p.restore()
}

// Alternate the projected thickness of adjacent links to make the metal interlock.
export function chain(p: Pen, from: Point, to: Point, bow: number, size: number, color = gold) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy)
  if (length < 2) return
  const count = Math.min(50, Math.max(2, Math.ceil(length / size)))
  const step = length / count
  p.save()
  p.translate(from.x, from.y)
  p.rotate(Math.atan2(dy, dx))
  const curve = new Path2D()
  curve.moveTo(0, 0)
  curve.quadraticCurveTo(length / 2, bow * 2, length, 0)
  line(p, curve, color + '2e', size * 1.65)
  line(p, curve, '#100e19', size * 0.26)
  const links = new Path2D()
  const edges = new Path2D()
  for (let i = 0; i < count; i++) {
    const f = (i + 0.5) / count
    const x = f * length
    const y = bow * 4 * f * (1 - f)
    const twist = Math.atan2(bow * 4 * (1 - 2 * f), length)
    const rx = (step * 0.69) / Math.cos(twist)
    const ry = size * (i % 2 ? 0.16 : 0.39)
    links.moveTo(x + Math.cos(twist) * rx, y + Math.sin(twist) * rx)
    links.ellipse(x, y, rx, ry, twist, 0, turn)
    edges.moveTo(x - Math.cos(twist) * rx, y - Math.sin(twist) * rx)
    edges.ellipse(x, y, rx, ry, twist, Math.PI, 1.81 * Math.PI)
  }
  line(p, links, '#0b0914', size * 0.36)
  line(p, links, '#986242', size * 0.22)
  line(p, edges, color, size * 0.15)
  line(p, edges, '#fff1c6', size * 0.05)
  p.restore()
}

export function blood(p: Pen, size: number) {
  p.save()
  p.scale(size / 24, size / 24)
  glow(p, 0, 1, 62, red)
  const drop = new Path2D('M0 -32 C-2 -16 -18 -4 -18 6 A18 18 0 1 0 18 6 C18 -4 2 -16 0 -32Z')
  const fluid = p.createRadialGradient(2, 9, 2, 0, 4, 20)
  fluid.addColorStop(0, '#fffbe1')
  fluid.addColorStop(0.25, '#ff482d')
  fluid.addColorStop(0.72, '#990121')
  fluid.addColorStop(1, '#ff3454')
  p.fillStyle = fluid
  p.fill(drop)
  line(p, drop, '#ffc8a2', 1)
  line(p, new Path2D('M-6 16Q-18 11 -8 -6'), '#ffccac', 1.8)
  star(p, 2, 8, 9, gold)
  p.restore()
}

export function flame(
  p: Pen,
  x: number,
  y: number,
  angle: number,
  size: number,
  phase: number,
  color = jade
) {
  p.save()
  p.translate(x, y)
  p.rotate(angle)
  p.scale(size, size)
  const wave = Math.sin(phase) * 0.72
  glow(p, 0, 0, 3.8, color, 0.86)
  for (let i = 0; i < 4; i++) {
    const curve = new Path2D()
    const tail = 3.8 + i * 0.8
    curve.moveTo(0, 0.5)
    curve.bezierCurveTo(-2 + i * 0.39, -0.8, wave * 2.7 + 0.6, -2.6, -wave, -tail)
    curve.bezierCurveTo(wave * 0.7, -3.2, 2 - i * 0.36, -0.4, 0, 0.5)
    p.fillStyle = i === 3 ? '#edffff' : color + '69'
    p.fill(curve)
  }
  star(p, 0, 0, 0.96, color)
  p.restore()
}
