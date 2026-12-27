import { arc, clamp, feather, flare, glow, noise, rise, seal, sparks, tau, type Pen } from './ornaments'
import { core, gate, nova, phoenix, twins, wings } from './rites'

export const duration = {
  click: 810,
  double: 1260,
  context: 1380,
  charge: 1600,
  release: 1590,
  middle: 1690,
  circle: 2730,
  arrival: 1650,
  departure: 1510,
  wheel: 1050,
  flick: 790,
  dwell: 2010,
  combo: 1690,
  selection: 800,
  writing: 510,
  save: 1410,
  task: 1120,
  scene: 1690,
  milestone: 2240,
  heading: 930
}
export type Kind = keyof typeof duration
export interface Cast {
  kind: Kind
  spin?: number
  angle?: number
  power?: number
  span?: number
}

const petal = new Path2D('M0 1 Q-21 -12 -13 -30 Q-10 -40 -1 -43 Q16 -42 14 -24 Q13 -11 0 1Z')
const vein = new Path2D('M0 0 Q-3 -22 -1 -40 M0 -5 Q2 -19 11 -29 M-3 -9 Q-10 -18 -12 -30')
function blossom(c: Pen, t: number, cold = false) {
  const p = rise(t * 4)
  const g = c.createLinearGradient(0, 0, 0, -42)
  g.addColorStop(0, '#ffdb7c')
  g.addColorStop(0.34, cold ? '#0f9eaa' : '#ef360d')
  g.addColorStop(0.86, cold ? '#0a243d' : '#721025')
  g.addColorStop(1, cold ? '#80f4ef' : '#fa6143')
  glow(c, 0, 0, 68, cold ? '#0ecbe5' : '#ed420e', 0.65)
  for (let i = 0; i < 10; i++) {
    const u = i < 5 ? p : rise((t - 0.07) * 5) * 0.63
    if (!u) continue
    c.save()
    c.rotate((i * tau) / 5 + p * 0.52 + (i < 5 ? 0 : 0.61))
    c.scale(u, u)
    c.translate(0, -(Math.max(t - 0.47, 0) ** 2) * (60 + noise(i) * 95))
    c.rotate(t ** 4 * (i % 2 ? -1.4 : 1.9))
    c.fillStyle = g
    c.fill(petal)
    c.strokeStyle = '#ffe4a9'
    c.lineWidth = 1
    c.stroke(petal)
    c.strokeStyle = '#ffdea675'
    c.stroke(vein)
    c.restore()
  }
  flare(c, 0, 0, 28 * (1 - t))
  sparks(c, t, 33, 86, false, cold)
}

function fall(c: Pen, t: number) {
  const p = rise(t * 2.6)
  c.save()
  c.scale(1, 0.32)
  seal(c, 126 * p, t * 2, p)
  c.restore()
  for (let i = 0; i < 13; i++) {
    const hit = 0.3 + (i % 6) * 0.075
    const u = clamp(1 + (t - hit) * 3.7)
    if (u <= 0) continue
    const x = (i - 6) * 23
    const y = noise(i + 12) * 72 - 33
    c.save()
    c.translate(x, y)
    c.rotate(0.41 + x * 0.0007)
    c.translate(0, -390 * (1 - u * u))
    c.globalAlpha *= clamp(1 - (t - hit) * 3.9)
    glow(c, 0, -75, 154, '#ff5d0b', 0.96, 0.055)
    feather(c, 0, 0, -1.44, i % 2 ? 85 : 128, i % 3 === 0)
    flare(c, 0, 0, u < 1 ? 11 : 34)
    if (t > hit) sparks(c, (t - hit) * 3.4, 18, 70)
    c.restore()
  }
}

function ash(c: Pen, t: number, wind: number, burnt: boolean) {
  for (let i = 0; i < (burnt ? 21 : 9); i++) {
    const u = clamp((t - noise(i) * 0.24) * 1.32)
    if (u <= 0 || u >= 1) continue
    const phase = u * 5 + i * 1.2
    const x = (noise(i + 98) - 0.5) * 380 + 46 * Math.sin(phase)
    const y = wind * (346 * u - 170) + 24 * Math.sin(phase * 0.6)
    const size = 17 + noise(i + 56) * (burnt ? 60 : 38)
    c.save()
    c.globalAlpha *= Math.sin(u * Math.PI) * 0.9
    feather(c, x, y, phase * 0.45 + i, size, burnt && i % 2 === 0, 0.15 + Math.cos(phase))
    glow(c, x, y, 12, burnt ? '#ff5722' : '#ffc46f')
    c.restore()
  }
  sparks(c, t, 54, 215, false, burnt)
}

function cut(c: Pen, t: number, angle: number) {
  const p = rise(t * 3.4)
  c.rotate(angle)
  c.translate(-80 + p * 80, 0)
  for (let i = -1; i <= 1; i++) {
    c.save()
    c.translate(0, i * 15 * p)
    c.rotate(i * 0.09)
    glow(c, 0, 0, 156, '#ff4009', 1 - t, 0.08)
    c.fillStyle = i ? '#ff963c' : '#fff8c9'
    c.fill(new Path2D('M-164 6 Q-54 -24 113 0 Q-29 -16 -164 6'))
    c.restore()
  }
  feather(c, -39, 0, 0.16, 98)
  flare(c, 51, 0, 21)
  sparks(c, t, 34, 83)
}

// The same local coordinates drive the page and the replay stage.
export function draw(c: Pen, effect: Cast, elapsed: number) {
  const { kind, spin = 1, power = 1, angle = 0, span = 0 } = effect
  const t = clamp(elapsed / duration[kind])
  c.save()
  if (kind !== 'charge') c.globalAlpha *= clamp((1 - t) * 3.5)
  switch (kind) {
    case 'circle':
      c.scale(1.14, 1.14)
      if (spin > 0) phoenix(c, t)
      else gate(c, t)
      break
    case 'context':
      twins(c, t)
      break
    case 'charge':
      core(c, elapsed / 1000, clamp(elapsed / 1100))
      break
    case 'release':
      nova(c, t, power)
      break
    case 'middle':
      fall(c, t)
      break
    case 'arrival':
    case 'scene':
      wings(c, rise(t * 3.4), t * 5, kind === 'scene' && spin < 0)
      sparks(c, t, 85, 235)
      flare(c, 0, 0, 50 * Math.sin(t * Math.PI))
      break
    case 'departure':
      ash(c, t, 1, true)
      break
    case 'wheel':
      ash(c, t, -spin, false)
      break
    case 'heading':
    case 'flick':
      cut(c, t, angle)
      break
    case 'save':
    case 'dwell': {
      const s = rise(t * 3.2)
      c.rotate(-0.3 + Math.sin(t * tau) * 0.18)
      seal(c, 49 * s, -t * 2.7, s, true)
      feather(c, -26, 32, -0.68, 87 * s)
      flare(c, -26, 32, 16 * s)
      sparks(c, t, 28, 86, true, true)
      break
    }
    case 'combo':
    case 'milestone':
      seal(c, 117 * rise(t * 3.2), t * 4, rise(t * 3.6))
      for (let i = 0; i < 8; i++) {
        c.rotate(tau / 8)
        feather(c, 0, 0, t * 3, 155 * rise(t * 3.7), i % 2 === 1)
      }
      blossom(c, t)
      break
    case 'double':
      arc(c, 87 * rise(t * 2.3), 0, tau, '#ffc367', 1.4)
      for (const side of [-1, 1]) {
        c.save()
        c.translate(51 * side * rise(t * 3.6), -19 * side)
        blossom(c, t, side < 0)
        c.restore()
      }
      break
    case 'selection':
      c.fillStyle = '#ffc578'
      c.fillRect(-span / 2, 0, span * rise(t * 2.2), 1)
      flare(c, span * (rise(t * 2.2) - 0.5), 0, 13)
      break
    case 'writing':
      feather(c, 0, -14 * t, -1.1 - t, 24, false, 1.8)
      sparks(c, t, 9, 21)
      break
    case 'task':
    case 'click':
      blossom(c, t, kind === 'task')
      break
  }
  c.restore()
}
