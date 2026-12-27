import {
  arc,
  butterfly,
  clamp,
  flare,
  glow,
  gold,
  ice,
  line,
  noise,
  out,
  pearl,
  phase,
  pill,
  red,
  shard,
  tablet,
  tau,
  type Pen
} from './art'

export function spray(p: Pen, t: number, r: number, count: number, crystals = false, cold = false) {
  if (t <= 0 || t >= 1) return
  p.save()
  p.globalAlpha *= 1 - t ** 2
  for (let i = 0; i < count; i++) {
    const angle = 2.4 * i
    const range = r * (0.23 + 0.91 * noise(i))
    const d = range * out(t)
    const x = Math.cos(angle)
    const y = Math.sin(angle)
    const drift = t ** 2 * (crystals ? 0.51 : -0.22) * r
    if (crystals && i % 3 === 0) {
      shard(p, x * d, y * d + drift, (1 - t) * range * 0.27, angle + i * t)
    } else {
      const tail = d - 1.4 - range * 0.13 * (1 - t) ** 4
      line(
        p,
        x * d,
        y * d + drift,
        x * tail,
        y * tail + drift,
        i % 3 ? (cold ? ice : gold) : pearl,
        0.65 + 1.65 * noise(i + 28)
      )
    }
  }
  p.restore()
}

function needle(p: Pen, r: number, spin: number) {
  p.save()
  p.rotate(spin)
  p.scale(r / 100, r / 100)
  for (const color of [red, pearl]) {
    p.rotate(Math.PI)
    p.fillStyle = color
    p.beginPath()
    p.moveTo(-9, 0)
    p.lineTo(0, -96)
    p.lineTo(9, 0)
    p.fill()
    p.fillStyle = '#8110329a'
    p.beginPath()
    p.moveTo(0, -96)
    p.lineTo(9, 0)
    p.lineTo(0, 0)
    p.fill()
    line(p, -9, 0, 0, -96, gold, 1.5)
    flare(p, 0, -95, 19)
  }
  p.restore()
}

function dial(p: Pen, r: number, t: number) {
  p.save()
  p.rotate(t)
  p.scale(r / 180, r / 180)
  p.fillStyle = '#31082288'
  p.beginPath()
  p.arc(0, 0, 160, 0, tau)
  p.fill()
  for (const radius of [40, 63, 69, 116, 135, 138, 158, 163, 178]) {
    arc(p, radius, radius % 2 ? gold : '#ff4868', radius === 138 ? 3 : 1.25)
  }
  for (let i = 0; i < 144; i++) {
    p.rotate(tau / 144)
    line(p, 0, -158, 0, i % 6 ? -151 : -139, i % 6 ? '#ffc696c4' : pearl, i % 6 ? 1 : 2)
    if (i % 6 === 0) {
      p.strokeStyle = gold
      p.lineWidth = 1.25
      p.strokeRect(-3.5, -130, 7, 9)
    }
  }
  p.rotate(-t * 1.55)
  for (let i = 0; i < 8; i++) {
    p.rotate(tau / 8)
    arc(p, 173, pearl, 2, 0.06, 0.63)
    line(p, 0, 0, 0, -62, '#ff947a')
    line(p, 0, -63, 44, -44, gold)
    line(p, 0, -63, 63, 0, '#ff767c')
    for (let bit = 0; bit < 3; bit++) {
      const y = -80 - bit * 10
      const gap = i & (1 << bit) ? 0 : 4
      line(p, -19, y, -gap, y, gold, 4.4)
      line(p, gap, y, 19, y, gold, 4.4)
    }
    flare(p, 0, -163, 17)
  }
  p.restore()
}

export function compass(p: Pen, t: number, r: number) {
  const open = out(t * 3.7)
  const lock = phase(t, 0.49, 0.65)
  const turn = out(t * 1.62)
  const spin = tau * turn
  const radius = r * (0.24 + open * 0.66 + 0.07 * Math.sin(lock * Math.PI) - 0.48 * phase(t, 0.86, 1) ** 2)
  glow(p, 0, 0, 1.65 * radius, red, 0.61)
  p.save()
  p.scale(1, 0.56 + 0.4 * turn)
  dial(p, radius, spin)
  needle(p, radius * 0.9, spin * 2.15 - 0.4)
  for (let i = 0; i < 8; i++) {
    const a = spin * 0.5 + (i * tau) / 8
    const q = out(phase(t, i * 0.032, 0.36 + i * 0.032))
    const d = radius * (1.45 - q * 0.23 - lock * 0.23)
    tablet(p, Math.cos(a) * d, Math.sin(a) * d, radius * 0.36 * q, a + Math.PI / 2)
  }
  pill(p, 0, 0, radius * 0.15)
  p.restore()
  flare(p, 0, 0, radius * (0.44 + 1.35 * Math.sin(lock * Math.PI)))
  spray(p, phase(t, 0.57, 1), r * 1.5, 96)
}

export function rebirth(p: Pen, t: number, r: number) {
  const gather = phase(t, 0, 0.54)
  const emerge = phase(t, 0.46, 0.82)
  const burst = out(emerge)
  const center = -r * 0.18 * burst
  if (gather < 1) {
    for (let i = 0; i < 48; i++) {
      const progress = clamp(gather * 1.18 - 0.18 * noise(i))
      const start = i * 2.4 - progress ** 1.5 * tau * 1.4
      const d = r * (1 - progress) * (0.68 + noise(i + 22) * 0.81)
      const color = i % 3 ? ice : pearl
      const x = d * Math.cos(start)
      const y = d * Math.sin(start)
      if (i % 4 === 0) {
        butterfly(p, x, y, d * 0.12, i + 23 * t, start, true)
      } else {
        arc(p, d, color, 1.1, start, 0.1 + 0.36 * progress)
        glow(p, x, y, 5, color)
      }
    }
  }
  const core = r * (0.045 + gather * 0.2) * (1 - burst)
  pill(p, 0, 0, core, t < 0.32)
  glow(p, 0, center, r * (0.51 + burst), t < 0.4 ? ice : red, 0.65)
  if (emerge <= 0) return
  p.save()
  p.scale(1, 0.19)
  arc(p, r * burst * 1.23, pearl, 3)
  arc(p, r * burst * 1.48, gold, 1.7)
  p.restore()
  const beat = phase(t, 0.78, 1)
  const opening = (1 - emerge) ** 2 * 2.8 + beat * tau
  for (const side of [-1, 1]) {
    p.save()
    p.scale(side, 1)
    const span = r * burst
    glow(p, span * 0.72, center - span * 0.4, span * 0.64, red, 0.56)
    for (let i = 0; i < 24; i++) {
      const h = Math.sin(i * 2.4 + 3.6 * t) * span
      const d = (1.05 + 0.54 * noise(i + 38)) * span
      p.beginPath()
      p.moveTo(0, center)
      p.bezierCurveTo(0.29 * span, center + h, 0.65 * d, center + h * 0.14, d, center + h * 0.78)
      p.strokeStyle = i % 4 ? '#ff446799' : '#ffd998cf'
      p.lineWidth = 0.48 + 1.2 * noise(i)
      p.stroke()
      glow(p, d, center + h * 0.78, i % 4 ? 4 : 10, gold)
    }
    p.restore()
  }
  butterfly(p, 0, center, r * burst, opening)
  flare(p, 0, center, r * (2.2 - burst * 1.8), pearl)
  spray(p, phase(t, 0.47, 1), r * 1.34, 74)
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4 - t * 2
    const d = r * (0.82 + 0.55 * noise(i)) * burst
    butterfly(p, d * Math.cos(a), d * Math.sin(a) * 0.7 + center, r * 0.099 * burst, 28 * t + i, a + 1.57)
  }
}

export function cage(p: Pen, t: number, r: number) {
  const rise = out(phase(t, 0, 0.32))
  const impact = phase(t, 0.3, 1)
  const h = r * rise * (1 - out(impact * 3))
  p.save()
  p.scale(1, 0.32)
  arc(p, r * (rise * 0.5 + out(impact) * 0.8), red, 3)
  arc(p, r * (rise * 0.47 + out(impact) * 0.8), gold)
  p.restore()
  for (let i = -4; i <= 4; i++) {
    const size = h * (1.52 - 0.18 * Math.abs(i))
    shard(p, i * h * 0.118, 0.18 * h - size * 0.25, size, i * 0.163)
  }
  glow(p, 0, 0, r * 1.2, red, 0.73)
  flare(p, 0, 0, r * rise * (0.38 + 1.45 * (1 - out(impact * 2))))
  spray(p, impact, r * 1.46, 105, true)
}

export function ward(p: Pen, t: number, r: number) {
  const form = out(t * 3)
  const spread = r * (1.2 - form * 0.6)
  glow(p, 0, 0, r * 1.4, red, 0.66)
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.62
    const x = Math.sin(a) * spread
    const y = (0.5 - Math.cos(a)) * spread
    tablet(p, x, y, r * (0.96 - Math.abs(i) * 0.19) * form, a * 0.73)
  }
  arc(p, spread * 1.24, gold, 1, t * tau, form * tau)
  arc(p, spread * 1.33, red, 2, -t * tau, form * tau)
  flare(p, 0, 0, r * (0.25 + Math.sin(Math.PI * t)))
}

export function charge(p: Pen, t: number, r: number) {
  const power = clamp(t)
  const d = r * (0.28 + power * 0.53)
  for (let i = 0; i < 7; i++) {
    const a = (i * tau) / 7 + t * 3
    const x = d * Math.cos(a)
    const y = d * Math.sin(a)
    line(p, x, y, 0, 0, '#ff385a9e')
    tablet(p, x, y, d * 0.43, a + 1.57)
  }
  arc(p, d * 1.08, '#ff5f7587', 2)
  arc(p, d * 1.08, gold, 2.6, -1.57, power * tau)
  pill(p, 0, 0, d * (0.23 + Math.sin(t * 14) * 0.027))
  if (power === 1) flare(p, 0, 0, d * (0.8 + Math.sin(t * 8) * 0.17))
}

export function rupture(p: Pen, t: number, r: number) {
  const blast = out(t * 1.9)
  glow(p, 0, 0, r * 1.1, red, 1 - t)
  for (let i = 0; i < 7; i++) {
    const a = (tau * i) / 7 + 1.3 * blast
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    const end = 0.23 + blast
    line(p, x * t, y * t, x * end, y * end, '#e81442ad', r * 0.045 * (1 - t))
    line(p, x * t, y * t, x * end, y * end, pearl, 1.6)
    tablet(p, x * end, y * end, r * (0.34 - 0.18 * t), a + 1.57)
  }
  arc(p, blast * r, gold, 2.2)
  arc(p, blast * r * 0.95, red, 5 * (1 - t))
  flare(p, 0, 0, r * (1.8 - 1.7 * t))
  spray(p, t, r * 1.56, 81, true)
}
