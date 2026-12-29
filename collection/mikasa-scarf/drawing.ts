import type { Pen, Point } from './api'

export const tau = 2 * Math.PI
export const clamp = (x: number) => Math.max(0, Math.min(1, x))
export const ease = (t: number) => 1 - (1 - clamp(t)) ** 3
export const noise = (i: number) => {
  const f = Math.sin(i * 29.17 + 7.04) * 4231.713
  return f - Math.floor(f)
}
export const polar = (a: number, r: number) => ({ x: Math.cos(a) * r, y: Math.sin(a) * r })
export const navy = '#173d51'
export const wine = '#9e1836'
export const gold = '#ffc862'
export const ice = '#91ecff'

type Paint = string | CanvasGradient
type Curve = string | Path2D

export function fill(c: Pen, path: Curve, color: Paint, edge?: Paint, width = 1) {
  const shape = typeof path === 'string' ? new Path2D(path) : path
  c.fillStyle = color
  c.fill(shape)
  if (edge) stroke(c, shape, width, edge)
}

export function stroke(c: Pen, path: Curve, width: number, color: Paint) {
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke(typeof path === 'string' ? new Path2D(path) : path)
}

export function ramp(c: Pen, x: number, y: number, x2: number, y2: number, ...colors: string[]) {
  const g = c.createLinearGradient(x, y, x2, y2)
  colors.forEach((value, i) => g.addColorStop(i / (colors.length - 1), value))
  return g
}

export function ring(c: Pen, radius: number, width: number, color: Paint, start = 0, length = tau) {
  const path = new Path2D()
  path.arc(0, 0, Math.max(.01, radius), start, start + length, length < 0)
  stroke(c, path, width, color)
}

export function glow(c: Pen, x: number, y: number, r: number, color: string) {
  const light = c.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, '#fffffff7')
  light.addColorStop(.18, color + 'bd')
  light.addColorStop(1, color + '00')
  c.fillStyle = light
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

const gleam = new Path2D('M-1 0C-.13-.02-.04-.035 0-.58C.04-.035.13-.02 1 0C.13.02.04.035 0 .58C-.04.035-.13.02-1 0')
export function star(c: Pen, x: number, y: number, r: number, color = '#fffbe0', angle = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r, r)
  fill(c, gleam, color)
  c.restore()
}

const spark = new Path2D('M0 0L-1 -.62L-3 0L-1 .7Z')
export function sparks(c: Pen, t: number, range: number, count: number, hot = false) {
  c.save()
  c.globalAlpha *= clamp(1.5 - t * 1.6)
  c.translate(0, range * .39 * t ** 2)
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + noise(i)
    const r = (noise(i + 13) * .8 + .2) * range * ease(t * .8)
    c.save()
    c.rotate(a)
    c.translate(r, 0)
    const size = 1 + noise(i * 7) * 2
    c.scale(size * (1 + 3 * (1 - t)), size)
    fill(c, spark, i % 3 ? (hot ? '#ff8022' : '#e5a64c') : (hot ? '#a52a21' : '#266782'))
    fill(c, 'M0 0L-1 -.35L-2.6 0Z', '#fffbe8')
    c.restore()
  }
  c.restore()
}

export function feather(c: Pen, x: number, y: number, angle: number, length: number, blue = false) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(length / 100, length / 100)
  const shape = 'M4 0Q15-22 42-25L36-18L48-26Q79-29 103-17Q78-10 68-4L59-9L64-3Q48 6 26 6L24 2L21 6Q11 6 4 0Z'
  const face = blue ? ['#243c56', '#36769a', '#10344b'] : ['#bbced3', '#f7fbfa', '#fffbe2']
  fill(c, shape, ramp(c, 0, 8, -3, -24, ...face), blue ? '#e0cc9e' : '#476073', 1.5)
  stroke(c, 'M-8 5Q39-21 94-17M27-10L38-19M44-14L56-23M45-14L55-7M27-10L35 2', 1.3, blue ? '#a4cede' : '#799aa7')
  c.restore()
}

export function feathers(c: Pen, t: number, count: number, radius: number) {
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + .85 * t + noise(i) * .3
    const p = polar(a, radius * (.45 + noise(i * 2) * .62) * ease(t * 1.2))
    feather(c, p.x, p.y * .69 + radius * .31 * t ** 2, a + 3 * t, 17 + noise(i) * 39, i % 4 === 0)
  }
}

export function ribbon(c: Pen, points: Point[], width: number) {
  if (points.length < 2) return
  const top = new Path2D()
  const cloth = new Path2D()
  const edge = new Path2D()
  const underside: Point[] = []
  for (let i = 0; i < points.length; i++) {
    const p = points[i]
    const a = points[Math.max(0, i - 1)]
    const b = points[Math.min(points.length - 1, i + 1)]
    const part = i / (points.length - 1)
    const normal = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI * .5
    const d = polar(normal, width * (.08 + .45 * Math.sin(Math.PI * part)) * (.85 + .15 * Math.cos(part * 23)))
    const x = p.x - d.x
    const y = p.y - d.y
    if (i === 0) {
      cloth.moveTo(x, y)
      top.moveTo(x, y)
      edge.moveTo(x, y)
    } else {
      cloth.lineTo(x, y)
      top.lineTo(x, y)
      edge.lineTo(p.x - d.x * .7, p.y - d.y * .7)
    }
    underside.push({ x: p.x + d.x, y: p.y + d.y })
  }
  for (let i = points.length - 1; i >= 0; i--) {
    cloth.lineTo(underside[i].x, underside[i].y)
    top.lineTo(points[i].x, points[i].y)
  }
  const first = points[0]
  const end = points[points.length - 1]
  fill(c, cloth, '#71172c', '#6e1a2c', .65)
  fill(c, top, ramp(c, first.x, first.y, end.x, end.y, wine, '#e94c43', '#991532', '#d63636', wine))
  stroke(c, edge, Math.max(.6, width * .044), '#ffb578')
}

export function scarf(c: Pen, t: number, span: number, width: number, wave: number) {
  const points = Array.from({ length: 69 }, (_, i) => {
    const u = i / 68
    return {
      x: (u - .5) * span,
      y: wave * (Math.sin(u * 8 - t * 5) + .26 * Math.sin(16 * u + t * 6))
    }
  })
  ribbon(c, points, width)
}
