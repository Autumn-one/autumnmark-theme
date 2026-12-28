import type { Pen } from './api'

export const tau = Math.PI * 2
export const blush = '#f43171'
export const wine = '#a40c40'
export const gold = '#df8b26'
export const sea = '#159f9b'
export const white = '#fffbe9'
export const ink = '#41253f'
export const clamp = (v: number) => Math.min(1, Math.max(0, v))
export const ramp = (t: number, start: number, end: number) => clamp((t - start) / (end - start))
export const out = (t: number) => 1 - (1 - t) ** 3
export const noise = (i: number) => {
  const n = Math.sin(i * 34.81 + 27.9) * 1615.412
  return n - Math.floor(n)
}

type Color = string | CanvasGradient

export function gradient(c: Pen, x: number, y: number, dx: number, dy: number, ...colors: string[]) {
  const paint = c.createLinearGradient(x, y, dx, dy)
  colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color))
  return paint
}

export function path(...xy: number[]) {
  const p = new Path2D()
  p.moveTo(xy[0], xy[1])
  for (let i = 2; i < xy.length; i += 2) p.lineTo(xy[i], xy[i + 1])
  return p
}

export function fill(c: Pen, p: Path2D, color: Color) {
  c.fillStyle = color
  c.fill(p)
}

export function line(c: Pen, p: Path2D, color: Color, width = 1) {
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke(p)
}

export function flare(c: Pen, p: Path2D, color: string, w: number) {
  line(c, p, color + '24', w * 4)
  line(c, p, color + '65', w * 2)
  line(c, p, color, w)
  line(c, p, white, w * .36)
}

export function arc(r: number, start = 0, sweep = tau, aspect = 1) {
  const p = new Path2D()
  p.ellipse(0, 0, r, r * aspect, 0, start, start + sweep, sweep < 0)
  return p
}

export function halo(c: Pen, x: number, y: number, radius: number, color: string, opacity: number) {
  if (radius <= 0 || opacity <= 0) return
  const g = c.createRadialGradient(x, y, 0, x, y, radius)
  g.addColorStop(0, white)
  g.addColorStop(.22, color + 'c8')
  g.addColorStop(1, color + '00')
  c.save()
  c.globalAlpha *= clamp(opacity)
  c.fillStyle = g
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  c.restore()
}

const sparkle = new Path2D('M0 -1 Q.03 -.1 .84 0 Q.04 .06 0 1 Q-.05 .09 -.84 0 Q-.06 -.09 0 -1')
const petal = new Path2D('M0 0 C-5 -4 -10 -17 0 -22 C9 -16 7 -6 0 0')
const chip = path(-1, -.4, .12, -.85, 1, -.25, .31, .86, -.45, .54, -1, -.4)
const flower = new Path2D('M0 0 C-10 -2 -18 -23 -5 -23 Q0 -29 6 -22 C19 -22 9 -4 0 0')

export function glint(c: Pen, x: number, y: number, r: number, color = gold, a = 0) {
  if (r < .25) return
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(r, r)
  fill(c, sparkle, color)
  c.scale(.55, .55)
  fill(c, sparkle, white)
  c.restore()
}

export function shard(c: Pen, x: number, y: number, r: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r, r)
  fill(c, chip, '#516278')
  fill(c, path(-1, -.4, .12, -.85, 1, -.25, .1, 0), '#f1f5fa')
  fill(c, path(-1, -.4, .1, 0, .31, .86, -.45, .54), '#abbdd3')
  line(c, chip, '#465365', .07)
  c.restore()
}

export function blossom(c: Pen, x: number, y: number, r: number, a: number, ivory = false) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(r / 23, r / 23)
  const shape = ivory ? petal : flower
  for (let i = 0; i < (ivory ? 6 : 5); i++) {
    c.rotate(tau / (ivory ? 6 : 5))
    const satin = ivory ? gradient(c, 0, 0, 1, -22, '#c2c649', '#fffde7', '#fffdf6') :
      gradient(c, 0, 0, 1, -23, '#88082e', '#ed1d55', '#ff8395')
    fill(c, shape, satin)
    line(c, shape, ivory ? '#b28b40' : '#be1849', .7)
    line(c, path(0, 0, -2, -15, 0, -6, 3, -13), '#fff4da90', 1)
  }
  fill(c, arc(3.4), '#ffbb27')
  glint(c, -1, -1, 6, white)
  c.restore()
}

export function silk(c: Pen, x: number, y: number, size: number, angle: number, color = blush) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size / 17, size / 22)
  fill(c, petal, color)
  line(c, path(0, -2, 2, -10, 0, -20), '#fff6cd9a', .94)
  c.restore()
}

const heart = new Path2D('M0 94 C-18 69 -101 21 -101 -38 C-101 -94 -35 -114 0 -62 C35 -114 101 -94 101 -38 C101 21 18 69 0 94 Z')
const cracks = new Path2D('M-71 -88 L-50 -63 -49 -44 -14 -39 -44 -42 -61 -31 -59 -52 Z M9 -66 L-9 -12 7 1 -16 34 -15 91 -9 35 16 0 -3 -14 24 -80 Z M6 -48 L34 -33 68 -57 120 -55 65 -52 38 -28 8 -38 Z M-98 -14 L-51 8 -14 4 -50 14 -35 50 -57 12 -106 1 Z M-12 33 L48 20 62 39 53 15 22 19 25 7 15 20Z')
const facets = [
  path(-102, -45, -66, -86, -38, -32, -62, 2),
  path(-62, 2, -35, -32, 0, 73),
  path(0, -61, 64, -92, 32, -30, -36, -32),
  path(0, 74, 32, -30, 73, -5),
  path(70, -6, 91, -78, 108, 1, 0, 94),
  path(-35, -32, 0, 72, 6, -12, 28, -30)
]

export function wave(c: Pen, r: number, color = blush, width = 3) {
  if (r < 1) return
  c.save()
  c.scale(r / 100, r / 100)
  flare(c, heart, color, width * 100 / r)
  c.restore()
}

// The petrification boundary crosses the same gem in both directions.
export function jewel(c: Pen, r: number, stone = 0, litCracks = false) {
  if (r < .1) return
  c.save()
  c.scale(r / 100, r / 100)
  line(c, heart, wine, 13)
  line(c, heart, gradient(c, -60, -70, 51, 77, '#ffb33c', white, '#d8861d', '#fff5a9'), 10)
  c.clip(heart)
  fill(c, heart, gradient(c, -19, -86, 40, 89, '#ffa4c1', '#ff2566', '#af003a', '#fa4f65'))
  if (r >= 16) {
    for (const [i, facet] of facets.entries()) fill(c, facet, i % 2 ? '#fff6df35' : '#80034332')
    line(c, new Path2D('M-88 -38 Q-84 -81 -42 -76 M40 -75 Q68 -81 84 -57'), '#fff5dc', 9)
  }
  if (stone > 0) {
    const edge = 126 - 250 * stone
    c.save()
    c.clip(path(-105, edge + 28, 105, edge - 28, 105, 101, -105, 101))
    fill(c, heart, gradient(c, 20, -94, 50, 94, '#f6fffe', '#aabaca', '#566579', '#32445e'))
    for (const [i, facet] of facets.entries()) fill(c, facet, i % 2 ? '#ffffff62' : '#1c2d423a')
    if (r > 15) {
      line(c, cracks, litCracks ? '#ffb535' : '#e7f5ff', 2.2)
      fill(c, cracks, litCracks ? white : '#2c3b52')
      flare(c, path(-105, edge + 28, 105, edge - 28), litCracks ? gold : sea, 5)
    }
    c.restore()
  }
  c.restore()
}

export function shaft(c: Pen, x: number, y: number, angle: number, length: number, size: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  fill(c, path(-length, 0, -size, -size * .45, 0, 0, -size, size * .45),
    gradient(c, -length, 0, 0, 0, '#d1104900', '#ff3981b0', wine))
  line(c, path(-length * .75, 0, 0, 0), white, 1.2)
  c.rotate(-Math.PI / 2)
  jewel(c, size)
  c.restore()
}
