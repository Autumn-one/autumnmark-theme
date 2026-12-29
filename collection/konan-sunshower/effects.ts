import type { Point } from '../../src/themeInteraction/canvas'
import {
  butterfly,
  ease,
  glow,
  noise,
  polygon,
  ramp,
  ring,
  rose,
  sheet,
  shuriken,
  smooth,
  star,
  tau,
  type Pen
} from './origami'
import { detonate, fuse, ocean, rainbow, wings } from './spectacle'

export const durations = {
  click: 910,
  double: 1460,
  context: 1430,
  middle: 1380,
  charge: 1350,
  release: 1780,
  clockwise: 2810,
  counterclockwise: 2910,
  arrival: 1380,
  departure: 1230,
  hover: 640,
  flick: 770,
  stroke: 870,
  wheel: 920,
  dwell: 2360,
  combo: 1610,
  selection: 1100,
  all: 1650,
  task: 1230,
  save: 1580,
  heading: 1450,
  milestone: 2190,
  focus: 1750,
  scene: 2410
}
export type Effect = keyof typeof durations
export interface Params {
  slot?: number
  power?: number
  angle?: number
  path?: Point[]
}

function flight(c: Pen, t: number, scatter: boolean, count: number) {
  const p = ease(t)
  for (let i = 0; i < count; i++) {
    const a = i * 2.4
    const d = 50 + noise(i) * 230
    const x = scatter ? Math.cos(a + t * 1.6) * p * d : (t - 0.38) * 480 + 144 * Math.sin(a + t * 2)
    const y = scatter ? Math.sin(a + t * 1.6) * p * d * 0.7 - t * 96 : 76 * Math.cos(a + t * 4) - 148 * t + 55
    const r = 10 + 19 * noise(i + 8)
    glow(c, x, y, r * 1.8, '#abe0ff88')
    butterfly(
      c,
      x,
      y,
      r,
      scatter ? a + t * 1.6 + Math.PI / 2 : 1 + Math.cos(t * 8 + i) * 0.5,
      i + t * 32,
      i % 5 === 0
    )
  }
}

function prison(c: Pen, t: number) {
  const tighten = smooth(ramp(t, 0.04, 0.53))
  const open = ramp(t, 0.65, 1)
  glow(c, 0, 0, 175, '#8183df9e', '#51569680')
  for (let row = 0; row < 9; row++) {
    const v = row / 8
    const y = (v - 0.5) * 233
    const r = 74 + 131 * (1 - tighten) + 24 * Math.sin(v * Math.PI)
    ring(c, 0, y, r, 0.26, '#6374c786', 2, t * 12 + v, 3.6)
    for (let i = 0; i < 10; i++) {
      const a = (tau * i) / 10 + t * 9 + v * 2
      const x = r * Math.cos(a) * (1 + open)
      const dy = 26 * Math.sin(a) - open * (58 + 121 * noise(i + row))
      sheet(c, x, y + dy, (25 + 21 * tighten) * (1 - open), 1.4 + t * open * 6, a + 1.2, row === 4)
    }
  }
  glow(c, 0, 0, 60 * tighten, '#d2deffce')
  sheet(c, 0, 0, 82 * tighten, 0.1 + open * 5, 1.5 + 7 * open, true)
}

function blades(c: Pen, t: number) {
  for (let i = 0; i < 7; i++) {
    const a = (tau * i) / 7 + 1.75 * t
    const r = 48 * ease(t * 5) + 204 * smooth(ramp(t, 0.15, 0.87))
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r * 0.73
    ring(c, 0, 0, r, 0.73, '#6e82d6b8', 6, a - 0.68, 0.65)
    ring(c, 0, 0, r + 7, 0.73, '#f1a561', 1.5, a - 0.47, 0.47)
    shuriken(c, x, y, 30 * ease(t * 8), a + t * 27)
  }
  shuriken(c, 0, 0, 51 * Math.sin(t * Math.PI), -t * 19)
}

function bloom(c: Pen, t: number, r: number, pink = false) {
  const p = ease(t * 3.5)
  for (let i = 0; i < 3; i++) {
    const wave = ramp(t, i * 0.11, 0.95)
    ring(c, 0, 18, wave * r * 2.8, 0.35, pink ? '#c66788' : '#6d8eca', (1 - wave) * 2.1)
  }
  glow(c, 0, 0, r * 1.85, pink ? '#ffbbb5cf' : '#b9cdffd9')
  rose(c, 0, 0, r * p * (1 - t ** 4), t * 2.5, p * 0.86, pink)
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4 + t * 2
    const d = r * (1.8 + noise(i)) * ease(t * 1.3)
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d * 0.74 - t * 29
    if (i % 2) star(c, x, y, 10 * Math.sin(t * Math.PI), '#f2a550')
    else sheet(c, x, y, 4 + r * 0.23, a, i + t * 12)
  }
}

function crossing(c: Pen, t: number, leaving: boolean, slot: number) {
  const drift = smooth(t)
  for (let i = 0; i < 31; i++) {
    const u = noise(i + 12)
    const x = (i % 2 ? -1 : 1) * (54 + 390 * u)
    const y = (leaving ? 1 : -1) * (drift * 445 - 182) + 82 * Math.sin(i + t * 5)
    if (!leaving && i % 4 === 0)
      butterfly(c, x, y, 23 + u * 14, 0.3 * Math.cos(i * 2 + t * 7), i + t * 27, slot === 2)
    else sheet(c, x, y, 19 + u * 36, t * 5 + i, i + t * 11, slot === 4, leaving && i === 16)
  }
  if (leaving) {
    const x = 120 * Math.sin(t * 5)
    const y = -212 * drift
    glow(c, x, y, 70, '#fac287a1')
    sheet(c, x, y, 59, -2 * t, 1.3 + t * 7, false, true)
  } else {
    for (let i = 0; i < 3; i++) {
      const r = ramp(t, i * 0.1, 1)
      ring(c, 0, 4, r * 306, 0.18, '#7691cea6', 2.5 * (1 - r))
    }
  }
}

function trace(c: Pen, t: number, path: Point[]) {
  if (path.length < 2) return
  c.beginPath()
  c.moveTo(path[0].x, path[0].y)
  for (const point of path) c.lineTo(point.x, point.y)
  c.strokeStyle = '#747cca80'
  c.lineWidth = 2
  c.stroke()
  for (let i = 1; i < path.length; i++) {
    const p = path[i]
    const delta = Math.atan2(p.y - path[i - 1].y, p.x - path[i - 1].x)
    sheet(c, p.x, p.y - 51 * t ** 2, 18, delta + 1.3 + t * 4, i + t * 10)
  }
  const last = path[path.length - 1]
  butterfly(c, last.x, last.y - 63 * t ** 2, 24, -0.4, t * 24)
}

export function paint(c: Pen, effect: Effect, t: number, seconds: number, params: Params) {
  const { angle = 0, slot = 1 } = params
  const p = ease(t)
  switch (effect) {
    case 'scene':
      if (slot === 1) flight(c, t, false, 23)
      else if (slot === 2) {
        for (let i = -1; i <= 1; i++) {
          c.save()
          c.translate(148 * i, i === 0 ? 22 : -32)
          bloom(c, t, i === 0 ? 86 : 49, true)
          c.restore()
        }
      } else if (slot === 3) wings(c, t)
      else if (slot === 4) ocean(c, t)
      else rainbow(c, t)
      break
    case 'clockwise':
      wings(c, t)
      break
    case 'counterclockwise':
      ocean(c, t)
      break
    case 'charge':
      fuse(c, t, seconds)
      break
    case 'release':
      detonate(c, t)
      break
    case 'context':
      prison(c, t)
      break
    case 'middle':
      blades(c, t)
      break
    case 'click':
      bloom(c, t, 47)
      break
    case 'double':
      flight(c, t, true, 17)
      break
    case 'combo':
      c.rotate(t * Math.PI)
      for (let i = 0; i < 5; i++) {
        c.rotate(tau / 5)
        c.save()
        c.translate(0, -123 * p)
        bloom(c, t, 39, i % 2 === 0)
        c.restore()
      }
      break
    case 'arrival':
    case 'departure':
      crossing(c, t, effect === 'departure', slot)
      break
    case 'hover':
      butterfly(c, Math.sin(t * 6) * 12, -42 * t, 12 * (1 - t * 0.6), angle + 1.15, t * 13)
      sheet(c, -7, 17 * t, 9, t * 3, 8 * t)
      star(c, 9, 9, 4 * Math.sin(t * Math.PI), '#ef944c')
      break
    case 'flick':
      c.rotate(angle)
      for (let i = 0; i < 7; i++) {
        c.save()
        c.translate((p - 1) * 229 - i * 22, 9 * Math.cos(i * 1.4 + t * 7))
        polygon(c, '#f3f8ff', [-86, -6, 38, 0, -54, 12], '#5769a6')
        polygon(c, '#7696d6', [-86, -6, 38, 0, -31, 4])
        c.restore()
      }
      star(c, 30, 0, 22 * Math.sin(t * Math.PI), '#ffbc61')
      break
    case 'wheel':
      c.rotate(angle - Math.PI / 2)
      for (let i = 0; i < 18; i++) {
        const x = 130 * Math.sin(5 * t + i)
        const y = p * 228 - 90 - 105 * noise(i)
        sheet(c, x, y, 10 + noise(i + 41) * 26, i * 2 + t * 3, i + t * 13)
        ring(c, x, y, 22 * p, 0.23, '#91abdd', 1)
      }
      break
    case 'stroke':
    case 'selection':
      trace(c, t, params.path ?? [])
      break
    case 'dwell':
      bloom(c, t, 39)
      butterfly(c, 61 * Math.cos(7 * t), -51 - 24 * Math.sin(7 * t), 20, -0.5, 32 * t)
      break
    case 'task':
      bloom(c, t, 40, true)
      break
    case 'heading':
      flight(c, t, false, 10)
      break
    case 'all':
      for (let i = 0; i < 17; i++) {
        const a = i * 2.4 + t * 3
        butterfly(c, p * 343 * Math.cos(a), p * 156 * Math.sin(a), 23, a + Math.PI / 2, i + t * 24)
      }
      break
    case 'save':
      for (let i = 0; i < 19; i++) {
        const q = ramp(t, 0.01 * i, 0.7)
        const a = i * 2.4 - 3 * q
        sheet(c, (1 - q) * 175 * Math.cos(a), (1 - q) * 130 * Math.sin(a), 27 * (1 - q), a, i + t * 14)
      }
      if (t > 0.24) bloom(c, ramp(t, 0.24, 1), 51)
      break
    case 'milestone':
      rainbow(c, t)
      break
    case 'focus':
      for (let i = 0; i < 10; i++) {
        const u = ramp(t, i * 0.05, 1)
        ring(c, 0, 0, 390 * (1 - ease(u)), 0.39, '#8da6d3', 1.5)
      }
      butterfly(c, 0, -23, 40, 0, t * 20)
      break
  }
}
