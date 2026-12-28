import type { Pen } from './api'

export const tau = Math.PI * 2
export const clamp = (t: number) => Math.min(1, Math.max(0, t))
export const ease = (t: number) => 1 - (1 - clamp(t)) ** 3
export const frac = (t: number) => t - Math.floor(t)
export const teal = '#118b92'
export const blue = '#166d99'
export const amber = '#e18723'
export const rose = '#c44463'
type Paint = string | CanvasGradient
const paths = new Map<string, Path2D>()

export function shape(c: Pen, d: string, fill?: Paint, stroke?: Paint, width = 1) {
  let path = paths.get(d)
  if (!path) {
    path = new Path2D(d)
    paths.set(d, path)
  }
  if (fill) {
    c.fillStyle = fill
    c.fill(path)
  }
  if (stroke) {
    c.lineWidth = width
    c.strokeStyle = stroke
    c.stroke(path)
  }
}

export function gradient(c: Pen, x: number, y: number, dx: number, dy: number, ...stops: string[]) {
  const g = c.createLinearGradient(x, y, dx, dy)
  stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color))
  return g
}

export function dot(c: Pen, x: number, y: number, r: number, color: Paint, h = r) {
  c.beginPath()
  c.ellipse(x, y, r, h, 0, 0, tau)
  c.fillStyle = color
  c.fill()
}

export function arc(c: Pen, r: number, color: Paint, width = 1, from = 0, angle = tau) {
  c.beginPath()
  c.arc(0, 0, r, from, from + angle)
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

export function glow(c: Pen, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, '#fffef9')
  g.addColorStop(0.17, color + 'cf')
  g.addColorStop(0.52, color + '51')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

export function glint(c: Pen, x: number, y: number, r: number, color: string) {
  c.save()
  c.translate(x, y)
  c.scale(r, r)
  glow(c, 0, 0, 2, color)
  shape(c, 'M0 -1.65Q.09 -.08 1.1 0Q.1 .09 0 1.65Q-.1 .09 -1.1 0Q-.09 -.08 0 -1.65', '#fffef3')
  c.restore()
}

export function pearl(c: Pen, x: number, y: number, r: number, gold = false) {
  const g = c.createRadialGradient(x - 0.3 * r, y - 0.4 * r, 0, x, y, r)
  g.addColorStop(0, '#fff')
  g.addColorStop(0.25, gold ? '#fff692' : '#bcfffc')
  g.addColorStop(0.64, gold ? '#ffaf29' : '#2fc5c2')
  g.addColorStop(0.9, gold ? '#b33c17' : '#175779')
  g.addColorStop(1, gold ? '#fff398' : '#efffff')
  dot(c, x, y, r, g)
  dot(c, x - r * 0.24, y - r * 0.38, r * 0.17, '#fff')
}

export function leaf(c: Pen, x: number, y: number, r: number, angle: number, color = teal) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r, r)
  shape(c, 'M0 0Q-.69 -.56 .12 -1.44Q.54 -.64 0 0', color)
  shape(c, 'M0 0Q-.19 -.49 .12 -1.44Q.54 -.64 0 0', '#c7ffef88')
  c.restore()
}

export function petal(c: Pen, x: number, y: number, r: number, angle: number, blush = false) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r, r)
  const g = gradient(c, 0, 0, 0.22, -1, blush ? '#c9315b' : '#329da6', blush ? '#ffb7ce' : '#c9f5ee', '#fffcf2')
  shape(
    c,
    'M0 .1C-.48 -.27 -.54 -1.21 -.05 -.99C.38 -1.22 .53 -.54 0 .1',
    g,
    blush ? '#d3527ba6' : '#418e9f99',
    0.026
  )
  shape(c, 'M0 .1Q-.19 -.56 -.05 -.99Q-.32 -.33 0 .1', '#fff')
  c.restore()
}

export function flower(c: Pen, x: number, y: number, r: number, angle: number, blush = false, n = 5) {
  for (let i = 0; i < n; i++) petal(c, x, y, r, angle + (i * tau) / n, blush)
  pearl(c, x, y, r * 0.175, true)
  for (let i = 0; i < 10; i++)
    dot(c, x + Math.cos((i * tau) / 10) * r * 0.24, y + Math.sin((i * tau) / 10) * r * 0.24, r * 0.033, '#ffda75')
}

export function scatter(c: Pen, t: number, color: string, count: number, radius: number, inward = false) {
  for (let i = 0; i < count; i++) {
    const p = frac(t + i * 0.618)
    const angle = i * 2.4 + (inward ? -p : p) * 0.36
    const r = radius * (inward ? 1 - p : p) * (0.62 + 0.38 * Math.sin(i * 23))
    const x = Math.cos(angle) * r
    const y = Math.sin(angle) * r
    c.save()
    c.globalAlpha *= Math.sin(Math.PI * p)
    if (i % 6 === 1) glint(c, x, y, 4 + 4 * frac(i * 0.23), color)
    else dot(c, x, y, 1 + 1.8 * frac(i * 0.29), color)
    c.restore()
  }
}

export function formation(c: Pen, r: number, spin: number, color: string, n: number) {
  c.save()
  c.rotate(spin)
  c.scale(r / 100, r / 100)
  arc(c, 100, color, 0.8)
  arc(c, 98, '#fff9d9', 0.9)
  arc(c, 85, color, 1.6)
  arc(c, 68, color, 0.45)
  for (let i = 0; i < n; i++) {
    c.rotate(tau / n)
    c.save()
    c.scale(8 / n, 1)
    shape(c, 'M-32 -78L0 -62L32 -78M-15 -81L0 -72L15 -81M-22 -88H-11L0 -100L11 -88H22', undefined, color, 0.82)
    shape(c, 'M0 -105L6 -93L0 -80L-6 -93Z', color, '#ffeeb5', 0.86)
    shape(c, 'M0 -101L2 -93L0 -88L-2 -93Z', '#fff')
    c.restore()
    c.save()
    for (let j = 1; j < 12; j++) {
      c.rotate(tau / n / 12)
      if (j === 6) shape(c, 'M0 -96L3 -91L0 -86L-3 -91Z', color)
      else shape(c, 'M0 -95V-91', undefined, color, 0.68)
    }
    c.restore()
  }
  c.restore()
}
