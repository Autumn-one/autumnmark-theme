import type { Point } from '../canvas'
import { arc, clamp, filament, glow, gold, ink, jade, leaf, out, pearl, polar, seed, sparks, star, turn, type Brush } from './light'

interface Limb {
  base: Point
  tip: Point
  bend: Point
  depth: number
  index: number
  angle: number
  start: number
}

function branches() {
  const limbs: Limb[] = []
  function fork(base: Point, angle: number, length: number, depth: number, start: number) {
    const index = limbs.length
    const dx = Math.cos(angle) * length
    const dy = Math.sin(angle) * length * 0.83
    const curl = (seed(index + 1) - 0.5) * 0.84
    const tip = { x: base.x + dx, y: base.y + dy }
    const bend = { x: base.x + dx * 0.52 + dy * curl, y: base.y + dy * 0.52 - dx * curl }
    limbs.push({ base, tip, bend, depth, index, angle, start })
    if (depth === 0) return
    for (const side of [-1, 1]) {
      const a = angle + side * (0.32 + seed(index + side) * 0.58)
      fork(tip, a * 0.87 - 0.2, length * (0.54 + seed(index + 3 * side) * 0.26), depth - 1, start + 0.052)
    }
  }
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) / 3
    fork({ x: 0, y: -0.05 }, -Math.PI / 2 + x * 1.45, 0.35 + Math.abs(x) * 0.06, 4, 0.16 + seed(i) * 0.052)
  }
  return limbs
}

const canopy = branches()

function limb(c: Brush, branch: Limb, age: number) {
  const { base, tip, bend, index, depth, angle } = branch
  const u = out(age * 9)
  const v = 1 - u
  const x = base.x * v + bend.x * u
  const y = base.y * v + bend.y * u
  c.beginPath()
  c.moveTo(base.x, base.y)
  c.quadraticCurveTo(x, y, x * v + (bend.x * v + tip.x * u) * u, y * v + (bend.y * v + tip.y * u) * u)
  if (depth > 1) ink(c, '#ffc4564d', 0.005 + 0.003 * depth ** 2)
  ink(c, depth > 1 ? '#ffdc83' : '#ffeaada1', 0.0035 + 0.0011 * depth ** 2)
  if (u < 1) {
    glow(c, tip.x, tip.y, u * 0.065, jade, u * 0.7)
  } else if (depth === 0) {
    const size = out((age - 0.11) * 9) * (0.033 + seed(index) * 0.052)
    leaf(c, tip.x, tip.y, angle + 0.36 * Math.sin(age * 14 + index), size, index % 4 ? jade : gold)
    if (index % 5 === 0) star(c, tip.x, tip.y, size * 1.4, jade)
  }
}

function roots(c: Brush, t: number) {
  c.save()
  c.translate(0, 0.59)
  c.scale(out(t * 5.8), out(t * 4))
  for (let i = 0; i < 29; i++) {
    const x = (seed(i) - 0.5) * 0.28
    const side = Math.sign(x)
    const curl = 0.06 * Math.cos(i + t * 5)
    c.beginPath()
    c.moveTo(x * 4.5, 0.24 * seed(i + 16))
    c.bezierCurveTo(x * 3, 0.01, -0.16 + x, -0.02, -0.056 + x * 0.57, -0.22)
    c.bezierCurveTo(0.16 + x * 0.54 + curl, -0.49, -0.12 + x * 0.41, -0.47, x * 0.37, -0.66)
    ink(c, i % 4 ? '#ffb22d77' : '#ffffd6dc', 0.006 + seed(i + 41) * 0.012)
    c.beginPath()
    c.moveTo(x * 2, 0.025)
    c.bezierCurveTo(x * 2.6, 0.19, x * 4.4, 0.04, x * 4.5 + side * curl, 0.15 + seed(i + 9) * 0.36)
    ink(c, '#ffdb8e9f', 0.0034)
  }
  glow(c, 0, -0.1, 0.56, gold, 0.48, 0.23)
  star(c, 0, 0, 0.16, jade)
  c.restore()
}

export function worldTree(c: Brush, r: number, t: number, start: number) {
  const growth = out(t * 2.5)
  c.save()
  c.scale(r, r)
  glow(c, 0, -0.32, 1.52 * growth, '#10bb90', 0.61)
  for (let i = 0; i < 14; i++) {
    const a = start - t * 7.8 + i * 2.4
    const radius = growth * (1.04 + seed(i) * 0.32)
    const p = polar(a, radius)
    arc(c, radius, i % 4 ? '#84ffd885' : '#feffcfba', 0.004, a, 0.64)
    star(c, p.x, p.y, 0.062 * growth, jade)
  }
  c.save()
  c.translate(0, 0.59)
  for (let i = 0; i < 7; i++) {
    const a = -t * 8 + i
    arc(c, (0.53 + i * 0.083) * growth, i % 2 ? '#ffe6b7c0' : '#6effecb0', 0.006, a, -3.8, 0.22)
  }
  c.restore()
  roots(c, t)
  for (const b of canopy) {
    if (t > b.start) limb(c, b, t - b.start)
  }
  star(c, 0, -0.3, 0.32 * Math.sin(out((t - 0.33) * 2) * 2.75), gold)
  for (let i = 0; i < 13; i++) {
    const angle = i * 1.65 - t * 8.3
    const y = 0.8 - clamp(t * 1.61 - i * 0.047) * 1.75
    c.beginPath()
    c.ellipse(0, y, growth * (0.83 + seed(i) * 0.41), 0.24, -0.23, angle, angle + 2.15)
    ink(c, i % 3 ? '#8effdca6' : '#ffeab7aa', 0.0036)
  }
  c.restore()
  if (t > 0.36) sparks(c, r * 1.35, (t - 0.36) / 0.64, jade, 105, true)
}

export function sweep(c: Brush, r: number, t: number) {
  const length = out(t * 2.6)
  c.save()
  c.rotate(-0.3 - t * 0.38)
  glow(c, 0, 0, r * 1.45, jade, 0.52, r * 0.44)
  for (let i = 0; i < 25; i++) {
    const offset = seed(i) * r * 0.23
    const pos = (length - 0.55) * r
    c.beginPath()
    c.moveTo(-r * 0.62, r * 0.32 - offset)
    c.bezierCurveTo(-r * 0.22, -r * 0.51 + offset, pos, r * 0.6 - offset * 3, pos * 2.7, -offset)
    if (i % 7) ink(c, i % 2 ? '#aeffe392' : '#ffd981bd', 0.9)
    else filament(c, jade, 1.2)
  }
  for (let i = 0; i < 19; i++) {
    const u = i / 19
    const a = i % 2 ? 0.82 : -0.82
    const x = (u - 0.5) * r * 1.45
    const y = (0.12 * Math.sin(turn * u + 2) + Math.sin(a) * 0.17) * r
    leaf(c, x, y, a + 0.3 * Math.sin(i + t * 8), out((length - u) * 5) * r * 0.118, i % 3 ? jade : pearl)
  }
  c.restore()
  sparks(c, r * 1.4, t, jade, 49, true)
}
