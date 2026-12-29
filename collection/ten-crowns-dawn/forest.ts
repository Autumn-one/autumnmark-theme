import { arc, clamp, glow, gold, ink, jade, out, polar, seed, sparks, star, turn } from '../../src/themeInteraction/ten-crowns/light'
import { blade, mist, teal, world } from './signs'
import type { Pen } from './api'

type Limb = { x: number; y: number; tx: number; ty: number; dx: number; dy: number; depth: number; birth: number }
const limbs: Limb[] = []

// Each child starts when its parent's growing quadratic has reached the fork.
function fork(x: number, y: number, a: number, size: number, depth: number, birth: number) {
  const i = limbs.length
  const dx = Math.cos(a) * size
  const dy = Math.sin(a) * size * .84
  const bend = (seed(i + 4) - .52) * .92
  limbs.push({ x, y, tx: x + dx * .5 - dy * bend, ty: y + dy * .5 + dx * bend, dx, dy, depth, birth })
  if (!depth) return
  for (const side of [-1, 1]) {
    const direction = a * .92 - .125 + side * (.33 + .47 * seed(i + side * 8))
    fork(x + dx, y + dy, direction, size * (.51 + .22 * seed(i + side * 3)), depth - 1, birth + .076)
  }
}
for (let i = -3; i <= 3; i++) fork(0, 1, -Math.PI / 2 + .47 * i, 57 + Math.abs(i) * 5, 4, .19 + seed(i + 6) * .035)

function branch(c: Pen, b: Limb, i: number, t: number) {
  const f = out((t - b.birth) / .076)
  if (!f) return
  const { x, y, tx, ty, dx, dy, depth } = b
  const mx = x + (tx - x) * f
  const my = y + (ty - y) * f
  const ex = mx * (1 - f) + (tx * (1 - f) + (x + dx) * f) * f
  const ey = my * (1 - f) + (ty * (1 - f) + (y + dy) * f) * f
  c.beginPath()
  c.moveTo(x, y)
  c.quadraticCurveTo(mx, my, ex, ey)
  ink(c, depth < 2 ? '#009378' : '#8d511b', 1.78 + .37 * depth ** 2)
  ink(c, depth < 2 ? jade : '#ffe595', .65 + .21 * depth ** 2)
  if (depth > 1) ink(c, '#fff9ca', .75)
  if (f < 1) {
    star(c, ex, ey, 5, gold)
    return
  }
  if (depth > 1) return
  const growth = out((t - b.birth - .076) * 7)
  const angle = Math.atan2(dy, dx) + Math.sin(i * 7 + 11 * t) * .37
  const size = growth * (5 + seed(i) * 12)
  blade(c, ex, ey, angle, size, i % 6 === 0)
  blade(c, ex + 4, ey, angle + 1.1, size * .65)
  if (i % 3 === 0) star(c, ex, ey, size * .81, jade)
}

function trunk(c: Pen, f: number, t: number) {
  c.save()
  c.translate(0, 113)
  c.scale(f, f)
  for (let i = 0; i < 23; i++) {
    const side = (i - 11) / 11
    const end = side * (94 + 38 * seed(i))
    const x = side * 16 + 6 * Math.cos(i * 4)
    c.beginPath()
    c.moveTo(x, -112)
    c.bezierCurveTo(-x * .8 - 63, -74, x + 57 + Math.cos(t * 9 + i * .23) * 14, -61, x * 1.5, -14)
    c.bezierCurveTo(x * 1.2, 6, end * .87, -32 * seed(i + 9), end, 15 * seed(i + 1))
    ink(c, i % 4 ? '#aa591d' : '#f68f25', 7.4)
    ink(c, i % 2 ? '#ffc353' : '#ffeb85', 5)
    ink(c, '#fff8b4', 1.45)
    c.beginPath()
    c.moveTo(end, 15 * seed(i + 1))
    c.quadraticCurveTo(end + 10, 14, end * 1.14, seed(i + 14) * 38)
    ink(c, gold, 1.32)
    star(c, end, 15 * seed(i + 1), 4 + Math.sin(i + t * 13) * 3, gold)
  }
  c.restore()
}

export function forest(c: Pen, t: number, origin: number) {
  const grow = out(t * 3.8)
  const spin = origin - t * 8
  mist(c, 245 * grow + 40, '#086967', .88)
  for (let i = 0; i < 12; i++) {
    const a = spin + i * 2.4
    const r = (158 + seed(i) * 44) * grow
    const p = polar(a, r)
    arc(c, r, i % 3 === 0 ? '#43866a' : '#5affdd99', 2, a, .75)
    arc(c, r, '#fff5bc', .78, a, .75)
    blade(c, p.x, p.y, a - 1.32, 11, i % 3 === 0)
  }
  c.save()
  c.translate(0, 116)
  for (let i = 0; i < 8; i++) {
    arc(c, grow * (72 + i * 13), i % 2 ? '#00aa9b' : gold, 1.4, i + spin, -3.6, .24)
  }
  c.restore()
  trunk(c, out(t * 5.1), t)
  for (const [i, b] of limbs.entries()) branch(c, b, i, t)
  const bloom = out((t - .46) * 4)
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 38
    const y = -87 + x ** 2 * .0051 + 15 * Math.sin(i * 2.65 + t * 4)
    c.beginPath()
    c.moveTo(x, y - 22)
    c.lineTo(x, y)
    ink(c, '#ffdd97', bloom * 1.5 + .02)
    world(c, x, y, (7 + i % 3 * 3) * bloom, spin + i)
  }
  star(c, 0, 0, 42 + 24 * bloom, gold)
  glow(c, -4, 34, 49, gold, .72, 115)
  if (t > .53) sparks(c, 207, clamp((t - .53) / .47), jade, 94, true)
}

export function sapling(c: Pen, t: number) {
  const f = out(t * 2.3)
  mist(c, 179 * f + 12, teal, .51)
  c.save()
  c.scale(f, f)
  c.beginPath()
  c.moveTo(0, 120)
  c.bezierCurveTo(93, 24, -65, -50, 3, -97)
  ink(c, teal, 8)
  ink(c, '#ffe79d', 3)
  for (let i = 0; i < 6; i++) {
    const a = turn * i / 6 - Math.PI / 2
    const p = polar(a, 52)
    blade(c, p.x, p.y - 63, a, 56 * out((t - i * .05) * 4), i % 3 === 0)
  }
  world(c, 0, -63, 31, t * 7)
  for (let i = 1; i < 6; i++) arc(c, i * 23, i % 2 ? gold : teal, 2.4, i - t * 7, -3.5, .32)
  c.restore()
  glow(c, 0, 20, 99, jade, .6)
  sparks(c, 163, t, gold, 42, true)
}
