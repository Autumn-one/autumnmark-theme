import type { Pen } from './api'
import {
  arc,
  clamp,
  ease,
  flare,
  gold,
  haze,
  ivory,
  jade,
  jewel,
  night,
  noise,
  out,
  path,
  ramp,
  ring,
  ruby,
  scythe,
  shards,
  shock,
  star,
  tau,
  violet
} from './jewels'

export function web(c: Pen, t: number, radius: number, color = violet, spokes = 12) {
  c.save()
  const r = radius * out(t * 3.6)
  const unit = tau / spokes
  c.rotate(0.35 * t)
  const line = ramp(c, -r, 0, r, 0, color, color + 'aa', night, color, ivory)
  for (let i = 0; i < spokes; i++) {
    c.rotate(unit)
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(r * 1.08, 0)
    for (let j = 1; j <= 6; j++) {
      const d = r * (j / 6) ** 1.27
      c.moveTo(d, 0)
      c.quadraticCurveTo(
        d * 0.745,
        d * Math.tan(unit / 2) * 0.74,
        d * Math.cos(unit),
        d * Math.sin(unit)
      )
    }
    c.lineWidth = 1.78
    c.strokeStyle = '#fff4ffbe'
    c.stroke()
    c.lineWidth = 0.78
    c.strokeStyle = line
    c.stroke()
    const pulse = r * ((t * 1.9 + noise(i)) % 1)
    haze(c, pulse, 0, 6, color, 0.78)
    star(c, pulse, 0, 4)
    jewel(c, r, 0, 3.8, color, Math.PI / 2)
  }
  c.restore()
}

const femur = new Path2D('M-2 -4 L18 -12 54 -3 42 5 18 3 10 7Z')
const ridge = new Path2D('M5 0 Q37 0 61 14 Q36 4 18 5Z')
const shin = new Path2D('M-9 -5 L5 -8 18 -6 13 -2 Q46 -1 61 14 Q35 5 18 8 L21 11 1 7Z')
const shell = new Path2D(
  'M0 -46 C-30 -35 -26 -10 -12 4 Q-21 24 -7 34 L-11 45 0 37 11 45 7 34 Q21 24 12 4 C26 -10 30 -35 0 -46Z'
)
export function spider(c: Pen, extension: number, time: number, color = violet) {
  const armor = ramp(c, 0, -11, 0, 9, night, color, night, '#a074ef', night)
  for (const side of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      c.save()
      c.scale(side, 1)
      const spread = out(extension * 1.3 - 0.095 * k)
      c.translate(8, k * 6 - 9)
      c.rotate((k - 1.5) * 0.63 - 0.28 + 0.19 * Math.sin(time * 9 + k))
      c.scale(0.36 + 0.64 * spread, 0.75)
      path(c, femur, armor, ivory, 0.74)
      c.translate(48, -2)
      c.rotate((k < 2 ? -1 : 1) * (2.4 - spread * 1.68) + Math.sin(k + time * 11) * 0.18)
      path(c, shin, armor, '#ffecc1', 0.68)
      path(c, ridge, color)
      jewel(c, 0, 0, 6, ruby)
      star(c, 59, 13, 3 + 4 * spread)
      c.restore()
    }
  }
  path(c, shell, ramp(c, -23, -3, 23, 5, night, color, night, color, night), gold, 1.2)
  jewel(c, 0, -19, 21, ruby)
  jewel(c, 0, 8, 11, color)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = side * (3 + i * 3),
        y = 26 - i * 1.9
      haze(c, x, y, 5, ruby)
      star(c, x, y, 3.8, '#fff6ae')
    }
  }
}

const barb = new Path2D('M-4 -98 Q-12 -108 0 -130 Q-4 -111 8 -100 L0 -91Z')
export function domain(c: Pen, t: number) {
  const open = out(t * 3)
  const collapse = ease((t - 0.75) * 4)
  c.save()
  c.scale(open - 0.7 * collapse, open - 0.7 * collapse)
  haze(c, 0, 0, 124, violet, 0.82)
  c.save()
  c.rotate(1.7 * t)
  for (let k = 0; k < 8; k++) {
    c.rotate(tau / 8)
    haze(c, 58 + 7 * Math.sin(t * 12 + k), 0, 42, '#903ad6', 0.43)
    c.save()
    const extension = out((t - k * 0.034) * 6)
    c.scale(1, 0.71 + extension * 0.29)
    path(c, barb, ramp(c, 0, -130, 0, -90, ivory, violet, night), gold, 0.55)
    jewel(c, 0, -107, 6, ruby)
    star(c, 0, -121, 3 + 5 * extension)
    c.restore()
  }
  c.restore()
  shock(c, (t - 0.29) * 1.84, violet)
  ring(c, 97, t * 1.8, violet)
  ring(c, 71, -t * 1.3, ruby, 9)
  web(c, t, 90, violet, 16)
  c.rotate(0.24 * Math.sin(t * tau))
  const a = out((t - 0.08) * 4)
  c.scale(0.12 + 0.8 * a, 0.12 + 0.8 * a)
  spider(c, clamp((t - 0.12) * 3.4), t)
  c.restore()
  shards(c, t, 135, violet, 62, 2)
  flare(c, 16 + 34 * (1 - clamp(Math.abs(t - 0.42) * 10)), ruby, 0.73)
}

const fissure = new Path2D(
  'M-112 0 L-67 -4 -64 -9 -53 -7 -18 -22 -14 -18 22 -25 59 -6 61 -10 80 -3 117 0 62 5 57 11 30 9 16 24 2 19 -26 23 -58 8 -67 10 -78 4Z'
)
const fault = new Path2D(
  'M-52 -6 L-45 -26 -54 -36 -46 -34 -42 -53 -12 -79 -35 -49 -38 -27 -42 -30 -34 -15Z M7 -12 L36 -39 58 -42 65 -62 82 -70 67 -58 62 -39 38 -34 26 -9Z'
)
// Radius falls quadratically along each stream so the last turn tightens into the rift.
function vortex(c: Pen, t: number) {
  c.save()
  c.scale(1, 0.79)
  c.rotate(-t * 5)
  for (let i = 0; i < 11; i++) {
    c.rotate(tau / 11)
    const radius = 84 + noise(i) * 50
    const stream = new Path2D()
    for (let j = 0; j <= 34; j++) {
      const u = j / 34
      const a = u * 3.9
      const d = radius * (1 - u) ** 2
      stream.lineTo(Math.cos(a) * d, Math.sin(a) * d)
    }
    const tint = i % 3 === 0 ? night : jade
    c.strokeStyle = ramp(c, -8, 0, radius, 0, tint + '00', tint + 'dd', tint + '00')
    c.lineWidth = 1 + noise(i + 4) * 2.6
    c.stroke(stream)
    c.lineWidth = 0.52
    c.strokeStyle = ivory
    c.stroke(stream)
    const u = (t * 1.6 + noise(i + 2)) % 1
    const d = radius * (1 - u) ** 2
    const x = Math.cos(u * 3.9) * d,
      y = Math.sin(u * 3.9) * d
    haze(c, x, y, 13, tint, 0.75)
    star(c, x, y, 6)
  }
  c.restore()
}

export function abyss(c: Pen, t: number) {
  c.save()
  c.rotate(-0.64)
  const sweep = ease((t - 0.035) * 3.45)
  const gap = out((t - 0.25) * 6) * (1 - ease((t - 0.7) * 3.8))
  shock(c, (t - 0.245) * 2.2, jade)
  vortex(c, t)
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, sign)
    c.rotate((1 - sweep) * 1.35)
    c.globalAlpha *= 1 - ease((t - 0.32) * 6)
    scythe(c, -24, -15 - (1 - sweep) * 43, 0.73, 0.9)
    c.restore()
  }
  const pull = clamp((t - 0.22) * 1.37)
  for (let i = 0; i < 4; i++) {
    c.save()
    c.rotate(-t * 3.6 - i * 0.46)
    c.scale(1, 0.38)
    arc(
      c,
      95 - i * 7,
      ramp(c, -85, 0, 86, 0, jade + '00', jade, ivory, jade + '00'),
      1 + i * 0.63,
      0.5,
      tau - 0.27
    )
    c.restore()
  }
  if (gap > 0) {
    c.save()
    c.scale(0.34 + 0.66 * gap, gap)
    haze(c, 0, 0, 100, jade, 0.77)
    for (let i = 0; i < 2; i++) {
      c.rotate(Math.PI)
      path(c, fault, jade + '84', ivory, 0.7)
    }
    path(c, fissure, night, jade, 5)
    path(
      c,
      fissure,
      ramp(c, 0, -25, 0, 25, '#19ffd0', '#013d42', '#19062d', '#013d42', '#1cf4c3'),
      ivory,
      1.25
    )
    c.scale(0.97, 0.22)
    haze(c, 0, 0, 69, jade)
    path(c, fissure, '#dfffff', jade, 1)
    c.restore()
  }
  for (let i = 0; i < 70; i++) {
    const angle = i * 2.4 - 5 * pull
    const d = ((noise(i) + 1 - pull) % 1) ** 1.15
    const x = d * 115 * Math.cos(angle),
      y = d * 94 * Math.sin(angle)
    jewel(
      c,
      x,
      y,
      (3 + noise(i + 13) * 8) * Math.sin(d * Math.PI),
      i % 3 ? jade : night,
      angle - 0.6
    )
  }
  c.restore()
  flare(c, 19 + 66 * (1 - clamp(Math.abs(t - 0.32) * 9)), jade)
}

const sail = new Path2D('M0 0 C18 -19 34 -31 105 -27 Q91 -4 72 -1 L79 -8 C54 6 32 9 0 0Z')
const rib = new Path2D(
  'M0 0 Q46 -22 105 -27 M18 -6 Q65 -11 92 -24 M32 -11 Q47 -16 56 -25 M19 -2 Q40 0 65 -11 M50 -4 L52 3 M66 -18 L68 -9 M77 -22 L84 -14 M23 -11 L40 -22'
)
export function wings(c: Pen, t: number) {
  const spread = out(t * 3.3)
  c.save()
  c.scale(1.07, 0.57)
  shock(c, t * 1.48, violet)
  c.restore()
  haze(c, 0, 0, 74, violet, 0.9)
  for (const side of [-1, 1]) {
    for (let i = 2; i >= 0; i--) {
      const f = clamp((t - i * 0.045) * 4.2)
      const flex = Math.sin(t * 12 - i * 0.48)
      c.save()
      c.scale(side, 1)
      c.rotate(-1.43 + out(f) * (0.97 + i * 0.55) + flex * 0.115)
      c.scale(
        (0.12 + 0.88 * spread) * (1.03 - 0.145 * i),
        (0.2 + 0.8 * out(f)) * (0.95 + flex * 0.21)
      )
      path(
        c,
        sail,
        ramp(c, 12, 9, 54, -41, '#46136c', '#7836c9ca', '#f3c2ff91', '#8051ebae', '#fff4ce'),
        violet,
        1.1
      )
      c.strokeStyle = ivory
      c.lineWidth = 0.6
      c.stroke(rib)
      c.save()
      c.clip(sail)
      c.strokeStyle = '#fbe3ffb0'
      c.lineWidth = 0.41
      for (let j = 0; j < 10; j++) {
        c.beginPath()
        c.ellipse(43 + j * 7, -15, 19, 10, 0.55, 0, tau)
        c.stroke()
      }
      haze(c, (t * 155 + i * 27) % 118, -13, 26, '#e9adff', 0.69)
      c.restore()
      for (let j = 1; j < 6; j++) jewel(c, j * 14, -j * 2, 2 + i * 0.56, j % 2 ? violet : gold, 1)
      haze(c, 103, -26, 12, violet, 0.65)
      star(c, 103, -26, 9 + flex * 3)
      c.restore()
    }
  }
  ring(c, 25 * spread, 2 * t, gold, 6)
  jewel(c, 0, 0, 26, violet)
  shards(c, t, 119, violet, 31)
  flare(c, 17 + 6 * Math.cos(t * 13), violet)
}

export function gathering(c: Pen, t: number, seconds: number) {
  const pulse = Math.sin(seconds * 6)
  haze(c, 0, 0, 95, jade, 0.32 + 0.23 * t)
  shock(c, 1 - ((seconds * 1.1) % 1), jade, 14, 108)
  ring(c, 39 + 42 * t, -seconds * 1.3, jade, 9)
  arc(c, 91, night + '6a', 2)
  arc(c, 91, gold, 3, -Math.PI / 2, -Math.PI / 2 + t * tau)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    scythe(c, -30, 8, 0.03 + t * 0.42 + 0.03 * pulse, 0.74)
    c.restore()
  }
  for (let i = 0; i < 35; i++) {
    const a = i * 2.4 - seconds
    const d = ((noise(i) + seconds * 1.08) % 1) ** 2
    jewel(c, d * 110 * Math.cos(a), d * 110 * Math.sin(a), 3.5 * (1 - d), i % 3 ? jade : gold, a)
  }
  flare(c, 15 + t * 26 + pulse * 4, jade)
}

const blade = new Path2D('M-119 0 Q-45 -15 0 -7 Q84 -13 119 0 Q35 10 0 7 Q-83 13 -119 0Z')
export function wound(c: Pen, t: number) {
  const strike = out(t * 5)
  shock(c, (t - 0.13) * 1.68, jade)
  haze(c, 0, 0, 90, jade, 0.45)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    if (t < 0.34) {
      c.save()
      c.globalAlpha *= 1 - ease((t - 0.12) * 5)
      scythe(c, -42 + 64 * strike, 12, -0.48 + strike * 1.95, 1)
      c.restore()
    }
    c.rotate(0.78)
    c.save()
    c.scale(strike, 0.18)
    haze(c, 0, 0, 122, jade, 0.86)
    c.restore()
    c.scale(strike, (1 - 0.57 * ease(t * 2)) * (1 + Math.sin(t * 19) * 0.22))
    path(
      c,
      blade,
      ramp(c, -103, 0, 103, 0, jade + '00', jade, '#53ffd5', jade, jade + '00'),
      jade,
      1
    )
    c.scale(0.97, 0.38)
    path(c, blade, '#ffffff', ivory, 0.9)
    c.restore()
  }
  if (t > 0.15) {
    c.save()
    c.scale(out((t - 0.15) * 3), out((t - 0.15) * 3))
    path(c, fault, jade + 'b0')
    c.rotate(Math.PI)
    path(c, fault, jade + 'b0')
    c.restore()
  }
  shards(c, t, 133, jade, 60, 0.07)
  flare(c, 20 + 62 * (1 - clamp(Math.abs(t - 0.2) * 4)), jade)
}
