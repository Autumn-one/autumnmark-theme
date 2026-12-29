import type { Pen } from './api'

export const tau = Math.PI * 2
export const violet = '#8035dc'
export const jade = '#00aa83'
export const gold = '#c07a23'
export const ruby = '#dc205a'
export const ivory = '#fff8ca'
export const night = '#32104f'
export const clamp = (v: number) => Math.max(0, Math.min(1, v))
export const out = (v: number) => 1 - (1 - clamp(v)) ** 3
export const ease = (v: number) => (1 - Math.cos(clamp(v) * Math.PI)) / 2
export const noise = (i: number) => {
  const n = Math.sin(227.15 * i + 57) * 3279.687
  return n - Math.floor(n)
}

export function ramp(c: Pen, x: number, y: number, x2: number, y2: number, ...colors: string[]) {
  const g = c.createLinearGradient(x, y, x2, y2)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}

export function haze(c: Pen, x: number, y: number, radius: number, color: string, opacity = 1) {
  if (radius <= 0 || opacity <= 0) return
  const g = c.createRadialGradient(x, y, 0, x, y, radius)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(0.12, color + 'ec')
  g.addColorStop(0.44, color + '62')
  g.addColorStop(1, color + '00')
  const alpha = c.globalAlpha
  c.globalAlpha *= clamp(opacity)
  c.fillStyle = g
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  c.globalAlpha = alpha
}

export function path(
  c: Pen,
  p: Path2D,
  fill: string | CanvasGradient,
  line?: string | CanvasGradient,
  width = 0.6
) {
  c.fillStyle = fill
  c.fill(p)
  if (line) {
    c.strokeStyle = line
    c.lineWidth = width
    c.stroke(p)
  }
}

const glint = new Path2D(
  'M0 -1 Q.04 -.08 .14 -.053 L.88 0 .14 .053 Q.04 .08 0 1 Q-.04 .08 -.14 .053 L-.88 0 -.14 -.053 Q-.04 -.08 0 -1'
)
const prism = new Path2D('M0 -1 L.51 -.13 .37 .38 0 1 -.37 .38 -.51 -.13Z')
const facet = new Path2D('M0 -1 L-.05 .06 -.51 -.13ZM-.05 .06L.51 -.13 0 1Z')
export function star(c: Pen, x: number, y: number, r: number, color = ivory, angle = 0) {
  if (r <= 0) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r, r)
  path(c, glint, color)
  c.restore()
}

export function jewel(c: Pen, x: number, y: number, r: number, color = violet, angle = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r, r)
  path(c, prism, ramp(c, -0.36, -1, 0.4, 0.83, night, color, '#fff4fe', color, night), ivory, 0.055)
  path(c, facet, '#ffffff77')
  c.restore()
}

export function arc(
  c: Pen,
  r: number,
  color: string | CanvasGradient,
  width: number,
  a = 0,
  b = tau
) {
  c.beginPath()
  c.arc(0, 0, Math.max(0.01, r), a, b)
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

export function flare(c: Pen, r: number, color: string, alpha = 1) {
  c.save()
  c.globalAlpha *= clamp(alpha)
  haze(c, 0, 0, r * 1.15, color, 0.8)
  c.scale(1, 0.08)
  haze(c, 0, 0, r * 1.8, color)
  c.restore()
  star(c, 0, 0, r * 0.69, '#ffffff', 0.14)
}

export function shock(c: Pen, t: number, color: string, inner = 26, outer = 129) {
  if (t <= 0 || t >= 1) return
  c.save()
  const r = inner + (outer - inner) * out(t)
  c.globalAlpha *= Math.sin(Math.PI * t) ** 0.75
  const rim = c.createRadialGradient(0, 0, 0.68 * r, 0, 0, r)
  rim.addColorStop(0, color + '00')
  rim.addColorStop(0.65, color + '1a')
  rim.addColorStop(0.87, color + '87')
  rim.addColorStop(0.9, '#fffffff2')
  rim.addColorStop(1, color + '00')
  c.fillStyle = rim
  c.fillRect(-r, -r, r * 2, r * 2)
  for (let i = 0; i < 47; i++) {
    const a = i * 2.4
    const d = r * (0.87 + 0.18 * noise(i))
    const length = (1 - t) * (5 + noise(i + 6) * 34)
    c.save()
    c.rotate(a)
    c.strokeStyle = i % 3 === 0 ? ivory : color + 'a0'
    c.lineWidth = 0.28 + noise(i + 3)
    c.beginPath()
    c.moveTo(d - length, 0)
    c.lineTo(d, 0)
    c.stroke()
    c.restore()
  }
  c.restore()
}

const rune = new Path2D(
  'M-13 -96 Q-5 -95 0 -103 Q5 -95 13 -96 L6 -92 0 -83 -6 -92 Z M-5 -94 L0 -88 5 -94 0 -99Z'
)
export function ring(c: Pen, r: number, turn: number, color = violet, count = 8) {
  c.save()
  c.rotate(turn)
  c.scale(r / 100, r / 100)
  const gilt = ramp(c, -80, -80, 91, 62, night, color, ivory, color, gold)
  arc(c, 96, color + '4f', 5)
  arc(c, 96, gilt, 1.6)
  arc(c, 92, '#fff9dd', 0.78)
  arc(c, 87, color, 0.62)
  arc(c, 104, gold, 0.5)
  for (let i = 0; i < count; i++) {
    c.rotate(tau / count)
    path(c, rune, gilt, ivory, 0.43)
    jewel(c, 0, -95, 5.5, color)
    arc(c, 99, ivory, 0.8, 0.06, tau / count - 0.06)
    for (let j = 1; j < 6; j++) {
      const a = ((j / 6) * tau) / count
      arc(c, 89, color, j === 3 ? 5 : 2, a - 0.006, a + 0.006)
    }
  }
  c.restore()
}

// A fixed sequence lets the gallery scrub in either direction without resampling the shards.
export function shards(c: Pen, t: number, r: number, color: string, n = 32, spin = 0.7) {
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < n; i++) {
    const u = clamp((t - noise(i) * 0.18) * 1.27)
    if (!u || u >= 1) continue
    const a = i * 2.4 + spin * u * (0.55 + noise(i + 2))
    const d = (0.11 + 0.89 * out(u)) * (0.42 + 0.61 * noise(i + 9)) * r
    const x = Math.cos(a) * d,
      y = Math.sin(a) * d
    const size = (1.6 + 5 * noise(i + 5)) * Math.sin(Math.PI * u) ** 0.55
    c.globalAlpha = alpha * clamp((1 - u) * 3.5)
    if (i % 3 === 0) star(c, x, y, size * 1.6, i % 2 ? ivory : color, a)
    else jewel(c, x, y, size, i % 4 ? color : gold, a + u * 3)
  }
  c.restore()
}

const tine = new Path2D('M-7 25 Q-7 -4 0 -45 Q8 -6 7 25 L0 34Z')
const band = new Path2D('M-65 -14 Q-31 3 0 12 Q31 3 65 -14 L50 17 Q21 22 0 39 Q-21 22 -50 17Z')
export function crown(c: Pen, t: number) {
  const metal = ramp(c, -40, -24, 35, 23, '#74401b', ivory, '#bf772d', '#ffedac', '#a95a23')
  for (let i = -4; i <= 4; i++) {
    c.save()
    const a = Math.abs(i)
    c.translate(i * 12, -3 + a * 2)
    c.rotate(i * (0.12 + 0.25 * (1 - t)))
    c.scale(1, (1 - 0.1 * a) * (0.12 + 0.88 * t))
    path(c, tine, metal, '#744323', 0.6)
    jewel(c, 0, -14, 14, i % 2 ? ruby : violet)
    c.restore()
  }
  path(c, band, ramp(c, 0, -10, 0, 35, ivory, '#ac5a21', ivory, '#915125'), night, 0.8)
  for (let i = -3; i <= 3; i++) jewel(c, 14 * i, 13 - i * i, 7, violet, 0.25 * i)
  jewel(c, 0, 11, 30)
  star(c, -4, 2, 11)
}

const stalk = new Path2D('M-3 70 L-6 -23 -9 -32 0 -44 9 -32 6 -23 3 70 0 95Z')
const sickle = new Path2D(
  'M-17 -20 L-27 -51 -13 -44 -3 -69 4 -53 Q63 -58 87 20 Q51 -25 22 -18 L32 -12 11 -14 0 -26Z'
)
const edge = new Path2D('M4 -47 Q58 -52 87 20 Q43 -38 4 -28L22 -37Z')
export function scythe(c: Pen, x: number, y: number, angle: number, scale: number, color = jade) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(scale, scale)
  const rim = ramp(c, -14, -57, 47, 3, ivory, gold, ivory, gold)
  path(c, stalk, ramp(c, -6, 0, 6, 0, night, color, ivory, night), rim, 1.2)
  path(c, sickle, ramp(c, 12, -55, 6, 0, night, color, night), rim, 1.2)
  path(c, edge, ramp(c, 20, -20, 52, -49, ivory, color, '#ffffff'), ivory, 0.7)
  jewel(c, 0, -35, 18, color === jade ? jade : ruby)
  star(c, 0, -40, 10)
  c.restore()
}

const moon = new Path2D('M-103 14 Q-6 -79 103 14 Q-6 -39 -103 14Z')
export function crescent(c: Pen, t: number, angle: number, color = jade) {
  c.save()
  c.rotate(angle)
  c.translate(0, 40 - 61 * out(t))
  c.scale(0.24 + 0.76 * out(t * 2), 0.75 + 0.5 * t)
  path(c, moon, ramp(c, -94, 0, 94, 0, color + '00', color, ivory, color, color + '00'), color, 0.7)
  c.translate(0, -6)
  c.scale(1, 0.82)
  path(c, moon, '#f3fffdbc')
  c.translate(0, -10)
  c.scale(0.9, 0.91)
  path(c, moon, color + '44')
  c.restore()
}
