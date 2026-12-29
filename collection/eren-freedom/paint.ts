import { clamp, ease, noise, tau, type Pen } from './api'

export const teal = '#0b5967'
export const brass = '#e69431'
export const light = '#fffddd'
export type Color = string | CanvasGradient

export function ramp(c: Pen, x: number, y: number, u: number, v: number, ...colors: string[]) {
  const g = c.createLinearGradient(x, y, u, v)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}

export function path(c: Pen, shape: Path2D, color: Color, width: number) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke(shape)
}

export function polygon(c: Pen, color: Color, ...points: number[]) {
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.closePath()
  c.fillStyle = color
  c.fill()
}

export function disc(c: Pen, x: number, y: number, r: number, color: Color) {
  if (r <= 0) return
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fillStyle = color
  c.fill()
}

export function glow(c: Pen, x: number, y: number, r: number, color: string, core = color) {
  if (r <= 0) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, core)
  g.addColorStop(.36, color + 'c6')
  g.addColorStop(.72, color + '51')
  g.addColorStop(1, color + '00')
  disc(c, x, y, r, g)
}

export function flare(c: Pen, x: number, y: number, r: number, color = brass) {
  if (r <= 0) return
  glow(c, x, y, r, color, light)
  const d = r * .13
  polygon(c, light, x - r * 1.46, y, x - d, y - d, x, y - r, x + d, y - d, x + r * 1.46, y,
    x + d, y + d, x, y + r, x - d, y + d)
}

export function ripple(c: Pen, x: number, y: number, rx: number, ry: number, color: Color, width: number) {
  if (rx <= 0 || ry <= 0) return
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, tau)
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

export function sparks(c: Pen, t: number, count: number, radius: number, cool = false) {
  const stroke = cool ? '#0d869b' : '#c04711'
  for (let i = 0; i < count; i++) {
    const u = clamp((t - noise(i + 5) * .15) * 1.3)
    const a = tau * noise(i + 9)
    const r = radius * (.3 + noise(i) * .8) * ease(u)
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r + u * u * 47
    const d = Math.sin(u * Math.PI) * (2 + noise(i + 11) * 4)
    if (i % 7 === 0) flare(c, x, y, 1.9 * d, cool ? '#27c9e8' : '#f6851a')
    else {
      polygon(c, stroke, x, y, x + 2 * d, y + 1, x + Math.cos(a) * d * 4, y + Math.sin(a) * d * 4)
      disc(c, x, y, d * .54, light)
    }
  }
}

export function feather(c: Pen, x: number, y: number, angle: number, span: number, blue = false) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(span / 106, span / 106)
  const shape = new Path2D('M-43 4Q-42 -3 -24 -10L-27 -4Q-8 -16 10 -16L5 -11Q27 -18 55 -13Q42 1 18 7L24 1Q6 13 -9 13L-5 8Q-24 17 -43 4Z')
  c.fillStyle = blue ? ramp(c, 0, -20, 0, 15, '#81deee', '#1d739c', '#112e50') :
    ramp(c, 0, -16, 0, 14, '#fffadd', '#fffefd', '#86c7ca')
  c.fill(shape)
  path(c, shape, blue ? '#15334d' : '#43868c', 1.6)
  path(c, new Path2D('M-57 9Q-14 -5 50 -12'), blue ? '#ace7ee' : '#98733e', 2)
  c.restore()
}

export function gull(c: Pen, x: number, y: number, span: number, beat: number) {
  c.save()
  c.translate(x, y)
  c.scale(span / 100, span / 100)
  const bend = Math.sin(beat) * 20
  for (const sign of [-1, 1]) {
    c.scale(sign, 1)
    const wing = new Path2D()
    wing.moveTo(-1, 4)
    wing.quadraticCurveTo(18, -5 + bend, 48, bend * .42 - 7)
    wing.quadraticCurveTo(22, -18 + bend, 0, -2)
    c.fillStyle = '#fffeed'
    c.fill(wing)
    path(c, wing, teal, 1.8)
    c.scale(sign, 1)
  }
  polygon(c, teal, -5, 5, 0, -5, 5, 5, 0, 3)
  c.restore()
}

export function gust(c: Pen, t: number, count: number, span: number) {
  for (let i = 0; i < count; i++) {
    const u = (noise(i + 4) + t) % 1
    const x = (u - .5) * 370
    const y = Math.sin(i + u * 7) * 44 + 184 * (noise(i + 10) - .5)
    feather(c, x, y, -.7 + .55 * Math.sin(i + u * 8), span * Math.sin(u * Math.PI), i % 3 === 0)
  }
}
