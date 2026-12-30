import { type Pen, clamp } from './api'
import {
  images,
  sample,
  jitter,
  smooth,
  pulseAt,
  white,
  place,
  glow,
  flare,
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

const { PI, cos, sin, floor } = Math

export function reversingPalm(c: Pen, t: number) {
  const strike = smooth(0.218, 0.367, t)
  const withdraw = smooth(0.67, 0.915, t)
  const pulse = pulseAt(0.374, 0.04, t)
  const draw = smooth(0.02, 0.235, t)
  const x = 129 - 223 * strike - 38 * smooth(0.37, 0.67, t) + 125 * withdraw
  const y = -126 + 137 * strike + 21 * sin(PI * strike) + 12 * smooth(0.37, 0.67, t) - 21 * withdraw
  const w = (275 + 345 * strike + 41 * draw + 20 * sin(PI * strike)) * (1 - 0.89 * withdraw)
  const a = 0.23 - 0.29 * strike - 0.15 * withdraw
  const hold = 1 - smooth(0.704, 0.861, t)
  const pull = smooth(0.567, 0.919, t)
  const q = draw * (1 - smooth(0.721, 0.929, t))
  const off = pulseAt(0.797, 0.061, t)
  place(c, 0, 0, 0, 1, q, () => {
    darkSky(c, 0, 20, 357, 0.92)
    glow(c, 105, -51, 245, '#ffbd38', 0.76)
  })
  place(c, jitter(floor(t * 90)) * pulse * 5, jitter(floor(t * 100)) * pulse * 6, 0, 1, 1, () => {
    layer(c, 'sky', -19 - 46 * strike, 84 + 47 * strike - 35 * pull, 537 + 100 * draw, -0.098 - 0.08 * strike, q * 0.78)
    shards(c, t, false, 0, 0, q)
    for (let i = 0; i < 7; i++) {
      const angle = -1.4 - 7.2 * t + 0.57 * i
      const arc = ellipse(0, 0, (240 + 19 * i) * (0.45 + 0.55 * draw) * (1 - pull * 0.82), 128 + 11 * i, -0.27)
      ribbon(c, arc, angle + 2.66, angle, i % 3 ? 2.5 : 7, '#db7109', '#ffc338', q * 0.78)
    }
    if (t < 0.84) {
      place(c, x, y, a, w / 1536, smooth(0.027, 0.196, t) * hold, () => {
        if (images.palm.naturalWidth) c.drawImage(images.palm, -569, -532)
      })
      const f = 10 + 98 * pulseAt(0.255, 0.083, t) + 37 * pulseAt(0.486, 0.196, t)
      flare(c, x, y, draw * hold * f, -0.32)
      for (let i = 0; i < 9; i++) {
        const angle = 2.36 + 1.78 * jitter(i + 60) - t * 0.8
        const charge = smooth(0.146, 0.24, t) * (1 - smooth(0.49, 0.638, t))
        lightning(
          c,
          x,
          y,
          x + (85 + 162 * strike) * cos(angle),
          y + sin(angle) * 117,
          charge * (0.46 + sample(i) * 1.9),
          t,
          i * 17
        )
      }
    }
    layer(
      c,
      'cliff',
      -78 - 58 * strike + 114 * pull,
      143 + 27 * strike - 65 * pull,
      539 - 58 * pull,
      0.11 + strike * 0.06 - pull * 0.48,
      q
    )
    for (let i = 0; i < 3; i++) {
      const u = clamp((t - 0.326 - i * 0.052) * 3.1)
      if (u > 0 && u < 1) {
        const r = 1 - (1 - u) ** 2
        const path = ellipse(-86, 74 - 29 * i, 322 * r, 144 * r, -0.23)
        ribbon(c, path, 4.1 - u * 4, -1 - u * 4, 10 * (1 - u), '#ee7616', '#ffd64e', 1 - u * u)
        ribbon(c, path, 2 - u * 3, -2.3 - u * 3, 4 * (1 - u), '#ff9f21', white, 1 - u * u)
      }
    }
    for (let i = 0; i < 42; i++) {
      const speed = 1.77 + 0.59 * sample(i + 20)
      const v = clamp((t - 0.318 - 0.045 * sample(i + 18)) * speed)
      const r = sin(PI * v) * (0.35 + 0.65 * sample(i + 54))
      if (r < 0.001) continue
      const angle = i * 2.4 - v * 1.7
      const px = -83 + cos(angle) * 298 * r + 80 * v
      const py = 85 + sin(angle) * 155 * r - 119 * r - 81 * v
      if (i % 2 === 0) stone(c, px, py, i - v * 9, 1.27 * r)
      else leaf(c, px, py, i - v * 9, r, v > 0.53)
    }
    scatter(c, (t - 0.321) * 2, -85, 40, 415, 308, -1.3, 118)
    shards(c, t + 0.2, true, 0, 0, q)
    flare(c, -91, 38, pulse * 133, -0.31)
    flare(c, 0, 0, off * 111, -0.37)
    for (let i = 0; i < 36; i++) {
      const u = smooth(0.65 + i * 0.0023, 0.978, t)
      if (u <= 0 || u === 1) continue
      const theta = i * 2.4 - u * 3.22
      const r = (1 - u) * (0.5 + 0.47 * sample(i))
      leaf(c, 353 * cos(theta) * r, 186 * sin(theta) * r, theta - 1, 1.1 * sin(PI * u), u > 0.44)
    }
    if (t > 0.772) {
      place(c, 0, 0, 0, smooth(0.765, 0.889, t) * (1 - smooth(0.933, 1, t)), 1, () => {
        glow(c, 0, 0, 85, '#f8bd33', 0.75)
        leaf(c, 0, 0, -0.98, 2, true)
        flare(c, 0, 0, 16, 0.12)
      })
    }
  })
}
