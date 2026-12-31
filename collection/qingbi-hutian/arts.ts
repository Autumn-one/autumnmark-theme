import { ease, noise, tau, type Pen, type Rect } from './api'
import { aqua, arc, at, blue, glint, glow, gold, gradient, lily, night, orb, petal, red, ripples, seal, shape, silk, sparks, streamer, stroke } from './silk'
import { heaven, palace, unbind, vessel } from './realms'
import { eye, flame, halo, kindle, lights, pierce } from './spirit'
import type { Action, Cast } from './techniques'

function lantern(c: Pen, x: number, y: number, scale: number) {
  at(c, x, y, scale, .12 * Math.sin(x), () => {
    glow(c, 0, 0, 34, gold)
    shape(c, 'M-13-16Q0-22 13-16L9 14Q0 18-9 14Z',
      gradient(c, 0, -16, 0, 15, red, '#ff6138', '#ffe48a'), '#bf5129', 1.4)
    shape(c, 'M-9 14H9M-4-18V14M4-18V14M0 14V24', undefined, gold, 1)
    glint(c, 0, 5, 10)
  })
}

function boat(c: Pen, t: number) {
  shape(c, 'M-78-6Q-63 3-31 1L58 1Q72 0 84-13L68 12L-55 14Z', night, gold, 1.8)
  shape(c, 'M-67 3Q-8 9 76 2M-47-2V-27M-45-24Q0-12 50-23V-5', undefined, '#b65437', 1.5)
  at(c, -6, -7, .89, 0, () => palace(c, t))
  for (const x of [-49, 49]) lantern(c, x, -15, .34)
  ripples(c, .1 + t * .77, 134, 15)
}

function bead(c: Pen, t: number, y = 0) {
  at(c, 0, y, 1, 0, () => {
    const glass = gradient(c, -15, 0, 12, 20, '#e8ffff', '#1989ab', '#affafb')
    shape(c, 'M0-31C2-13 19-4 19 6A19 19 0 0 1-19 6C-19-5-4-15 0-31', glass, blue, 1.3)
    glint(c, -7, 2, 7 + 3 * Math.cos(t * 23))
    orb(c, 7, 13, 3, silk)
  })
}

function threads(c: Pen, t: number, color: string) {
  const progress = ease(t * 1.4)
  for (let j = 0; j < 3; j++) {
    c.beginPath()
    let x = 0
    let y = 0
    for (let i = 0; i <= 40; i++) {
      const u = progress * i / 40
      x = u * 200 - 100
      y = Math.sin(u * 8 + t * 4 + .32 * j) * (j + 3) * 3
      c.lineTo(x, y)
      if (j === 0 && i % 5 === 0) petal(c, x, y - 21 * t, 7, i + t * 2)
    }
    stroke(c, j === 0 ? color : j === 1 ? gold : silk, 3.2 - j)
    if (!j) glow(c, x, y, 13, gold)
  }
}

export function underline(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, w, h] of rows) {
    if (w < 1 || h < 1) continue
    const tip = x + ease(t * 1.8) * w
    const base = y + h + 1
    c.beginPath()
    c.moveTo(x, base)
    c.quadraticCurveTo((x + tip) / 2, base + 3, tip, base)
    stroke(c, gradient(c, x, base, tip, base, red, '#ce8f48', blue), 1.45)
    for (let i = x + 18; i < tip; i += 36) orb(c, i, base + 1, 1.91, gold)
    petal(c, tip, base - 2, 7, -.5)
  }
}

export function draw(c: Pen, action: Action, t: number, cast: Cast) {
  const angle = cast.angle ?? 0
  const rise = ease(3.6 * t)
  switch (action) {
    case 'clockwise':
      heaven(c, t, angle)
      break
    case 'counterclockwise':
      unbind(c, t, angle)
      break
    case 'click':
      arc(c, 68 * rise, '#de9266', 2 - 1.6 * t, 2.9 * t, 4.8)
      lily(c, 0, 0, 66 * rise, rise, t * .76)
      sparks(c, t, 105, 28, red, 1, true)
      break
    case 'context':
      glow(c, 0, 0, 95, '#329ba9')
      seal(c, 62 * rise, -2.2 * t, 15, aqua)
      eye(c, rise * ease((1 - t) * 5), t)
      lights(c, t, 3, 103 - 103 * ease((t - .1) * 1.68))
      break
    case 'middle':
      halo(c, t, true)
      break
    case 'charge':
      kindle(c, t)
      break
    case 'release':
      pierce(c, t)
      break
    case 'arrival':
      glow(c, 0, -5, 122 * rise, '#65dbf6')
      seal(c, 77 * rise, t, 16)
      at(c, 0, 48 - 26 * rise, 1.66 * rise, 0, () => palace(c, t))
      ripples(c, t, 128, 38)
      sparks(c, t, 140, 62)
      break
    case 'departure':
      glow(c, 0, 0, 98, '#317e91')
      at(c, t * 80 - 42, 26 - t * 48, 1.05 - .8 * t, 0, () => boat(c, t))
      at(c, 0, 49 - t * 20, 1.2, -.12, () => threads(c, t, red))
      break
    case 'double':
    case 'combo':
      seal(c, 84 * rise, t * 3, 12)
      lights(c, t, action === 'combo' ? 3 : 2, rise * 65)
      if (action === 'combo') eye(c, rise, t)
      else ripples(c, t, 107, 5)
      break
    case 'cascade':
      for (let i = 0; i < 5; i++) {
        const a = i * tau / 5 - 1.57 + .6 * t
        lily(c, Math.cos(a) * 73, Math.sin(a) * 73, 44, ease((t - i * .06) * 3.4), a)
      }
      sparks(c, t, 148, 83, gold, -1, true)
      break
    case 'move':
      threads(c, t, red)
      break
    case 'flick':
    case 'stroke':
      c.rotate(angle)
      if (action === 'flick') {
        threads(c, t, blue)
        shape(c, 'M-115 9Q-11-18 110-6Q22-7-115 9', gradient(c, -111, 0, 98, 0, '#fff0', aqua, blue))
      } else {
        c.scale(1, rise)
        shape(c, 'M-100 0Q0-36 100 0Q0 36-100 0', gradient(c, 0, -15, 0, 15, aqua, night, red))
        shape(c, 'M-100 0H100', undefined, gold, 1.8)
        glint(c, 0, 0, 35)
      }
      break
    case 'wheel':
      c.rotate(angle)
      for (let i = 0; i < 3; i++) {
        at(c, 0, (t - .5) * 138 - i * 17, .9, 0, () => {
          shape(c, 'M-85 0Q-69-30-18-3T83-3Q48 28-8 6T-85 0', i === 1 ? '#b7f2f6' : '#187e9b', gold, 1)
        })
      }
      break
    case 'dwell':
      if (t < .52) bead(c, t, -83 + Math.pow(t / .52, 2) * 83)
      else {
        ripples(c, (t - .52) * 2, 110, 16)
        lily(c, 0, 2, 47, ease((t - .52) * 3.6))
      }
      break
    case 'selection':
      underline(c, [[-84, -31, 168, 12], [-84, -5, 134, 12], [-84, 21, 99, 12]], t)
      break
    case 'all':
      for (let i = 0; i < 5; i++) streamer(c, i * tau / 5 - t * 5, 116 * (1 - t), i % 2 ? blue : red, -1)
      at(c, 0, 0, 1.7 * rise, 0, () => vessel(c, t, aqua))
      break
    case 'input':
      petal(c, 27 * rise, -48 * rise, 24 * rise, -t * 3)
      glint(c, 0, 0, 24 * rise, gold)
      break
    case 'task':
      lantern(c, 0, 40 - 88 * t, 2 * rise)
      sparks(c, t, 78, 17)
      break
    case 'save':
      at(c, 0, 13 * rise, 2.14, .1, () => vessel(c, t, gold))
      at(c, 0, -84 + rise * 60, 1 - rise * .78, 0, () => flame(c, t, 1))
      arc(c, 75 * rise, gold, 2, t * 5, 4)
      break
    case 'milestone':
      for (let i = 0; i < 22; i++) lantern(c, (noise(i) - .5) * 245, 105 - t * (137 + 107 * noise(i + 2)), .3 + noise(i + 52) * .51)
      at(c, 0, 51, 1.4 * rise, 0, () => palace(c, t))
      break
    case 'focus':
      glow(c, 0, 0, 122, blue)
      orb(c, 0, 0, 48 * rise, silk)
      arc(c, 55 * rise, gold, 2)
      ripples(c, t, 118, 45)
      streamer(c, t * 3, 80, aqua)
      break
    case 'cloud':
      for (let i = 0; i < 5; i++) {
        at(c, 0, 0, 1, i * .63, () => {
          c.scale(1, .59)
          streamer(c, t * 6 + i, 121 * rise, i % 2 ? blue : aqua)
        })
      }
      lily(c, 0, 0, 38, rise, t)
      sparks(c, t, 137, 61, red, 1, true)
      break
    case 'river':
      glow(c, 0, -11, 132, '#3573a2')
      orb(c, 22, -49, 31 * rise, silk)
      at(c, -30 + 50 * t, 56 - 34 * rise, 1.1 * rise, 0, () => boat(c, t))
      sparks(c, t, 134, 39, aqua)
      break
    case 'dew':
      at(c, 0, 6, 1.62, 0, () => palace(c, t))
      for (let i = 0; i < 10; i++) {
        at(c, (i % 2 ? 1 : -1) * (61 + noise(i) * 49), (t + noise(i + 5)) % 1 * 190 - 93, .23, 0, () => bead(c, t))
      }
      ripples(c, t, 139, 34)
      break
    case 'sight':
      seal(c, 107 * rise, 2 * t, 24, aqua)
      lights(c, t, 3, 100 - 70 * t)
      at(c, 0, 0, .68 * rise, -Math.PI / 2, () => eye(c, rise, t))
      sparks(c, t, 134, 65, red, -1)
      break
    case 'spirit':
      halo(c, t, false)
      break
  }
}
