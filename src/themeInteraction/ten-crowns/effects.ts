import type { Point } from '../canvas'
import { arc, clamp, coronet, filament, glow, gold, ice, ink, jade, leaf, out, polar, seed, sparks, star, turn, violet, type Brush } from './light'
import { breakSky, dragon, gather, immortalQi, impact, skyDragon } from './dragon'
import { sweep, worldTree } from './tree'

export const durations = {
  click: 630, double: 1090, context: 1240, charge: 1800, release: 1480, middle: 2210,
  circle: 3020, combo: 1480, hover: 440, wheel: 790, flick: 840, stroke: 860, dwell: 1610,
  selection: 1060, arrival: 1690, departure: 1340, scene: 1420, save: 1300, task: 970,
  writing: 670, milestone: 1920, focus: 1580
}
export type Kind = keyof typeof durations
export interface Cast extends Point {
  kind: Kind
  radius: number
  spin?: number
  angle?: number
  slot?: number
  path?: Point[]
  rows?: number[][]
}

const slotColors = [ice, gold, jade, violet, gold]

function ribbons(c: Brush, path: Point[], t: number, stroke: boolean) {
  const start = Math.floor(t * t * (path.length - 1))
  const end = path.length - 1
  for (let band = 0; band < 3; band++) {
    const color = [gold, ice, jade][band]
    c.beginPath()
    for (let i = start; i <= end; i++) {
      const p = path[i]
      const offset = Math.sin((i - end) * 0.26 + band * 2.1 + t * 8) * (stroke ? 11 : 5)
      c.lineTo(p.x + offset * 0.34, p.y + offset)
      if (band === 0 && i % 5 === 0) glow(c, p.x, p.y, 7, color, 0.68)
    }
    ink(c, color + '44', stroke ? 6 : 2.7)
    ink(c, color + 'dd', stroke ? 1.7 : 0.78)
  }
  for (let i = start; i <= end; i++) {
    const p = path[i]
    if (i % 7 === 0) leaf(c, p.x, p.y - t * 24, i + t * 5, stroke ? 6 : 3.2, i % 2 ? gold : jade)
  }
  star(c, path[end].x, path[end].y, stroke ? 17 : 6, gold)
}

function threshold(c: Brush, r: number, t: number, arrival: boolean, slot: number) {
  const color = slotColors[slot - 1] ?? ice
  const progress = arrival ? out(t * 1.5) : 1 - t ** 2
  glow(c, 0, 0, r * 1.65, color, 0.32)
  coronet(c, r * (0.14 + progress * 0.69), progress * 2, Math.ceil(progress * 10), color)
  glow(c, 0, 0, r * (1.4 - progress), gold, 0.82, r * 0.062)
  if (arrival) {
    const sweep = (progress - 0.61 + t * 0.54) * 2.4
    dragon(c, u => {
      const x = sweep + (u - 1) * 2.6
      return { x: r * x, y: r * (0.42 * Math.sin(3 * x + t * 4) - 0.25 * x) }
    }, r * 0.108, color === jade ? gold : color, t * 14)
  } else {
    for (let i = 0; i < 49; i++) {
      const a = i * 2.4 - t * 4
      const p = polar(a, r * (0.15 + seed(i)) * (1 - out(t * 0.95)))
      leaf(c, p.x, p.y, a - 0.67, r * (0.022 + 0.056 * seed(i + 12)), i % 3 ? jade : gold)
    }
    star(c, 0, 0, r * Math.sin(t * Math.PI) * 0.31, jade)
  }
  sparks(c, r * 1.31, arrival ? t : 1 - t, color, 64, !arrival)
}

function wheel(c: Brush, r: number, t: number, direction: number) {
  c.scale(1, direction)
  c.translate(0, r * (t - 0.5))
  glow(c, 0, 0, r, ice, 0.24, r * 0.25)
  for (let i = 0; i < 7; i++) {
    c.beginPath()
    for (let k = -28; k <= 28; k++) {
      const x = k / 28
      const y = Math.sin(x * 5.7 + i * 0.31 + t * 6) * 0.13 + i * 0.026
      c.lineTo(x * r, y * r)
    }
    ink(c, i % 2 ? '#97c9ffac' : '#6ef4d6aa', i % 3 ? 0.86 : 1.84)
  }
  for (let i = 0; i < 23; i++) {
    const x = (seed(i) - 0.5) * 1.86 * r
    leaf(c, x, r * (seed(i + 28) - 0.5) * 0.43, i - t * 3.6, r * 0.047, i % 3 ? ice : gold)
  }
}

function chapter(c: Brush, r: number, t: number, slot: number) {
  if (slot === 2) breakSky(c, r * 0.68, t, -1)
  else if (slot === 3) worldTree(c, r * 0.78, t, 0)
  else if (slot === 4) immortalQi(c, r * 0.84, t)
  else if (slot === 5) {
    coronet(c, r * 0.85 * out(t * 3), t * 1.4, t * 26)
    sparks(c, r * 1.5, t, gold, 90)
    star(c, 0, 0, r * 0.44 * Math.sin(t * Math.PI), gold)
  } else threshold(c, r, t, true, 1)
}

export function draw(c: Brush, cast: Cast, age: number) {
  const { kind, x, y, radius: r, spin = 1, angle = 0, slot = 1 } = cast
  const t = clamp(age / durations[kind])
  c.save()
  c.translate(x, y)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  if (kind !== 'charge') c.globalAlpha *= clamp((1 - t) * 4)
  switch (kind) {
    case 'charge':
      gather(c, r, age)
      break
    case 'release':
      breakSky(c, r, t, spin)
      break
    case 'circle':
      if (spin > 0) skyDragon(c, r, t, angle)
      else worldTree(c, r, t, angle)
      break
    case 'middle':
      immortalQi(c, r, t)
      break
    case 'context':
      c.scale(spin, 1)
      sweep(c, r, t)
      break
    case 'click':
      c.rotate(-0.32)
      dragon(c, u => polar((u - 1) * 3.74 + t * 5, r * (0.87 - u * 0.36) * (1 - t)), r * 0.105, gold, t * 13)
      impact(c, r, t)
      break
    case 'double':
      for (let i = 0; i < 2; i++) {
        c.rotate(Math.PI)
        dragon(c, u => polar(i + (u - 1) * 2.51 + t * 6.4, r * (0.22 + out(t * 2) * 0.62)), r * 0.11, i ? ice : gold, t * 10)
      }
      impact(c, r * 1.1, t)
      break
    case 'arrival':
    case 'departure':
      c.scale(spin, 1)
      threshold(c, r, t, kind === 'arrival', slot)
      break
    case 'hover':
    case 'stroke':
      if (cast.path?.length) ribbons(c, cast.path, t, kind === 'stroke')
      break
    case 'wheel':
      wheel(c, r, t, spin)
      break
    case 'flick':
      c.rotate(angle)
      dragon(c, u => {
        const s = 2.2 * (u + out(t * 1.1) - 1.49)
        return { x: s * r, y: 0.134 * r * Math.sin(5.46 * s - t * 8) }
      }, r * 0.079, ice, t * 18)
      glow(c, 0, 0, r * 1.6, ice, 0.88, 6)
      break
    case 'selection':
      for (const [left, top, width, height] of cast.rows ?? []) {
        const edge = left + width * out(t * 2)
        const bottom = top + height
        c.beginPath()
        c.moveTo(left, bottom)
        c.lineTo(edge, bottom)
        filament(c, jade, 0.85)
        leaf(c, edge, bottom, -0.54, 7, jade)
      }
      break
    case 'dwell':
    case 'task':
    case 'writing': {
      const size = r * out(t * 2.4)
      const color = kind === 'dwell' ? gold : jade
      glow(c, 0, 0, size, color, 0.52)
      for (let i = 0; i < (kind === 'writing' ? 1 : 3); i++) {
        const a = -1.3 + (i === 2 ? 1.1 : -i) + 0.14 * Math.sin(6 * t)
        const p = polar(a, size * 0.5)
        leaf(c, p.x, p.y, a, size * 0.5, i % 2 ? gold : color)
      }
      arc(c, size * 0.77, color, 1.15, -t * turn, -turn * out(t))
      break
    }
    case 'scene':
      chapter(c, r, t, slot)
      break
    case 'save':
    case 'focus':
    case 'combo':
    case 'milestone': {
      const color = kind === 'focus' ? ice : gold
      const size = r * out(t * 4)
      coronet(c, size * 0.87, out(t) * turn / 5, Math.ceil(t * 24), color)
      star(c, 0, 0, size * 0.41, color)
      if (kind === 'combo') {
        for (let i = 0; i < 10; i++) {
          const p = polar(turn * i / 10, size * 0.81)
          glow(c, p.x, p.y, 4, gold, 0.92, r * (1 - t) * 1.27)
        }
        if (t > 0.42) impact(c, r, (t - 0.42) / 0.58)
      } else sparks(c, r * 1.1, t, color, 46, kind === 'milestone')
      break
    }
  }
  c.restore()
}
