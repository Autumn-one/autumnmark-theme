import { clamp, crystal, dial, fade, flake, frost, glow, gold, line, out, plume, ring, rose, scatter, seed, smooth, star, turn, white, type Pen } from './ice'
import type { Point } from '../canvas'

export const duration = {
  click: 780, double: 1560, context: 1240, charge: 1150, release: 1420, middle: 2360,
  icebreak: 2240, seal: 2450, flick: 920, wheel: 970, arrival: 1600, departure: 1520,
  dwell: 1860, combo: 1630, selection: 880, save: 1040, reward: 1400
}

export type Spell = keyof typeof duration
export interface Cast extends Point {
  kind: Spell
  angle?: number
  radius?: number
  power?: number
  from?: Point
  rows?: number[][]
}

export const chapterSpells: Spell[] = ['middle', 'flick', 'icebreak', 'seal', 'double']

function rift(p: Pen, t: number, r: number, angle: number, count: number) {
  const wave = out(t * 2)
  for (let i = 0; i < count; i++) {
    p.save()
    p.rotate(angle + turn * (i + seed(i) * 0.54) / count)
    const reach = r * (0.95 + seed(i + 4) * 0.67)
    let x = 0
    let y = 0
    for (let j = 1; j <= 9 * wave; j++) {
      const u = j / 9
      const next = reach * u
      const dy = (seed(i * 24 + j) - 0.5) * reach * 0.18
      line(p, '#7bc0ff55', (1.1 - u) * 7, x, y, next, dy)
      line(p, '#d5faffdc', (1.17 - u) * 2, x, y, next, dy)
      if (j % 3 === 1) line(p, '#b2e7ffab', 0.87, next, dy, next + r * 0.14, dy * 3, next + r * 0.32, dy * 4)
      x = next
      y = dy
    }
    p.restore()
  }
}

function icebreak(p: Pen, t: number, r: number, angle: number, full: boolean) {
  const burst = clamp((t - 0.34) / 0.66)
  const sweep = out(t * 3)
  const s = r * (0.64 + sweep * 0.36)
  glow(p, 0, 0, r * 1.9, '#1969ea', 0.62)
  ring(p, s, '#6adfff88', 7, angle, sweep * turn)
  ring(p, s, white, 2, angle, sweep * turn)
  const head = angle + sweep * turn
  star(p, s * Math.cos(head), s * Math.sin(head), 26)
  p.save()
  p.globalAlpha *= fade(t, 0.46)
  p.rotate(angle + sweep * 0.55)
  for (let i = 0; i < 24; i++) {
    const h = r * (i % 3 === 0 ? 0.59 : 0.19 + seed(i) * 0.2) * out((t - i / 96) * 7)
    p.rotate(turn / 24)
    crystal(p, 0, -s - h * 0.42, 0.18 * h, h, 0.29 + burst * 0.6, t * 8 + i)
  }
  p.restore()
  flake(p, r * 0.78, t * 3, angle + sweep * 0.8)
  if (burst > 0) {
    rift(p, burst, r * 1.6, angle, full ? 14 : 9)
    ring(p, r * 2.7 * out(burst), '#dcfaffad', 4 * (1 - burst))
    scatter(p, burst, r * 2.45, full ? 138 : 78)
    glow(p, 0, 0, r * 1.24, white, fade(burst, 0) * 0.9)
    star(p, 0, 0, r * (1 - burst))
  }
}

function seal(p: Pen, t: number, r: number, angle: number) {
  const close = smooth((t - 0.29) * 2.35)
  const spin = angle - out(t) * turn * 0.72
  const orbit = r * (1.32 - close * 1.07)
  glow(p, 0, 0, r * 1.9, '#4d216c', 0.9)
  p.save()
  p.globalAlpha *= out(t * 6)
  dial(p, r * (1.47 - 0.38 * close), spin, 7, gold)
  dial(p, r * (1.08 - 0.24 * close), -spin * 0.52, 14, rose)
  ring(p, orbit, gold + 'a6', 1.3, angle, -out(t * 4) * turn)
  p.rotate(spin)
  const sector = turn / 7
  for (let i = 0; i < 7; i++) {
    p.rotate(sector)
    const x = orbit * Math.cos(sector * 3)
    const y = orbit * Math.sin(sector * 3)
    line(p, '#ffbf876f', 1.1, orbit, 0, x, y)
    p.save()
    p.translate(orbit, 0)
    const lens = (0.138 - close * 0.08) * r
    ring(p, lens, gold, 1.6)
    ring(p, lens * 1.36, rose + 'ae')
    glow(p, 0, 0, lens * 2.4, rose, 0.75)
    crystal(p, 0, 0, lens * 0.34, lens * 0.9, -spin - sector * (i + 1), i - 6 * t, gold)
    star(p, 0, 0, lens * 0.83, gold)
    p.restore()
  }
  p.restore()
  for (let i = 0; i < 38; i++) {
    const a = i * 2.4 + spin
    const d = r * ((1 + seed(i) - t * 1.6) % 1 + 0.78) * (1 - close)
    star(p, d * Math.cos(a), d * Math.sin(a), (1 - close) * (2 + seed(i) * 5), gold)
  }
  crystal(p, 0, 0, r * (0.11 + close * 0.33), r * (0.28 + close * 0.57), 0, t * 8, '#e6a5ff')
  star(p, 0, 0, r * (0.08 + 0.42 * close), rose)
  if (close > 0.6) ring(p, r * (1 - close) * 2, white, 1.6)
}

function phoenix(p: Pen, t: number, r: number, crest: HTMLImageElement) {
  const reveal = out(t * 2.5)
  const edge = r * reveal
  glow(p, 0, 0, r, '#3d91fd', 0.75)
  p.save()
  p.scale(1, 0.26)
  dial(p, r * (0.48 + reveal * 0.45), t * 1.5, 12, frost)
  p.restore()
  for (const side of [-1, 1]) {
    p.save()
    p.scale(side, 1)
    for (let i = 0; i < 13; i++) {
      const a = i / 13
      const d = r * out((t - 0.04 * a) * 2.45)
      const x = d * (0.84 + 0.28 * Math.sin(a * Math.PI))
      const y = -d * (0.84 - a * 1.25 + Math.sin(t * 6 + i * 0.36) * 0.09)
      p.beginPath()
      p.moveTo(0, 0)
      p.quadraticCurveTo(d * 0.48, y * 0.1, x, y)
      p.strokeStyle = i % 4 ? '#99e5ff62' : '#fff2cbaa'
      p.lineWidth = 0.8 + seed(i) * 1.6
      p.stroke()
      plume(p, x, y, d * (0.32 - a * 0.2), Math.atan2(y * 2, x), t * 3 + i)
      star(p, x, y, 4 + 6 * Math.sin(a * Math.PI), i % 4 ? frost : gold)
    }
    p.restore()
  }
  if (crest.naturalWidth) {
    p.save()
    p.beginPath()
    p.rect(-edge, -r, edge * 2, r * 2)
    p.clip()
    p.drawImage(crest, -r, -r * 0.46, 2 * r, r)
    p.restore()
  }
  star(p, 0, -r * 0.035, r * (0.13 + Math.sin(12 * t) * 0.04), rose)
  scatter(p, (t - 0.33) * 1.5, r * 1.16, 58, gold)
}

function sisters(p: Pen, t: number, r: number) {
  const phase = t * turn
  for (const side of [-1, 1]) {
    const tone = side > 0 ? gold : rose
    const point = (u: number) => {
      const a = phase - u * 3.6
      const d = side * r * (1 - smooth((t - 0.56) * 2.6))
      return [Math.sin(a) * d, Math.sin(a * 2) * d * 0.38 - u * 16]
    }
    for (let i = 18; i > 0; i--) {
      line(p, tone, 2.5 * (1 - i / 19), ...point(i / 18), ...point((i - 1) / 18))
    }
    const [x, y] = point(0)
    glow(p, x, y, 40, tone, 0.8)
    star(p, x, y, 18, tone)
  }
  scatter(p, clamp((t - 0.6) * 2.5), r, 24, gold)
}

function step(p: Pen, t: number, x: number, y: number, r: number) {
  const d = Math.hypot(x, y)
  p.rotate(Math.atan2(y, x))
  for (let i = 0; i < 7; i++) {
    const f = out(1.95 * t - i * 0.038)
    const h = (i - 3) * r * 0.35
    p.beginPath()
    p.moveTo(d, 0)
    p.bezierCurveTo(d * (1 - 0.25 * f), h * f, d * (1 - 0.72 * f), -h * f, d * (1 - f), 0)
    p.strokeStyle = i % 2 ? '#ffb6e7c9' : '#b7f3ffba'
    p.lineWidth = i === 3 ? 2.5 : 0.9
    p.stroke()
  }
  for (let i = 0; i < 4; i++) {
    p.save()
    p.translate(d * (1 - i / 3), 0)
    p.scale(0.33, 1)
    const size = r * out(3 * t - i * 0.27) * (i === 3 ? 1 : 0.64)
    ring(p, size, '#f2acfe', 3)
    ring(p, size * 1.26, frost, 1)
    glow(p, 0, 0, size, rose)
    p.restore()
  }
  star(p, d * (1 - out(t * 1.88)), 0, r * 0.48, rose)
}

function boundary(p: Pen, t: number, w: number, h: number, arrival: boolean) {
  const progress = arrival ? out(t) : 1 - smooth(t)
  const count = Math.min(40, Math.ceil(h / 22))
  for (const side of [-1, 1]) {
    p.save()
    p.scale(side, 1)
    for (let i = 0; i < count; i++) {
      const f = i / count
      const span = Math.min(w * 0.56, 520)
      const y = h * (f - 0.5)
      const x = w / 2 - span * (0.17 + 0.68 * progress + 0.16 * Math.sin(6 * f + t * 6)) * (1 - f * 0.45)
      const color = arrival ? '#8ee7ff' : '#f3b7d0'
      p.beginPath()
      p.moveTo(w / 2, y)
      p.bezierCurveTo(w / 2 - 36, y - 24, x + 40, y + 45, x, y + 30)
      p.strokeStyle = color + (i % 3 ? '49' : '97')
      p.lineWidth = 0.65 + seed(i) * 1.2
      p.stroke()
      if (arrival) plume(p, x, y + 30, 20 + seed(i) * 64, 2.7 + f, t * 7 + i)
      else crystal(p, x, y + 30, 3 + 4 * seed(i), 10 + 15 * seed(i), f + t * 3, i + t * 5, color)
      star(p, x, y + 30, 3 + seed(i) * 7, color)
    }
    p.restore()
  }
}

export function paint(p: Pen, spell: Cast, t: number, full: boolean, crest: HTMLImageElement, w: number, h: number) {
  const { kind, x, y, angle = 0, power = 1, radius = 80 } = spell
  const scale = full ? 1 : 0.77
  const r = scale * Math.min(Math.min(w, h) * 0.31, Math.max(95, radius * 1.3))
  const screen = Math.min(w * 0.43, h * 0.5, 420) * scale
  p.save()
  p.translate(x, y)
  p.globalAlpha *= (full ? 1 : 0.83) * (kind === 'charge' ? 1 : fade(t, 0.71))
  switch (kind) {
    case 'icebreak':
      icebreak(p, t, r, angle, full)
      break
    case 'seal':
      seal(p, t, r, angle)
      break
    case 'middle':
      phoenix(p, t, screen, crest)
      break
    case 'click':
      flake(p, 51 * scale, t * 2.7, t * 0.57)
      glow(p, 0, 0, 70 * scale, '#66bdff', 0.58)
      scatter(p, t, 74 * scale, 18)
      star(p, 0, 0, 22 * (1 - t))
      break
    case 'double':
      sisters(p, t, r)
      break
    case 'context': {
      const size = 80 * out(t * 5) * scale
      glow(p, 0, 0, size * 1.4, '#de285e', 0.65)
      dial(p, size, -out(t) * 0.78, 7, gold)
      for (let i = -1; i <= 1; i++) {
        crystal(p, i * size * 0.31, -8, size * 0.11, size * (i ? 0.34 : 0.69), i * 0.57, i + t * 8, rose)
      }
      scatter(p, t, size * 1.6, 24, rose)
      break
    }
    case 'charge': {
      const s = r * (0.3 + power)
      const a = t * turn
      glow(p, 0, 0, 1.6 * s, '#418fff', 0.75)
      ring(p, s, '#80d5ff88', 2)
      ring(p, s, white, 3, -Math.PI / 2, turn * power)
      for (let i = 0; i < 12; i++) {
        const k = a + i * turn / 12
        const d = s * (1.26 - ((t + i / 7) % 1) * 0.8)
        crystal(p, d * Math.cos(k), d * Math.sin(k), 4 + 3 * power, 13 + 18 * power, k + 2.05, k)
      }
      crystal(p, 0, 0, s * 0.24, s * 0.62, 0, a)
      star(p, 0, 0, (power === 1 ? 34 : 16) + 7 * Math.sin(a * 3), power === 1 ? gold : frost)
      break
    }
    case 'release': {
      const s = scale * (86 + screen * power)
      rift(p, t, s * 0.88, angle, 12)
      ring(p, s * out(t * 1.4), white + 'ad', 4 * (1 - t))
      scatter(p, t, s * 1.37, full ? 98 : 58)
      glow(p, 0, 0, s, '#479dff', 1 - t)
      star(p, 0, 0, s * 0.94 * (1 - t) ** 2)
      break
    }
    case 'wheel':
      for (let i = 0; i < 32; i++) {
        const k = i % 2 ? -1 : 1
        const xx = k * (w / 2 - seed(i) * Math.min(w / 4, 190) - 22 * Math.sin(t * 5 + i))
        const yy = ((seed(i + 50) + t * 0.57 * power + 1) % 1 - 0.5) * (h + 100)
        plume(p, xx, yy, (20 + seed(i + 8) * 39) * scale, power * 1.42 + Math.sin(i + t * 3) * 0.55, i + t * 6)
        line(p, '#86c7ff75', 1, xx, yy, xx + Math.cos(i) * 13, yy - power * 74)
      }
      break
    case 'flick':
      step(p, t, (spell.from?.x ?? x - r * 2) - x, (spell.from?.y ?? y) - y, r * 0.84)
      break
    case 'arrival':
    case 'departure':
      p.globalAlpha *= out(5 * t)
      boundary(p, t, w, h, kind === 'arrival')
      break
    case 'dwell':
      p.globalAlpha *= out(3 * t)
      flake(p, 38, t, t * 1.3)
      crystal(p, 0, 0, 12, 26, 0, t * turn)
      break
    case 'combo':
      for (let i = 0; i < 7; i++) {
        const a = i * turn / 7 + 2.2 * out(t)
        const reach = r * (0.7 + power) * (1 - smooth((t - 0.18) * 1.92))
        crystal(p, reach * Math.cos(a), reach * Math.sin(a), r * 0.074, r * 0.48, a + 1.78, a, i % 2 ? rose : frost)
      }
      scatter(p, (t - 0.44) * 1.8, 2 * r, 56, gold)
      break
    case 'selection':
    case 'save':
      for (const [left, top, width, height] of spell.rows ?? [[0, 0, w, 0]]) {
        const d = width * out(t * 1.75)
        const tone = kind === 'save' ? gold : frost
        line(p, tone, 1.3, left, top + height, left + d, top + height)
        star(p, left + d, top + height, kind === 'save' ? 24 : 7, tone)
      }
      break
    case 'reward':
      flake(p, r * 0.7, t * 2, out(t))
      scatter(p, t, r * 1.3, 38, gold)
      break
  }
  p.restore()
}
