import {
  bead,
  blood,
  bolt,
  chain,
  clamp,
  flame,
  glow,
  gold,
  ice,
  jade,
  light,
  noise,
  out,
  polar,
  red,
  ring,
  seal,
  sparks,
  star,
  turn,
  violet,
  type Pen
} from './art'
import { coffin, lantern } from './relics'

const center = { x: 0, y: 0 }

export function thunder(p: Pen, t: number, reach: number, impact: number) {
  const flash = out(t * 13) * (1 - t)
  const phase = Math.floor(t * 10)
  p.save()
  p.globalAlpha *= flash
  glow(p, 0, 0, 265 * impact, violet, 0.57)
  for (let i = -1; i <= 1; i++) {
    const top = { x: i * 180 * impact, y: -reach }
    bolt(
      p,
      top,
      center,
      phase * 51 + 18 + i,
      i === 0 ? ice : violet,
      (i === 0 ? 4.9 : 2.3) * impact
    )
  }
  p.scale(1, 0.32)
  glow(p, 0, 0, 304 * impact, ice, 0.85)
  ring(p, 253 * out(t * 1.74) * impact, '#e3d6ff', 2.4)
  ring(p, 195 * out(t * 1.43) * impact, violet, 5)
  p.restore()
  star(p, 0, 0, 76 * flash * impact, ice)
  sparks(p, t, impact * 249, gold, 72)
}

export function charge(p: Pen, power: number, time: number) {
  const r = 34 + 66 * power
  const angle = time * 3.2 + power * power * 2.9
  glow(p, 0, 0, 1.5 * r, violet, 0.54)
  seal(p, r, angle, violet)
  for (let i = 0; i < 8; i++) {
    const a = angle + (i * turn) / 8
    const pt = polar(a, r)
    if (i % 2 === 0) bolt(p, pt, center, i * 17 + Math.floor(time * 9), ice, 0.7 + power)
    bead(p, pt.x, pt.y, 4 + 5 * power)
  }
  const meter = new Path2D()
  meter.arc(0, 0, r + 6, -Math.PI / 2, turn * (power - 0.25))
  light(p, meter, gold, 1.6)
  star(p, 0, 0, 13 + 16 * power, ice)
}

export function unleash(p: Pen, t: number, reach: number, origin: number) {
  const build = out(t / 0.38)
  const r = 62 + 121 * build
  const a = origin + t * turn * 0.42
  glow(p, 0, 0, r * 1.4, '#5615bc', 0.68)
  seal(p, r, a * 0.55, violet)
  p.save()
  p.rotate(-0.3)
  p.scale(1, 0.46)
  seal(p, r * 1.37, -a * 1.14, ice)
  p.restore()
  for (let i = 0; i < 12; i++) {
    const theta = a + (i * turn) / 12
    const pt = polar(theta, r)
    const tip = polar(theta + 0.48, r * 1.24)
    const cut = new Path2D()
    cut.moveTo(pt.x, pt.y)
    cut.quadraticCurveTo(pt.x * 1.3, pt.y * 1.3, tip.x, tip.y)
    light(p, cut, violet, 1.3)
    if (i % 2 === 0) {
      bolt(p, pt, polar(theta + 0.83, r * 0.3), Math.floor(t * 16) + i, ice)
      bead(p, pt.x, pt.y, 9)
    } else star(p, pt.x, pt.y, 10, gold)
  }
  if (t > 0.28) thunder(p, (t - 0.28) / 0.72, reach, 1.22)
  if (t > 0.53) sparks(p, (t - 0.53) / 0.47, 307, ice, 86)
}

export function bind(p: Pen, t: number) {
  const lock = out(t * 3.3)
  const spread = 194 - lock * 180
  glow(p, 0, 0, 164, red, 0.42)
  seal(p, 100 - 34 * lock, 1.3 * lock + t * 0.24, red)
  for (let i = 0; i < 4; i++) {
    const a = turn / 8 + (i * turn) / 4
    chain(p, polar(a, 230), polar(a, spread), 30 * (1 - lock) + 6 * Math.sin(t * 7 + i), 14)
  }
  blood(p, 32 - lock * 9 + 2 * Math.sin(t * 12))
  if (t > 0.24) sparks(p, (t - 0.24) * 1.4, 109, red, 38)
}

export function fourthSoul(p: Pen, t: number, closing: boolean, origin: number) {
  const start = out(t * 4)
  const end = clamp((t - 0.52) / 0.32)
  const door = start * (1 - out(end))
  const r = closing ? (84 + 114 * start) * (1 - end) : 58 + out(t * 1.45) * 110
  const a = origin - t * (closing ? 5.2 : 2.5)
  glow(p, 0, 0, 245, '#002535')
  glow(p, 0, 0, 172, jade, 0.45 * door)
  if (closing) {
    seal(p, 34 + r * 0.86, a, jade)
    for (let i = 0; i < 4; i++) {
      const head = polar(a + (i * turn) / 4, r + 6)
      const tail = polar(a + (i * turn) / 4 + 0.92, 294)
      chain(p, tail, head, 21 + door * 49, 14, jade)
    }
  } else {
    p.save()
    p.translate(0, 60)
    p.scale(1, 0.27)
    seal(p, 80 + start * 100, a, gold)
    p.restore()
    for (let i = 0; i < 2; i++) {
      const sign = i === 0 ? -1 : 1
      chain(p, { x: sign * 244, y: -120 }, { x: sign * 76, y: 34 }, -sign * 27, 15)
    }
  }
  p.save()
  p.translate(0, 68 - start * 47)
  p.scale(0.7 + 0.46 * start, 0.7 + 0.46 * start)
  coffin(p, door, t)
  p.restore()
  for (let i = 0; i < 4; i++) {
    const angle = a + (i * turn) / 4
    const color = i === 3 ? gold : jade
    if (closing) {
      const trail = new Path2D()
      trail.arc(0, 0, r, angle, angle + 1.1)
      light(p, trail, color, 1.2)
      const pt = polar(angle, r)
      flame(p, pt.x, pt.y, angle + Math.PI, 10 * (1 - end), t * 16 + i, color)
    } else {
      const f = out((t - i * 0.07) * 1.7)
      const x = f * ((i - 1.5) * 81 + Math.sin(a * 2 + i) * 24)
      const y = -21 - f * (100 + 39 * Math.sin(i + t * 5))
      flame(p, x, y, Math.PI + 0.35 * Math.cos(a + i), f * 11, t * 14 + i, color)
    }
  }
  if (end > 0) sparks(p, end * 0.77, 188, closing ? gold : jade, 47)
}

export function farewell(p: Pen, t: number, w: number, h: number) {
  for (let i = 0; i < 13; i++) {
    const f = clamp(t * 1.3 - noise(i) * 0.31)
    if (!f) continue
    const x = w * (0.07 + noise(i + 37) * 0.86) + 30 * Math.sin(5 * f + i)
    const y = h * (1.03 - (0.54 + noise(i + 5) * 0.65) * f)
    lantern(p, x, y, (9 + noise(i * 2) * 19) * (1 - 0.46 * f), i + t * 5)
  }
  for (let i = 0; i < 64; i++) {
    const f = (t * 1.2 + noise(i * 2)) % 1
    star(p, w * noise(i) + Math.sin(i + f * 4) * 21, h * (1 - f), 3 * Math.sin(f * Math.PI), gold)
  }
}
