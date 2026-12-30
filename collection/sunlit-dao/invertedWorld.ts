import { type Pen, tau } from './api'
import {
  type Pair,
  type Curve,
  sample,
  jitter,
  mix,
  smooth,
  pulseAt,
  fraction,
  white,
  place,
  line,
  glow,
  star,
  flare,
  strip,
  ribbon,
  ellipse,
  leaf,
  stone,
  shards,
  scatter,
  lightning,
  layer,
  darkSky
} from './reversalInk'

const { PI, cos, sin, abs, atan2, max, floor } = Math

function waterfall(c: Pen, t: number, base: Pair, top: Pair, width: number, opacity: number) {
  const [x, y] = base,
    [tx, ty] = top
  const rise = smooth(0.25, 0.535, t)
  if (!rise || opacity <= 0) return
  const fn =
    (offset: number, freq: number): Curve =>
    (u) => {
      const curve = sin(u * PI)
      const offsetX = offset * width * (1 + 0.44 * cos(u * 8 - t * 6))
      return [
        mix(x, tx, u) + curve * (78 + 22 * sin(6 * t + 3 * u)) + offsetX + freq * 3 * sin(u * 13 - t * 17),
        mix(y, ty, u) + offsetX * 0.12 + freq * 2 * cos(u * 16 - t * 9)
      ]
    }
  const flow = fn(0, 0)
  ribbon(c, flow, 0, rise, width * 0.94, '#114f60', '#2194a1', opacity)
  for (let i = 0; i < 67; i++) {
    const path = fn(jitter(i) * 0.51, sample(i + 0.3))
    const u = fraction(sample(i + 40) + t * (1.9 + sample(i) * 0.64))
    const h = 0.12 + 0.46 * sample(i)
    strip(c, path, max(0, u - h) * rise, u * rise, 0.41 + 1.9 * sample(i + 77), i % 4 === 0 ? '#82d2ce' : '#fff9dd', 20)
    const [a, b] = path(u * rise)
    if (i % 3 === 0) star(c, a, b, 0, 1, 6, '#fffbdd')
  }
  const [a, b] = flow(rise)
  glow(c, a, b, 34, '#98ebe1', opacity)
}
export function invertedWorld(c: Pen, t: number) {
  const open = smooth(0.017, 0.268, t)
  const split = smooth(0.168, 0.53, t)
  const back = smooth(0.654, 0.913, t)
  const ignite = pulseAt(0.276, 0.047, t)
  const collapse = pulseAt(0.845, 0.047, t)
  const thrust = split * (1 - back)
  const alpha = smooth(0.026, 0.217, t) * (1 - smooth(0.817, 0.959, t))
  const w = 345 + 168 * open + 47 * split - 319 * back
  const rot = -0.016 - smooth(0.191, 0.55, t) * PI - back * PI
  const aX = -42 - 80 * thrust + 30 * back
  const aY = 12 + 81 * thrust + 24 * open
  const bX = 46 + 94 * thrust + 42 * sin(rot)
  const bY = 7 - 109 * thrust - 13 * open
  const rotA = 0.06 - 0.147 * thrust - 0.156 * back
  const tilt = rot + 0.066 * sin(8 * t)
  place(c, jitter(floor(t * 75)) * ignite * 6, jitter(floor(t * 83)) * ignite * 4, 0, 1, 1, () => {
    place(c, 0, 0, -0.133, 1, alpha, () => {
      darkSky(c, 0, 0, 361, 0.95)
      glow(c, 0, 0, 234, '#054555', 0.77)
      for (let i = 0; i < 153; i++) {
        const a = tau * sample(i + 0.6) - 2.05 * t
        const r = sample(i + 1.16) ** 0.46
        const x = 290 * r * cos(a),
          y = r * 158 * sin(a)
        const q = (1.5 + sin(i * 12.3 + 31 * t)) * (1 - r * 0.44)
        star(c, x, y, a, q * 1.6, q, i % 5 ? white : '#ffbc32')
      }
    })
    shards(c, t, false, 0, 0, alpha)
    for (let i = 0; i < 8; i++) {
      const path = ellipse(0, 0, 281 + i * 16, 133 + i * 8, -0.4)
      const a = -6 * t + i * 2.39
      ribbon(
        c,
        path,
        a + 1.71,
        a,
        i % 2 ? 1.4 : 4.7,
        i % 2 ? '#1a7c82' : '#e5a029',
        i % 2 ? '#b7ede4' : '#ffeea7',
        alpha
      )
    }
    layer(c, 'sky', bX, bY, w * 0.8, tilt, alpha)
    layer(c, 'cliff', aX, aY, w, rotA, alpha)
    const water = alpha * smooth(0.197, 0.455, t) * (1 - smooth(0.672, 0.86, t))
    place(c, 0, 0, 0, 1, water, () => {
      layer(c, 'tide', 62 + 46 * cos(7 * t), 196 + 7 * sin(t * 10), 497, -0.117, 1)
      for (let i = 0; i < 2; i++) {
        // Anchor both streams to the waterfall mouths as the upper ridge rotates.
        const ox = (i === 0 ? -0.068 : -0.155) * w * 0.8,
          oy = 0.008 * w
        const end: Pair = [bX + ox * cos(tilt) - oy * sin(tilt), bY + ox * sin(tilt) + oy * cos(tilt)]
        waterfall(c, t, [i === 0 ? 144 : 93, 212], end, i === 0 ? 36 : 19, water)
      }
      scatter(c, fraction(t * 2.84), 116, 199, 185, 134, -1.3, 50, true, 377)
    })
    for (let i = 0; i < 16; i++) {
      const u = fraction(t * 0.95 + sample(i))
      const angle = -0.56 - 0.38 * t + jitter(i) * 0.36
      const reach = 346 * (1 - u ** 1.8)
      const xx = cos(angle) * reach * (i % 2 ? -1 : 1)
      const yy = sin(angle) * reach * (i % 2 ? -1 : 1)
      place(c, xx, yy, i - t * 7, 1.8 * sin(PI * u) * (0.62 + sample(i) * 0.51), thrust, () => stone(c, 0, 0, -0.64, 1))
    }
    const fireOn = smooth(0.116, 0.284, t) * (1 - smooth(0.677, 0.9, t))
    place(c, 0, 0, -0.71 + 0.15 * sin(5 * t) - 0.82 * back, 1, fireOn, () => {
      const k = 322 * fireOn
      for (let i = 0; i < 4; i++) {
        const b = i % 2 === 0 ? 1 : -1
        lightning(
          c,
          0,
          0,
          b * k * (1 + sample(i) * 0.25),
          -13 + jitter(i) * 24,
          (3.6 - i * 0.76) * (0.8 + 0.22 * sin(23 * t)),
          t,
          i * 6
        )
      }
      for (let i = 0; i < 30; i++) {
        const u = fraction(0.98 * t + sample(i))
        const direction = i % 2 === 0 ? -1 : 1
        const dx = direction * 332 * (1 - u)
        const dy = jitter(i + 0.16) * 116 * sin(PI * u)
        const len = sin(PI * u) * 65
        line(c, dx, dy, dx + direction * len, dy + jitter(i + 0.25) * 32, 1.5, '#ffcd71')
        star(c, dx, dy, -0.34, 6, 2, '#fffecc')
      }
      flare(c, 0, 0, 40 + ignite * 106 + 23 * abs(cos(14 * t)), 0.063)
    })
    for (let i = 0; i < 44; i++) {
      const u = fraction(0.77 * t + sample(i + 22))
      const a = 0.53 - 4.45 * u
      const pp = ellipse(0, 3, 378 + jitter(i) * 36, 211 + jitter(i + 40) * 32, -0.215)
      const [x, y] = pp(a)
      const [xx, yy] = pp(a - 0.04)
      place(c, x, y, atan2(yy - y, xx - x) + 0.65 * sin(i + t * 7), sin(PI * u), alpha, () => {
        leaf(c, 0, 0, 0, 0.21 + 0.59 * sample(i + 0.3), u > 0.74)
      })
    }
    scatter(c, (t - 0.23) * 1.71, 0, 0, 388, 243, -0.76, 116)
    shards(c, t + 0.1, true, 0, 0, alpha)
    flare(c, 0, 0, collapse * 185, -0.47)
    if (t > 0.815) {
      for (let i = 0; i < 18; i++) {
        const v = smooth(0.814, 0.997, t)
        const theta = i * 2.4 - 3 * v
        const r = (1 - v) * (0.72 + 0.21 * sample(i))
        leaf(c, 251 * r * cos(theta), 136 * r * sin(theta), theta, v < 1 ? 0.76 * sin(PI * v) : 0, true)
      }
    }
  })
}
