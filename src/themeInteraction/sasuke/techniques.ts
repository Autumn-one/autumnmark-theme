import type { Point } from '../canvas'
import {
  black, blue, bolt, clamp, corona, fill, flash, halo, ice, iris, light, line, noise, red, ring, rise, smooth, sparks, tau, trace,
  violet, type Pen
} from './ink'
import { amaterasu, indra, kagutsuchi, kirin } from './ultimates'

export const durations = {
  click: 570, context: 1370, charge: 1080, release: 1460, spear: 820, middle: 1570,
  circle: 2080, open: 1490, leave: 870, arrival: 1040, departure: 970, hover: 260,
  wheel: 690, flick: 600, stroke: 460, dwell: 1380, double: 760, combo: 920, selection: 820,
  type: 340, save: 950, scene: 1420
}
export type Effect = keyof typeof durations
export interface Cast extends Point {
  kind: Effect
  spin?: number
  radius?: number
  angle?: number
  points?: Point[]
  power?: number
  slot?: number
}

const kunai = new Path2D('M0 -47 L12 -6 L3 3 L3 25 L-3 25 L-3 3 L-12 -6Z')
const shuriken = new Path2D('M0 -34 Q4 -9 14 -8 L34 0 Q9 4 8 14 L0 34 Q-4 9 -14 8 L-34 0 Q-9 -4 -8 -14Z')
const topFan = new Path2D('M-30 9 A32 32 0 1 1 30 9 Q0 -15 -30 9Z')
const handle = new Path2D('M-28 13 Q0 -9 28 13 Q21 27 4 31 L4 48 L-4 48 L-4 31 Q-21 27 -28 13Z')

function crest(c: Pen, r: number) {
  c.save()
  c.scale(r / 36, r / 36)
  light(c, topFan, red, 1.4)
  fill(c, topFan, '#eb203b')
  fill(c, handle, '#e5f3ff')
  c.restore()
}

function swap(c: Pen, r: number, t: number, time: number, span: number) {
  const swap = smooth((t - 0.36) * 5)
  const dist = span * rise(t * 6) * (1 - smooth((t - 0.73) * 4))
  const pulse = Math.sin(Math.PI * swap)
  for (const sign of [-1, 1]) {
    c.save()
    c.translate(sign * dist, 0)
    c.scale(0.56, 1)
    halo(c, 0, 0, r * 1.9, violet)
    for (let i = 0; i < 4; i++) {
      light(c, ring(r * (0.6 + i * 0.17 + pulse * 0.3), 1, t * 6 * sign + i * 0.62, 5.5), violet, 1.3)
    }
    c.restore()
  }
  if (pulse > 0) {
    bolt(c, -dist, 0, 2 * dist, 0, Math.floor(time / 58), violet, 3.4, 0.09)
    flash(c, r * 1.5 * pulse, '#c697ff')
  }
  for (const sign of [-1, 1]) {
    c.save()
    c.translate(sign * dist * (1 - 2 * swap), -pulse * r * 0.64 * sign)
    c.rotate(t * 5 * sign)
    if (sign > 0) {
      light(c, kunai, ice, 1.8)
      fill(c, kunai, '#33416b')
      line(c, new Path2D('M0 -47 V1'), ice, 1.2)
      c.translate(0, 33)
      line(c, ring(7), ice, 2.5)
    } else {
      light(c, shuriken, red, 1.8)
      fill(c, shuriken, black)
      line(c, ring(5), red, 2)
    }
    c.restore()
  }
  iris(c, r * 0.65 * rise(t * 7) * (1 - smooth((t - 0.58) * 4)), -rise(t) * 3, 'rinnegan')
}

function slash(c: Pen, r: number, t: number, angle: number) {
  c.save()
  c.rotate(angle)
  c.scale(r / 100 * rise(t * 6), r / 100)
  c.translate((rise(t * 3) - 1) * 70, 0)
  const edge = new Path2D('M-125 -23 Q-35 9 115 -17 Q-17 18 -125 -23')
  light(c, edge, blue, 1.8)
  fill(c, edge, '#eefaff')
  bolt(c, -105, -16, 211, 3, Math.floor(t * 8), blue, 1.4, 0.09)
  c.restore()
  sparks(c, 24, t, r * 0.7, ice)
}

function needles(c: Pen, r: number, t: number, dir: number) {
  c.save()
  c.rotate(dir > 0 ? -0.25 : Math.PI - 0.25)
  for (let i = 1; i <= 16; i++) {
    const age = clamp((t - 0.33 * noise(i)) * 1.5)
    if (!age || age === 1) continue
    const x = (noise(47 * i) - 0.5) * 3 * r
    const y = (age * 2.7 - 1.4) * r
    const path = new Path2D()
    path.moveTo(x, y - r * 0.57)
    path.lineTo(x, y)
    light(c, path, blue, 1.7 * Math.sin(age * Math.PI))
    halo(c, x, y, 7, ice)
  }
  c.restore()
}

function transition(c: Pen, kind: 'open' | 'leave' | 'arrival' | 'departure', r: number, t: number, w: number) {
  const leaving = kind === 'departure' || kind === 'leave'
  const edge = kind === 'arrival' || kind === 'departure'
  const k = leaving ? 1 - smooth(t * 1.45) : rise(t * 2.7)
  const width = (edge ? 0.48 : 0.29) * w
  const tint = leaving ? red : blue
  const sign = leaving ? -1 : 1
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side * k * width, -side * k * r * 0.18)
    c.scale(1, 0.32)
    halo(c, 0, 0, r * 2.5, side < 0 ? red : violet, 0.56)
    c.restore()
    bolt(c, 0, 0, side * k * width, -side * k * r * 0.18, Math.floor(t * 10), tint, 1.4, 0.05)
  }
  if (kind === 'open') {
    const separation = smooth((t - 0.13) * 3) * r * 1.23
    for (const side of [-1, 1]) {
      c.save()
      c.translate(side * separation, 0)
      iris(c, r * k * 0.78, side * k * 1.9, side < 0 ? 'mangekyo' : 'rinnegan')
      c.restore()
    }
  } else if (kind === 'leave') {
    iris(c, r * k, -rise(t) * 3, 'rinnegan')
    flash(c, r * Math.sin(Math.PI * t), violet)
  } else {
    c.rotate(sign * (1 - k) * 0.5)
    crest(c, r * 0.5 * k)
    light(c, ring(r * rise(t * 1.9), 0.4), tint, 1.4)
  }
  sparks(c, edge ? 32 : 67, t, r * 2.5, tint, leaving && t < 0.65)
}

function trail(c: Pen, cast: Cast, t: number, time: number) {
  const points = cast.points ?? []
  const width = cast.kind === 'stroke' ? 2.6 : 1.05
  const tip = points.at(-1)
  if (!tip) return
  trace(c, points, cast, blue, width)
  for (let i = 1; i < points.length; i += 3) {
    const a = points[i - 1]
    const b = points[Math.min(i + 2, points.length - 1)]
    bolt(c, a.x - cast.x, a.y - cast.y, b.x - a.x, b.y - a.y, i + Math.floor(time / 74), blue, width * 0.52, 0.18)
  }
  c.translate(tip.x - cast.x, tip.y - cast.y)
  halo(c, 0, 0, 14 * width, ice)
  sparks(c, 10, t, 23 * width, ice)
}

export function draw(c: Pen, cast: Cast, time: number, w: number, h: number, full: boolean) {
  const { kind, spin = 1, angle = 0, power = 1 } = cast
  const t = clamp(time / durations[kind])
  const unit = Math.min(1, w / 540, h / 380) * (full ? 1 : 0.76)
  const r = Math.min(Math.max(cast.radius ?? 0, 132 * unit), 212 * unit, w * 0.38, h * 0.32)
  c.save()
  c.translate(cast.x, cast.y)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.globalAlpha = full ? 1 : 0.83
  if (kind !== 'charge') c.globalAlpha *= 1 - smooth((t - 0.62) / 0.38)
  if (kind === 'scene') {
    if (cast.slot === 2) amaterasu(c, r, t)
    else if (cast.slot === 3) indra(c, r, t, time, w)
    else if (cast.slot === 4) kirin(c, r, t, time, cast.y)
    else if (cast.slot === 5) transition(c, 'arrival', r, t, w)
    else corona(c, r * 1.7, 12, time, blue)
  } else if (kind === 'click' || kind === 'type') {
    const size = (kind === 'click' ? 120 : 25) * unit
    c.rotate(-0.36)
    const reach = size * rise(t * 4)
    bolt(c, -reach, 0, reach * 1.87, 0, Math.floor(time / 73), blue, 1.9, 0.11)
    corona(c, reach * (1 - t * 0.63), kind === 'click' ? 9 : 4, time, blue)
    flash(c, size * (0.84 - t * 0.65), blue)
    sparks(c, 32, t, size * 1.34, ice)
  } else if (kind === 'context') {
    amaterasu(c, r * 0.9, t)
  } else if (kind === 'charge') {
    const size = (0.26 + t * 0.74) * r
    sparks(c, 51, time / 670, size * 1.53, ice, true)
    corona(c, size, 5 + Math.floor(t * 4), time, blue)
    flash(c, size * (0.65 + 0.09 * Math.sin(time / 68)), t === 1 ? ice : blue)
    light(c, ring(size * 0.76, 1, -Math.PI / 2, tau * t), ice, 1.6)
    if (t === 1) light(c, ring(size * 0.82), blue, 1.2)
  } else if (kind === 'spear') {
    c.rotate(angle)
    const length = (210 + 450 * power) * rise(t * 4) * unit
    bolt(c, -r * 0.35, 0, length, 0, Math.floor(time / 60), blue, 3.4, 0.038)
    const spear = new Path2D()
    spear.moveTo(-r * 0.35, 0)
    spear.lineTo(length, 0)
    light(c, spear, ice, 2.3)
    flash(c, r * 0.65, blue)
    sparks(c, 38, t, r * 1.3, ice)
  } else if (kind === 'release') {
    kirin(c, r, t, time, Math.max(cast.y, h * 0.38))
  } else if (kind === 'middle') {
    swap(c, r * 0.68, t, time, Math.min(w * 0.31, r * 1.3))
  } else if (kind === 'circle') {
    const color = spin > 0 ? violet : red
    if (cast.points?.length && t < 0.34) {
      c.save()
      c.globalAlpha *= 1 - smooth(t / 0.34)
      trace(c, cast.points, cast, color, 2.4, true)
      c.restore()
    }
    if (spin > 0) indra(c, r, t, time, w)
    else kagutsuchi(c, r, t)
  } else if (kind === 'open' || kind === 'leave' || kind === 'arrival' || kind === 'departure') {
    transition(c, kind, r * (kind === 'arrival' || kind === 'departure' ? 0.58 : 0.86), t, w)
  } else if (kind === 'hover' || kind === 'stroke') {
    trail(c, cast, t, time)
  } else if (kind === 'wheel') {
    needles(c, r, t, spin)
  } else if (kind === 'flick' || kind === 'double') {
    slash(c, r * 1.64, t, kind === 'double' ? -0.61 : angle)
    if (kind === 'double' && t > 0.19) slash(c, r * 1.4, t - 0.19, 0.61)
  } else if (kind === 'dwell') {
    iris(c, r * 0.42 * rise(t * 6), 2.3 * rise(t * 1.6), 'sharingan')
  } else if (kind === 'combo') {
    for (let i = 0; i < 6; i++) {
      c.rotate(tau / 6)
      c.save()
      c.translate(r * rise(t * 1.75), 0)
      c.rotate(t * 15)
      light(c, shuriken, violet, 1.5)
      fill(c, shuriken, black)
      line(c, ring(5), '#b7a2ff', 2)
      c.restore()
    }
    flash(c, r * 0.68, violet)
  } else if (kind === 'save') {
    halo(c, 0, 0, r, red, 0.52)
    crest(c, r * 0.38 * rise(t * 6))
    sparks(c, 31, t, r, '#ff9d87')
  } else if (kind === 'selection') {
    const points = cast.points ?? []
    for (let i = 0; i < points.length; i += 2) {
      const row = points.slice(i, i + 2)
      for (const p of row) halo(c, p.x - cast.x, p.y - cast.y, 15, violet)
      trace(c, row, cast, violet, 1.8)
    }
  }
  c.restore()
}
