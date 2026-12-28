import {
  amber, blossom, butterfly, glow, gold, jade, jadeLeaf, leaf, limeLeaf, line, motes, open, pale, pearl,
  phase, pulse, ring, seed, silk, star, stroke, tau, type Pen
} from './botany'
import { dial, scythe, twin, water } from './rituals'

export function canopy(c: Pen, r: number, t: number) {
  glow(c, 0, 0, r * 1.47, '#064743', 0.73)
  const turn = 1.1 * open(t * 2) + t
  for (let i = 0; i < 89; i++) {
    const u = (i + 1) / 89
    const p = phase(t, u * 0.29, 0.72)
    const a = i * 2.39996 + turn
    const d = r * (Math.sqrt(u) + (1 - open(p)) * 0.84)
    const size = r * (0.09 + 0.44 * u) * open(p * 1.5)
    leaf(c, d * Math.cos(a), d * Math.sin(a), size, a + 0.78 + t * t, i % 3 ? jadeLeaf : limeLeaf, Math.cos(t * 2 - 0.9))
  }
  glow(c, 0, 0, r * 0.54, pearl)
  blossom(c, 0, 0, 0.29 * r * open(t * 2), turn)
  motes(c, r * 1.17, t, 80)
}

export function armillary(c: Pen, r: number, t: number) {
  glow(c, 0, 0, r * 1.5, '#50245b', 0.95)
  const size = r * open(t * 3.8)
  dial(c, size, t * 0.7, '#833e32')
  for (let i = 0; i < 4; i++) {
    c.save()
    c.rotate(i * tau / 8 + t * 1.3)
    c.scale(1, 0.17 + 0.39 * Math.cos(i + t * 4))
    ring(c, size, '#8b4e29', 5)
    ring(c, size, '#ffd07a', 3)
    ring(c, size * 0.935, pearl, 1)
    const a = i + t * 5
    const x = size * Math.cos(a)
    const y = size * Math.sin(a)
    glow(c, x, y, size * 0.27, gold)
    star(c, x, y, size * 0.29, pearl)
    c.restore()
  }
  glow(c, 0, 0, size * 0.63, gold)
  twin(c, size * 0.24, -t * 4)
  motes(c, r * 1.2, t * 0.73, 60)
}

export function flock(c: Pen, r: number, t: number) {
  const p = phase(t, 0.26, 0.83)
  glow(c, 0, 0, r * 1.37, '#443576', 0.81)
  glow(c, 0, 0, r * 0.72, pale)
  for (let i = 0; i < 12; i++) {
    const a = tau * i / 12 - t
    const d = r * (0.21 + 0.47 * (1 - open(t * 3.5)) + open(p) * (0.69 + 0.24 * seed(i)))
    const x = d * Math.cos(a)
    const y = d * Math.sin(a)
    const color = i % 2 ? limeLeaf : silk
    leaf(c, x, y, r * (1 - p) * 0.34, a + t, color)
    butterfly(c, x, y, r * 0.18 * open(p), a + 1.38, t * 34 + i, color)
  }
  butterfly(c, 0, 0, r * 0.76 * open(t * 2.6), -0.23, t * 22, jadeLeaf)
  motes(c, r * 1.23, t, 50)
}

export function bamboo(c: Pen, r: number, t: number) {
  const slash = phase(t, 0.32, 0.59)
  c.save()
  c.rotate(-0.17)
  for (let i = -3; i < 4; i++) {
    const x = i * r * 0.27
    const y = 0.09 * i * r
    const lean = (seed(i) - 0.5) * 0.19
    for (const sign of [-1, 1]) {
      c.save()
      c.translate(x - sign * r * 0.15 * open(slash), y + sign * slash * r * 0.17)
      c.rotate(lean + slash * 0.27)
      const h = sign * r * (1.12 - 0.17 * Math.abs(i))
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, jade)
      g.addColorStop(1, '#22735b00')
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(0, h)
      stroke(c, g, r * 0.076)
      line(c, '#ffd27b', 2.4, -0.04 * r, 0, 0.04 * r, 0)
      for (let j = 1; j < 3; j++) {
        line(c, limeLeaf[1], 2.4, -0.055 * r, h * j / 3, 0.055 * r, h * j / 3)
        leaf(c, r * 0.08, h * j / 3 - r * 0.06, r * 0.24, -0.48, jadeLeaf)
      }
      c.restore()
    }
  }
  c.rotate(0.32)
  glow(c, 0, 0, r * 0.64, pearl, pulse(slash))
  for (let i = -1; i <= 1; i++) {
    c.save()
    c.scale(1, 0.29)
    c.translate(0, i * 0.32 * r)
    scythe(c, r * 1.19, -2.5 + 4.7 * t - i * 0.34, 3.1, i ? limeLeaf : jadeLeaf)
    c.restore()
  }
  c.restore()
}

export function orchid(c: Pen, r: number, t: number) {
  const bloom = open(phase(t, 0.08, 0.69))
  glow(c, 0, 0, r * 1.51, '#693160', 0.83)
  c.save()
  c.translate(0, r * 0.59)
  water(c, r * 1.27, t)
  for (let i = 0; i < 9; i++) {
    c.save()
    c.rotate((i - 4) * 0.32 * bloom + 0.08 * Math.sin(6 * t))
    const size = r * (0.77 + 0.45 * seed(i))
    leaf(c, 0, -size * 0.47, size, -1.46, i % 2 ? jadeLeaf : amber, 0.25)
    c.restore()
  }
  c.restore()
  for (let i = 0; i < 6; i++) {
    c.save()
    c.rotate(t * 0.4 + tau * i / 6)
    const length = r * bloom * (i % 2 ? 0.94 : 0.73)
    leaf(c, 0, -0.52 * length, length, -1.39, silk, 1.15)
    c.restore()
  }
  glow(c, 0, 0, r * 0.43, '#ffdfa9')
  blossom(c, 0, 0, r * 0.38 * bloom, -t, 5)
  for (let i = 0; i < 28; i++) {
    const p = (t + seed(i)) % 1
    leaf(c, r * (seed(i + 14) * 2 - 1 + 0.24 * Math.cos(p * 4)), r * (2 * p - 1),
      r * pulse(p) * 0.17, i + t * 4, silk, Math.cos(i + p * 9))
  }
  motes(c, r * 1.17, t, 32, '#ffdf9e')
}
