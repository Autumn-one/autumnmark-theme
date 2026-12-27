import type { Point } from '../canvas'
import {
  bead,
  blood,
  bolt,
  chain,
  clamp,
  flame,
  glow,
  gold,
  ice,
  jade,
  light,
  line,
  noise,
  out,
  polar,
  red,
  ring,
  seal,
  sparks,
  star,
  turn,
  violet,
  type Pen
} from './art'
import { bind, charge, farewell, fourthSoul, thunder, unleash } from './rituals'

export const duration = {
  clockwise: 2160,
  counterclockwise: 2450,
  middle: 2020,
  context: 1320,
  click: 610,
  double: 1030,
  charge: 1520,
  release: 1320,
  arrival: 1590,
  departure: 2180,
  hover: 520,
  stroke: 830,
  wheel: 950,
  flick: 750,
  combo: 1420,
  dwell: 1300,
  selection: 820,
  save: 990,
  milestone: 1480,
  task: 850,
  writing: 420
}

export type Effect = keyof typeof duration
export type Box = [x: number, y: number, width: number, height: number]

export interface Cast extends Point {
  name: Effect
  start: number
  power?: number
  angle?: number
  radius?: number
  path?: Point[]
  rows?: Box[]
}

function trail(p: Pen, points: Point[], color: string, width: number, beads = false) {
  if (points.length < 2) return
  const path = new Path2D()
  let distance = 0
  const stones: Point[] = []
  for (const [i, pt] of points.entries()) {
    path.lineTo(pt.x, pt.y)
    if (!beads || !i) continue
    distance += Math.hypot(pt.x - points[i - 1].x, pt.y - points[i - 1].y)
    if (distance > 18) {
      distance = 0
      stones.push(pt)
    }
  }
  light(p, path, color, width)
  for (const [i, pt] of stones.entries()) bead(p, pt.x, pt.y, 2 + (3 * i) / stones.length)
}

function roll(p: Pen, t: number, width: number, height: number, angle: number) {
  const sign = angle > 0 ? 1 : -1
  const y = height * (sign > 0 ? 1 - t : t)
  const edge = new Path2D()
  const bank = new Path2D()
  for (let i = 0; i <= 72; i++) {
    const x = (i * width) / 72
    const curl = Math.cos(i * 0.24 + 7 * t) * 16 + 7 * Math.sin(i * 0.49 - 8 * t)
    bank.lineTo(x, y + curl)
    edge.lineTo(x, y + curl + 17 * (noise(i + Math.floor(t * 8)) - 0.5))
    if (i % 9 === 4) {
      bolt(
        p,
        { x, y: y + curl },
        { x: x - 30, y: y + sign * (38 + noise(i) * 66) },
        i + Math.floor(t * 8),
        violet,
        0.88
      )
    }
  }
  line(p, bank, '#8c5cee12', 76)
  line(p, bank, '#5ba1df19', 42)
  light(p, edge, ice, 1.27)
}

function gate(p: Pen, t: number, width: number, height: number) {
  const y = height * 0.36
  const f = out(t * 2)
  const radius = Math.min(137, width * 0.2, height * 0.23)
  for (const sign of [-1, 1]) {
    const edge = { x: width * (0.5 + 0.54 * sign), y: y - 0.14 * height }
    const tip = { x: width * 0.5 + (1.8 - f) * sign * radius, y }
    chain(p, edge, tip, -sign * 48 * (1 - f), 12)
    bolt(p, edge, tip, Math.floor(13 * t) + sign, jade)
  }
  p.translate(width / 2, y)
  glow(p, 0, 0, radius * 1.4, '#153846')
  seal(p, radius * (0.4 + f * 0.6), -f * 2.1, jade)
  for (let i = 0; i < 12; i++) {
    const pt = polar((i * turn) / 12 + t, radius * (0.28 + 0.64 * f))
    bead(p, pt.x, pt.y, radius * 0.079)
  }
  flame(p, 0, 11, 0, 10, t * 7)
  sparks(p, t, radius * 1.7, gold, 32)
}

export function paint(p: Pen, cast: Cast, ms: number, w: number, h: number, full: boolean) {
  const { name, x, y, angle = 0, power = 1, path, rows } = cast
  const t = clamp(ms / duration[name])
  const opacity = name === 'charge' ? 1 : out((1 - t) * 3.7)
  p.save()
  p.lineJoin = 'round'
  p.lineCap = 'round'
  p.globalAlpha *= opacity * (full ? 1 : 0.79)
  const center = { x: 0, y: 0 }
  const big = name === 'clockwise' || name === 'counterclockwise'
  const fit = Math.min(1.28, Math.max(0.45, Math.min(w / 492, h / 446)))
  const scale =
    (full ? 1 : 0.82) *
    (big ? Math.min(fit, Math.max(0.76, (cast.radius ?? 90) / 117)) : Math.min(1, fit))
  if (big && path && t < 0.31) {
    p.save()
    p.globalAlpha *= 1 - t / 0.31
    trail(p, path, name === 'clockwise' ? violet : jade, 2.1, true)
    p.restore()
  }

  switch (name) {
    case 'arrival':
      gate(p, t, w, h)
      break
    case 'departure':
      farewell(p, t, w, h)
      break
    case 'wheel':
      roll(p, t, w, h, angle)
      break
    case 'selection':
      for (const [left, top, width, height] of rows ?? []) {
        const point = left + out(t * 1.5) * width
        const underline = new Path2D()
        underline.moveTo(left, top + height)
        underline.lineTo(point, top + height)
        light(p, underline, jade, 0.82)
        star(p, point, top + height, 5, gold)
      }
      break
    case 'hover':
    case 'stroke':
      trail(p, path ?? [], name === 'hover' ? jade : violet, name === 'hover' ? 0.84 : 1.78, true)
      if (path?.length) {
        const point = path[path.length - 1]
        star(p, point.x, point.y, name === 'hover' ? 5 : 13, gold)
      }
      break
    default:
      p.translate(x, y)
      p.scale(scale, scale)
      switch (name) {
        case 'clockwise':
          unleash(p, t, y / scale + 8, angle)
          break
        case 'counterclockwise':
          fourthSoul(p, t, true, angle)
          break
        case 'middle':
          fourthSoul(p, t, false, angle)
          break
        case 'context':
          bind(p, t)
          break
        case 'charge':
          charge(p, clamp(ms / 1070), ms / 1000)
          break
        case 'release':
          thunder(p, t, y / scale + 8, 0.53 + power * 0.74)
          break
        case 'click':
          for (let i = 0; i < 5; i++) {
            const pt = polar((i * turn) / 5 + 0.26, out(t * 2) * (45 + noise(i) * 37))
            bolt(p, center, pt, i + Math.floor(t * 4), violet, 1.12)
          }
          star(p, 0, 0, 21 * (1 - t), jade)
          sparks(p, t, 77, gold, 21)
          break
        case 'double':
          for (const sign of [-1, 1]) {
            chain(
              p,
              { x: sign * 208, y: -sign * 58 },
              { x: sign * 115 * out(t), y: 25 * t },
              sign * t * 27,
              12,
              red
            )
          }
          blood(p, 24 * (1 - out(t)))
          sparks(p, t, 184, red, 58)
          break
        case 'flick':
          p.rotate(angle)
          for (let i = 0; i < 3; i++) {
            bolt(
              p,
              { x: -321, y: (i - 1) * 56 },
              { x: 64 * out(t), y: 0 },
              i + Math.floor(t * 6),
              [violet, ice, jade][i],
              1.65
            )
          }
          sparks(p, t, 82, ice, 31)
          break
        case 'combo':
        case 'milestone':
          seal(p, 113 * out(t * 3), t * 2, gold)
          for (let i = 0; i < 4; i++) {
            const a = (i * turn) / 4 + t * turn
            const pt = polar(a, 123 * out(t * 2))
            flame(p, pt.x, pt.y, a, 11, i + t * 19, [jade, violet, ice, gold][i])
          }
          sparks(p, t, 180, gold, 51)
          break
        case 'dwell':
          ring(p, 51, '#efcb8399')
          for (let i = 0; i < 12; i++) {
            const pt = polar((i * turn) / 12 + t * 1.2, 51)
            bead(p, pt.x, pt.y, 4.5 + Math.cos(t * turn + i))
          }
          flame(p, 0, 9, 0, 7, t * 11)
          break
        case 'task':
        case 'save':
          p.rotate((1 - out(t * 2)) * 0.5 - 0.11)
          p.scale(1.4 - 0.4 * out(t * 4), 1.4 - 0.4 * out(t * 4))
          p.fillStyle = '#ab2831'
          p.fillRect(-21, -21, 42, 42)
          p.strokeStyle = '#ffdfa5'
          p.strokeRect(-19, -19, 38, 38)
          p.fillStyle = '#fff1cc'
          p.font = 'bold 27px KaiTi, serif'
          p.textAlign = 'center'
          p.fillText(name === 'save' ? '泰' : '封', 0, 9)
          sparks(p, t, 77, gold, 24)
          break
        case 'writing':
          flame(p, 4 + t * 12, -t * 22, 0.15, 2.6, t * 6)
          break
      }
  }
  p.restore()
}
