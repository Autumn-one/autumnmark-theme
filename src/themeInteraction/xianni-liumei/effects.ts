import type { Point } from '../canvas'
import {
  type Pen,
  PI,
  tau,
  sin,
  cos,
  ease,
  clamp,
  seed,
  ice,
  jade,
  gold,
  ruby,
  white,
  streak,
  petal,
  feather,
  line,
  orbit,
  wash,
  blossom,
  scatter
} from './art'
import { featherWheel, shield, summon } from './peacock'
import { abyss, charge, glass, rupture } from './mirror'

export const duration = {
  click: 890,
  double: 1250,
  context: 1380,
  middle: 2440,
  charge: 1100,
  release: 1520,
  clockwise: 2630,
  counterclockwise: 2670,
  arrival: 1550,
  departure: 1300,
  scene: 1900,
  combo: 1710,
  wheel: 1090,
  flick: 720,
  dwell: 1660,
  hover: 610,
  stroke: 850,
  selection: 1150,
  save: 1270,
  reward: 1240
}
export type Spell = keyof typeof duration
export type Box = [number, number, number, number]
export interface Cast extends Point {
  kind: Spell
  radius: number
  angle?: number
  power?: number
  path?: Point[]
  rows?: Box[]
  slot?: number
}

function silk(c: Pen, path: Point[], hue: string, t: number, drag: boolean) {
  if (path.length < 2) return
  const start = Math.floor(t ** 2 * (path.length - 1))
  for (let i = start + 1; i < path.length; i++) {
    const a = path[i - 1]
    const b = path[i]
    const f = (i - start) / (path.length - start)
    const w = sin(f * 2.8) * (drag ? 3.3 : 2)
    const offset = 6 * sin(f * 6.3 + t * 4)
    c.beginPath()
    c.moveTo(a.x, a.y)
    c.lineTo(b.x, b.y)
    line(c, hue, w * 3, f * 0.34)
    line(c, hue, w, 0.84)
    line(c, white, 0.56, f)
    c.beginPath()
    c.moveTo(a.x, a.y + offset)
    c.lineTo(b.x, b.y + offset)
    line(c, gold, 0.76, f)
    if (i % 6 === 0) petal(c, b.x + 4 * sin(i), b.y + t * 18, i + t, 6 * f + 1, hue)
  }
  const p = path[path.length - 1]
  streak(c, p.x, p.y, 18, hue)
}

function lake(c: Pen, r: number, t: number, hue: string) {
  c.save()
  c.scale(1, 0.35)
  for (let i = 0; i < 4; i++) {
    const u = clamp(t * 1.48 - i * 0.13)
    orbit(c, r * ease(u), i % 2 ? ice : gold, 1.8, 1 - u)
  }
  c.restore()
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4 + t
    const d = (0.32 + 0.65 * seed(i)) * ease(t * 1.27)
    petal(
      c,
      cos(a) * d * r,
      sin(a) * d * r * 0.77 + r * t * (t - 0.8),
      a + 1.4,
      0.13 * r * (1 - t),
      hue
    )
  }
  blossom(c, r * 0.38 * ease(t * 4) * (1 - 0.5 * t), t, hue)
  scatter(c, r, t, gold, 28)
}

function crossing(
  c: Pen,
  width: number,
  height: number,
  t: number,
  leaving: boolean,
  slot: number
) {
  const hue = leaving ? ruby : slot === 3 || slot === 4 ? jade : gold
  const sweep = leaving ? 1 - ease(t * 0.94) : ease(t * 1.4)
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side > 0 ? 0 : width, side > 0 ? 0 : height)
    c.scale(side, side)
    for (let i = 0; i < 7; i++) {
      const y = height * (0.15 + i * 0.019)
      c.beginPath()
      c.moveTo(-20, y * 0.82)
      c.bezierCurveTo(
        width * 0.25,
        y * (1.8 - sweep),
        width * 0.44,
        -y * 0.34,
        width * sweep,
        y * 0.24
      )
      line(c, hue, 8, 0.09)
      line(c, i % 2 ? hue : white, i % 3 ? 1.4 : 0.65, 0.8 - i * 0.065)
    }
    for (let i = 0; i < 17; i++) {
      const u = (i + 1) / 18
      const x = sweep * u * width
      const y = height * (0.33 - 0.26 * u) * (0.42 + seed(i + 2))
      if (i % 4 === 0 && !leaving) {
        c.save()
        c.translate(x, y)
        feather(c, sweep * 2.4 + i, 40 + seed(i) * 95, 1.5, 0.76)
        c.restore()
      } else petal(c, x, y, 3 * t + i, 7 + seed(i) * 16, hue)
    }
    streak(c, width * sweep, height * 0.055, Math.min(width * 0.24, 182), hue)
    c.restore()
  }
}

function gale(c: Pen, r: number, t: number, direction: number) {
  c.save()
  c.scale(1, direction)
  c.translate(0, r * (0.7 - t * 1.64))
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 0.085 * r + sin(t * 5 + i) * 12
    c.beginPath()
    c.moveTo(x, r * 0.95)
    c.bezierCurveTo(x - r * 0.8, r * 0.45, x + r * 0.7, 0, x, -r * 0.7)
    line(c, i % 2 ? jade : gold, i % 3 === 0 ? 2 : 0.68, 0.66)
    c.save()
    c.translate(x, (seed(i) - 0.5) * r)
    feather(c, sin(t * 4 + i) * 0.9, r * (0.22 + seed(i) * 0.55), 1.2)
    c.restore()
  }
  scatter(c, r * 0.82, t, gold, 30)
  c.restore()
}

function seal(c: Pen, rows: Box[], t: number) {
  rows.forEach(([x, y, w, h], i) => {
    const end = x + w * ease(t * 3)
    c.beginPath()
    c.moveTo(x, y + h)
    c.quadraticCurveTo((x + end) / 2, y + h + sin(i + t * 9) * 4, end, y + h)
    line(c, ruby, 4, 0.37)
    line(c, gold, 1.25)
    if (!i || i === rows.length - 1) {
      streak(c, end, y + h, 22, gold)
      petal(c, x, y + h, -0.45, 13, ruby)
    }
  })
}

export function render(c: Pen, cast: Cast, elapsed: number, width: number, height: number) {
  const { kind, x, y, radius: r, angle = 0, power = 1, path = [], slot = 1 } = cast
  const t = clamp(elapsed / duration[kind])
  c.save()
  c.lineCap = 'round'
  if (kind !== 'charge') c.globalAlpha *= clamp((1 - t) * 3.5)
  if (kind === 'arrival' || kind === 'departure') {
    crossing(c, width, height, t, kind === 'departure', slot)
  } else if (kind === 'hover' || kind === 'stroke') {
    silk(c, path, kind === 'stroke' ? jade : ruby, t, kind === 'stroke')
  } else if (kind === 'selection' || kind === 'save') {
    seal(c, cast.rows ?? [[x - r, y, 2 * r, 0]], t)
  } else {
    const circle = kind === 'clockwise' || kind === 'counterclockwise'
    if (circle && t < 0.35 && path.length) {
      c.save()
      c.globalAlpha *= clamp(1 - t / 0.35)
      c.beginPath()
      for (const p of path) c.lineTo(p.x, p.y)
      c.closePath()
      line(c, kind === 'clockwise' ? jade : ruby, 9, 0.45)
      line(c, white, 1.7)
      c.restore()
    }
    c.translate(x, y)
    switch (kind) {
      case 'click':
        lake(c, r, t, '#ff7195')
        break
      case 'reward':
        lake(c, r, t, jade)
        break
      case 'dwell': {
        const h = -r * (1 - ease(t * 2.3))
        if (t < 0.435) {
          petal(c, 0, h, 0, r * 0.32, ice)
          streak(c, 0, h, 21, ice)
        } else lake(c, r, (t - 0.435) / 0.565, ice)
        break
      }
      case 'double':
      case 'combo': {
        const count = kind === 'combo' ? 7 : 2
        for (let i = 0; i < count; i++) {
          const a = (tau * i) / count + (count > 2 ? t * 2 : 0)
          const d = r * ease(t * 3.45) * 0.65
          c.save()
          c.translate(cos(a) * d, sin(a) * d * 0.65)
          glass(c, r * (count > 2 ? 0.23 : 0.47), t, true)
          c.restore()
        }
        blossom(c, r * 0.22 * ease(t * 4), -t, ruby)
        scatter(c, r, t, ice, 58)
        break
      }
      case 'scene':
        if (slot === 5) abyss(c, r, t, -PI / 2)
        else if (slot === 4 || slot === 3) summon(c, r, t)
        else lake(c, r, t, slot === 2 ? '#ff89a2' : ice)
        break
      case 'charge':
        charge(c, r, elapsed / 1000, t)
        break
      case 'release':
        rupture(c, r, t, power)
        break
      case 'middle':
        summon(c, r, t)
        break
      case 'context':
        shield(c, r, t, angle)
        break
      case 'clockwise':
        featherWheel(c, r, t, angle)
        break
      case 'counterclockwise':
        abyss(c, r, t, angle)
        break
      case 'wheel':
        gale(c, r, t, angle)
        break
      case 'flick':
        c.rotate(angle)
        c.translate(-r * 0.85 * (1 - ease(3 * t)), 0)
        for (let i = -1; i <= 1; i++) {
          c.beginPath()
          c.moveTo(-r, i * 14)
          c.quadraticCurveTo(-r * 0.32, 14 * i, r * 0.48, -i * 19)
          line(c, ruby, 7, 0.36)
          line(c, white, 1.3)
        }
        wash(c, 0, 0, r * 0.28, ruby, 0.55)
        streak(c, 0, 0, r, ruby)
        break
    }
  }
  c.restore()
}
