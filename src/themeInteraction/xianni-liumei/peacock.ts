import {
  type Pen,
  PI,
  tau,
  sin,
  cos,
  ease,
  clamp,
  jade,
  gold,
  white,
  gradient,
  line,
  wash,
  orbit,
  streak,
  feather,
  oval,
  scatter,
  blossom
} from './art'

function crown(c: Pen, radius: number, angle: number, hue: string) {
  if (radius < 1) return
  c.save()
  c.rotate(angle)
  orbit(c, radius, hue, 1.2)
  orbit(c, radius * 0.935, gold, 0.85, 0.9)
  orbit(c, radius * 0.81, hue, 0.6, 0.65)
  c.beginPath()
  for (let i = 0; i < 96; i++) {
    c.rotate(tau / 96)
    c.moveTo(0, radius)
    c.lineTo(0, radius * (i % 4 ? 0.97 : 0.88))
    if (i % 8 === 0) {
      c.moveTo(0, radius * 1.12)
      c.quadraticCurveTo(radius * 0.1, radius * 0.91, 0, radius * 0.79)
      c.quadraticCurveTo(-radius * 0.1, radius * 0.91, 0, radius * 1.12)
      c.moveTo(0, radius * 0.79)
      c.quadraticCurveTo(radius * 0.25, radius * 0.95, radius * 0.395, radius * 0.684)
    }
  }
  line(c, gold, 1.1, 0.95)
  for (let i = 0; i < 12; i++) {
    c.rotate(tau / 12)
    oval(c, 0, radius * 0.936, radius * 0.02, radius * 0.046, jade)
    streak(c, 0, radius, radius * (0.08 + 0.065 * (1 + sin(i * 4 + angle * 4))), gold)
  }
  c.restore()
}

export function featherWheel(c: Pen, r: number, t: number, origin: number) {
  const open = ease((t - 0.04) * 2.45)
  const release = ease((t - 0.69) * 3.2)
  const angle = origin + PI / 2 + open * 1.18 + 0.68 * t + release
  wash(c, 0, 0, r * open * 1.28, '#006674', 0.78)
  for (let layer = 0; layer < 3; layer++) {
    const count = [32, 24, 14][layer]
    for (let i = 0; i < count; i++) {
      const amount = ease((t - 0.03 - layer * 0.044 - (i / count) * 0.2) * 5.6)
      const a = (i * tau) / count + angle * (layer === 1 ? -0.85 : 1)
      const size = r * (1 - layer * 0.235) * amount * (1 + sin(i * 3.6 + t * 9) * 0.035)
      c.save()
      c.rotate(a)
      c.translate(0, -release * r * (0.31 + 0.24 * cos(3 * i)))
      feather(c, 0.25 * open, size, 0.94 + layer * 0.49, 0.94)
      if (layer === 0 && amount > 0.75) {
        streak(c, size * 0.19, -size * 0.73, size * (0.085 + 0.056 * sin(i * 0.44 - t * 26)), jade)
      }
      c.restore()
    }
  }
  const core = r * open * (1 - release * 0.8)
  crown(c, core * 0.91, -angle * 0.5, jade)
  wash(c, 0, 0, core * 0.49, '#071628')
  crown(c, core * 0.32, angle, gold)
  blossom(c, core * 0.24, -angle * 1.4, jade)
  streak(c, 0, 0, core * (0.38 + 0.48 * clamp(1 - 10 * Math.abs(t - 0.39))), jade)
  scatter(c, r * 1.35, t, gold, 148, 1.26)
}

function spirit(c: Pen, scale: number, phase: number) {
  c.save()
  c.scale(scale, scale)
  const neck = new Path2D(
    'M-57 -87 Q-52 -117 -29 -117 C12 -120 12 -87 -4 -52 C-22 -14 32 -13 33 29 Q32 67 9 93 C-15 75 -52 50 -46 18 C-41 -10 -25 -22 -21 -51 Q-11 -86 -34 -86 Z'
  )
  c.fillStyle = gradient(c, -118, 92, '#4afbef', '#126197', '#1374ac', '#003857', '#21c8ac')
  c.fill(neck)
  c.lineWidth = 1.3
  c.strokeStyle = '#fff2ac'
  c.stroke(neck)
  c.fillStyle = gold
  c.fill(new Path2D('M-52 -99 Q-68 -95 -74 -79 L-53 -87 L-43 -94Z'))
  c.fillStyle = white
  c.fill(new Path2D('M-49 -100 Q-23 -114 -13 -110 Q-24 -101 -43 -93Z'))
  oval(c, -38, -101, 5, 4.5, '#061c36')
  oval(c, -39, -102, 1.8, 1.8, white)
  for (let i = -2; i <= 2; i++) {
    const x = -17 + i * 10 + 12 * sin(phase)
    const y = -152 + i * i * 3
    c.beginPath()
    c.moveTo(-26, -117)
    c.quadraticCurveTo(-25 + i * 2, -135, x, y)
    line(c, gold)
    oval(c, x, y, 3, 5, jade)
    line(c, gold)
    c.beginPath()
    c.moveTo(-21, -91)
    c.bezierCurveTo(11 + i * 4, -75, -42 + i * 3, -25, -15 + i * 6, 10)
    line(c, '#8bf4ec', 1, 0.7)
  }
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    c.translate(-6, 23)
    for (let i = 0; i < 10; i++) {
      const a = 1.15 + 0.155 * i + 0.1 * cos(phase)
      feather(c, a, 122 - 7.1 * i, 1.2)
    }
    c.restore()
  }
  streak(c, -37, -101, 14, gold)
  c.restore()
}

export function summon(c: Pen, r: number, t: number) {
  const open = ease(t * 3.2)
  const sweep = open * (1 - 0.4 * ease((t - 0.75) * 4))
  wash(c, 0, 0, r * 1.4, '#038880', 0.64)
  c.save()
  c.translate(0, r * 0.22)
  crown(c, r * open * 0.81, -t * 0.55, gold)
  for (let row = 0; row < 3; row++) {
    const n = 14 - 3 * row
    for (let i = -n; i <= n; i++) {
      const f = i / n
      const turn = sweep * f * (2.18 - row * 0.12)
      const height = (1.2 - 0.24 * row - 0.25 * f * f + 0.03 * sin(i * 0.92 + 11 * t)) * r
      feather(c, turn, height * ease(t * 3.8 - Math.abs(f) * 0.42), 1 + row * 0.24)
    }
  }
  wash(c, 0, 0, r * open * 0.62, '#082139', 0.86)
  spirit(c, (open * r) / 250, 7 * t)
  c.restore()
  c.save()
  c.translate(0, r * 0.55)
  c.scale(1, 0.18)
  for (let i = 0; i < 5; i++)
    orbit(c, r * open * (0.44 + i * 0.14), jade, 1 + (i % 2), 1 - i * 0.16)
  c.restore()
  streak(c, 0, r * 0.55, r * open * 0.97, gold)
  scatter(c, r * 1.3, t, gold, 130, -0.62)
}

export function shield(c: Pen, r: number, t: number, angle: number) {
  c.save()
  c.rotate(angle)
  const open = ease(t * 4)
  const radius = r * open
  wash(c, 0, 0, radius * 1.25, '#007783', 0.58)
  for (let i = -7; i <= 7; i++) {
    const a = (i / 7) * open * 1.55
    feather(c, a, radius * (1 - 0.08 * (i & 1)) * (1 - t * 0.1), 1.3)
  }
  for (let i = 0; i < 4; i++)
    orbit(c, radius * (0.78 + 0.064 * i), i % 2 ? gold : jade, 1.35, 0.9, PI, PI)
  for (let i = 0; i < 10; i++) {
    const a = PI + (PI * i) / 9
    streak(c, cos(a) * radius * 0.91, sin(a) * radius * 0.91, radius * 0.16, gold)
  }
  blossom(c, radius * 0.28, t * 1.6, jade)
  scatter(c, r, t, jade, 42)
  c.restore()
}
