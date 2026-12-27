import type { Point } from '../canvas'
import { arc, clamp, coronet, filament, glow, gold, ice, ink, out, pearl, polar, polyline, seed, sparks, star, turn, violet, type Brush } from './light'

const heads = new Map<string, CanvasImageSource>()

export function loadDragon(src: string) {
  const image = new Image()
  image.onload = () => {
    heads.set(gold, image)
    for (const [color, angle] of [[ice, 159], [violet, 218]] as const) {
      const canvas = document.createElement('canvas')
      canvas.width = 420
      canvas.height = 280
      const ctx = canvas.getContext('2d')
      if (!ctx) continue
      ctx.filter = 'hue-rotate(' + angle + 'deg)'
      ctx.drawImage(image, 0, 0, 420, 280)
      heads.set(color, canvas)
    }
  }
  image.src = src
}

// The tangent at each joint orients both rows of scales, the crest and the head.
export function dragon(c: Brush, spine: (u: number) => Point, girth: number, color: string, time: number) {
  const steps = girth > 14 ? 84 : 48
  const points = Array.from({ length: steps + 1 }, (_, i) => spine(i / steps))
  const joints = points.map((p, i) => {
    const a = points[Math.max(0, i - 1)]
    const b = points[Math.min(steps, i + 1)]
    const angle = Math.atan2(b.y - a.y, b.x - a.x)
    const width = girth * (0.014 + 0.99 * Math.sin(Math.PI * i / (1.42 * steps)))
    return { ...p, angle, dx: -Math.sin(angle) * width, dy: Math.cos(angle) * width }
  })
  const edge = (k: number, wave = 0) => joints.map((p, i) => {
    const offset = k + wave * Math.sin(i * 0.36 + time)
    return { x: p.x + p.dx * offset, y: p.y + p.dy * offset }
  })
  const bright = color === gold ? '#ffc046' : color
  const shade = color === gold ? '#7d330e' : color === ice ? '#1b498b' : '#492578'
  const band = (low: number, high: number, fill: string) => {
    polyline(c, [...edge(low), ...edge(high).reverse()])
    c.closePath()
    c.fillStyle = fill
    c.fill()
  }
  band(-2.2, 2.2, color + '12')
  band(-1.45, 1.44, color + '2b')
  band(-1, 1, shade)
  band(-0.68, 0.07, bright + '73')
  band(0.58, 1, bright + '94')
  const fins = edge(-0.78)
  c.beginPath()
  for (let i = 3; i < steps; i++) {
    const p = joints[i]
    const back = joints[i - 3]
    const length = 1.14 + seed(i) * 1.15
    c.moveTo(fins[i].x, fins[i].y)
    c.quadraticCurveTo(fins[i - 1].x - p.dx * 0.75, fins[i - 1].y - p.dy * 0.75,
      back.x - p.dx * length, back.y - p.dy * length)
    c.quadraticCurveTo(fins[i - 2].x - back.dx * 0.43, fins[i - 2].y - back.dy * 0.43, fins[i - 2].x, fins[i - 2].y)
  }
  c.fillStyle = bright + 'bf'
  c.fill()
  ink(c, pearl + 'c6', 0.68)
  const rows = girth > 10 ? 6 : 4
  for (let row = 0; row < rows; row++) {
    const u = Math.cos(Math.PI * row / rows)
    const v = Math.cos(Math.PI * (row + 1) / rows)
    c.beginPath()
    for (let i = 3 + row % 2; i <= steps; i += 2) {
      const p = joints[i]
      const q = joints[i - 1]
      const tail = joints[i - 3]
      const mid = (u + v) * 0.5
      c.moveTo(p.x + u * p.dx, p.y + u * p.dy)
      c.quadraticCurveTo(q.x + u * q.dx, q.y + u * q.dy, tail.x + mid * tail.dx, tail.y + mid * tail.dy)
      c.quadraticCurveTo(q.x + v * q.dx, q.y + v * q.dy, p.x + v * p.dx, p.y + v * p.dy)
    }
    c.fillStyle = row % 2 ? bright + '44' : shade + '44'
    c.fill()
    ink(c, row === 1 || row === 4 ? pearl + 'd5' : bright + 'cc', clamp(girth * 0.06, 0.54, 1.27))
  }
  for (let i = 0; i < 10; i++) {
    const offset = (i % 2 ? -1 : 1) * (1.1 + 0.1 * i)
    polyline(c, edge(offset, 0.18 + 0.22 * Math.sin(time + i * 4)))
    ink(c, color + (i < 4 ? 'ce' : '85'), 0.6 + seed(i + 8) * 0.55)
  }
  polyline(c, edge(-0.72, 0.09))
  filament(c, color, girth * 0.079)
  polyline(c, edge(1))
  filament(c, color, girth * 0.063)
  for (let i = 1; i < steps; i += 2) {
    const p = joints[i]
    glow(c, p.x - p.dx * 0.54, p.y - p.dy * 0.54, Math.hypot(p.dx, p.dy) * 2.81, color, 0.29)
    if (i % 8 === 1) {
      const dist = (1.1 + seed(i * 2)) * Math.sin(i + time * 0.52)
      star(c, p.x + p.dx * dist, p.y + p.dy * dist, girth * (0.13 + seed(i + 28) * 0.42), bright)
    }
  }
  const head = joints[steps]
  const texture = heads.get(color)
  c.save()
  c.translate(head.x, head.y)
  c.rotate(head.angle)
  const width = girth * 7.5
  glow(c, 0, 0, width * 0.6, color, 0.6)
  if (texture) c.drawImage(texture, -width * 0.66, -width * 0.33, width, width * 2 / 3)
  star(c, width * 0.07, -width * 0.043, width * 0.09, color)
  c.restore()
}

export function skyDragon(c: Brush, r: number, t: number, start: number) {
  const progress = out(t * 0.97)
  const a = start + turn * (1.53 * progress + t * 0.32)
  const orbit = r * (0.44 + 0.54 * out(t * 3) - 0.66 * out((t - 0.78) * 4.6))
  glow(c, 0, 0, r * 1.6, '#864111', 0.59)
  coronet(c, r * (0.62 + 0.14 * out(t * 4)), t * 1.7, t * 30)
  for (let i = 0; i < 9; i++) {
    arc(c, orbit * (1.03 + i * 0.041), i % 3 ? '#ffc85f77' : '#ffedc9c9', i % 3 ? 0.8 : 1.7, a - i * 1.8, -1.72)
  }
  dragon(c, u => {
    const angle = a - (1 - u) * (0.4 + out(t * 2.7) * 4.55)
    const radius = orbit + r * (0.055 * Math.sin(3 * angle - t * 16) + (1 - u) * 0.19)
    return polar(angle, radius)
  }, r * (0.045 + 0.076 * out(t * 3)), gold, t * 13)
  sparks(c, r * 1.42, t, gold, 92)
  if (t > 0.7) impact(c, r * 1.34, (t - 0.7) / 0.3)
}

export function immortalQi(c: Brush, r: number, t: number) {
  glow(c, 0, 0, r * 1.4, '#563397', 0.56)
  const angle = t * 8.5
  for (const [i, color] of [ice, gold, violet].entries()) {
    const a = angle + turn * i / 3
    const rise = out(t * 3)
    dragon(c, u => {
      const p = polar(a - u * 2.74, r * (0.12 + 0.91 * u * rise))
      return { x: p.x, y: p.y * 0.72 + (1 - rise - u * 0.21) * r }
    }, r * 0.078, color, angle)
    arc(c, r * (1 + i * 0.064), color + 'af', 1.5, a - 2.75, 1.4, 0.75)
  }
  star(c, 0, 0, r * (0.09 + 0.31 * Math.sin(t * Math.PI)), pearl)
  sparks(c, r * 1.3, t, ice, 78)
}

export function impact(c: Brush, r: number, t: number) {
  const size = out(t * 1.7) * r
  const flash = (1 - t) ** 3
  glow(c, 0, 0, r * 0.96, gold, flash)
  star(c, 0, 0, r * 0.48 * flash, gold)
  c.save()
  c.globalAlpha *= (1 - t) ** 1.4
  arc(c, size, gold, 3, 0, turn, 0.77)
  arc(c, size * 0.92, pearl, 1.5, 0, turn, 0.77)
  c.beginPath()
  for (let i = 0; i < 14; i++) {
    const angle = turn * (i + seed(i) * 0.65) / 14
    const radius = size * (0.54 + seed(i + 32) * 0.7)
    c.moveTo(0, 0)
    for (let k = 1; k <= 10; k++) {
      const p = polar(angle + 0.19 * (seed(i * 11 + k) - 0.5), k * radius / 10)
      c.lineTo(p.x, p.y)
    }
  }
  filament(c, '#ff812e', clamp(r / 130, 0.6, 2.4))
  c.restore()
  sparks(c, r, t, gold, 63)
}

export function gather(c: Brush, r: number, age: number) {
  const strength = clamp(age / 1050)
  const spin = age / 540
  glow(c, 0, 0, r * 1.1, gold, 0.32)
  coronet(c, r * (0.47 + strength * 0.37), spin, Math.ceil(10 * strength))
  for (let i = 0; i < 42; i++) {
    const v = (seed(i) + age / 910) % 1
    const a = i * 2.4 + v * 1.8 + spin
    const pos = polar(a, r * (1.35 - v * 1.2))
    arc(c, r * (1.35 - v * 1.2), i % 2 ? '#ffd485a1' : '#ffefc5ab', v * 2 + 0.1, a - 0.26, 0.26)
    glow(c, pos.x, pos.y, v * 9, gold)
  }
  star(c, 0, 0, r * (0.12 + 0.26 * strength + 0.04 * Math.sin(spin * 10)), gold)
  if (strength === 1) arc(c, r * (0.9 + 0.033 * Math.sin(spin * 8)), pearl, 1.6)
}

export function breakSky(c: Brush, r: number, t: number, direction: number) {
  c.save()
  c.scale(direction, 1)
  c.rotate(-0.24)
  const advance = (out(t * 1.38) - 0.34) * 2.25
  for (let i = 0; i < 19; i++) {
    const y = (seed(i) - 0.5) * r * 1.45
    const x = (advance + seed(i + 36) - 0.5) * r
    glow(c, x, y, r * 0.85, i % 3 ? gold : pearl, 0.65, r * 0.01)
  }
  dragon(c, u => {
    const x = advance - (1 - u) * 2.95
    return { x: x * r, y: Math.sin(x * 4.7 - t * 9) * r * (0.46 - u * 0.35) }
  }, r * 0.145, gold, t * 22)
  c.restore()
  if (t >= 0.085) impact(c, r * 1.4, (t - 0.085) / 0.915)
}
