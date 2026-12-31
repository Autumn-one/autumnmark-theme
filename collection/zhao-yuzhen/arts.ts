import { clamp, ease, noise, tau, type Pen, type Rect } from './api'
import { blossom, deep, disc, flare, gold, gradient, halo, ivory, jade, lilac, path, petal, ring, rose, scatter, star, stroke } from './brush'
import { lion } from './lion'
import { gate, guardian, ridges } from './mountain'
import { bough, peach, snow, thaw, tree } from './spring'
import { charge, current, formation, heaven, seal, sword, taiji } from './sword'
import type { Action, Cast } from './techniques'

export function underline(c: Pen, rows: Rect[], t: number) {
  const u = ease(1.5 * t)
  for (const [x, y, w, h] of rows) {
    const right = x + w * u
    const bottom = y + h + 1
    c.beginPath()
    c.moveTo(x, bottom)
    c.quadraticCurveTo((x + right) / 2, bottom + 4, right, bottom)
    stroke(c, gradient(c, x, y, right + 1, y, jade, gold, rose), 1.65)
    blossom(c, right, bottom, 6 * u, 2 * t)
  }
}

function cut(c: Pen, u: number, tone: string, tilt: number) {
  c.save()
  c.rotate(tilt)
  c.scale(u, 1)
  path(c, 'M-130 16Q-38-24 126 9Q-32-7-130 16', gradient(c, -130, 0, 126, 0, tone + '00', tone, ivory, tone + '00'))
  c.beginPath()
  c.moveTo(-102, 13)
  c.quadraticCurveTo(-24, -13, 107, 6)
  flare(c, tone, 1.4)
  star(c, 182 * u - 90, 3, 11, tone)
  c.restore()
}

function rain(c: Pen, t: number, count: number) {
  c.save()
  c.rotate(-.41)
  for (let i = 0; i < count; i++) {
    const u = (t * 1.48 + noise(i)) % 1
    const x = (noise(i + 21) - .5) * 188
    const y = u * 202 - 104
    const k = Math.sin(u * Math.PI)
    c.beginPath()
    c.moveTo(x, y - 49 * k)
    c.lineTo(x, y)
    stroke(c, gradient(c, x, y - 49, x, y, '#1a8a7700', jade), .66)
    sword(c, x, y, (.27 + noise(i + 3) * .59) * k, Math.PI, i % 5 ? 'jade' : 'sun')
  }
  c.restore()
}

function moon(c: Pen, t: number) {
  const open = ease(t * 3.1)
  halo(c, 0, -23, 96 * open, '#9286eb')
  disc(c, 0, -23, 47 * open, gradient(c, 0, -69, 0, 24, '#fffdf5', '#ffdb97'))
  c.save()
  c.translate(0, 44)
  c.scale(open, .185 * open)
  for (let i = 0; i < 5; i++) ring(c, 107 * ((t + i / 5) % 1), i % 2 ? jade : lilac, 2)
  c.restore()
}

export function draw(c: Pen, kind: Action, t: number, cast: Cast) {
  const u = ease(t * 3.8)
  const phase = t * tau
  const angle = cast.angle ?? 0
  switch (kind) {
    case 'clockwise':
      formation(c, t, angle)
      break
    case 'counterclockwise':
      thaw(c, t, angle)
      break
    case 'middle':
      lion(c, t)
      break
    case 'charge':
      charge(c, t)
      break
    case 'release': {
      const power = cast.power ?? .5
      const count = 2 + Math.floor(power * 5)
      halo(c, 0, 0, 89 * u, jade)
      for (let i = -count; i <= count; i++) {
        c.save()
        c.rotate(i * .197)
        sword(c, 0, 28 - 105 * ease((t - .026 * Math.abs(i)) * 2), (1 - Math.abs(i) * .097) * u, 0, 'jade', i)
        c.restore()
      }
      cut(c, u, jade, -.24)
      scatter(c, t, 26, 126, false, jade)
      break
    }
    case 'ascend':
      heaven(c, t)
      break
    case 'click':
      cut(c, u, rose, 1.13 - u * 1.59)
      blossom(c, 0, 0, 35 * u, t)
      scatter(c, t, 17, 106, true)
      break
    case 'context':
      halo(c, 0, 0, u * 113, '#55dcca')
      seal(c, u * 81, t * 1.9)
      taiji(c, u * 35, -t * 4)
      current(c, -phase, 93 * u, gold, 2.86)
      break
    case 'arrival':
    case 'departure':
      gate(c, t, kind === 'arrival')
      break
    case 'heading':
      cut(c, u, jade, 0)
      sword(c, 152 * ease(2 * t) - 100, 0, 1.44 * u, Math.PI / 2, 'wood', .67)
      break
    case 'quote':
      moon(c, t)
      c.translate(4, 32)
      bough(c, t)
      break
    case 'double':
      sword(c, 0, 2, 1.36 * u, u * .85)
      sword(c, 0, 2, 1.36 * u, -u * .85, 'wood', t)
      star(c, 0, 0, 19 * u)
      scatter(c, t, 24, 110)
      break
    case 'combo':
      for (const i of [-1, 0, 1]) {
        const d = ease((t - .095 * (i + 1)) * 3)
        sword(c, i * 43 * d, 61 - 74 * d, 1.31 * d, i * .27, i === 0 ? 'sun' : 'jade', phase)
        star(c, i * 63 * d, 61 - 151 * d, 11 * d)
      }
      break
    case 'cascade':
      for (let i = 0; i < 5; i++) {
        const a = i * tau / 5 + phase
        current(c, a, 104 * u, [jade, rose, gold, lilac, '#297ebd'][i], -3.8)
        blossom(c, Math.cos(a) * 104 * u, Math.sin(a) * 104 * u, 13 * u, a)
      }
      taiji(c, 26 * u, phase)
      break
    case 'flick':
      cut(c, ease(1.9 * t), jade, angle)
      c.rotate(angle)
      sword(c, 185 * ease(t * 2) - 94, 0, .76, Math.PI / 2)
      break
    case 'stroke':
      c.rotate(angle)
      bough(c, t)
      break
    case 'wheel':
      c.rotate(angle)
      for (let i = -1; i <= 1; i++) {
        sword(c, i * 27, -89 + 157 * ease(t) - Math.abs(i) * 27, .91 * u, Math.PI + i * .16, 'jade', i)
        petal(c, 34 * i + 9 * Math.sin(phase), 118 * t - 54, 12, phase + i)
      }
      break
    case 'dwell':
      c.translate(3, -42)
      bough(c, t)
      peach(c, 0, 27 + ease((t - .53) * 4) * 62, ease((t - .16) * 3.5) * 1.52)
      break
    case 'selection':
      underline(c, [[-84, -38, 166, 25], [-84, -4, 133, 25], [-84, 30, 100, 25]], t)
      break
    case 'all':
      ridges(c, u, u)
      for (const side of [-1, 1]) {
        c.save()
        c.scale(side, 1)
        c.translate(106 * u, 0)
        path(c, 'M-5-80H5V80H-5Z', deep, gold, 1.7)
        for (const y of [-68, 68]) {
          c.beginPath()
          c.moveTo(0, y)
          c.lineTo(-106 * u, y)
          stroke(c, jade, 1.6)
          blossom(c, 0, y, 12, y)
        }
        c.restore()
      }
      break
    case 'input':
      blossom(c, 13 + 42 * t, 7 - 56 * t, 34 * u, t)
      star(c, 11 - 35 * t, 7 - 44 * t, 13)
      break
    case 'task':
      seal(c, 76 * u, .6 * (1 - u))
      c.scale(u, u)
      path(c, 'M-33-3L-9 23Q17-18 43-33', null, jade, 9)
      star(c, 43, -33, 17)
      break
    case 'save':
      c.rotate(-.16)
      c.scale(u, u)
      c.fillStyle = '#ab233c'
      c.fillRect(-47, -47, 94, 94)
      c.strokeStyle = ivory
      c.lineWidth = 2.6
      c.strokeRect(-42, -42, 84, 84)
      c.fillStyle = ivory
      c.font = 'bold 35px KaiTi, serif'
      c.textAlign = 'center'
      c.fillText('青城', 0, -4)
      c.fillText('山印', 0, 32)
      scatter(c, t, 21, 115, true)
      break
    case 'milestone':
      ridges(c, u, 1)
      rain(c, t, 29)
      break
    case 'focus':
      current(c, phase, 84 * u, jade, -4)
      current(c, phase + Math.PI, 84 * u, rose, -4)
      taiji(c, 52 * u, phase)
      break
    case 'move':
      for (let i = 0; i < 15; i++) {
        const v = (t + i / 15) % 1
        petal(c, v * 180 - 90, Math.sin(v * tau) * 41, (1 - v) * 17, v * 11)
      }
      cut(c, u, jade, -.24)
      break
    case 'spring':
      for (let i = 0; i < 7; i++) {
        const a = t * 2 + tau * i / 7
        blossom(c, Math.cos(a) * 72 * u, Math.sin(a) * 72 * u, 18 * u, a)
      }
      blossom(c, 0, 0, 48 * u, -t)
      scatter(c, t, 33, 127, true)
      break
    case 'court':
      snow(c, 0, 0, 83 * u, -t)
      sword(c, -50 + 64 * u, 0, 1.54 * u, u * 1.2, 'wood')
      cut(c, u, '#339cca', -.39)
      scatter(c, t, 31, 118, false, '#4a9fbc')
      break
    case 'leisure':
      ridges(c, u, 1)
      for (let i = 0; i < 3; i++) {
        peach(c, (i - 1) * 57, 15 * Math.sin(phase + i) - 22, 1.04 * ease((t - .09 * i) * 5))
      }
      break
    case 'violet':
      halo(c, 0, 0, 95 * u, lilac)
      sword(c, 0, -7, 1.33 * u, -.25, 'jade', t * 2)
      for (let i = 0; i < 21; i++) {
        const d = (t + noise(i)) % 1
        snow(c, 195 * noise(i + 23) - 97, d * 192 - 96, 11 * Math.sin(d * Math.PI), d * 2.5)
      }
      current(c, -phase, 91 * u, lilac)
      break
    case 'fire':
      halo(c, 0, -18, u * 118, '#fc782a')
      tree(c, t)
      scatter(c, t, 46, 121)
      break
    case 'guard':
      guardian(c, t)
      break
    case 'spirit':
      halo(c, 0, 0, 120 * u, '#ea6e17')
      for (let i = 0; i < 9; i++) {
        const a = i * tau / 9 + t * 2
        ring(c, (29 + i * 11) * u, i % 2 ? gold : ivory, 2, a, 1.65)
      }
      sword(c, 0, -7, 1.7 * u, -t + .97, 'sun', t)
      cut(c, u, gold, Math.PI * .65)
      scatter(c, t, 50, 120)
      break
    case 'vow':
      moon(c, t)
      for (let i = 0; i < 67; i++) {
        const k = i / 66
        const x = 195 * k - 97
        const y = 31 * Math.sin(k * 7 - phase) + 14
        const r = 8 * clamp((t * 2.16 - k) * 8)
        if (i % 6) petal(c, x, y + 25 * noise(i), r, k * 21 + t)
        else blossom(c, x, y, r * 1.57, phase)
      }
      break
    default: {
      const neverCast: never = kind
      return neverCast
    }
  }
}
