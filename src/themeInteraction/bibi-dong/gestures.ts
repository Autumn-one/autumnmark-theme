import type { Point } from '../canvas'
import type { Rect } from './api'
import { arc, burst, clamp, ease, frost, gate, glow, gold, jade, jewel, lilac, line, pulse, purple, ring, ruby, seed, star, stroke, tau, type Pen } from './ink'
import { vortex } from './light'
import { cortege, fang, scythe, slash, spider } from './relics'

export function silk(c: Pen, path: Point[], t: number, dense: boolean) {
  const n = path.length
  const color = dense ? gold : lilac
  const opacity = c.globalAlpha
  for (let i = 1; i < n; i++) {
    const a = path[i - 1]
    const b = path[i]
    const k = i / n
    c.globalAlpha = opacity * k
    const span = (dense ? 13 : 5) * Math.sin(t * 9 + k * 6)
    line(c, color, dense ? 1.5 : 1, a.x, a.y, b.x, b.y)
    c.beginPath()
    c.moveTo(a.x, a.y + span)
    c.quadraticCurveTo(b.x, b.y + span * 1.3, b.x, b.y + span)
    stroke(c, '#bc86ffbc', 1)
    if (dense) line(c, lilac, 0.8, a.x, a.y, b.x, b.y + span)
    if (i % 4 === 0) star(c, a.x, a.y + span, 2 + k * 3, color)
  }
  c.globalAlpha = opacity
  const p = path[n - 1]
  if (p) {
    glow(c, p.x, p.y, 14, purple, 0.73)
    jewel(c, p.x, p.y, dense ? 7 : 4.8, color)
  }
}

export function seal(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, w, h] of rows) {
    if (w <= 0) continue
    const end = x + w * ease(t * 1.9)
    const lineY = y + h - 1
    line(c, gold, 1.2, x, lineY, end, lineY)
    line(c, lilac, 0.8, x, lineY + 2.3, end, lineY + 2.3)
    jewel(c, x, lineY, 4, purple)
    star(c, end, lineY, 7, gold)
  }
}

export function venom(c: Pen, r: number, t: number) {
  const d = ease(t * 2)
  glow(c, 0, 0, r * d, purple, 0.65)
  arc(c, r * ease(t), lilac, 1.25)
  c.save()
  c.rotate(d * 0.56)
  for (let i = 0; i < 8; i++) {
    c.rotate(tau / 8)
    fang(c, r * d * (i % 2 ? 0.65 : 1), r * 0.118 * (1 - t), lilac, 0.7)
  }
  c.restore()
  jewel(c, 0, 0, r * 0.29 * pulse(t ** 0.58), purple)
  burst(c, r * 1.35, t, lilac, 18)
}

export function rupture(c: Pen, r: number, t: number) {
  c.translate(0, r * 0.27)
  c.save()
  c.scale(1, 0.22)
  glow(c, 0, 0, r * 1.35, purple, 0.67)
  ring(c, r * 1.33 * ease(3 * t), t, lilac)
  c.restore()
  for (let i = -5; i <= 5; i++) {
    const delay = Math.abs(i) * 0.067
    const p = gate(t, delay, 0.94 + delay * 0.18)
    const size = ease(p * 3.5) * (1 - gate(p, 0.68, 1))
    const x = i * r * 0.21
    const y = r * (seed(i) * 0.17 - 0.07)
    c.save()
    c.translate(x, y)
    c.rotate(-1.57 + i * 0.082)
    fang(c, r * size * (1.2 - 0.13 * Math.abs(i)), r * 0.12, i % 2 ? lilac : purple, i * 0.17)
    star(c, 0, 0, 0.14 * r * size, purple)
    c.restore()
  }
  burst(c, r * 1.23, t, lilac, 32)
}

export function summon(c: Pen, r: number, t: number, seconds: number) {
  glow(c, 0, 0, r * 1.29, '#431569', 0.87)
  const d = r * (0.62 + t * 0.22)
  vortex(c, d, seconds * 0.42, purple, -1)
  ring(c, d, -seconds * 1.14, lilac, 18)
  arc(c, d * 1.17, gold, 2.5, -Math.PI / 2, tau * t)
  cortege(c, d, seconds * (0.6 + 0.72 * t), t, t === 1 ? ruby : lilac)
  jewel(c, 0, 0, d * (0.15 + 0.22 * t), purple)
  burst(c, d * 1.3, seconds % 1, lilac, 32, true)
  if (t === 1) star(c, 0, 0, d * (0.16 + 0.06 * Math.sin(seconds * 8)), gold)
}

export function reap(c: Pen, r: number, t: number, power: number) {
  const gather = ease(t * 3.9)
  const sweep = gate(t, 0.19, 0.68)
  const impact = gate(t, 0.32, 1)
  glow(c, 0, 0, r * 1.32, '#71117a', 0.62)
  cortege(c, r * (1 - gather) * 0.59, gather * 1.3, 1, lilac)
  c.save()
  c.translate(r * (0.7 - sweep * 1.52), r * (-0.36 + 0.54 * sweep))
  c.rotate(-1.83 + 2.79 * sweep)
  c.globalAlpha *= 1 - gate(t, 0.57, 0.81)
  scythe(c, r * (0.52 + 0.56 * gather), t > 0.29 ? ruby : lilac, 0)
  c.restore()
  slash(c, r * 1.7, -0.38, impact, ruby)
  slash(c, r * 1.42, -0.28, gate(t, 0.39, 0.88), lilac)
  burst(c, r * 1.68, impact, ruby, 42 + Math.floor(power * 40))
  if (power >= 0.95) {
    slash(c, r * 1.2, 0.63, gate(t, 0.53, 1), gold)
    ring(c, r * ease(impact * 1.4), t * 2, gold, 9)
  }
}

export function twins(c: Pen, r: number, t: number) {
  const spread = ease(t * 2.7)
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side * r * (0.81 * spread - 0.12), Math.sin(t * 6) * side * r * 0.16)
    c.rotate(side * 0.42 * spread)
    spider(c, r * 0.58, spread, t)
    ring(c, r * 0.57 * spread, side * t * 2, lilac)
    c.restore()
  }
}

export function spirits(c: Pen, r: number, t: number, direction = 0) {
  const count = direction ? 3 : 9
  const colors = direction ? [lilac, jade, gold] : [gold, lilac, lilac, '#8271cb', '#8271cb', '#8271cb', '#8271cb', '#8271cb', ruby]
  if (!direction) {
    c.save()
    c.globalAlpha *= pulse(t)
    glow(c, 0, 0, r * 1.41, '#321d60', 0.84)
    burst(c, r * 1.36, t, gold, 50)
    for (let i = 0; i < 60; i++) {
      const p = (seed(i) + 1.16 * t) % 1
      const x = (seed(i + 40) - 0.5) * r * 1.32
      const y = (0.88 - p * 1.77) * r
      const color = i % 4 ? lilac : gold
      c.globalAlpha = pulse(t) * pulse(p)
      star(c, x, y, r * (0.008 + 0.018 * seed(i + 93)), color)
      line(c, color + '73', 0.77, x, y, x, y + seed(i) * r * 0.33)
    }
    c.restore()
  }
  for (let i = 0; i < count; i++) {
    const color = colors[i]
    const p = clamp(t * 1.59 - i / count * 0.59)
    if (p <= 0 || p >= 1) continue
    const lift = direction ? (0.5 - p) * direction * 1.32 : 0.78 - 1.36 * ease(p) + 0.088 * i
    const radius = r * (0.49 + i / count * 0.5) * ease(p * 2.5)
    c.save()
    c.translate(0, r * lift)
    c.scale(1, 0.235)
    c.globalAlpha *= pulse(p)
    arc(c, radius, color + '29', radius * 0.155)
    arc(c, radius, '#0c051a', radius * 0.075)
    ring(c, radius, t * 2 + i * 0.32, color, 9)
    c.restore()
  }
}

export function immortal(c: Pen, r: number, t: number) {
  const join = gate(t, 0.21, 0.74) ** 1.7
  vortex(c, r * (0.69 - join * 0.56), t, lilac, -1)
  burst(c, r * 1.39, t, purple, 78, true)
  for (let i = 0; i < 52; i++) {
    const d = r * (1 - join) * (0.31 + seed(i)) * ease(7 * t)
    const a = tau * seed(i + 27) - join * 2.6
    jewel(c, d * Math.cos(a), d * Math.sin(a) * 0.73, r * 0.059 * (1 - join), i % 3 ? lilac : gold)
  }
  c.translate(0, -r * gate(t, 0.75, 1) ** 2 * 0.9)
  glow(c, 0, 0, r * 0.63, purple, 0.78)
  jewel(c, 0, 0, r * 0.29 * join, purple)
  star(c, 0, 0, r * 0.32 * pulse(gate(t, 0.44, 0.97)), frost)
}
