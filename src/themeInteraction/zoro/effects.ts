import type { Point } from '../canvas'
import { arc, clamp, cut, ease, fade, glint, glow, gold, guard, ice, jade, katana, lightning, mint, noise, ramp, red, sparks, steel, tau, violet, white, type Pen } from './blade'
import { asura, charge, dragonStrike, drawSword, onigiri, tornado, worlds } from './techniques'

export const duration = {
  click: 570, double: 790, context: 920, middle: 1590, charge: 1100, release: 1650,
  tornado: 1940, asura: 2030, flick: 700, stroke: 690, dwell: 1470, wheel: 880,
  arrival: 1160, departure: 990, combo: 1040, selection: 720, save: 960, reward: 1040,
  oath: 1050, snow: 1180, purgatory: 1260, enma: 1340, dawn: 1480
}

export type Move = keyof typeof duration
export const chapters: Move[] = ['oath', 'snow', 'purgatory', 'enma', 'dawn']
export type Cast = Point & {
  move: Move
  angle?: number
  power?: number
  radius?: number
  rows?: number[][]
}

function crossing(c: Pen, t: number, leaving: boolean) {
  const step = leaving ? ramp(t, 0.03, 0.65) ** 2 : ease(t * 2)
  for (let i = -1; i <= 1; i++) {
    c.save()
    c.rotate(i * (leaving ? 0.45 * (1 - step) + 0.05 : 0.34 * step))
    c.translate((step - 0.56) * (leaving ? -270 : 396), i * 22)
    if (!leaving) cut(c, -0.058, 190, 8, 8 * (1 - t), steel[i + 1])
    katana(c, i + 1, 1.28, leaving)
    glint(c, leaving ? 0 : 198, leaving ? 0 : -20, 24 * (1 - t), gold)
    c.restore()
  }
  if (leaving) {
    glint(c, -118, 0, 54 * Math.sin(Math.PI * ramp(t, 0.52, 0.96)), gold)
  } else {
    sparks(c, t - 0.18, 30, 232, mint, 0)
  }
}

function crest(c: Pen, t: number, still: boolean) {
  const color = still ? mint : gold
  const d = ease(t * 3)
  glow(c, 0, 0, 97 * d, color, 0.23)
  for (let j = 0; j < 3; j++) {
    const a = j * tau / 3 - t * 1.08
    arc(c, 58 * d, a, 1.8 * d, 1.5, color)
    arc(c, 63 * d, a, 1.37 * d, 0.6, white)
    glint(c, Math.cos(a) * 58 * d, Math.sin(a) * 58 * d, 9 * d, gold)
  }
  guard(c, d * 38, gold)
  if (!still) sparks(c, t, 31, 145, color)
}

function flying(c: Pen, t: number, angle: number, wheel: boolean) {
  c.save()
  c.rotate(angle)
  const d = ease(t)
  for (let i = -1; i <= 1; i++) {
    c.save()
    c.translate((wheel ? 110 : 225) * (d - 0.42) + i * 21, 0)
    cut(c, Math.PI / 2 + i * 0.16, 52 + 113 * d, 45 + 64 * d, 11 * (1 - t), [ice, white, jade][i + 1])
    c.restore()
  }
  sparks(c, t, 24, 186, mint, 0)
  c.restore()
}

function chapter(c: Pen, t: number, move: Move) {
  if (move === 'oath') {
    const p = ease(t * 2.8)
    c.rotate(-0.07)
    c.translate(82 - p * 144, 20)
    katana(c, 0, 1.2)
    glint(c, 195 * p, -17 * p, 35 * fade(t), white)
    cut(c, -0.04, 224 * p, -9, 10 * (1 - p), mint)
    sparks(c, t, 35, 190, gold, 0)
  } else if (move === 'snow') {
    drawSword(c, t)
    for (let i = 0; i < 47; i++) {
      const a = tau * noise(i) + t
      const r = 175 * noise(i + 70) * ease(t * 2)
      glint(c, Math.cos(a) * r, Math.sin(a) * r + 80 * t - 54, 2 + noise(i + 45) * 6, ice)
    }
  } else if (move === 'purgatory') {
    onigiri(c, t, true)
    for (let i = 0; i < 3; i++) {
      arc(c, (81 + i * 12) * ease(t * 4), t * tau + i * 2, 2.15, 4, red)
    }
  } else if (move === 'enma') {
    glow(c, 0, 0, 183, violet, 0.44)
    c.rotate(-0.38)
    c.translate(-62, 11)
    katana(c, 2, 1.35)
    for (let i = 0; i < 13; i++) {
      c.save()
      c.translate(i * 15, -i)
      const f = (t * 2.3 + noise(i)) % 1
      cut(c, -1.1, 83 * f, Math.sin(i + t * 16) * 21, (1 - f) * 26, mint)
      c.restore()
    }
    lightning(c, -0.12, 249, t, violet)
  } else {
    const d = ease(t * 1.7)
    glow(c, 0, 0, 128 * d, gold, 0.75)
    arc(c, 48 * d, Math.PI, Math.PI, 5, gold)
    for (let i = 0; i < 7; i++) {
      c.save()
      c.translate(28 * Math.sin(i + t * 5), i * 8)
      cut(c, 0, (212 - 12 * i) * d, -14, 5 - i * 0.53, i % 2 ? gold : mint)
      c.restore()
    }
    sparks(c, t, 41, 217, gold, 0)
  }
}

export function render(c: Pen, cast: Cast, ms: number, scale: number) {
  const { move, angle = 0, power = 1 } = cast
  const t = clamp(ms / duration[move])
  c.save()
  if (move === 'selection') {
    c.globalAlpha *= fade(t)
    for (const [x, y, w, h] of cast.rows ?? []) {
      const reach = ease(t * 2.5) * w
      c.fillStyle = gold
      c.fillRect(x, y + h - 2, reach, 1)
      glint(c, x + reach, y + h - 2, 9, mint)
    }
  } else {
    c.translate(cast.x, cast.y)
    c.scale(scale, scale)
    if (move !== 'charge') c.globalAlpha *= fade(t, 0.72)
    switch (move) {
      case 'click': case 'combo': onigiri(c, t, move === 'combo'); break
      case 'double': case 'context': drawSword(c, t, move === 'double'); break
      case 'middle': worlds(c, t); break
      case 'charge': charge(c, ms / 1000, t); break
      case 'release': dragonStrike(c, t, power); break
      case 'tornado': tornado(c, t); break
      case 'asura': asura(c, t); break
      case 'flick': case 'wheel': flying(c, t, angle, move === 'wheel'); break
      case 'stroke':
        cut(c, angle, (cast.radius ?? 185) * ease(t * 4), -19, (1 - t) * 13, mint)
        sparks(c, t, 30, 168, gold, angle)
        break
      case 'dwell': case 'reward': crest(c, t, move === 'dwell'); break
      case 'save':
        c.translate(-72, 0)
        katana(c, 0, 0.94, true)
        glint(c, 149 * ease(t * 1.6), -12 * ease(t * 1.6), 20, gold)
        break
      case 'arrival': case 'departure': crossing(c, t, move === 'departure'); break
      default: chapter(c, t, move)
    }
  }
  c.restore()
}
