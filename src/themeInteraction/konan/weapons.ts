import { arc, clamp, ease, face, fade, glint, glow, gold, ice, line, pulse, seed, sheet, tau, violet, white, type Pen } from './paper'

export function shuriken(c: Pen, r: number, t: number) {
  const size = r * ease(t * 6) * (1 - 0.52 * t)
  glow(c, 0, 0, r * 1.87 * pulse(t), '#549bff', 0.77)
  c.save()
  c.rotate(t * 8.8)
  for (let i = 0; i < 4; i++) {
    c.rotate(tau / 4)
    arc(c, size * 1.1, ice, 1.6, -1.21, 1.05)
    arc(c, size * 1.27, '#b9cbff91', 0.92, -1.46, 0.79)
    c.save()
    c.scale(size, size)
    face(c, '#6a78bd', 0, 0, -0.25, -0.23, 0, -1, 0.32, -0.27)
    face(c, white, 0, 0, 0, -1, 0.32, -0.27)
    face(c, '#b1cdff', 0, -1, 0.06, -0.28, 0.32, -0.27)
    c.restore()
    const x = r * ease(t) * 1.93
    sheet(c, x, 0, 0.16 * r * pulse(t), t * 4 + i, 6 * t + i)
    glint(c, x * 0.88, x * 0.36, 0.19 * r * pulse(t), gold)
  }
  c.restore()
}

export function binding(c: Pen, r: number, t: number) {
  glow(c, 0, 0, r * 1.55, '#7656e9', pulse(t) * 0.7)
  c.save()
  c.rotate(-0.32)
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i < 80; i++) {
      const u = i / 80
      const p = ease((t - u * 0.37) / 0.34)
      const unravel = ease((t - 0.65 - 0.15 * u) / 0.24)
      const a = u * tau * 3.6 - 7 * t
      const z = Math.sin(a)
      if (!p || (z > 0) !== (j === 1)) continue
      const radius = r * (1.85 - p * 1.19 + 0.97 * unravel)
      const x = Math.cos(a) * radius
      const y = (u * 1.79 - 0.9) * r + z * radius * 0.28 - unravel * r * seed(i)
      const size = r * (0.142 + z * 0.025) * p
      const angle = Math.atan2(0.28 * Math.cos(a) + 0.11, -z)
      c.save()
      c.globalAlpha *= (j ? 1 : 0.56) * p
      sheet(c, x, y, size, angle + unravel * i, a + 8 * t - u * tau * 3.6, '#ae9ad9')
      c.restore()
    }
  }
  c.restore()
  glint(c, 0, 0, r * 0.8 * pulse((t - 0.46) * 3.1), ice)
}

export function blade(c: Pen, r: number, charge: number, age: number) {
  const spin = age * (0.0017 + charge * 0.002)
  glow(c, 0, 0, r * 1.7, '#674bff', 0.64)
  c.save()
  c.rotate(spin)
  for (let i = 0; i < 24; i++) {
    c.rotate(tau / 24)
    const p = ease((charge - i / 30) * 5)
    const s = r * p
    if (p < 1) {
      const x = (1.65 - p) * r
      sheet(c, x, 0, r * 0.16, i - p * 3, age / 114 + i)
    }
    c.save()
    c.translate((1 - p) * r * 0.63, 0)
    c.scale(s, s)
    face(c, '#8596df', 0.5, 0, 0.96, -0.47, 0.82, 0.03, 0.47, 0.17)
    face(c, '#dae9ff', 0.54, 0.08, 0.96, -0.47, 0.82, 0.03, 0.47, 0.17)
    face(c, white, 0.5, 0, 0.96, -0.47, 0.54, 0.08)
    c.restore()
  }
  arc(c, r * 1.12, '#7797ed99', 1.5)
  arc(c, r * 1.12, charge === 1 ? gold : white, 3, -spin - tau / 4, tau * charge)
  arc(c, r * 0.47, ice, 2.5, 0, tau * charge)
  if (charge === 1) {
    for (let i = 0; i < 6; i++) {
      c.rotate(tau / 6)
      glint(c, r * 1.12, 0, r * (0.12 + 0.049 * Math.sin(age / 71)), gold)
    }
  }
  c.restore()
}

export function launch(c: Pen, radius: number, w: number, t: number, power: number, side: number) {
  const r = radius * (0.72 + power * 0.44)
  c.save()
  c.scale(side, 1)
  c.rotate(-0.17)
  const x = w * (t - 0.07) ** 2 * 1.62
  const length = r + x
  for (let i = 0; i < 23; i++) {
    const y = (seed(i) - 0.5) * r * 1.41
    const tail = x - length * (0.55 + seed(i + 6))
    face(c, i % 3 ? '#bdeeff98' : '#9e79ffbb', tail, y, x, y - 1.9, x, y + 1.9)
    sheet(c, tail * 0.68 + x * 0.21, y * 1.55, r * 0.094, i + 14 * t, i - t * 15)
  }
  c.translate(x, 0)
  c.scale(1, 1 - 0.61 * ease(t * 5))
  blade(c, r, 1, 2800 * t)
  glow(c, 0, 0, r * 0.84, white, fade(t * 4, 0.28))
  c.restore()
}

export function spear(c: Pen, x: number, y: number, length: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(length, length)
  face(c, '#96caff52', -1.75, 0, -0.59, -0.06, 0, 0, -0.59, 0.06)
  face(c, white, -1, -0.024, -0.24, -0.018, 0, 0, -1, 0.026)
  face(c, violet, -1, 0.025, -0.16, 0.029, 0, 0, -0.88, 0)
  face(c, ice, 0, 0, -0.31, -0.085, -0.25, 0, -0.31, 0.085)
  face(c, white, 0, 0, -0.31, -0.085, -0.25, 0)
  face(c, '#667fce', -0.31, 0.085, -0.25, 0, -0.27, 0.026)
  c.restore()
}

export function volley(c: Pen, r: number, t: number) {
  for (let i = -4; i <= 4; i++) {
    const p = clamp((t - Math.abs(i) * 0.074) / 0.7)
    if (p === 0 || p === 1) continue
    const a = i * 0.255
    const offset = r * 2.58 * (1 - clamp(p * 2.84) ** 2)
    const x = r * 0.45 * Math.sin(a) + offset * Math.sin(a)
    const y = r * (0.18 - Math.cos(a) * 0.12) - offset * Math.cos(a)
    c.save()
    c.globalAlpha *= fade(p, 0.52)
    spear(c, x, y, r * (1 + seed(i) * 0.32), tau / 4 + a)
    if (offset === 0) {
      const hit = pulse((p - 0.35) / 0.65)
      glow(c, x, y, hit * r * 0.57, ice, 0.76)
      glint(c, x, y, r * 0.16 * hit, white)
      line(c, ice, 1.6, x + 4, y, x - r * hit * 0.34, y + r * 0.01)
    }
    c.restore()
  }
}
