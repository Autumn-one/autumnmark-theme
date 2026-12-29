import type { Pen } from './api'

export type Paint = (c: Pen, time: number, angle: number, power: number) => void
export const tau = Math.PI * 2
export const clamp = (t: number) => Math.min(1, Math.max(0, t))
export const out = (t: number) => 1 - (1 - clamp(t)) ** 3
export const smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t))

// Deterministic positions keep the same shards and sparks under the gallery playhead.
export function seed(i: number) {
  const v = Math.sin(i * 345.13 + 10.237) * 13847.173
  return v - Math.floor(v)
}

type Ink = string | CanvasGradient
export function tint(gradient: CanvasGradient, ...colors: string[]) {
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color))
  return gradient
}

export function place(c: Pen, x: number, y: number, angle = 0, sx = 1, sy = sx) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(sx, sy)
}

export function ring(c: Pen, radius: number, ink: Ink, weight = 1, ratio = 1, rotation = 0, start = 0, end = tau) {
  c.beginPath()
  c.ellipse(0, 0, radius, radius * ratio, rotation, start, end)
  c.strokeStyle = ink
  c.lineWidth = weight
  c.stroke()
}

export function disc(c: Pen, x: number, y: number, radius: number, ink: Ink) {
  c.fillStyle = ink
  c.beginPath()
  c.arc(x, y, radius, 0, tau)
  c.fill()
}

export function glow(c: Pen, x: number, y: number, radius: number, color: string, core = '#fff') {
  const g = c.createRadialGradient(x, y, 0, x, y, radius)
  g.addColorStop(0, core)
  g.addColorStop(.21, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  disc(c, x, y, radius, g)
}

const sparkle = new Path2D('M0 -1 Q.05 -.09 .7 0 Q.08 .06 0 1 Q-.06 .09 -.7 0 Q-.05 -.08 0 -1')
export function star(c: Pen, x: number, y: number, r: number, color = '#ffce65', angle = 0) {
  place(c, x, y, angle, r)
  c.fillStyle = color
  c.fill(sparkle)
  c.scale(.42, .54)
  c.fillStyle = '#fff'
  c.fill(sparkle)
  c.restore()
}

const leaf = new Path2D('M0 0C-24 -32 -10 -51 0 -72C10 -51 24 -32 0 0Z')
const vein = new Path2D('M0 -6Q-7 -25 0 -59Q7 -25 0 -6Z')
export function lotus(c: Pen, size: number, open = 1, warm = false) {
  place(c, 0, 0, 0, size / 72)
  const ink = tint(c.createLinearGradient(0, -72, 0, 0),
    warm ? '#fe907c' : '#1b7caf', warm ? '#ffcd9f' : '#45f0e8', '#f9ffff', warm ? '#c84258' : '#17508c')
  for (const n of [-3, 3, -2, 2, -1, 1, 0]) {
    place(c, 0, 26, n * (.09 + .39 * open), 1 - .087 * Math.abs(n))
    c.fillStyle = ink
    c.fill(leaf)
    c.strokeStyle = '#fff6cd'
    c.lineWidth = 1.5
    c.stroke(leaf)
    c.fillStyle = warm ? '#a52d556e' : '#03488575'
    c.fill(vein)
    c.restore()
  }
  star(c, 0, 21, 15, '#fff29d')
  c.restore()
}

const sickle = new Path2D('M44 -76 A88 88 0 1 0 44 76 C-105 109 -105 -109 44 -76Z')
export function crescent(c: Pen, size: number, angle: number, violet = false) {
  place(c, 0, 0, angle, size / 88)
  c.fillStyle = tint(c.createLinearGradient(-86, -74, 12, 87),
    '#f9ffff', violet ? '#8061ce' : '#0f568b', violet ? '#d7b3ff' : '#0ecddd', '#f9ffff', '#df9738')
  c.fill(sickle)
  c.lineWidth = 1.45
  c.strokeStyle = '#fff6ba'
  c.stroke(sickle)
  ring(c, 93, violet ? '#896bd3' : '#247bb6', 1.3, 1, 0, 1.7, 4.5)
  star(c, -83, 14, 16)
  c.restore()
}

export function sparks(c: Pen, t: number, count: number, reach: number, color = '#0fcfdf', spin = .35) {
  c.save()
  for (let i = 0; i < count; i++) {
    const phase = (t + seed(i + 68)) % 1
    const theta = tau * seed(i) + spin * phase
    const r = (phase * .92 + .08) * reach * (.52 + .48 * seed(i + 17))
    const x = Math.cos(theta) * r
    const y = Math.sin(theta) * r
    const strength = Math.sin(phase * Math.PI)
    const ink = i % 3 ? color : '#ffa72b'
    if (i % 4 === 0) star(c, x, y, strength * (6 + seed(i + 6) * 11), ink, theta)
    else {
      c.strokeStyle = ink
      c.lineWidth = .4 + strength * 1.8
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x * (1 - .1 * strength), y * (1 - .1 * strength))
      c.stroke()
    }
  }
  c.restore()
}

export function flash(c: Pen, size: number, color = '#12def4') {
  glow(c, 0, 0, size, color + '9a')
  place(c, 0, 0, 0, 2.8, .066)
  glow(c, 0, 0, size, color + 'c0')
  c.restore()
  star(c, 0, 0, size * .5, '#ffffc9')
}

export function ripples(c: Pen, t: number, width: number, color = '#167fbb') {
  for (let i = 0; i < 4; i++) {
    const a = (t + i / 4) % 1
    c.save()
    c.globalAlpha *= Math.sin(a * Math.PI)
    const radius = width * (.1 + .9 * a)
    ring(c, radius, color, 2.6 - a, .186)
    ring(c, radius * .97, '#fffae8', 1.2, .186)
    star(c, radius * Math.cos(a * tau), radius * .186 * Math.sin(a * tau), 8)
    c.restore()
  }
}
