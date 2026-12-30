import { api, clamp, type Pen } from './api'

export type Pair = [number, number]
export type Curve = (progress: number) => Pair

function sprite(name: string) {
  const image = new Image()
  if (api.layer === 'interaction' || api.layer === 'gallery') image.src = api.media[name + '.webp']
  return image
}
export const images = { palm: sprite('palm'), roc: sprite('roc'), realms: sprite('realms') }

// Source rows exclude the transparent gutters separating the artwork on each sheet.
const regions = {
  cliff: [images.realms, 0, 477, 1024],
  sky: [images.realms, 481, 562, 1024],
  tide: [images.realms, 1048, 488, 1024],
  body: [images.roc, 0, 572, 1254]
} as const

const { PI, cos, sin, exp, abs, atan2, hypot, min, max, floor } = Math
export const sample = (i: number) => {
  const q = sin(i * 37.597 + 1.2301) * 110593.7
  return q - floor(q)
}
export const jitter = (i: number) => sample(i) * 2 - 1

export const mix = (x: number, y: number, t: number) => x + (y - x) * t
export const smooth = (a: number, b: number, t: number) => {
  const p = clamp((t - a) / (b - a))
  return p * p * (3 - 2 * p)
}
export const pulseAt = (v: number, d: number, t: number) => exp(-(((t - v) / d) ** 2))
export const fraction = (n: number) => n - floor(n)
export const white = '#fffde6'
export function place(c: Pen, x: number, y: number, a: number, k: number, alpha: number, fn: () => void) {
  if (alpha < 0.001 || abs(k) < 0.001) return
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(k, k)
  c.globalAlpha *= clamp(alpha)
  fn()
  c.restore()
}
export function line(c: Pen, x: number, y: number, u: number, v: number, w: number, color: string) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  stroke(c, w, color)
}
export function stroke(c: Pen, w: number, color: string) {
  c.lineWidth = w
  c.strokeStyle = color
  c.stroke()
}
function polygon(c: Pen, points: Pair[], col: string) {
  c.fillStyle = col
  c.beginPath()
  for (const a of points) c.lineTo(...a)
  c.closePath()
  c.fill()
}
export function glow(c: Pen, x: number, y: number, r: number, color: string, a: number) {
  if (r < 0.05 || a <= 0.001) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(0.18, color + 'a1')
  g.addColorStop(0.48, color + '48')
  g.addColorStop(1, color + '00')
  const k = c.globalAlpha
  c.globalAlpha *= clamp(a)
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
  c.globalAlpha = k
}
export function star(c: Pen, x: number, y: number, a: number, r: number, l: number, col: string) {
  if (r <= 0 || l <= 0) return
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(r, l)
  c.beginPath()
  c.moveTo(-1, 0)
  c.quadraticCurveTo(-0.019, -0.04, 0, -1)
  c.quadraticCurveTo(0.027, -0.042, 1, 0)
  c.quadraticCurveTo(0.025, 0.041, 0, 1)
  c.quadraticCurveTo(-0.027, 0.04, -1, 0)
  c.fillStyle = col
  c.fill()
  c.restore()
}
export function flare(c: Pen, x: number, y: number, size: number, angle = 0) {
  if (size < 0.001) return
  glow(c, x, y, 1.18 * size, '#f89a09', 0.68)
  glow(c, x, y, 0.48 * size, '#ffdf45', 0.9)
  c.save()
  c.globalCompositeOperation = 'screen'
  glow(c, x, y, size * 0.25, '#ffffcc', 1)
  star(c, x, y, angle, size * 1.5, size * 0.166, '#fff6a7')
  star(c, x, y, angle + 0.87, size * 0.31, size * 0.17, '#ffffea')
  star(c, x, y, angle, size * 1.16, size * 0.123, '#ffffff')
  c.restore()
}
export function strip(c: Pen, fn: Curve, a: number, b: number, width: number, color: string, n = 50) {
  if (abs(a - b) < 0.0001 || width < 0.03) return
  c.beginPath()
  for (let i = 0; i <= n * 2; i++) {
    const u = 1 - abs(i - n) / n
    const v = mix(a, b, u)
    const [x, y] = fn(v),
      [xx, yy] = fn(v + 0.0005)
    const h = (width * sin(PI * u) ** 0.77 * (i > n ? -1 : 1)) / (2 * hypot(xx - x, yy - y) + 0.0001)
    c.lineTo(x - (yy - y) * h, y + (xx - x) * h)
  }
  c.fillStyle = color
  c.fill()
}
export function ribbon(c: Pen, fn: Curve, a: number, b: number, w: number, col: string, hl: string, alpha = 1) {
  if (alpha <= 0.004 || w <= 0.01) return
  c.save()
  const al = c.globalAlpha * clamp(alpha)
  c.globalAlpha = al * 0.2
  strip(c, fn, a, b, 2.8 * w, col)
  c.globalAlpha = al * 0.82
  strip(c, fn, a, b, w, col)
  c.globalAlpha = al
  strip(c, fn, mix(a, b, 0.15), b, w * 0.49, hl)
  strip(c, fn, mix(a, b, 0.36), b, max(1, w * 0.125), white)
  c.restore()
}
export const ellipse =
  (x: number, y: number, rx: number, ry: number, tilt: number): Curve =>
  (a) => [x + rx * cos(a) * cos(tilt) - ry * sin(a) * sin(tilt), y + rx * cos(a) * sin(tilt) + ry * sin(a) * cos(tilt)]
export function leaf(c: Pen, x: number, y: number, rot: number, m: number, green = false) {
  place(c, x, y, rot, m, 1, () => {
    const col = green ? '#20765a' : '#b16019'
    c.beginPath()
    c.moveTo(-13, 0)
    c.quadraticCurveTo(3, -11, 15, 0)
    c.quadraticCurveTo(-1, 10, -13, 0)
    c.fillStyle = col
    c.fill()
    c.beginPath()
    c.moveTo(-13, 0)
    c.quadraticCurveTo(3, -11, 15, 0)
    c.lineTo(0, 0)
    c.fillStyle = green ? '#78b445' : '#ffcc48'
    c.fill()
    line(c, -16, 0, 12, 0, 0.86, '#fff8ac')
  })
}
export function stone(c: Pen, x: number, y: number, rot: number, m: number) {
  place(c, x, y, rot, m, 1, () => {
    polygon(
      c,
      [
        [-10, -3],
        [-2, -9],
        [9, -4],
        [14, 4],
        [-5, 9]
      ],
      '#112e37'
    )
    polygon(
      c,
      [
        [-10, -3],
        [-2, -9],
        [9, -4],
        [1, 0]
      ],
      '#427473'
    )
    polygon(
      c,
      [
        [1, 0],
        [9, -4],
        [14, 4],
        [7, 5]
      ],
      '#255460'
    )
    line(c, -9, -3, -2, -9, 1.2, '#c48c33')
    line(c, -2, -9, 9, -4, 1.2, '#ffd164')
    line(c, -3, -7, 1, 0, 0.86, '#ffe38d')
  })
}
export function shards(c: Pen, t: number, front: boolean, x = 0, y = 0, fade = 1) {
  if (fade <= 0) return
  for (let i = 0; i < 76; i++) {
    const d = sample(i + 0.7)
    if (d > 0.78 !== front) continue
    const v = fraction(t * 0.85 + sample(i + 32))
    const r = (1 - v ** 2) * (0.35 + 0.74 * sample(i + 50)) * smooth(0, 0.27, t)
    const a = i * 2.4 - 4 * t - 3 * v * v
    const pt = ellipse(x, y, r * 422, r * 217, -0.27)
    const [px, py] = pt(a)
    place(c, px, py, a + t * 5 + i, 0.25 + 0.95 * d, sin(PI * v) * fade, () => {
      if (i % 4 === 0) stone(c, 0, 0, a * 2, 0.4 + 0.51 * d)
      else if (i % 3 === 1) leaf(c, 0, 0, t * 6, 0.34 + 0.48 * d, v > 0.75)
      else star(c, 0, 0, 1.35, d * 8 + 2, 1.5, sin(a) > 0 ? '#d79627' : white)
    })
  }
}
export function scatter(
  c: Pen,
  t: number,
  x: number,
  y: number,
  rx: number,
  ry: number,
  angle: number,
  n: number,
  wet = false,
  seed = 44
) {
  if (t < 0 || t >= 1) return
  for (let i = 0; i < n; i++) {
    const a = angle + jitter(i + seed) * 1.66
    const z = sample(i + 1.28)
    const u = clamp((t - 0.115 * sample(i + 0.5)) / (0.65 + 0.28 * z))
    if (u <= 0 || u >= 1) continue
    const w = 0.3 + 0.7 * sample(i + seed + 31.18)
    const v = (1 - (1 - u) ** 1.62) * w
    const xx = x + cos(a) * rx * v,
      yy = y + sin(a) * ry * v + u * u * ry * (wet ? 0.92 : 0.24)
    const dx = cos(a) * rx * w * (1 - u) ** 0.62
    const dy = sin(a) * ry * w * (1 - u) ** 0.62 + ry * (wet ? 1.12 : 0.3) * u
    const r = (0.5 + 2 * sample(i + 11.9)) * (1 - u ** 2)
    const l = (wet ? 0.025 : 0.07) * r
    c.save()
    c.globalAlpha *= clamp(min(1, u * 12, 3 * (1 - u)))
    line(c, xx, yy, xx - dx * l, yy - dy * l, r * (wet ? 2.5 : 2), wet ? '#127d986e' : '#e5982889')
    line(c, xx, yy, xx - dx * l, yy - dy * l, r, wet ? '#dbffff' : '#fff0a0')
    if (i % 12 === 0) star(c, xx, yy, a, r * 4, r * 2.2, white)
    c.restore()
  }
}
export function lightning(c: Pen, x: number, y: number, u: number, v: number, w: number, t: number, p: number) {
  if (w < 0.04) return
  const len = hypot(u - x, v - y)
  const phase = t * 19,
    i0 = floor(phase),
    m = smooth(0, 1, fraction(phase))
  c.save()
  c.translate(x, y)
  c.rotate(atan2(v - y, u - x))
  c.beginPath()
  c.moveTo(0, 0)
  for (let i = 1; i < 25; i++) {
    const f = i / 25
    const a = mix(jitter(i + p + 82 * i0), jitter(i + p + 82 * (i0 + 1)), m)
    const y = (a * len * 0.032 + sin(f * 15 + p) * len * 0.035) * sin(PI * f)
    c.lineTo(len * f, y)
    if (i % 7 === 2) {
      c.lineTo(len * f + 6, y - 12)
      c.lineTo(len * f + 26, y - 20)
      c.moveTo(len * f, y)
    }
  }
  c.lineTo(len, 0)
  stroke(c, w * 5, '#ff830d2c')
  stroke(c, w * 2.7, '#ffaf2590')
  stroke(c, w * 1.6, '#ffd344')
  stroke(c, w, '#fffbe4')
  c.restore()
}
export function layer(
  c: Pen,
  key: keyof typeof regions,
  x: number,
  y: number,
  w: number,
  a = 0,
  opacity = 1,
  flip = false
) {
  const [src, sy, sh, sw] = regions[key]
  if (!src.naturalWidth) return
  place(c, x, y, a, w / sw, opacity, () => {
    if (flip) c.scale(-1, 1)
    c.drawImage(src, 0, sy, sw, sh, -sw / 2, -sh / 2, sw, sh)
  })
}
export function darkSky(c: Pen, x: number, y: number, r: number, alpha: number) {
  place(c, x, y, -0.26, r, alpha, () => {
    c.scale(1, 0.59)
    glow(c, 0, 0, 1.36, '#0c636f', 0.76)
    glow(c, 0.06, -0.025, 1.13, '#002f46', 1)
    glow(c, -0.1, 0, 0.87, '#081f32', 1)
  })
}
