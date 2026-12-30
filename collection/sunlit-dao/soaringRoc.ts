import { type Pen, clamp, tau } from './api'
import {
  type Pair,
  images,
  sample,
  jitter,
  smooth,
  pulseAt,
  fraction,
  white,
  place,
  stroke,
  glow,
  star,
  flare,
  ribbon,
  ellipse,
  scatter,
  layer,
  darkSky
} from './reversalInk'

const { PI, cos, sin, hypot, max } = Math

// Adjacent triangles overlap slightly to hide seams as the wing tilts in depth.
function wingTriangle(c: Pen, img: HTMLImageElement, p: Pair, q: Pair, r: Pair, u: Pair, v: Pair, w: Pair) {
  const ax = q[0] - p[0],
    ay = q[1] - p[1],
    bx = r[0] - p[0],
    by = r[1] - p[1]
  const sx = v[0] - u[0],
    sy = v[1] - u[1],
    tx = w[0] - u[0],
    ty = w[1] - u[1]
  const den = sx * ty - sy * tx
  const aa = (ax * ty - bx * sy) / den,
    ab = (ay * ty - by * sy) / den
  const ba = (bx * sx - ax * tx) / den,
    bb = (by * sx - ay * tx) / den
  const cx = (p[0] + q[0] + r[0]) / 3,
    cy = (p[1] + q[1] + r[1]) / 3
  c.save()
  c.beginPath()
  for (const [x, y] of [p, q, r]) {
    const k = 0.92 / max(1, hypot(x - cx, y - cy))
    c.lineTo(x + (x - cx) * k, y + (y - cy) * k)
  }
  c.closePath()
  c.clip()
  c.transform(aa, ab, ba, bb, p[0] - aa * u[0] - ba * u[1], p[1] - ab * u[0] - bb * u[1])
  c.drawImage(img, 0, 0)
  c.restore()
}
function wing(c: Pen, side: number, beat: number) {
  if (!images.roc.naturalWidth) return
  const n = 13,
    span = side > 0 ? 346 : 250
  let x = 0,
    y = 0,
    z = 0
  let last: Pair[] | undefined
  const base = tau * beat
  for (let i = 0; i <= n; i++) {
    const u = i / n
    // Flight feathers follow the shoulder with a phase lag that grows towards the tips.
    const wave = base - 0.91 * u ** 1.8
    const flap = 0.145 + 0.74 * cos(wave)
    const sweep = (side > 0 ? 0.94 : 0.79) + 0.29 * (1 - cos(wave)) * 0.5 + 0.34 * u
    if (i) {
      x += (side * span * cos(flap) * sin(sweep)) / n
      y -= (span * sin(flap) * 0.518) / n
      z += (side * span * cos(flap) * cos(sweep)) / n
    }
    const points: Pair[] = []
    for (let k = 0; k <= 1; k++) {
      const dy = (k - 0.791) * span * (side > 0 ? 0.642 : 0.561)
      const lift = 0.19 + 0.34 * sin(wave) + 0.115 * u
      const x1 = x + 0.136 * dy * side * sin(flap)
      const y1 = y + dy * cos(lift) * (0.93 - 0.19 * max(0, sin(flap)))
      const z1 = z - dy * sin(lift)
      const depth = 1100 / (1100 - z1)
      points.push([x1 * depth, y1 * depth])
    }
    if (last) {
      const l = (1254 * (i - 1)) / n,
        h = 1254 * u
      wingTriangle(c, images.roc, last[0], points[0], last[1], [l, 598], [h, 598], [l, 1254])
      wingTriangle(c, images.roc, points[1], last[1], points[0], [h, 1254], [l, 1254], [h, 598])
    }
    last = points
  }
}
function feather(c: Pen, x: number, y: number, rot: number, k: number) {
  place(c, x, y, rot, k, 1, () => {
    const g = c.createLinearGradient(0, -9, 0, 7)
    g.addColorStop(0, '#bf701d')
    g.addColorStop(0.36, '#ffcc4c')
    g.addColorStop(0.59, '#fff5b5')
    g.addColorStop(1, '#bb5d0d')
    c.beginPath()
    c.moveTo(-26, 8)
    c.bezierCurveTo(-19, -14, -3, -4, 27, -9)
    c.quadraticCurveTo(10, 3, -5, 5)
    c.lineTo(-2, 1)
    c.lineTo(-11, 6)
    c.closePath()
    c.fillStyle = g
    c.fill()
    c.beginPath()
    c.moveTo(-34, 12)
    c.quadraticCurveTo(-12, 2, 22, -7)
    stroke(c, 1.1, '#e2a438')
  })
}
function sea(c: Pen, t: number, opacity: number) {
  layer(c, 'tide', -65 + 45 * cos(t * 7), 131 + 13 * sin(t * 16), 652, 0.036 * sin(t * 10), opacity * 0.8, true)
  layer(c, 'tide', 12 + 36 * sin(t * 10), 158 + 18 * cos(t * 9), 720, 0.072 * cos(t * 9), opacity)
  for (let i = 0; i < 12; i++) {
    const a = ellipse(0, 125 + i * 7, 207 + 7 * i, 44 + 36 * sample(i), -0.06 + 0.09 * jitter(i))
    const head = 3.49 - fraction(t * 1.2 + i * 0.22) * 3.16
    ribbon(
      c,
      a,
      head + 0.75,
      head,
      1.7 + (i % 3),
      '#006e87',
      '#86f2fc',
      opacity * 0.5 * sin(PI * fraction(t * 1.2 + i * 0.22))
    )
  }
}
export function soaringRoc(c: Pen, t: number) {
  const enter = smooth(0.018, 0.32, t),
    lift = smooth(0.685, 0.979, t)
  const full = smooth(0.041, 0.235, t) * (1 - smooth(0.791, 0.942, t))
  const beat = t * 2.115 + 0.07
  const angle = beat * tau
  const splash = pulseAt(0.276, 0.045, t) + pulseAt(0.736, 0.055, t)
  const x = 159 - enter * 174 - 70 * t - 195 * lift
  const y = 50 - 17 * enter + 22 * cos(angle) - 42 * t - 151 * lift
  const k = 0.23 + 0.7 * enter + 0.089 * t - 0.58 * lift
  const tilt = 0.13 - 0.095 * enter - 0.05 * cos(angle) + 0.32 * lift
  const tide = smooth(0, 0.141, t) * (1 - smooth(0.734, 0.985, t))
  darkSky(c, 18, 45, 314, 0.65 * tide)
  glow(c, 36, 26, 291, '#87e8e6', 0.54 * tide)
  sea(c, t, tide)
  for (let i = 0; i < 9; i++) {
    const a = ellipse(6, 64, 324 + i * 8, 105 + i * 7 + 11 * jitter(i), -0.228 + 0.038 * jitter(i + 2.5))
    const head = 0.15 - 6.87 * t + i * 0.49 + jitter(i) * 0.23
    ribbon(
      c,
      a,
      head + 1.93,
      head,
      1.1 + (i % 3),
      i % 2 ? '#196d8e' : '#e39e24',
      i % 2 ? '#a3f0e6' : '#ffe575',
      tide * 0.77
    )
  }
  scatter(c, (t - 0.12) * 2.02, -210, 144, 175, 285, -1.93, 112, true)
  scatter(c, (t - 0.195) * 2.5, 198, 139, 210, 302, -0.95, 117, true, 53)
  for (let i = 0; i < 12; i++) {
    const a = fraction(0.84 * t + sample(i)) * -5.8 + i
    const pt = ellipse(7, 14, 287 + sample(i) * 92, 190 + sample(i) * 55, -0.13)
    const [x, y] = pt(a)
    place(c, x, y, a - 1.36 + t * 2, 0.3 + 0.5 * sample(i + 1.24), full, () => feather(c, 0, 0, 0, 1))
  }
  place(c, x, y, tilt, k, full, () => {
    place(c, -4, -11, 0.215, 1.105, 0.85, () => wing(c, -1, beat - 0.02))
    layer(c, 'body', 80, 26, 499, 0.048 * sin(angle - 0.27))
    place(c, 0, 0, 0.064, 1, 1, () => wing(c, 1, beat))
    flare(c, -122, -10, 10 + 9 * pulseAt(0.479, 0.06, t), -0.12)
  })
  for (const p of [0.229, 0.714]) {
    scatter(c, (t - p) * 2.48, x - 12, 117, 331, 229, -1.57, 118, true)
    const u = clamp((t - p) * 3.3)
    if (u > 0 && u < 1) {
      const rad = 1 - (1 - u) ** 2
      const path = ellipse(-37, 117, 348 * rad, 103 * rad, -0.088)
      ribbon(c, path, 3.55, 0.09, 13 * (1 - u), '#237d96', '#8ef1fb', 1 - u * u)
      for (let i = 0; i < 12; i++) {
        const a = i * 2.39 - u * 1.4
        const xx = -40 + cos(a) * 328 * rad
        const yy = 101 + sin(a) * 111 * rad - 158 * (1.2 + sin(i) * 0.43) * sin(PI * u)
        feather(c, xx, yy, a - u * 3.44, (0.48 + 0.52 * sample(i)) * sin(PI * u))
      }
    }
  }
  layer(c, 'tide', -21 - 61 * cos(t * 8), 193 + 9 * sin(14 * t), 437 + 63 * splash, 0.06 * sin(7 * t), tide)
  for (let i = 0; i < 19; i++) {
    const u = fraction(1.6 * t + sample(i))
    const a = PI * (1 - u)
    const x = -18 + 279 * cos(a)
    const y = 142 + 87 * sin(a) + jitter(i) * 12
    star(c, x, y, 0.29 * jitter(i), tide * 8, tide * 3, white)
  }
  flare(c, -58, 120, 57 * splash, -0.13)
  flare(c, -292, -158, 92 * pulseAt(0.865, 0.038, t), -0.5)
}
