import { clamp, ease, noise, tau, type Pen } from './api'
import { arc, burst, flare, flower, garnet, glow, gold, light, orb, petal, ramp, shape, star, swirl, trace, wisps } from './paint'

export function ripples(c: Pen, t: number, y: number, w: number) {
  c.save()
  c.translate(0, y)
  c.scale(1, .21)
  for (let i = 0; i < 4; i++) {
    const u = (t + i / 4) % 1
    c.save()
    c.globalAlpha *= Math.sin(u * Math.PI)
    arc(c, u * w, 0, tau, i % 2 ? '#cb4145' : '#f99426', 3)
    arc(c, u * w + 5, -u * 8, 2, light, 4)
    c.restore()
  }
  c.restore()
}

export function petals(c: Pen, t: number, count: number, reverse = false) {
  for (let i = 0; i < count; i++) {
    const u = (noise(i + 13) + t * .86) % 1
    const x = (noise(i * 7 + 3) - .5) * 345 + 35 * Math.sin(u * 7 + i)
    const y = (u - .5) * (reverse ? -377 : 377)
    const a = i * 1.6 + u * 6
    petal(c, x, y, Math.sin(u * Math.PI) * (11 + 22 * noise(i + 4)), a, Math.cos(1.6 * a))
  }
}

type Twig = { x: number; y: number; depth: number; id: number; path: Path2D }
const crown: Twig[] = []

function branch(x: number, y: number, angle: number, len: number, depth: number, id: number) {
  const ex = x + Math.sin(angle) * len
  const ey = y - Math.cos(angle) * len
  const bend = len * (.7 * noise(id + 11) - .35)
  const path = new Path2D()
  path.moveTo(x, y)
  path.bezierCurveTo(x + (ex - x) * .29 - bend, y + (ey - y) * .32,
    x + (ex - x) * .7 + bend, y + (ey - y) * .72 - bend, ex, ey)
  crown.push({ x: ex, y: ey, depth, path, id })
  if (depth >= 4) return
  for (const sign of [-1, 1]) {
    const turn = sign * (.23 + noise(id + sign * 3) * .61)
    branch(ex, ey, angle + turn, len * .74, depth + 1, id * 2 + sign)
  }
}

branch(-4, 24, -1.05, 73, 0, 3)
branch(1, 19, .98, 68, 0, 4)
branch(2, 14, -.15, 61, 0, 5)
const trunk = new Path2D('M-96 117C66 105-49 57-7 8L5-30L7 7Q16 29 64-31Q29 29 7 31C3 56 11 104 87 114L29 111L52 123L-1 114L-20 123L-14 113Z')
const bark = new Path2D('M-59 115C40 103-45 54 2 15M57 113Q1 94-1 49Q-7 83 21 111')

export function bloomTree(c: Pen, t: number) {
  const open = ease(t * 3.9)
  glow(c, 0, -7, 218 * open, '#ff7e68')
  c.save()
  c.translate(0, 110 * (1 - open))
  c.scale(open, open)
  c.save()
  c.translate(0, -22)
  orb(c, 0, 0, 131, ramp(c, 0, -149, 0, 90, '#ff9362', '#ffeabc', '#fff4dd96'))
  arc(c, 136, -1.4, tau, gold, 1.8)
  c.restore()
  ripples(c, t, 115, 210)
  shape(c, trunk, ramp(c, -31, 6, 29, 111, '#b92724', '#631632', '#ad3922'), gold, 2)
  trace(c, bark, '#ffb344', 1.6)
  for (const { depth, path } of crown) {
    const f = ease((t - depth * .043) * 5)
    if (!f) continue
    const width = 1.5 * (5 - depth)
    c.setLineDash([90 * f, 100])
    trace(c, path, '#ffb44e', width + .9)
    trace(c, path, depth < 3 ? '#802337' : '#b93437', width)
  }
  c.setLineDash([])
  for (const { x, y, depth, id } of crown) {
    if (depth < 2) continue
    const u = ease((t - .1 - .26 * noise(id)) * 4)
    const a = Math.atan2(y, x) + (1 - u) * 3.85
    const d = Math.hypot(x, y) + (1 - u) * 112
    if (u < 1) petal(c, d * Math.cos(a), d * Math.sin(a), 23, a)
    if (u > .62) {
      const r = (.5 + 1.2 * noise(id * 27)) * (u - .62)
      flower(c, x, y, 29 * r, id + .1 * Math.sin(t * 13 + id))
      flower(c, x + 15 * Math.cos(id), y - 14, 14 * r, id)
      if (id % 5 === 0) flare(c, x, y, 7 * (1 + Math.sin(id + 12 * t)))
    }
  }
  c.restore()
  c.save()
  c.translate(0, -20)
  c.scale(1, .81)
  wisps(c, t, 198 * open, -1)
  c.restore()
  for (let i = 0; i < 2; i++) {
    c.save()
    c.translate(0, -20)
    c.scale(1, .81)
    swirl(c, i * Math.PI - t * 8, 197 * open, 18, -1, '#e72a53')
    c.restore()
  }
  flower(c, 0, 0, 30 * Math.sin(Math.PI * clamp(1.35 * t)), -t * 3)
  flare(c, 0, 0, 34 * (1 - t))
  if (t > .56) petals(c, t, 26, true)
}

const upper = new Path2D('M0 2C10-52 50-69 42-26C39-8 31-3 0 2Z')
const lower = new Path2D('M0 0Q42-13 32 15C22 22 23 19 21 37Q3 19 0 0Z')
const veins = new Path2D('M0 1L37-39L16-7L34-15L2 1L25 9L7 5L17 20Z')

export function butterfly(c: Pen, x: number, y: number, size: number, a: number, phase: number) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(size, size)
  glow(c, 0, 0, 60, '#ffba40')
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign * (.6 + .36 * Math.cos(phase)), 1)
    shape(c, upper, ramp(c, 0, -2, 39, -41, light, gold, '#fc432b', garnet), gold, 1.7)
    shape(c, lower, ramp(c, 0, 0, 28, 18, gold, '#fc4334', garnet), '#fff491')
    shape(c, veins, '#fff392')
    for (let i = 0; i < 4; i++) orb(c, 28 + i * 3, -37 + i * 4, 1.6, light)
    c.restore()
  }
  star(c, 0, 0, 14, garnet)
  c.restore()
}

export function reunion(c: Pen, t: number) {
  const d = 38 + 136 * (1 - ease(t * 2)) + 90 * ease((t - .64) * 2.7)
  const a = -1.5 + t * 5
  glow(c, 0, 0, 161, '#ffa152')
  orb(c, 0, 0, 100, ramp(c, 8, -100, 0, 98, '#fff9ea', '#ffd3ae9c'))
  ripples(c, t, 116, 202)
  for (const side of [-1, 1]) {
    butterfly(c, side * d * Math.cos(a), side * d * Math.sin(a), 1.3, a + side * 1.7, t * 29 + side)
    for (let i = 0; i < 10; i++) {
      const b = a - .09 * i
      star(c, side * d * Math.cos(b), side * d * Math.sin(b), 8 - i * .6, i % 2 ? gold : '#d65736')
    }
  }
  petals(c, t, 18)
}

export function blossom(c: Pen, t: number) {
  const size = ease(t * 4)
  swirl(c, 6 * t, 141 * size, 24, 1)
  flower(c, 0, 0, 109 * size, t * 1.2)
  burst(c, t, 36, 220)
}

export function garland(c: Pen, t: number) {
  const open = ease(t * 3)
  for (let i = 0; i < 14; i++) {
    const a = tau * i / 14 - 1.4 * t
    const r = (131 + 9 * Math.sin(a * 3 + t)) * open
    flower(c, Math.cos(a) * r, Math.sin(a) * r, (i % 2 ? 39 : 24) * open, a)
  }
  butterfly(c, 53 * Math.cos(t * 7), -86 * Math.sin(t * 7), 1.5, t - 1, t * 32)
  petals(c, t, 12)
}
