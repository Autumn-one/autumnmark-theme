import type { Point } from '../canvas'
import type { Loop } from '../pointerPath'
import { circle } from './circles'
import { arc, clamp, ember, flare, glow, gold, ice, jewel, lilac, moon, pearl, seal, silk, smooth,
  sparks, spread, stroke, tau, teal, tile, type Pen } from './light'

export const duration = {
  circle: 3460, reverseCircle: 3320, middle: 2680, charge: 1200, release: 1580,
  click: 630, context: 1390, combo: 1160, hover: 440, flick: 710, stroke: 600,
  wheel: 1330, dwell: 1680, arrival: 1860, departure: 1330, scene: 1460,
  selection: 760, type: 420, save: 1300, reward: 910
}

export type Effect = keyof typeof duration
export type Rect = [number, number, number, number]
export interface Cast extends Point {
  angle?: number
  power?: number
  path?: Point[]
  loop?: Loop
  slot?: number
  rows?: Rect[]
}
export const holdDelay = 420
const { cos, sin, PI, min } = Math

function ripple(c: Pen, r: number, t: number) {
  const p = spread(t)
  c.save()
  c.scale(1, 0.38)
  for (let i = 0; i < 3; i++) {
    const size = r * spread(t - i * 0.12)
    arc(c, size, i === 0 ? ice : lilac, 0.67 - i * 0.13, 0, tau, 2.1 - i * 0.54)
    arc(c, size * 1.05, pearl, 0.89, t * 3 + i * 2, 1.5)
  }
  c.restore()
  flare(c, 0, 0, r * (1 - p * 0.68), ice)
  for (let i = 0; i < 6; i++) {
    const a = tau * i / 6 + t
    jewel(c, r * 0.65 * p * cos(a), r * (0.37 * p * sin(a) - 0.48 * sin(PI * t)), r * 0.093, lilac, a)
  }
}

function twins(c: Pen, r: number, t: number) {
  const d = r * 0.59 * sin(PI * smooth(t, 0, 1))
  glow(c, 0, 0, r * 1.51, lilac, 0.46, 0.28)
  for (const side of [-1, 1]) {
    c.save()
    c.rotate(-0.46 + t * 0.57)
    const tint = side > 0 ? teal : lilac
    c.translate(side * d, 0)
    seal(c, r * 0.49, side * t * 3, tint, 8)
    moon(c, r * 0.22, tint)
    sparks(c, r * 0.7, t, tint, 24, side)
    c.restore()
  }
  flare(c, 0, 0, r * (0.28 + 0.86 * Math.abs(cos(PI * t))), gold)
}

function phoenix(c: Pen, r: number, t: number) {
  const open = spread((t - 0.04) / 0.47)
  const beat = sin(t * tau * 1.5 - 0.78) * 0.12
  const rise = smooth(t, 0.73, 1)
  const body = r * (0.23 + 0.17 * open)
  c.translate(0, r * (0.23 - 0.28 * open + 0.04 * cos(t * tau) - rise * 0.78))
  glow(c, 0, 0, r * 1.36, ember, 0.5, 0.68)
  c.save()
  c.globalAlpha *= open * 0.87
  seal(c, r * 0.47, t * 2, gold)
  c.restore()
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let i = 0; i < 7; i++) {
      const q = i / 7
      c.beginPath()
      c.moveTo(0, 0)
      c.bezierCurveTo(r * 0.07, r * 0.55, r * (q + 0.09), r * (0.25 + beat), r * (0.33 + q * 0.35), r * (0.71 - q * 0.28))
      stroke(c, ember, 0.56, r * 0.017)
      stroke(c, gold, 0.84, 1.4)
    }
    // Shoulder, elbow and wrist turn in sequence. The outermost primary feathers lag the wrist.
    c.translate(body * 0.12, 0)
    c.rotate((1 - open) * 1.27 + beat)
    for (let layer = 0; layer < 3; layer++) {
      for (let i = 0; i < 13; i++) {
        const q = i / 12
        const elbow = r * (0.03 + q * 0.3)
        const lift = -r * (q * q * 0.23 + beat * q)
        const reach = r * (0.32 + q * 0.39) * (1 - layer * 0.22)
        const angle = 0.89 - q * 1.16 + 0.1 * sin(t * 10 - q * 3) - layer * 0.2
        tile(c, 'feather', elbow, lift, reach, 0.91, angle, 0.04)
        if (layer === 0) {
          const x = elbow + cos(angle) * reach
          const y = lift + sin(angle) * reach
          glow(c, x, y, r * 0.12, ember, 0.65)
          if (i % 4 === 0) flare(c, x, y, r * 0.096, gold)
        }
      }
    }
    c.restore()
  }
  tile(c, 'bird', 0, -r * 0.051, body)
  flare(c, 0, r * 0.055, r * 0.38, gold, 0.91)
  sparks(c, r * 1.21, t, gold, 105, -0.65)
  if (rise > 0) {
    for (let i = -7; i <= 7; i++) {
      tile(c, 'feather', r * i / 8, r * (rise + 0.25 * sin(i)), r * 0.23, 0.78, i + t * 4)
    }
  }
}

function gather(c: Pen, r: number, t: number, angle: number) {
  const radius = r * (0.47 + 0.53 * t)
  seal(c, radius, angle, ice)
  arc(c, radius * 1.08, gold, 0.95, -PI / 2, tau * t, 2.6)
  flare(c, sin(tau * t) * radius * 1.08, -cos(tau * t) * radius * 1.08, radius * 0.23, gold)
  for (let i = 0; i < 29; i++) {
    const p = (angle * 0.37 + i * 0.754) % 1
    const a = i * 2.4 - p * 2.2
    const d = radius * (1.34 - p)
    glow(c, cos(a) * d, sin(a) * d, (2 + p * 7), i % 2 ? lilac : ice, 0.87)
  }
  moon(c, radius * (0.17 + 0.22 * t))
  if (t > 0.95) flare(c, 0, 0, radius * 0.98, gold, 0.61 + 0.22 * sin(angle * 4))
}

function judgement(c: Pen, r: number, height: number, t: number) {
  const strike = spread(t * 3.2)
  const ray = (1 - smooth(t, 0.31, 0.78)) * strike
  const span = r * (0.35 + 0.65 * strike)
  c.save()
  c.scale(1, 0.35)
  seal(c, span, -t * 1.9, lilac)
  arc(c, r * spread(t) * 1.43, ice, 0.75, 0, tau, 2)
  c.restore()
  for (let i = -4; i <= 4; i++) {
    const x = r * i * 0.114
    c.beginPath()
    c.moveTo(x * 1.8, -height)
    c.lineTo(x, -height * (1 - spread(t * 5 - Math.abs(i) * 0.17)))
    stroke(c, lilac, ray * 0.26, 21)
    stroke(c, i % 2 ? gold : ice, ray, 2)
  }
  glow(c, 0, 0, r * 0.46, ice, ray, height * 4 / r)
  glow(c, 0, 0, r * 0.165, pearl, ray, height * 9 / r)
  flare(c, 0, 0, span * 1.13, pearl, 0.91)
  sparks(c, span * 1.5, t, lilac, 72)
}

function veil(c: Pen, w: number, h: number, t: number, leaving: boolean, scale: number) {
  const p = leaving ? 1 - smooth(t) : spread(t)
  const size = min(w, h) * 0.27 * scale
  const y = size * (0.94 - p * 1.65)
  c.save()
  c.translate(0, y)
  moon(c, size * (0.17 + 0.48 * p))
  glow(c, 0, 0, 1.42 * size, lilac, 0.58)
  c.restore()
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let i = 0; i < 13; i++) {
      const d = i / 12
      const gap = sin(PI * d) * size * 0.17
      c.beginPath()
      c.moveTo(0, y + gap * 0.48)
      c.bezierCurveTo(w * 0.29 * p, y - size * (d + 0.5), w * 0.29, h * 0.41 + gap,
        w * 0.58, h * (0.34 - 0.87 * p + 0.13 * d))
      stroke(c, i % 3 ? ice : lilac, 0.16, 5)
      stroke(c, i === 0 || i === 12 ? gold : pearl, i % 4 ? 0.24 : 0.86, 1)
    }
    c.restore()
  }
  c.translate(0, size * 0.9)
  sparkleTide(c, w, h * 0.51, leaving ? 1 - t : t, -1)
  ripple(c, size * 1.29, leaving ? 1 - t : t)
}

function sparkleTide(c: Pen, w: number, h: number, t: number, direction: number) {
  for (let i = 0; i < 32; i++) {
    const a = (i * 0.143 + t) * tau
    const x = w * ((i * 0.618 % 1) - 0.5) + cos(a) * 15
    const y = direction * h * ((i * 0.395 + t * 0.85) % 1 - 0.5)
    const tint = i % 3 ? ice : gold
    glow(c, x, y, 11, tint, 0.57)
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(x + 4, y - direction * 14, x + 5, y - direction * (22 + i % 5 * 6))
    stroke(c, tint, 0.53, 0.9)
    if (i % 5 === 1) jewel(c, x, y, 7, lilac, a)
    else flare(c, x, y, 5.8, tint, 0.9)
  }
}

function sweep(c: Pen, width: number, angle: number, t: number) {
  c.rotate(angle)
  c.translate((spread(t) - 0.58) * width, 0)
  const d = width * 0.63
  for (let i = -2; i <= 2; i++) {
    c.beginPath()
    c.moveTo(-d, i * 17)
    c.quadraticCurveTo(-d * 0.51, i * -10, d * 0.2, 0)
    stroke(c, i === 0 ? pearl : lilac, 0.8, i === 0 ? 2.6 : 0.93)
  }
  flare(c, d * 0.12, 0, d * 0.52, ice)
}

export function paint(c: Pen, kind: Effect, data: Cast, width: number, height: number, t: number, scale: number) {
  const { x, y, path, rows, angle = 0, power = 1, slot = 1, loop } = data
  const size = min(width, height, 820) * scale
  if (size < 1) return
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.globalCompositeOperation = 'screen'
  if (kind === 'selection') {
    c.globalAlpha *= 1 - smooth(t, 0.42, 1)
    for (const [left, top, w, h] of rows ?? []) {
      c.fillStyle = '#b998ff35'
      c.fillRect(left, top, w * spread(t * 3), h)
      flare(c, left + w * spread(t * 3), top + h, 17, teal)
    }
    return
  }
  if (kind === 'hover' || kind === 'stroke') {
    c.globalAlpha *= 1 - smooth(t, 0.08, 1)
    silk(c, path ?? [], t, kind === 'stroke' ? gold : ice, kind === 'stroke' ? 1.41 : 0.84)
    return
  }
  c.translate(x, y)
  if (kind === 'circle' || kind === 'reverseCircle') {
    circle(c, loop ?? { x, y, spin: kind === 'circle' ? 1 : -1, radius: size * 0.18, origin: -1.4 },
      width, height, t, scale)
    return
  }
  const centered = ['wheel', 'arrival', 'departure', 'save', 'middle'].includes(kind)
  if (centered) c.translate(width / 2 - x, height / 2 - y)
  if (kind !== 'charge') c.globalAlpha *= 1 - smooth(t, 0.64, 1)
  switch (kind) {
    case 'click': ripple(c, min(100, size * 0.24), t); break
    case 'type': flare(c, 0, -t * 19, 22, lilac); break
    case 'context': {
      const r = min(186, size * 0.31)
      c.translate(clamp(x - r * 0.66, r, width - r) - x, clamp(y - r * 0.47, r, height - r) - y)
      twins(c, r, t)
      break
    }
    case 'charge': gather(c, min(140, size * 0.27), t, angle); break
    case 'release': judgement(c, min(315, size * 0.53) * (0.55 + 0.45 * power), height, t); break
    case 'middle': phoenix(c, min(width * 0.43, height * 0.58, 580) * scale, t); break
    case 'wheel': sparkleTide(c, width, height, t, power); break
    case 'arrival':
    case 'departure':
      c.globalAlpha *= smooth(t, 0, 0.095)
      veil(c, width, height, t, kind === 'departure', scale)
      break
    case 'flick': sweep(c, min(width * 0.57, size), angle, t); break
    case 'save': sweep(c, width * 0.92, 0, t); break
    case 'scene': {
      const r = min(153, size * 0.26)
      if (slot === 2) {
        tile(c, 'dragon', cos(t * PI) * r, 0, 1.62 * r, 1, -0.3)
        flare(c, r, 0, r * 0.58, teal)
      } else if (slot === 3) phoenix(c, r, t)
      else if (slot === 4) twins(c, r, t)
      else if (slot === 5) {
        seal(c, r, -t * 3, gold)
        sparks(c, r * 1.52, 1 - t, gold, 60, 2)
        moon(c, r * 0.35 * spread(t))
      } else ripple(c, r, t)
      break
    }
    case 'combo':
    case 'dwell':
    case 'reward': {
      const r = min(size * 0.25, kind === 'combo' ? 157 : 85)
      const tint = kind === 'reward' ? gold : lilac
      const count = kind === 'combo' ? 3 : 1
      seal(c, r * spread(t * 3), t * 2, tint, 8)
      for (let i = 0; i < count; i++) {
        const a = tau * i / count + t * 2
        c.save()
        const d = count === 3 ? r * 0.43 * sin(t * PI) : 0
        c.translate(cos(a) * d, sin(a) * d)
        moon(c, r * 0.23, tint)
        c.restore()
      }
      sparks(c, r * 1.3, t, tint, 34)
      break
    }
  }
}
