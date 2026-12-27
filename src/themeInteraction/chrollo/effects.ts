import type { Sample } from '../pointerPath'
import type { Point } from '../canvas'
import {
  book,
  clamp,
  closed,
  glint,
  glow,
  gold,
  ivory,
  jade,
  line,
  noise,
  out,
  page,
  palm,
  phase,
  red,
  ring,
  spider,
  tau,
  violet,
  type Pen
} from './art'
import { burst, capture, charge, doubleFace, eclipse, requiem, unlock } from './abilities'

export const duration = {
  clockwise: 2650,
  counterclockwise: 2780,
  charge: 1140,
  release: 1550,
  middle: 1850,
  arrival: 1660,
  departure: 1290,
  click: 700,
  double: 1150,
  combo: 1580,
  context: 1750,
  flick: 790,
  wheel: 880,
  hover: 490,
  stroke: 830,
  dwell: 1960,
  scene: 2180,
  writing: 530,
  selection: 920,
  save: 1270,
  reward: 1560
}
export type Effect = keyof typeof duration
export interface Details {
  slot?: number
  angle?: number
  width?: number
  power?: number
  path?: Sample[]
  trace?: Point[]
}

export function paintTrail(p: Pen, points: Sample[], time: number, ink: boolean) {
  const tip = points.at(-1)
  if (!tip) return
  p.save()
  p.lineCap = 'round'
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]
    const b = points[i]
    const age = time - b.time
    const k = ink ? clamp(1 - (time - tip.time) / duration.stroke) : clamp(1 - age / duration.hover)
    if (!k) continue
    p.save()
    p.globalAlpha *= k * 0.84
    line(p, a.x, a.y, b.x, b.y, ink ? '#b42143' : '#23bdb5', (ink ? 7 : 3.2) * k)
    line(p, a.x, a.y, b.x, b.y, ink ? gold : ivory, k)
    if (i % 5 === 0) {
      if (ink) glint(p, a.x, a.y, 6 * k)
      else page(p, a.x + 5 * Math.sin(age * 0.01), a.y - age / 14, 7 * k, age / 170 + i, jade)
    }
    p.restore()
  }
  glint(p, tip.x, tip.y, 8 * clamp(1 - (time - tip.time) / duration.hover), ink ? red : jade)
  p.restore()
}

function prophecy(p: Pen, t: number) {
  const k = out(t * 6)
  p.rotate(-0.13)
  glow(p, 0, 0, 111, jade, 0.55)
  p.scale(k, k)
  const paper = p.createLinearGradient(-64, -65, 64, 65)
  paper.addColorStop(0, '#9f7850')
  paper.addColorStop(0.25, '#fff1cb')
  paper.addColorStop(1, '#e2ba88')
  p.fillStyle = paper
  p.fillRect(-60, -64, 120, 128)
  p.lineWidth = 0.85
  p.strokeStyle = '#9b7049'
  p.strokeRect(-55, -59, 110, 118)
  const n = Math.floor(phase(t, 0.07, 0.76) * 319)
  let x = 0
  let y = 0
  p.beginPath()
  for (let i = 0; i <= n; i++) {
    x = (i % 80) * 1.06 - 42 + Math.sin(i * 0.67) * 3
    y = Math.floor(i / 80) * 23 - 34 + Math.sin(i * 0.87) * (1.7 + noise(i) * 5)
    if (i % 80 === 0) p.moveTo(x, y)
    else p.lineTo(x, y)
  }
  p.lineWidth = 1.5
  p.strokeStyle = '#261735'
  p.stroke()
  p.translate(x, y)
  p.rotate(0.56)
  glow(p, 0, -50, 49, jade, 0.87)
  line(p, 0, -8, 0, -94, '#131529', 8)
  line(p, -2, -8, -2, -92, jade, 1.2)
  p.fillStyle = gold
  p.fill(nib)
  for (let i = 0; i < 3; i++) {
    const a = t * 17 + (i * tau) / 3
    p.beginPath()
    p.moveTo(0, -6)
    p.bezierCurveTo(65 * Math.cos(a), -42, -56 * Math.sin(a), -66, 20 * Math.sin(a), -115)
    p.strokeStyle = i ? jade : ivory
    p.stroke()
  }
  glint(p, 0, 0, 11, jade)
}
const nib = new Path2D('M0 0L-6 -12L0 -18L6 -12Z')
const blade = new Path2D('M-42 -4Q-4 4 16 -12Q52 -32 84 3Q52 -10 22 2Q-20 17 -42 4Z')

function crossing(p: Pen, t: number, entering: boolean) {
  const u = entering ? t : 1 - t
  const spread = out(phase(u, 0.2, 0.55))
  const k = out(u * 6)
  glow(p, 0, 0, 110 * k, entering ? jade : violet, 0.46)
  for (let i = 0; i < 12; i++) {
    const v = phase(u, 0.18 + i / 48, 0.76 + i / 48)
    const a = (tau * i) / 12 + v
    const d = 105 * out(v)
    const x = d * Math.cos(a)
    const y = d * Math.sin(a) * 0.75
    line(p, x * 0.4, y * 0.4, x, y, '#f5d4967a', 0.71)
    page(p, x, y, 13 * Math.sin(v * Math.PI), a + 4 * v)
  }
  p.save()
  p.scale((1 - spread) * k, k)
  closed(p, 0.81)
  p.restore()
  if (spread > 0) {
    p.scale(spread, 1)
    book(p, 1, u * 3)
    glint(p, 0, -8, 23 * Math.sin(Math.PI * spread), jade)
  }
}

function localEffect(p: Pen, kind: Effect, t: number, d: Details) {
  const power = d.power ?? 1
  const angle = d.angle ?? 0
  const k = out(t * 5)
  switch (kind) {
    case 'clockwise':
      eclipse(p, t, angle)
      break
    case 'counterclockwise':
      capture(p, t, angle)
      break
    case 'charge':
      charge(p, t)
      break
    case 'release':
      unlock(p, t, power)
      break
    case 'middle':
      doubleFace(p, t)
      break
    case 'context':
      prophecy(p, t)
      break
    case 'arrival':
    case 'departure':
      crossing(p, t, kind === 'arrival')
      break
    case 'click':
      p.rotate(-0.19)
      glow(p, 0, 0, 93, '#a70f49', 0.7)
      ring(p, 80 * out(t * 2), gold, 1.6)
      palm(p, 54 * k + 9 * Math.sin(t * Math.PI), red)
      for (let i = 0; i < 4; i++) {
        p.rotate(tau / 4)
        glint(p, 80 * out(t * 2), 0, 11 * k)
      }
      break
    case 'double':
    case 'combo': {
      const n = kind === 'double' ? 2 : power < 1 ? 3 : 5
      for (let i = 0; i < n; i++) {
        const a = (i - (n - 1) / 2) / (n - 1)
        p.save()
        p.translate(a * k * 137, (Math.abs(a) - 0.25) * k * 38)
        p.rotate(a * k)
        glow(p, 0, 0, 65, violet)
        closed(p, k * (n === 2 ? 0.74 : 0.55), i % 2 ? jade : red)
        p.restore()
      }
      break
    }
    case 'dwell':
    case 'reward':
      if (kind === 'reward') burst(p, t, red, gold, 34)
      glow(p, 0, 0, 95, violet, 0.55)
      spider(p, k * 1.2, t * 8)
      break
    case 'save':
      closed(p, k * 1.32)
      glint(p, 0, 0, Math.sin(Math.PI * t) * 21, red)
      break
    case 'wheel':
      for (let i = 0; i < 6; i++) {
        const v = phase(t, i * 0.067, 0.63 + i * 0.067)
        const x = Math.cos(v * Math.PI + i) * 48
        const y = (0.5 - v) * 164 * angle
        page(p, x, y, (14 + 9 * noise(i)) * Math.sin(v * Math.PI), Math.sin(v * 4 + i), ivory)
      }
      break
    case 'flick':
      p.rotate(angle)
      p.translate(122 * out(t) - 81, 0)
      for (let i = 0; i < 8; i++) {
        const y = noise(i) * 25 - 13
        line(p, -111 * noise(i), y, 32, y, i % 2 ? jade : ivory, 0.7)
      }
      p.fillStyle = '#d0f9ff'
      p.fill(blade)
      line(p, -40, 0, -73, 0, '#793e44', 9)
      line(p, -42, -10, -42, 10, gold, 5)
      glint(p, 84, 3, 11, jade)
      break
    case 'writing':
      glint(p, 0, -54 * out(t), 27 * (1 - t), jade)
      break
    case 'selection': {
      const x = (d.width ?? 170) * 0.5 * out(t * 3)
      line(p, -x, 0, x, 0, gold, 2)
      glint(p, x, 0, 9, jade)
      glint(p, -x, 0, 9, jade)
      break
    }
    case 'scene':
      switch (d.slot) {
        case 2:
          prophecy(p, t)
          break
        case 3:
          requiem(p, t)
          break
        case 4:
          doubleFace(p, t)
          break
        case 5:
          eclipse(p, t, 0)
          break
        default:
          unlock(p, t, 1)
      }
      break
    case 'hover':
    case 'stroke': {
      const points = Array.from({ length: Math.floor(108 * t) + 1 }, (_, i) => ({
        x: i * 1.8 - 98,
        y: Math.sin(i * 0.08) * 38,
        time: i * 12
      }))
      paintTrail(p, points, t * 1296, kind === 'stroke')
    }
  }
}

export function draw(p: Pen, kind: Effect, t: number, r: number, d: Details = {}) {
  p.save()
  if (kind !== 'charge') p.globalAlpha *= clamp(t * 12) * (1 - phase(t, 0.78, 1))
  if (d.trace && t < 0.28) {
    p.save()
    p.globalAlpha *= 1 - t / 0.28
    p.beginPath()
    for (const pt of d.trace) p.lineTo(pt.x, pt.y)
    p.closePath()
    p.lineWidth = 2.4
    p.strokeStyle = kind === 'clockwise' ? gold : jade
    p.stroke()
    p.restore()
  }
  const scale = r / 100
  p.scale(scale, scale)
  localEffect(p, kind, t, d)
  p.restore()
}
