import type { Point } from '../canvas'
import {
  butterfly, clamp, ease, fade, glint, glow, gold, ice, line, mix, pulse, ripple, rose,
  seed, sheet, tau, violet, white, type Pen
} from './paper'
import { abyss, angel, detonate } from './rituals'
import { binding, blade, launch, shuriken, spear, volley } from './weapons'

export type Rect = [number, number, number, number]
export interface Cast extends Point {
  time?: number
  radius?: number
  origin?: number
  angle?: number
  power?: number
  path?: Point[]
  rows?: Rect[]
}

export const duration = {
  circle: 3070, reverseCircle: 3200, click: 660, context: 1130, middle: 1420,
  charge: 1030, release: 1030, double: 1250, combo: 1460, hover: 520, flick: 550,
  stroke: 780, dwell: 1550, wheel: 850, arrival: 1700, departure: 1580,
  selection: 710, type: 480, save: 1170, reward: 1360
}
export type Effect = keyof typeof duration
export const chapters: Effect[] = ['arrival', 'double', 'circle', 'reverseCircle', 'departure']

function butterflies(c: Pen, r: number, t: number) {
  for (let i = 0; i < 17; i++) {
    const a = i * 2.4 + 0.69 * t
    const p = clamp(t * 1.48 - 0.48 * seed(i))
    const x = r * Math.cos(a) * ease(p) + Math.sin(p * 8 + i) * r * 0.1
    const y = r * (Math.sin(a) * ease(p) * 0.52 - p * 0.59)
    const size = r * (0.045 + 0.086 * seed(i + 9)) * pulse(p)
    glow(c, x, y, size * 2, ice, 0.5)
    butterfly(c, x, y, size, a + 1.69, 21 * p + i)
  }
}

function returnHome(c: Pen, r: number, t: number, w: number) {
  const x = (t - 0.52) * w * 1.18
  const y = r * (0.26 - 0.64 * t + Math.sin(8 * t) * 0.13)
  for (let i = 0; i < 32; i++) {
    const p = clamp(1.65 * t - seed(i) * 0.65)
    const a = i * 2.4 - p * 2.93
    const dx = r * (0.07 + seed(i + 3) * 0.85) * p
    sheet(c, Math.cos(a) * dx, Math.sin(a) * dx * 0.68 - r * 0.46 * p, r * 0.041 * pulse(p), a, a + 7 * p)
  }
  for (let i = 0; i < 28; i++) {
    const p = t - i * 0.012
    if (p < 0) break
    glint(c, (p - 0.52) * w * 1.18, r * (0.26 - 0.64 * p + Math.sin(8 * p) * 0.13 + 0.13 * (seed(i) - 0.5)), (1 - i / 28) * r * 0.019, gold)
  }
  glow(c, x, y, r * 0.29, '#fa5538', 0.64)
  c.save()
  c.translate(x, y)
  c.rotate(Math.cos(t * 8) * 0.58 - 0.38)
  c.scale(1, 0.64 + 0.31 * Math.cos(t * 15))
  c.fillStyle = '#b62d47'
  c.fillRect(-r * 0.14, -r * 0.11, r * 0.28, r * 0.22)
  c.transform(1, 0.19, 0.33, 1, 0, 0)
  c.fillStyle = '#f65348'
  c.fillRect(-r * 0.145, -r * 0.1, r * 0.29, r * 0.2)
  line(c, '#ffb393', r * 0.006, -r * 0.145, -r * 0.1, r * 0.145, r * 0.1)
  c.restore()
}

function welcome(c: Pen, r: number, t: number) {
  const bloom = ease((t - 0.18) * 2.88)
  ripple(c, 0, r * 0.26, r * 1.12, t)
  glow(c, 0, 0, r * 0.64, '#8486ff', pulse(t) * 0.63)
  for (let i = 0; i < 42; i++) {
    const p = clamp(t * 1.75 - seed(i) * 0.64)
    const a = tau * seed(i + 3) + ease(p) * 4
    const d = r * (1.52 - 1.41 * ease(p))
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d * 0.71 - 0.56 * d
    sheet(c, x, y, (0.017 + 0.062 * seed(i)) * r * pulse(p), a, i + p * 6)
  }
  c.rotate(bloom * 1.25)
  rose(c, r * 0.26 * bloom, bloom)
}

function trail(c: Pen, path: Point[], t: number, drag: boolean, age: number) {
  const last = path.at(-1)
  if (!last) return
  for (let i = path.length - 1; i > 0; i -= 2) {
    const from = path[i - 1]
    const to = path[i]
    const k = i / path.length
    const angle = Math.atan2(to.y - from.y, to.x - from.x)
    const y = to.y + Math.sin(i + age * 0.014) * (drag ? 2 : 6) - t * 22
    if (drag) line(c, '#a0deffae', 1.3, to.x, y, from.x, from.y - t * 22)
    sheet(c, to.x, y, (drag ? 12 : 7) * k, angle + age / 200, age / 140 + i)
  }
  if (!drag) {
    const y = last.y - 10 - 39 * t
    glow(c, last.x, y, 24, ice, 0.48)
    butterfly(c, last.x, y, 12, Math.sin(age / 215) * 0.35, age / 69)
  }
}

function curtain(c: Pen, w: number, h: number, t: number, direction: number) {
  for (let i = 0; i < 58; i++) {
    const p = (seed(i) + t * (0.32 + 0.55 * seed(i + 16))) % 1
    const x = w * (i % 2 ? 1 - seed(i + 55) * 0.27 : seed(i + 55) * 0.27)
    const y = (direction > 0 ? p : 1 - p) * h
    line(c, '#a8dbff6b', 1, x, y, x - 4, y - 34 * direction)
    if (i % 3 === 0) sheet(c, x, y, 5 + seed(i) * 13, 1.47 + p, p * 13 + i)
  }
}

export function paint(c: Pen, kind: Effect, data: Cast, elapsed: number, w: number, h: number, scale: number) {
  const t = clamp(elapsed / duration[kind])
  const { x, y, power = 1 } = data
  const r = Math.min(260, w * 0.38, h * 0.41) * scale
  c.save()
  if (kind !== 'charge') c.globalAlpha *= fade(t, 0.72)
  if (kind === 'hover' || kind === 'stroke') {
    trail(c, data.path ?? [data], t, kind === 'stroke', elapsed + (data.time ?? 0))
  } else if (kind === 'selection') {
    for (const [left, top, width, height] of (data.rows ?? []).slice(0, 50)) {
      if (width < 2) continue
      const end = left + width * ease(t)
      line(c, ice, 1.4, left, top + height, end, top + height)
      sheet(c, end, top + height, 6, t * 2, t * 8)
    }
  } else if (kind === 'wheel') {
    c.globalAlpha *= pulse(t)
    curtain(c, w, h, t, power)
  } else if (kind === 'circle' || kind === 'reverseCircle') {
    const join = ease(t * 4)
    const size = Math.min(w * 0.446, h * 0.619) * scale
    const span = Math.min(size, (data.radius ?? size * 0.29) + size * 0.76)
    c.translate(mix(x, w / 2, join), mix(y, h * (kind === 'circle' ? 0.53 : 0.46), join))
    if (kind === 'circle') angel(c, span, t, data.origin ?? 0)
    else abyss(c, w * scale, h * scale, t, data.origin ?? 0)
  } else {
    c.translate(x, y)
    switch (kind) {
      case 'arrival': welcome(c, r, t); break
      case 'departure': returnHome(c, r, t, w); break
      case 'click': shuriken(c, r * 0.22, t); break
      case 'double': butterflies(c, r * 0.83, t); break
      case 'combo': detonate(c, r * 0.65, t); break
      case 'context': binding(c, r * 0.39, t); break
      case 'charge': blade(c, r * (0.29 + t * 0.18), t, elapsed); break
      case 'release': launch(c, r * 0.48, w, t, power, x > w / 2 ? -1 : 1); break
      case 'middle': volley(c, r * 0.88, t); break
      case 'flick': {
        const angle = data.angle ?? -0.47
        const offset = r * 1.3 * ease(t)
        spear(c, offset * Math.cos(angle), offset * Math.sin(angle), r * 0.92, angle)
        break
      }
      case 'dwell':
        ripple(c, 0, 15, 100, t)
        rose(c, 32 * pulse(t), ease(t * 2))
        break
      case 'type':
        ripple(c, 0, 1, 22, t)
        sheet(c, 14 * t, -32 * t, 7 * pulse(t), t * 4, t * 7, violet)
        break
      case 'save': returnHome(c, 95 * scale, t, 192); break
      case 'reward':
        glow(c, 0, 0, 68 * pulse(t), gold, 0.6)
        rose(c, 29 * ease(t * 3), ease(t * 2), true)
        glint(c, 21, -24, 12 * pulse(t), white)
        break
    }
  }
  c.restore()
}
