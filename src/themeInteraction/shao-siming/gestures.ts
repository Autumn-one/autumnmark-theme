import type { Point } from '../canvas'
import {
  amber, blossom, butterfly, flare, glow, gold, jade, jadeLeaf, leaf, limeLeaf, line, motes, open, pale,
  pearl, phase, pulse, ring, seed, silk, star, stroke, tau, type Pen
} from './botany'
import { dial, scythe, twin, water } from './rituals'

export function vine(c: Pen, points: Point[], thick: number, spacing: number, flowers: boolean) {
  if (!points.length) return
  c.lineJoin = c.lineCap = 'round'
  c.beginPath()
  for (const pt of points) c.lineTo(pt.x, pt.y)
  stroke(c, jade, thick)
  stroke(c, gold, thick * 0.29)
  let next = 0
  let n = 0
  for (let i = 1; i < points.length; i++) {
    const { x, y } = points[i - 1]
    const dx = points[i].x - x
    const dy = points[i].y - y
    const d = Math.hypot(dx, dy)
    const angle = Math.atan2(dy, dx)
    while (next < d) {
      const a = angle + (n % 2 ? 1.1 : -0.82)
      const u = x + dx * next / d
      const v = y + dy * next / d
      const r = spacing * (0.49 + seed(n) * 0.32)
      leaf(c, u + Math.cos(a) * r * 0.83, v + Math.sin(a) * r * 0.83, r * 1.8, a,
        n % 2 ? jadeLeaf : limeLeaf)
      if (flowers && n % 4 === 1) blossom(c, u, v, r * 0.79, angle, 5)
      next += spacing
      n++
    }
    next -= d
  }
}

export function bind(c: Pen, r: number, t: number) {
  const turn = open(t * 2.05)
  const d = r * (1 - phase(t, 0.38, 0.83) * 0.62)
  glow(c, 0, 0, d * 1.5, '#17634f', 0.49)
  for (let i = 0; i < 3; i++) {
    const points = []
    for (let j = 0; j < 48; j++) {
      const p = j * turn / 47
      const a = tau * (i / 3 + p * 0.71) + t * 2
      const length = d * (1.12 - p * 0.95)
      points.push({ x: length * Math.cos(a), y: length * Math.sin(a) })
    }
    vine(c, points, r * 0.029, r * 0.17, false)
  }
  blossom(c, 0, 0, r * 0.28 * open((t - 0.34) * 5), -2 * t)
  motes(c, r, t, 24)
}

export function gather(c: Pen, r: number, t: number, seconds: number) {
  const radius = r * (0.48 + 0.44 * t + Math.sin(seconds * 6) * 0.025)
  const turn = seconds * 4
  glow(c, 0, 0, radius * 1.36, '#054d4a', 0.82)
  dial(c, radius, turn * 0.35)
  for (let i = 0; i < 36; i++) {
    const p = (seed(i) + seconds * 1.34) % 1
    const a = i * 2.4 + turn + p * 1.2
    const d = radius * (1.46 - p * 1.24)
    leaf(c, Math.cos(a) * d, Math.sin(a) * d, pulse(p) * radius * 0.21, a + 2.2, i % 2 ? limeLeaf : jadeLeaf)
  }
  for (let i = 0; i < 8; i++) {
    const a = tau * i / 8 - turn * 0.34
    const size = open(t * 8 - i)
    leaf(c, Math.cos(a) * radius * 0.5, Math.sin(a) * radius * 0.5, radius * size * 0.59, a + 0.69, silk)
  }
  ring(c, radius * 1.1, gold, 3.5, -Math.PI / 2, tau * t)
  glow(c, 0, 0, radius * 0.41, pearl)
  blossom(c, 0, 0, radius * 0.25, turn)
  if (t >= 1) flare(c, 0, 0, radius * (0.51 + 0.17 * Math.sin(turn * 3)))
}

export function dart(c: Pen, r: number, t: number, angle: number) {
  c.save()
  c.rotate(angle)
  const x = (open(t * 1.2) - 0.41) * r * 1.8
  const g = c.createLinearGradient(x - r, 0, x, 0)
  g.addColorStop(0, '#0d795b00')
  g.addColorStop(0.9, jade)
  g.addColorStop(1, '#c3ffc5')
  c.beginPath()
  c.moveTo(x - r * 1.49, r * 0.48)
  c.quadraticCurveTo(x - r * 0.69, -r * 0.11, x, 0)
  c.quadraticCurveTo(x - r * 0.69, 0, x - r * 1.49, r * 0.48)
  c.fillStyle = g
  c.fill()
  stroke(c, gold, 0.8)
  leaf(c, x, 0, r * 0.75, 0.23, jadeLeaf, 0.72)
  flare(c, x + r * 0.33, 0, r * 0.29)
  c.restore()
}

export function orbit(c: Pen, r: number, t: number, count: number) {
  const turn = t * tau + 1.24 * open(t * 3)
  const spread = open(t * 3.5) * (1 - phase(t, 0.52, 0.88) * 0.82)
  const colors = [jadeLeaf, silk, limeLeaf, amber, jadeLeaf]
  glow(c, 0, 0, r * 1.26, count === 2 ? '#65ac97' : '#3d285c', 0.72 * spread)
  for (let i = 0; i < count; i++) {
    const a = turn + i * tau / count
    c.save()
    c.rotate(a)
    if (count === 2) {
      leaf(c, r * spread * 0.69, 0, r * 0.87, 1.93, colors[i])
      ring(c, r * spread * 0.68, colors[i][1], 2, -2.5, 2)
    } else if (count === 3) {
      c.scale(0.54 + 0.22 * Math.sin(t * 9 + i * 0.9), 1)
      scythe(c, spread * r, t * 4, 3.87, colors[i], 15)
    } else {
      const x = spread * r * 0.77
      line(c, gold, 1.5, x, 0, Math.cos(2 * tau / 5) * x, Math.sin(2 * tau / 5) * x)
      blossom(c, x, 0, r * 0.17, t, 5)
      leaf(c, x + r * 0.21, 0, r * 0.36, 0.27, colors[i])
    }
    c.restore()
  }
  if (count === 2) twin(c, r * 0.31 * open(4 * t), -turn)
  else blossom(c, 0, 0, r * (0.09 + 0.38 * phase(t, 0.5, 0.72)), turn)
  motes(c, r * 1.17, t, 28)
}

export function passage(c: Pen, w: number, h: number, t: number, enter: boolean) {
  const span = Math.min(w, h)
  for (const side of [1, -1]) {
    c.save()
    c.scale(side, side)
    if (enter) {
      const f = open(t * 1.78)
      const points = []
      for (let i = 0; i <= 55; i++) {
        const p = f * i / 55
        const x = -0.52 + 0.94 * p ** 2
        const y = 0.39 - 0.85 * open(p) + 0.054 * Math.sin(p * 10 + t * 1.6)
        points.push({ x: x * w, y: y * h })
      }
      vine(c, points, 3.3, Math.max(14, span * 0.048), true)
      const tip = points[points.length - 1]
      butterfly(c, tip.x, tip.y, span * 0.066, 0.85, t * 26)
    } else {
      for (let i = 0; i < 37; i++) {
        const p = phase(t, 0.37 * seed(i + 3), 1)
        const x = (seed(i) * 0.61 - 0.48 + 1.06 * p * p) * w
        const y = (0.9 * seed(i + 74) - 0.45 + 0.09 * Math.sin(i + 9 * p) - p * 0.32) * h
        leaf(c, x, y, pulse(p) * span * (0.017 + seed(i) * 0.079), p * 6 + i, i % 4 ? jadeLeaf : silk, Math.cos(i + p * 5))
        star(c, x - 23, y + 5, span * 0.012 * pulse(p))
      }
    }
    c.restore()
  }
}

export function tide(c: Pen, r: number, t: number, sign: number) {
  c.save()
  c.scale(1, sign)
  for (let n = 0; n < 3; n++) {
    const y = r * (1.9 * t - 0.79 - 0.19 * n)
    const d = 0.36 * r
    c.beginPath()
    c.moveTo(-r, y + d)
    c.bezierCurveTo(-r * 0.26, y - d * 2, r * 0.26, y + d * 2, r, y - d)
    stroke(c, n % 2 ? gold : jade, n ? 0.9 : 1.7)
    for (let i = 0; i < 7; i++) {
      const u = (seed(n * 13 + i) + t * 0.63) % 1
      const x = r * (2 * u - 1)
      const v = 1 - u
      const height = y + d * (v ** 3 - 6 * v * v * u + 6 * v * u * u - u ** 3)
      leaf(c, x, height, r * 0.22 * pulse(u), t * 3 + i, n % 2 ? limeLeaf : jadeLeaf, Math.sin(i + t * 9))
    }
  }
  c.restore()
}

export function wake(c: Pen, r: number, t: number) {
  c.save()
  c.translate(0, r * 0.14)
  water(c, r, t)
  const p = open(t * 1.9)
  leaf(c, 0, 0, r * 1.18 * p, 0.24, jadeLeaf, 0.46)
  const y = r * (-0.24 - 0.78 * (1 - p) - 0.08 * Math.sin(t * 14))
  glow(c, 0, y, r * 0.66, pale, 0.7)
  butterfly(c, 0, y, r * 0.43, -0.29, t * 31, silk)
  c.restore()
}
