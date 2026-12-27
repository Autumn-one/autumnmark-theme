import type { Loop } from '../pointerPath'
import type { Point } from '../canvas'
import { arc, clamp, flare, glow, gold, ice, jewel, lilac, moon, pearl, seal, smooth, sparks,
  stroke, tau, teal, tile, type Pen } from './light'

function orbit(c: Pen, radius: number, a: number, tint: string) {
  c.save()
  c.rotate(a)
  for (let i = 0; i < 7; i++) {
    const r = radius * (0.97 + 0.013 * i)
    const start = 1.7 * i
    arc(c, r, i % 2 ? pearl : tint, i % 2 ? 0.7 : 0.3, start, 1 + i * 0.35, i % 2 ? 1 : 3)
    glow(c, r * Math.cos(start), r * Math.sin(start), r * 0.12, tint, 0.73)
  }
  c.restore()
}

function dragon(c: Pen, r: number, t: number, origin: number) {
  const turn = origin + tau * (t * 1.28 + smooth(t, 0.08, 0.57) * 0.35)
  const draw = smooth(t, 0, 0.38)
  const dive = smooth(t, 0.68, 0.91)
  const hit = smooth(t, 0.81, 0.94)
  const size = r * (0.53 + 0.47 * draw)
  c.save()
  c.rotate(turn)
  glow(c, 0, 0, r * 1.55, '#117fba', 0.52)
  orbit(c, r, t * 2, teal)
  seal(c, r * (0.59 + hit * 0.55), -turn * 1.21, ice)
  c.restore()
  const pearlAngle = turn + 0.69
  const px = r * 0.83 * (1 - dive) * Math.cos(pearlAngle)
  const py = r * 0.83 * (1 - dive) * Math.sin(pearlAngle)
  c.save()
  c.translate(px, py)
  moon(c, r * (0.092 + 0.16 * dive + 0.25 * hit), teal)
  flare(c, 0, 0, r * (0.24 + hit), ice, 0.83)
  c.restore()

  // Segments further down the spine follow the same turn and dive with a delay.
  function spine(u: number) {
    const angle = turn - u * tau * 0.91
    const bend = 0.86 + Math.sin(u * 14 - t * 9) * 0.09 + Math.sin(u * 29 + t * 16) * 0.028
    const d = r * bend * (1 - smooth(t - u * 0.36, 0.68, 0.935))
    return { x: d * Math.cos(angle), y: d * Math.sin(angle) }
  }
  c.save()
  c.globalAlpha *= 1 - smooth(t, 0.81, 0.922)
  const length = draw * 0.92 + 0.08
  for (let j = 100; j >= 0; j--) {
    const u = j / 100 * length
    const p = spine(u)
    const q = spine(u - 0.006)
    const width = size * (0.025 + 0.097 * Math.sin((1 - j / 100) * 2.23))
    c.save()
    c.translate(p.x, p.y)
    c.rotate(Math.atan2(q.y - p.y, q.x - p.x))
    glow(c, 0, 0, width * 1.32, '#2096c6', 0.68)
    c.beginPath()
    c.moveTo(0, -width)
    c.quadraticCurveTo(-width * 0.87, -width * 0.29, -width * 0.25, width * 0.84)
    stroke(c, ice, 0.77, Math.max(0.8, width * 0.11))
    c.beginPath()
    c.moveTo(width * 0.17, -width * 0.76)
    c.lineTo(-width * 1.25, -width * (1.32 + Math.sin(j * 0.84) * 0.33))
    c.lineTo(-width * 0.67, -width * 0.49)
    c.fillStyle = j % 3 ? '#99e8ffc9' : '#fff9d9d9'
    c.fill()
    if (j % 2 === 0) {
      for (let k = -1; k <= 1; k++) {
        c.beginPath()
        c.arc(-width * 0.27, k * width * 0.42, width * 0.29, 1.8, 4.5)
        stroke(c, k === -1 ? pearl : teal, 0.81)
      }
    }
    c.restore()
  }
  const p = spine(0)
  const q = spine(0.045)
  c.translate(p.x, p.y)
  const angle = Math.atan2(p.y - q.y, p.x - q.x)
  c.rotate(angle)
  glow(c, 0, 0, size * 0.57, ice, 0.44)
  tile(c, 'dragon', 0, 0, size * 0.93, 1, -0.08, 0.52)
  flare(c, size * 0.18, -size * 0.05, size * 0.11, gold)
  c.restore()
  sparks(c, 1.55 * r, t, teal, 108, 1.5)
  if (hit > 0) {
    flare(c, 0, 0, r * 1.52, pearl, Math.sin(hit * Math.PI))
    sparks(c, 1.7 * r, hit, gold, 73)
  }
}

// Adjacent fragments share vertices so the moon closes without overlaps or gaps.
function fracture() {
  const spoke = (i: number, radius: number, shift: number) => {
    const a = tau * (i % 13) / 13 + shift
    return { x: radius * Math.cos(a), y: radius * Math.sin(a) }
  }
  const pieces = []
  const inner = (i: number) => spoke(i, 0.34 + Math.sin(i % 13 * 9) * 0.15, 0.12)
  const mid = (i: number) => spoke(i, 0.7 + Math.cos(i % 13 * 7) * 0.08, -0.06)
  const edge = (i: number) => spoke(i, 1.06, 0.04)
  const center = { x: 0, y: 0 }
  for (let i = 0; i < 13; i++) {
    const n = i + 1
    pieces.push([center, inner(i), inner(n)], [inner(i), mid(i), mid(n), inner(n)],
      [mid(i), edge(i), edge(n), mid(n)])
  }
  return pieces
}

const pieces = fracture()

function mend(c: Pen, r: number, t: number) {
  const snap = smooth(t, 0.62, 0.72)
  const wave = smooth(t, 0.68, 0.95)
  const flareTime = Math.sin(wave * Math.PI)
  const size = r * (0.58 + snap * 0.12)
  glow(c, 0, 0, r * 1.75, '#8155ff', 0.64)
  seal(c, r * (1.055 + wave * 0.11), -t * 2.6, gold, 16)
  orbit(c, r * 0.885, -t * 9, lilac)
  for (let i = 0; i < 8; i++) {
    const a = -t * 4.1 + i * tau / 8
    jewel(c, Math.cos(a) * r * 1.06, Math.sin(a) * r * 1.06, r * 0.087, lilac, a + Math.PI / 2)
  }
  if (t < 0.78) {
    for (const [i, piece] of pieces.entries()) {
      const broken = 1 - smooth(t, 0.13 + 0.024 * (i % 8), 0.55 + 0.045 * (i % 4))
      const a = Math.floor(i / 3) * tau / 13 + 0.24
      const d = broken * r * (0.27 + 0.55 * (i * 0.618 % 1))
      c.save()
      c.rotate(broken * (1.77 + i % 4 * 0.22))
      c.translate(Math.cos(a) * d, Math.sin(a) * d)
      c.beginPath()
      for (const p of piece) c.lineTo(p.x * size, p.y * size)
      c.closePath()
      c.save()
      c.clip()
      tile(c, 'moon', 0, 0, size * 2.06, 0.84)
      c.restore()
      stroke(c, gold, 0.39 * (1 - snap), r * 0.026)
      stroke(c, pearl, 0.94 * (1 - snap), 1.15)
      c.restore()
    }
  }
  if (snap > 0) {
    c.save()
    c.globalAlpha *= snap
    moon(c, size, lilac)
    c.restore()
  }
  sparks(c, 1.35 * r, 1 - clamp(t / 0.73), gold, 98, 2.95)
  if (wave > 0) {
    arc(c, size + wave * r, pearl, flareTime, 0, tau, 2)
    glow(c, 0, 0, r * 2.6, gold, flareTime, 0.07)
    flare(c, 0, 0, r * 0.97, pearl, flareTime)
    sparks(c, r * 1.52, wave, lilac, 61)
  }
}

export function circle(c: Pen, loop: Loop, width: number, height: number, t: number, scale: number) {
  const reverse = loop.spin < 0
  const limit = Math.min(width, height) * 0.376 * scale
  const radius = Math.min(limit, Math.max(limit * 0.84, loop.radius * 1.53))
  const expand = smooth(t, 0, 0.232)
  const margin = radius * 1.24
  const x = clamp(loop.x, margin, width - margin)
  const y = clamp(loop.y, margin, height - margin)
  c.translate((x - loop.x) * expand, (y - loop.y) * expand)
  const r = loop.radius + (radius - loop.radius) * expand
  const points: Point[] = loop.trace ?? []
  if (points.length && expand < 1) {
    c.beginPath()
    for (const p of points) {
      const dx = p.x - loop.x
      const dy = p.y - loop.y
      const ratio = 1 + (radius / Math.max(1, Math.hypot(dx, dy)) - 1) * expand
      c.lineTo(dx * ratio, dy * ratio)
    }
    c.closePath()
    stroke(c, reverse ? gold : teal, 0.34 * (1 - expand), 9)
    stroke(c, pearl, 1 - expand, 2)
  }
  c.globalAlpha *= smooth(t, 0, 0.085) * (1 - smooth(t, 0.865, 1))
  if (reverse) mend(c, r, t)
  else dragon(c, r, t, loop.origin)
}
