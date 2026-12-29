import { clamp, noise, tau, type Pen } from './api'

export const jade = '#087966'
export const deep = '#093d42'
export const mint = '#55efcd'
export const gold = '#e59a38'
export const ivory = '#fff6cd'
export const rose = '#b72957'
export const pink = '#ff91a5'
export const lilac = '#904baf'
export type Ink = string | CanvasGradient

export function gradient(c: Pen, x: number, y: number, x2: number, y2: number, ...colors: string[]) {
  const g = c.createLinearGradient(x, y, x2, y2)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}

export function stroke(c: Pen, color: Ink, width = 1) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

const shapes = new Map<string, Path2D>()

export function path(c: Pen, d: string, fill: Ink | null, outline?: Ink, width = .65) {
  let p = shapes.get(d)
  if (!p) {
    p = new Path2D(d)
    if (shapes.size < 128) shapes.set(d, p)
  }
  if (fill) {
    c.fillStyle = fill
    c.fill(p)
  }
  if (outline) {
    c.lineWidth = width
    c.strokeStyle = outline
    c.stroke(p)
  }
}

export function disc(c: Pen, x: number, y: number, radius: number, color: Ink) {
  if (radius <= .01) return
  c.beginPath()
  c.arc(x, y, radius, 0, tau)
  c.fillStyle = color
  c.fill()
}

export function halo(c: Pen, x: number, y: number, r: number, color: string, core = ivory) {
  if (r <= .01) return
  const glow = c.createRadialGradient(x, y, 0, x, y, r)
  glow.addColorStop(0, core)
  glow.addColorStop(.26, color + 'af')
  glow.addColorStop(.65, color + '42')
  glow.addColorStop(1, color + '00')
  disc(c, x, y, r, glow)
}

export function star(c: Pen, x: number, y: number, r: number, tone = gold) {
  if (r <= .05) return
  halo(c, x, y, r * 1.45, tone)
  c.save()
  c.translate(x, y)
  c.scale(r, r)
  path(c, 'M0 -1Q.06 -.11 .78 0Q.06 .11 0 1Q-.06 .11 -.78 0Q-.06 -.11 0 -1', '#ffffee')
  c.restore()
}

export function ring(c: Pen, r: number, color: Ink, width = 1, a = 0, sweep = tau) {
  c.beginPath()
  c.arc(0, 0, Math.max(.01, r), a, a + sweep, sweep < 0)
  stroke(c, color, width)
}

export function flare(c: Pen, tone: string, width: number) {
  stroke(c, tone + '30', width * 6)
  stroke(c, tone, width * 2)
  stroke(c, ivory, width * .81)
}

export function petal(c: Pen, x: number, y: number, size: number, a: number) {
  if (size < .1) return
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(size * (.72 + .24 * Math.sin(2.5 * a)), size)
  path(c, 'M0 .72C-.86 .27 -.78 -.94 0 -.6C.62 -1.08 .94 .1 0 .72', gradient(c, 0, .7, .2, -.7, rose, pink, '#fff6ef'), '#de6581', .065)
  c.restore()
}

export function blossom(c: Pen, x: number, y: number, r: number, a = 0) {
  if (r < .1) return
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(r, r)
  const silk = gradient(c, 0, 0, .21, -1, '#ac1244', '#ff8297', '#fff4e7')
  for (let i = 0; i < 5; i++) {
    c.rotate(tau / 5)
    path(c, 'M0 0C-.13 -.22 -.85 -.88 -.21 -1Q0 -1 .06 -.93C.6 -1.02 .53 -.37 0 0', silk, '#cf4564', .029)
    if (r > 6) path(c, 'M0 0L-.14 -.48M0 0L.09 -.65', null, '#ffdfcb', .035)
    disc(c, 0, -.25, .065, '#ffdb66')
  }
  disc(c, 0, 0, .15, '#ffcf60')
  c.restore()
}

export function scatter(c: Pen, t: number, count: number, reach: number, flowers = false, tone = gold) {
  for (let i = 0; i < count; i++) {
    const u = clamp((t - .19 * noise(i)) / .8)
    const a = i * 2.4 + (flowers ? -u * 1.14 : .12 * u)
    const d = (1 - (1 - u) ** 2) * reach * (.29 + .71 * noise(i + 3))
    const x = d * Math.cos(a)
    const y = d * Math.sin(a) + (flowers ? 32 : 11) * u ** 2
    const r = Math.sin(Math.PI * u) * (1.5 + noise(i + 13) * 6)
    if (flowers && i % 4 !== 0) petal(c, x, y, r * 1.5, i + 6 * u)
    else if (i % 3) star(c, x, y, r, tone)
    else {
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x * .76, y * .76)
      stroke(c, tone + 'b0', .05 + r / 6)
    }
  }
}
