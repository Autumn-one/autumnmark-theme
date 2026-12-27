import type { Point } from '../canvas'
import { arc, basalt, clamp, crimson, disk, ease, gold, halo, iris, line, mint, paper, pearl, pulse, rain, rainField, rings, spark, tau, seed, type Pen } from './ink'
import { lotus, planetary, rebirth } from './orbits'
import { charge, pull, push, receivers, rod } from './paths'

export type Rect = [number, number, number, number]
export interface Cast extends Point {
  power?: number
  angle?: number
  radius?: number
  path?: Point[]
  rows?: Rect[]
}

export const duration = {
  click: 600, double: 970, context: 870, charge: 1120, release: 1440, middle: 1710, combo: 1130,
  circle: 2830, reverseCircle: 2980, arrival: 1460, departure: 1250, wheel: 760, hover: 460,
  flick: 650, stroke: 690, dwell: 1420, selection: 820, type: 480, reward: 1190, save: 1030
}
export type Effect = keyof typeof duration
export const chapters: Effect[] = ['arrival', 'departure', 'double', 'middle', 'circle', 'reverseCircle']

function ripple(c: Pen, x: number, y: number, size: number, t: number) {
  c.save()
  c.translate(x, y)
  for (let i = 0; i < 3; i++) {
    const p = clamp(t * 1.35 - i * 0.18)
    c.save()
    c.globalAlpha *= (1 - p) ** 0.74
    arc(c, size * ease(p), rain, 1.4, 0, tau, 0.29)
    arc(c, size * ease(p) * 1.03, pearl, 1.3, 0.65, 0.87, 0.29)
    c.restore()
  }
  c.restore()
}

function crossing(c: Pen, t: number, w: number, h: number, enter: boolean) {
  const r = Math.min(w, h)
  c.save()
  c.globalAlpha *= pulse(t)
  if (enter) {
    rainField(c, t * 1.86, w, h, 168)
    for (let i = 0; i < 23; i++) {
      const p = clamp((t - seed(i) * 0.53) / 0.43)
      const x = w * seed(i + 15)
      const y = h * (0.18 + seed(i + 8) * 0.8)
      ripple(c, x, y, (0.06 + 0.16 * seed(i + 44)) * r, p)
      spark(c, x, y, 7 * pulse(p), rain)
    }
    c.translate(w / 2, h * 0.51)
    c.globalAlpha *= 0.53
    c.scale(1, 0.44)
    rings(c, ease(t) * r * 0.46, t)
  } else {
    for (let i = 0; i < 38; i++) {
      const p = clamp(t * 1.5 - seed(i) * 0.5)
      const a = i * 2.4 - 1.17 * p
      const x = w * (0.5 + Math.cos(a) * (0.63 - ease(p) * 0.66))
      const y = h * (0.83 + Math.sin(a) * 0.28 * (1 - p) - p * 0.92)
      paper(c, x, y, (6 + 17 * seed(i + 34)) * pulse(p), a - p * 5)
      if (i % 3 === 0) spark(c, x - 6, y, 6 * pulse(p), mint)
    }
    ripple(c, w * 0.5, h * 0.8, w * 0.38, t)
  }
  c.restore()
}

function trail(c: Pen, t: number, path: Point[], drag: boolean) {
  const tail = path.slice(-28)
  for (let i = 0; i < tail.length; i++) {
    const p = i / tail.length
    const { x, y } = tail[i]
    const prev = tail[i - 1]
    c.save()
    c.globalAlpha *= p ** 0.76
    if (prev) {
      line(c, prev.x, prev.y, x, y, drag ? '#1a132a' : '#88c4ff6b', drag ? 4.4 : 2)
      line(c, prev.x, prev.y - 1, x, y - 1, drag ? crimson : '#e1f6ffac')
    }
    const fall = (1 - p + t) ** 2 * seed(i + 1) * 34
    if (drag) {
      if (i % 5 === 0) spark(c, x, y, 3.2, crimson)
    } else {
      line(c, x, y + fall, x + 1.8, y + fall - 9, rain)
      disk(c, x, y + fall, 1.5, pearl)
      if (i % 8 === 0) ripple(c, x, y + fall + 4, 15, 0.11 + t * 0.7)
    }
    c.restore()
  }
}

export function paint(c: Pen, kind: Effect, cast: Cast, age: number, w: number, h: number, scale: number) {
  const t = clamp(age / duration[kind])
  const unit = Math.min(w, h)
  const { x, y, power = 1, angle = 0 } = cast
  const r = Math.min(unit * 0.254, Math.max(unit * 0.18, (cast.radius ?? 100) * 1.38)) * scale
  c.save()
  c.globalAlpha *= kind === 'charge' ? 1 : clamp((1 - t) * 3.3)
  if (kind === 'arrival' || kind === 'departure') {
    crossing(c, t, w, h, kind === 'arrival')
  } else if (kind === 'wheel') {
    c.globalAlpha *= pulse(t) * 0.88
    rainField(c, t * 1.3, w, h, 109, power)
    for (let i = 0; i < 8; i++) {
      const p = (t + i * 0.17) % 1
      ripple(c, seed(i) * w, h * (power > 0 ? 1 - 0.32 * p : 0.32 * p), w * 0.14, p)
    }
  } else if (kind === 'stroke' || kind === 'hover') {
    trail(c, t, cast.path ?? [], kind === 'stroke')
  } else if (kind === 'selection') {
    for (const [left, top, width, height] of cast.rows ?? []) {
      const end = left + width * ease(t * 1.8)
      line(c, left, top + height, end, top + height, iris, 1.6)
      spark(c, end, top + height, 4.2, rain)
    }
  } else {
    c.translate(x, y)
    switch (kind) {
      case 'circle':
        planetary(c, t, r)
        break
      case 'reverseCircle':
        rebirth(c, t, r)
        break
      case 'click':
        push(c, t, 83 * scale)
        break
      case 'context':
        pull(c, t, 151 * scale)
        break
      case 'middle':
        receivers(c, t, r)
        break
      case 'charge':
        charge(c, t, age / 556, Math.min(112, unit * 0.21) * scale)
        break
      case 'release':
        push(c, t, unit * (0.34 + 0.5 * power) * scale, true)
        break
      case 'combo':
        for (let i = 0; i < 6; i++) {
          c.rotate(tau / 6)
          c.save()
          c.translate(0, r * pulse(t) * 0.76)
          rings(c, 18 * scale, t)
          c.restore()
        }
        push(c, t, r * 0.57)
        break
      case 'dwell':
      case 'double':
        rings(c, (kind === 'dwell' ? 33 : 71) * scale * ease(t * 3), t)
        if (kind === 'double') {
          for (let i = 0; i < 10; i++) {
            const a = i * 2.4 + t * 0.48
            arc(c, (81 + t * 52 + i * 3) * scale, iris, 1.6, a, 0.36)
          }
        }
        break
      case 'flick': {
        c.rotate(angle)
        const end = 54 * ease(t * 2) - 42
        line(c, end - 224, -2, end, -2, crimson, 1.6)
        rod(c, end, 0, 153 * scale, -Math.PI / 2)
        spark(c, end, 0, 12 * pulse(t), crimson)
        for (let i = 0; i < 9; i++) basalt(c, end - seed(i) * 120, (seed(i + 8) - 0.5) * t * 58, 3.3, t * 8, i)
        break
      }
      case 'reward':
      case 'save':
        halo(c, 0, 0, 88, mint, pulse(t) * 0.58)
        lotus(c, (kind === 'reward' ? 41 : 27) * pulse(t) ** 0.56, -t)
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4 - t
          spark(c, Math.cos(a) * ease(t) * 55, Math.sin(a) * ease(t) * 44, pulse(t) * 5, gold)
        }
        break
      case 'type':
        ripple(c, 0, 8, 23, t)
        break
    }
  }
  c.restore()
}
