import { ease, type Pen } from '../arcs/ink'
import {
  alpha,
  bone,
  chips,
  dot,
  glow,
  gold,
  light,
  mint,
  place,
  poly,
  rise,
  rnd,
  shape,
  spine
} from './ink'
import { deep, ember, flare, gradient, jade, ripple } from './light'

const { abs, sin, cos, PI } = Math

// The edge player fits an 800 × 272 strip into each pane. Keep the sun and moon circular.
function sky(c: Pen, t: number, night: boolean) {
  const { a, d } = c.getTransform()
  const y = -52 - (night ? 95 : 106) * ease(t / 0.49)
  const reveal = ease(t / 0.28)
  const shatter = night ? rise(t, 0.46, 0.61) : 0
  const light = night ? jade : ember
  const mist = c.createLinearGradient(0, -265, 0, -15)
  mist.addColorStop(0, night ? '#15445200' : '#ffb13500')
  mist.addColorStop(0.72, night ? '#105062e8' : '#ffba45ad')
  mist.addColorStop(1, night ? '#0b424c' : '#ffdc85')
  place(c, 0, 0, 0, 1, reveal)
  c.fillStyle = mist
  c.fillRect(-400, -265, 800, 266)
  c.restore()
  place(c, 0, y, 0, d / a, 1)
  alpha(c, reveal * (1 - shatter))
  glow(c, 0, 0, 126, light, 0.9)
  if (night) {
    shape(c, 'M-10 -58A59 59 0 1 0 56 16A51 51 0 0 1 -10 -58Z', '#dbfff4', jade, 2)
    flare(c, -43, 37, 27, jade)
  } else {
    const sun = gradient(c.createLinearGradient(0, -64, 0, 61), '#c72c19', '#fa5014', '#ffb52a')
    dot(c, 0, 0, 65, '#fff0a5')
    dot(c, 0, 0, 62, sun)
    for (let i = 0; i < 16; i++) {
      const a = (i * PI) / 15
      place(c, 0, 0, a)
      poly(c, [68, -1.5, 85 + 25 * rnd(i) + sin(t * 18 + i) * 8, 0, 68, 1.5], '#ffb241')
      c.restore()
    }
  }
  c.restore()
  for (let i = 0; i < 12; i++) {
    const x = (i % 2 ? -1 : 1) * (29 + rnd(i) * 305) + (t - 0.4) * 110
    const w = 28 + rnd(i + 17) * 107
    const h = y + 94 * rnd(i + 28) - 44
    place(c, x, h)
    alpha(c, reveal * (1 - shatter))
    poly(c, [-w, 0, -w * 0.4, -3, 9, -3, 14, -6, w, 0], night ? '#9af4de99' : '#fff0b9')
    c.restore()
  }
}

function dunes(c: Pen, t: number, layer: number) {
  const z = ease((t - layer * 0.054) * 3.1)
  if (z <= 0) return
  const crest = new Path2D()
  const ridge = new Path2D()
  const travel = t * (1.9 + layer * 0.94)
  for (let x = -410; x <= 410; x += 5) {
    const y =
      -95 +
      layer * 24 +
      17 * sin(x * 0.011 + travel + layer * 4) +
      11 * cos(x * 0.021 + layer - travel) -
      abs(x) * 0.08
    crest.lineTo(x, y * z)
    ridge.lineTo(x, y * z)
  }
  crest.lineTo(410, 4)
  crest.lineTo(-410, 4)
  const color = ['#dc742d', '#bb491c', '#81331d', '#4c251d'][layer]
  shape(
    c,
    crest,
    gradient(c.createLinearGradient(0, -145 + layer * 25, 0, 0), gold, color, '#592219')
  )
  shape(c, ridge, null, color, 5)
  shape(c, ridge, null, light, 2)
}

function crest(c: Pen, t: number, side: number) {
  const push = ease(t / 0.76)
  const size = sin(PI * rise(t, 0, 0.93)) ** 0.72
  if (!size) return
  place(c, side * (32 + 356 * push), -17, 0, side * size, size)
  const goldDust = gradient(
    c.createLinearGradient(0, -162, 0, 0),
    '#fff6ac',
    '#f7961c',
    '#ad3615',
    '#572320'
  )
  shape(
    c,
    'M-402 17Q-215 4 -99 -95Q-33 -164 77 -153Q9 -156 3 -88Q-2 -34 107 9L53 17Z',
    goldDust,
    '#bc5015',
    2
  )
  shape(
    c,
    'M-368 11Q-185 -16 -78 -111Q-11 -176 88 -153Q-14 -158 -81 -93Q-189 -7 -368 11',
    '#ffef8c'
  )
  shape(c, 'M-247 12Q-95 -31 -47 -98L-61 -71Q-29 -117 -12 -117Q-61 -47 83 12Z', '#cc541a')
  shape(c, 'M-138 16Q-37 -16 -38 -72Q-11 -7 85 11Z', '#8e311d')
  shape(
    c,
    'M-170 12Q-10 -52 13 -153Q-17 -46 -170 12M-273 -21Q-130 -104 -82 -154Q-137 -81 -273 -21',
    '#ffc342'
  )
  for (let i = 0; i < 138; i++) {
    const u = (rnd(i) + t * 1.78) % 1
    const x = -264 + u * 404
    const y =
      -7 - sin(u * PI * 0.66) ** 2 * (108 + rnd(i * 7) * 96) + 350 * Math.max(0, u - 0.73) ** 2
    const r = 0.6 + rnd(i + 97) ** 3 * 3.1
    c.fillStyle = [gold, '#c04c16', light, bone][i % 4]
    c.fillRect(x, y, r, r)
  }
  c.restore()
}

export function sunrise(c: Pen, t: number) {
  const exit = rise(t, 0.67, 1) ** 2
  place(c, 0, 206 * exit)
  alpha(c, 1 - exit)
  sky(c, t, false)
  dunes(c, t, 0)
  dunes(c, t, 1)
  crest(c, t + 0.035, -1)
  crest(c, t, 1)
  place(c, 0, -69)
  ripple(c, rise(t, 0.13, 0.86), 475, ember, 0, 0.12)
  flare(c, 0, 0, 214 * sin(PI * rise(t, 0.12, 0.71)) ** 2, ember)
  c.restore()
  dunes(c, t, 2)
  dunes(c, t, 3)
  for (let i = 0; i < 155; i++) {
    const p = (rnd(i) + t * (0.5 + rnd(i + 170))) % 1
    const x = (rnd(i + 19) - 0.5) * 813 + p * 68
    const y = -p * (50 + 170 * rnd(i + 104)) * ease(4 * t)
    const r = sin(PI * p) * (0.68 + 1.6 * rnd(i + 47))
    dot(c, x, y, r, i % 2 ? '#ffcd58' : '#fff6b9')
  }
  c.restore()
}

function forest(c: Pen, t: number, layer: number) {
  const count = 26 - 6 * layer
  for (let i = 0; i < count; i++) {
    const n = i + layer * 48
    const x = (i / (count - 1) - 0.5) * 816 + 18 * (rnd(n) - 0.5)
    const edge = abs(x) / 410
    const start = (1 - edge) * 0.16 + layer * 0.048
    const crack = rise(t, 0.39 + (x + 400) * 0.00023, 0.72 + (x + 400) * 0.00023)
    const z = ease((t - start) / 0.21) * (1 - crack ** 2)
    const h = (67 + edge * 126 + 47 * rnd(n + 53) - 18 * layer) * z
    const w = (13 + 10 * layer + rnd(n + 43) * 18) * z
    const tilt = -x * 0.00077 + (rnd(n + 25) - 0.5) * 0.34 + 0.53 * crack
    spine(c, x, 8, tilt, h, w, layer === 0)
    if (crack <= 0 || crack >= 1) continue
    place(c, x + sin(tilt) * h, 8 - cos(tilt) * h)
    chips(c, crack, 86, 10, n, true, 50)
    c.restore()
  }
}

export function moonfall(c: Pen, t: number) {
  place(c, 0, 0)
  alpha(c, 1 - rise(t, 0.68, 1))
  sky(c, t, true)
  for (let i = 0; i < 3; i++) forest(c, t, i)
  const cut = rise(t, 0.34, 0.64)
  if (cut > 0) {
    const x = -460 + cut * 920
    place(c, x, -128, -0.16)
    alpha(c, 1 - rise(t, 0.55, 0.78))
    poly(c, [-935, 1, -74, -14, 0, 0, -51, 7], deep)
    poly(c, [-855, 0, -32, -9, 0, 0, -44, 4], jade)
    poly(c, [-620, 0, -31, -5, 24, 0, -90, 2], '#effff4')
    flare(c, 0, 0, 142, jade)
    c.restore()
  }
  place(c, 0, -145)
  ripple(c, (t - 0.48) * 2.16, 392, jade, -0.16, 0.25)
  chips(c, (t - 0.48) / 0.52, 173, 93, 361, true, 113)
  c.restore()
  for (let i = 0; i < 115; i++) {
    const p = rise(t, 0.38 + 0.34 * rnd(i), 1)
    if (p <= 0) continue
    const x = rnd(i + 4) * 842 - 441 + 119 * p
    const y = -12 - rnd(i + 53) * 89 - 133 * p
    place(c, x, y, i + p * 6, (1 - p) * (0.4 + rnd(i + 305)))
    poly(c, [-4, 1, 1, -11, 6, -3, 2, 7], bone, deep, 0.9)
    poly(c, [-4, 1, 1, -11, 0, 0, 2, 7], mint)
    c.restore()
  }
  c.restore()
}
