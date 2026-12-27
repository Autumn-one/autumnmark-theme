import type { Point } from '../canvas'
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
import { cage, charge, compass, rebirth, rupture, spray, ward } from './rituals'

export const duration = {
  clockwise: 2180,
  counterclockwise: 2500,
  click: 780,
  double: 1380,
  context: 1420,
  middle: 1710,
  charge: 1100,
  release: 1340,
  arrival: 1810,
  departure: 1280,
  hover: 490,
  stroke: 800,
  wheel: 950,
  flick: 840,
  dwell: 2300,
  scene: 1760,
  combo: 1500,
  selection: 920,
  writing: 620,
  save: 1300,
  reward: 1820
}
export type Effect = keyof typeof duration
export type Trail = Point & { time: number }
export interface Details {
  angle?: number
  power?: number
  slot?: number
  path?: Trail[]
  width?: number
}

export function paintTrail(p: Pen, points: Trail[], time: number, ink: boolean) {
  const last = points.at(-1)
  if (!last) return
  p.save()
  p.lineCap = 'round'
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]
    const b = points[i]
    const light = ink ? 0.86 : clamp(1 - (time - b.time) / duration.hover)
    if (!light) continue
    p.globalAlpha = light * 0.7
    line(p, a.x, a.y, b.x, b.y, red, light * (ink ? 6 : 3.1))
    line(p, a.x, a.y, b.x, b.y, gold, light * 0.98)
    if (i % 5 === 0) {
      const rise = (time - a.time) / 24
      const angle = Math.atan2(b.y - a.y, b.x - a.x)
      butterfly(p, a.x + 6 * Math.sin(rise * 0.26), a.y - rise, (ink ? 15 : 10) * light, 0.024 * time + i, angle + 1.57)
    }
  }
  glow(p, last.x, last.y, ink ? 24 : 11, red)
  p.restore()
}

function passage(p: Pen, t: number, r: number, enter: boolean) {
  const travel = enter ? out(t * 1.15) : 1 - t * t
  const gap = r * 0.78 * travel
  for (const side of [-1, 1]) {
    p.save()
    p.scale(side, 1)
    p.translate(gap, 0)
    const curtain = p.createLinearGradient(0, 0, r * 0.52, 0)
    curtain.addColorStop(0, '#fc355b72')
    curtain.addColorStop(1, '#5f012800')
    p.fillStyle = curtain
    p.fillRect(0, -r * 0.92, r * 0.52, r * 1.84)
    line(p, 0, -r, 0, r, gold, 1.4)
    for (let i = -3; i <= 3; i++) {
      tablet(p, 0, i * r * 0.25, r * (i ? 0.16 : 0.24), 0)
    }
    flare(p, 0, r * (travel - 0.5) * side, r * 0.41)
    p.restore()
  }
  for (let i = 0; i < 22; i++) {
    const side = i % 2 ? 1 : -1
    const d = gap * (0.2 + 0.86 * noise(i))
    const h = (noise(i + 9) - 0.5) * r * 1.65 * travel
    if (enter) butterfly(p, side * d, h, r * (0.02 + 0.055 * noise(i + 2)), t * 25 + i, side * 0.78)
    else shard(p, side * d, h, r * 0.14 * travel, t * 4 + i)
  }
  if (!enter) pill(p, 0, 0, r * 0.1 * (1 - travel))
}

function scroll(p: Pen, t: number, r: number, direction: number) {
  for (let i = 0; i < 18; i++) {
    const trail = (t + noise(i)) % 1
    const x = r * (Math.sin(i * 1.31 + trail * 3) * 0.73 + 0.36 * (noise(i + 3) - 0.5))
    const y = r * direction * (0.5 - trail) * 1.77
    p.save()
    p.globalAlpha *= Math.sin(trail * Math.PI)
    line(p, x, y, x, y + r * direction * 0.18, '#ffc78993')
    if (i % 3 === 0) tablet(p, x, y, r * 0.19, 0.22 * Math.cos(i))
    else butterfly(p, x, y, r * 0.06, i + 21 * t, Math.sin(i + trail))
    p.restore()
  }
}

function mirror(p: Pen, t: number, r: number, single: boolean) {
  const d = out(t * 3) * r
  p.save()
  p.scale(1, 0.21)
  for (let i = 0; i < 4; i++) {
    const turn = (t * 1.8 + i * 0.25) % 1
    arc(p, turn * d, i % 2 ? '#9edfffad' : '#ff707cba', 2.8, t + i, tau * 0.87)
  }
  p.restore()
  const y = -d * (0.3 + Math.sin(t * tau) * 0.09)
  pill(p, 0, y, d * 0.19)
  if (single) butterfly(p, 0, y - d * 0.33, d * 0.2, 17 * t)
  else pill(p, 0, -y, d * 0.19, true)
  flare(p, 0, 0, d * 0.81, ice)
}

function flight(p: Pen, t: number, r: number, count: number) {
  const spread = out(t * 1.48)
  glow(p, 0, 0, r * 0.84, red, 1 - t)
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + 0.6 * Math.sin(t * 4)
    const d = spread * r * (i ? 0.85 : 0.33)
    butterfly(
      p,
      Math.cos(a) * d,
      Math.sin(a) * d - r * t * 0.6,
      r * spread * (i ? 0.18 : 0.5),
      15 * t + i,
      0.33 * Math.sin(a + t)
    )
  }
  flare(p, 0, 0, r * 0.72 * (1 - t))
  spray(p, t, r * 0.89, count > 3 ? 45 : 17)
}

export function draw(p: Pen, kind: Effect, t: number, r: number, detail: Details = {}) {
  p.save()
  if (kind !== 'charge') p.globalAlpha *= phase(1 - t, 0, 0.23)
  switch (kind) {
    case 'click':
      flight(p, t, r, 1)
      break
    case 'double':
      mirror(p, t, r, false)
      break
    case 'dwell':
      mirror(p, t, r, true)
      break
    case 'context':
      ward(p, t, r)
      break
    case 'charge':
      charge(p, t, r)
      break
    case 'release':
      rupture(p, t, r * (0.51 + 0.49 * (detail.power ?? 1)))
      break
    case 'middle':
      cage(p, t, r)
      break
    case 'clockwise':
      compass(p, t, r)
      break
    case 'counterclockwise':
      rebirth(p, t, r)
      break
    case 'arrival':
      passage(p, t, r, true)
      break
    case 'departure':
      passage(p, t, r, false)
      break
    case 'wheel':
      scroll(p, t, r, detail.angle ?? 1)
      break
    case 'combo':
      flight(p, t, r, detail.power === 1 ? 17 : 9)
      break
    case 'writing':
      butterfly(p, 0, -t * r, 0.4 * r, t * 11, t * 0.55)
      break
    case 'reward':
      rebirth(p, t, r)
      break
    case 'save':
      tablet(p, 0, 0, r * out(t * 4), 0)
      arc(p, r * 0.65 * out(t * 3), gold, 1.5, t * tau, tau * out(t * 2))
      spray(p, t, r, 22)
      break
    case 'scene': {
      const slot = detail.slot ?? 1
      if (slot === 1) flight(p, t, r, 13)
      else if (slot === 4) mirror(p, t, r, false)
      else if (slot === 2) compass(p, t, r)
      else if (slot === 3) ward(p, t, r)
      else rebirth(p, t, r)
      break
    }
    case 'flick':
      p.rotate(detail.angle ?? -0.24)
      for (let i = -1; i <= 1; i++) {
        const x = r * (out(t * 1.8) * 1.54 - 1.2) - Math.abs(i) * r * 0.18
        const y = r * i * 0.17
        line(p, x - r, y, x, y, red, 4)
        line(p, x - r, y, x, y, pearl)
        tablet(p, x, y, r * 0.31, 1.57)
        flare(p, x, y, r * 0.36)
      }
      break
    case 'selection': {
      const w = detail.width ?? r * 1.5
      const x = w * out(t * 2) - w / 2
      line(p, -w / 2, 0, x, 0, gold, 1.3)
      butterfly(p, x, -7, 15, 15 * t)
      flare(p, x, 0, 26)
      break
    }
    case 'hover':
    case 'stroke': {
      const path =
        detail.path ??
        Array.from({ length: 46 }, (_, i) => ({
          x: (i / 23 - 1) * r,
          y: Math.sin(i * 0.12) * r * 0.3,
          time: i * 10
        }))
      paintTrail(p, path, t * 520, kind === 'stroke')
      break
    }
  }
  p.restore()
}
