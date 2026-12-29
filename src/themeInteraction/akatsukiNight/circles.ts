import { dot, ease, fill, glint, stroke, trace, turn, unit, wash, type Pen } from '../arcs/ink'
import type { Shape } from '../designs/motion'
import { bloodMoon, ember, fade, feather, rain, raven, ripple } from './ink'

const { cos, sin } = Math

function brush(c: Pen, radius: number, angle: number, sweep: number, width: number, color: string) {
  c.save()
  c.rotate(angle)
  c.beginPath()
  c.arc(0, 0, radius, -sweep, 0)
  for (let i = 0; i <= 36; i++) {
    const u = i / 36
    const r = radius - width * sin(Math.PI * u) * (1 - u)
    c.lineTo(r * cos(-u * sweep), r * sin(-u * sweep))
  }
  c.fillStyle = color
  c.fill()
  c.restore()
}

function moonMist(c: Pen, t: number) {
  const cloud = 'M-98 0Q-70 -1 -55 -7Q-46 -10 -36 -7Q-17 -14 9 -6L60 -4L23 -2L95 0L-38 1L-24 3Z'
  for (let i = 0; i < 3; i++) {
    c.save()
    const side = i === 1 ? -1 : 1
    c.translate(side * (35 + i * 17 + t * 36), i * 35 - 43)
    c.scale(side * (i === 2 ? 1.27 : 1), 0.72 + i * 0.28)
    fill(c, '#270f2999', cloud)
    stroke(c, '#ff99889e', 0.9, 'M-96 0Q-70 -1 -55 -7Q-46 -10 -36 -7Q-17 -14 9 -6L60 -4M-68 6H20')
    c.restore()
  }
}

function redSky(c: Pen, t: number, origin: number, full: boolean) {
  const rise = ease(t / 0.35)
  const release = fade(t, 0.48, 1)
  const orbit = origin + t * 6.8 + ease(t / 0.3) * 2.1
  const radius = 80 + 38 * rise + 63 * release
  c.save()
  c.globalAlpha *= 1 - fade(t, 0.66, 0.97)
  bloodMoon(c, 0, 25 - rise * 45 - release * 18, (77 + 12 * t) * rise)
  moonMist(c, t)
  c.restore()

  c.save()
  c.globalAlpha *= 1 - fade(t, 0.45, 0.89)
  for (let i = 0; i < 3; i++) {
    const a = orbit + i * turn / 3
    const r = radius + sin(7 * t + i * 3) * 12
    brush(c, r, a, rise * 2.8, 22, '#961638d9')
    brush(c, r + 2, a + 0.1, rise * 2.2, 7, '#ff6955')
    brush(c, r + 9, a - 0.21, rise * 1.7, 2.9, '#ffb379')
    brush(c, r - 13, a + 0.4, rise * 1.86, 14, '#180f21')
    wash(c, r * cos(a), r * sin(a), 31, '#ff3d33ae')
    glint(c, r * cos(a), r * sin(a), 5.5, '#fff1c5')
  }
  c.restore()

  for (let i = 0; i < (full ? 60 : 30); i++) {
    const p = (t * 1.52 + i * 0.618) % 1
    const a = origin + i * 2.4 + 4.7 * t + p * 0.8
    const r = (68 + 115 * p + 19 * sin(i * 14)) * (0.7 + rise * 0.3)
    c.save()
    c.globalAlpha *= sin(p * Math.PI)
    const x = r * cos(a)
    const y = r * sin(a)
    if (i % 6 === 0) feather(c, x, y, 19 + 21 * p, a + 1.45 + sin(p * 8) * 0.72)
    else dot(c, x, y, 0.8 + (i % 4) * 0.45, i % 3 ? ember : '#ffd590')
    c.restore()
  }

  // Stagger liftoff so the flock breaks formation gradually.
  const count = full ? 11 : 7
  for (let i = 0; i < count; i++) {
    const p = unit((t - i * 0.011) / 0.86)
    const launch = fade(p, 0.52, 1)
    const a = origin + i * 2.4 + 5.6 * p - 1.1 * launch
    const r = (26 + 10 * (i % 8)) * ease(p * 5) + 145 * launch
    const x = cos(a) * r
    const y = sin(a) * r * 0.76 - 11 - 72 * launch
    const depth = i / (count - 1)
    const size = (34 + 7 * (i % 4) + 56 * depth ** 2) * (1 + launch * 0.8)
    c.save()
    c.globalAlpha *= fade(p, 0, 0.13) * (1 - fade(p, 0.77, 1))
    raven(c, x, y, size, i * 1.74 + p * (21 + i % 5), 0.62 * cos(a) + 0.26 * sin(i))
    c.restore()
  }
}

function shower(c: Pen, t: number, full: boolean) {
  for (let i = 0; i < (full ? 47 : 23); i++) {
    const p = (i * 0.618 + t * (2.9 + 0.3 * (i % 5))) % 1
    const x = sin(i * 47) * (164 - 74 * p) + 21 * (1 - p)
    const y = -185 + p * 258
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + 2 + 3 * (i % 3), y - 10 - 11 * (i % 3))
    trace(c, i % 3 ? '#a8ceff47' : '#acfcff8c', 0.65 + (i % 2) * 0.55)
  }
}

function splash(c: Pen, t: number, full: boolean) {
  for (let i = 0; i < (full ? 45 : 24); i++) {
    const p = unit((t - 0.24 - (i % 6) * 0.022) / (0.38 + 0.035 * (i % 8)))
    if (p <= 0 || p >= 1) continue
    const side = i % 2 ? 1 : -1
    const x = side * (12 + p * (55 + 115 * cos(i * 19) ** 2))
    const h = 44 + 103 * sin(i * 8) ** 2
    const y = 68 - 4 * p * (1 - p) * h
    c.save()
    c.globalAlpha *= sin(Math.PI * p)
    if (i % 4 < 2) {
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(x * 0.79, y + (0.5 - p) * 45, x * 0.6, y + (0.65 - p) * 95)
      trace(c, '#95caff8a', 1.2)
    }
    dot(c, x, y, 1 + 0.43 * (i % 5), '#bbf1ff')
    if (i % 7 === 0) glint(c, x, y, 7, '#f3ffff')
    c.restore()
  }
}

function mirror(c: Pen, t: number, origin: number, full: boolean) {
  const gather = fade(t, 0, 0.31)
  const lift = ease((t - 0.26) / 0.48)
  const depart = fade(t, 0.74, 1)
  const a = origin - 9 * t
  const y = 88 - 108 * lift - depart * 133
  const phase = (t - 0.23) * 16
  const span = (104 + 200 * lift) * (1 + depart * 0.2)
  const bank = 0.14 * cos(7 * t) - 0.44 * depart
  const x = 9 * sin(9 * t) - 57 * depart
  wash(c, 0, 6, 198, '#3f47b697')
  shower(c, t, full)
  c.save()
  c.translate(0, 70 * gather)
  c.scale(1, 1 - 0.77 * gather)
  c.globalAlpha *= 1 - fade(t, 0.42, 0.9)
  wash(c, 0, 0, 190, '#43caffba')
  c.scale(-1, 1)
  for (let i = 0; i < 4; i++) {
    const angle = Math.PI - a + i * turn / 4
    const r = 125 + 29 * cos(i * 2) * (1 - gather) + 28 * gather
    brush(c, r, angle, 1.52, 9, '#d3ffff')
    brush(c, r + 8, angle - 0.5, 1.92, 5, '#718dff')
  }
  c.restore()

  c.save()
  c.globalAlpha *= gather * (1 - depart)
  for (let i = 0; i < 4; i++) {
    const p = (t * 1.79 + i / 4) % 1
    c.save()
    c.globalAlpha *= sin(Math.PI * p)
    ripple(c, 0, 69, 25 + 160 * p, a + i)
    c.restore()
  }
  for (let i = 0; i < 20; i++) {
    const u = i / 20
    const length = (1 - u) * (36 + 68 * cos(i * 7 + t * 11) ** 2)
    const left = -length / 2 + 18 * sin(i * 21 + t * 7)
    c.fillStyle = i % 3 ? '#88c3ffb0' : '#e3ffffe0'
    c.fillRect(left, 69 + 65 * u, length, 2 - u)
  }
  c.beginPath()
  for (let i = 0; i < 17; i++) {
    c.rect(-165, 70 + i * 3.7, 330, 1.8 + sin(i * 4 + t * 15))
  }
  c.clip()
  c.translate(0, 69)
  c.scale(1, -0.43)
  raven(c, x, y - 69, span, phase, bank, rain)
  c.restore()

  c.save()
  c.beginPath()
  c.rect(-230, -240, 460, 309)
  c.clip()
  wash(c, 0, 58 - lift * 66, 113, '#a6fcffba')
  c.globalAlpha *= fade(t, 0.21, 0.34)
  raven(c, x, y, span, phase, bank, rain)
  c.restore()
  splash(c, t, full)
  for (let i = 0; i < (full ? 10 : 6); i++) {
    const p = unit((t - 0.29 - (i % 4) * 0.06) / 0.57)
    if (p === 0 || p === 1) continue
    const angle = a * 0.61 + i * 2.4
    c.save()
    c.globalAlpha *= sin(Math.PI * p)
    feather(c, (63 + 115 * p) * cos(angle), 62 - 166 * p + 45 * sin(angle), 19 + 19 * p, angle - 1.48, rain)
    c.restore()
  }
}

export const circle: Shape = (c, { t, i, a, power }) => {
  if (i > 0) redSky(c, t, a, power === 1)
  else mirror(c, t, a, power === 1)
}
