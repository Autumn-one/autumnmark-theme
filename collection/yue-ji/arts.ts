import { ease, noise, tau, type Pen, type Rect } from './api'
import { beam, bloom, burst, flare, frost, frostStar, glint, glow, gold, indigo, ink, ivory, lilac, line, mist, petal, phase, ring, violet } from './light'
import { charge, mimicry, moonshadow, release, snowbreak } from './moonshadow'
import { crescent, crown, cut, invitation, jewel, moon, sash, sword } from './relics'
import type { Action, Cast } from './techniques'

function stamp(c: Pen, t: number, side: number) {
  const land = ease(t / .37)
  const angle = side * (.16 + (1 - land) * 2.5)
  const x = side * 60 * (land - 1)
  const flareTime = phase(t, .31, 1)
  glow(c, x, 0, 93 * land, gold)
  c.save()
  c.translate(x, 0)
  c.rotate(angle)
  ring(c, 62 * land, violet, .7, -t * tau, 4.85)
  ring(c, 65 * land, gold, 1.1, t * tau, 5.24)
  invitation(c, 0, 0, 88 * land, 0, t > .3)
  glint(c, 0, 92 * phase(t, .22, .75) - 46, 51 * land, 0, gold)
  c.restore()
  burst(c, flareTime, 64, 112, gold)
}

function clash(c: Pen, t: number, parallel: boolean) {
  const meet = ease(t / .4)
  const hit = phase(t, .29, 1)
  const recoil = 6 * Math.sin(hit * Math.PI * 3) * (1 - hit)
  const gap = 94 * (1 - meet) + recoil
  const drift = parallel ? -.77 : .78
  const y = parallel ? 25 : 0
  glow(c, 0, 0, meet * 101, parallel ? violet : indigo)
  if (parallel) {
    moon(c, meet * 58, .85)
    mist(c, t, 28)
  }
  for (let i = 0; i < 2; i++) {
    c.save()
    c.rotate(i === 0 ? drift : -.78)
    c.translate(0, i ? gap + y : -gap - y)
    c.beginPath()
    c.moveTo(-82, 0)
    c.quadraticCurveTo(-8, i ? 44 : -44, 82, 0)
    beam(c, i ? lilac : gold, 2)
    sword(c, 0, 0, meet * (i ? 202 : 185), 0, i === 0)
    c.restore()
  }
  if (hit > 0) {
    const size = Math.sin(Math.PI * hit ** .55)
    ring(c, ease(hit) * 107, gold, 1.3, -t * 4, 4.7)
    glint(c, 0, 0, size * 132, -.19, gold)
    burst(c, hit, 87, 129, gold, .25)
    burst(c, phase(t, .42, 1), 51, 123, lilac, -.38)
  }
}

function crossing(c: Pen, t: number, leave: boolean) {
  const progress = leave ? 1 - ease(phase(t, .18, 1)) : ease(t / .53)
  const y = 44 * (1 - progress)
  c.translate(0, y)
  mist(c, t, 38)
  c.save()
  c.scale(1, .22)
  glow(c, 0, 69, 71 * progress, violet, ink)
  ring(c, 95 * progress, lilac, 1.65)
  c.restore()
  if (leave) {
    crescent(c, 0, 0, 54 * progress, t * tau - .84, true)
    c.rotate(-.43 + t * 1.8)
    sash(c, 195 * progress, ease(t * 2) * 78, 4 * t, 7)
    if (t < .4) sword(c, 0, 0, 150 * (1 - t / .4), 0)
  } else {
    moon(c, 54 * progress, .68)
    ring(c, 65 * progress, gold, .78, -2 * t, 4.9)
    sash(c, 194 * progress, 38, t * 5, 5)
    invitation(c, 80 * (1 - progress), 0, 67 * progress, 1.4 * (1 - progress) - .16)
    burst(c, phase(t, .32, 1), 35, 94, lilac, .48)
  }
}

export function underline(c: Pen, rows: Rect[], t: number) {
  const p = ease(t * 1.74)
  for (const [x, y, w, h] of rows) {
    if (w < 1) continue
    const end = x + p * w
    c.beginPath()
    c.moveTo(x, y + h)
    c.quadraticCurveTo((x + end) / 2, y + h + Math.min(4, w / 11), end, y + h)
    line(c, violet, 1.6)
    line(c, ivory, .63)
    jewel(c, end, y + h - 1, 3.2)
  }
}

function river(c: Pen, t: number, radius: number) {
  c.save()
  c.translate(0, 32)
  c.scale(1, .24)
  for (let i = 0; i < 5; i++) {
    const u = (i * .2 + t) % 1
    ring(c, u * radius, i % 2 ? lilac : indigo, 2.6 * (1 - u), i, 5.8)
  }
  c.restore()
}

export function draw(c: Pen, kind: Action, t: number, { angle, power }: Cast) {
  const p = ease(t / .45)
  const shine = Math.sin(t * Math.PI)
  switch (kind) {
    case 'clockwise':
      moonshadow(c, t, angle ?? -.38)
      break
    case 'counterclockwise':
      mimicry(c, t, angle ?? 0)
      break
    case 'charge':
      charge(c, t)
      break
    case 'salvo':
      snowbreak(c, t)
      break
    case 'release':
      release(c, t, power ?? .64)
      break
    case 'context':
      stamp(c, t, angle ?? -1)
      break
    case 'middle':
    case 'vow':
      clash(c, t, kind === 'vow')
      break
    case 'arrival':
    case 'departure':
      crossing(c, t, kind === 'departure')
      break
    case 'click':
      cut(c, p * 87, -.52, 19, violet)
      crescent(c, 0, 0, 35 * p, -.41 + 1.1 * t)
      burst(c, t, 25, 94, lilac)
      break
    case 'move':
      c.rotate(-.39)
      sash(c, 206, 61, 1.3 - t * 6, 5)
      for (let i = 0; i < 22; i++) {
        const q = (t + i / 22) % 1
        const y = 61 * Math.sin(q * Math.PI) * Math.cos(q * 4 + 1.3 - t * 6)
        flare(c, (q - .5) * 206, y, i % 4 ? 3 : 8, i % 2 ? gold : lilac)
      }
      break
    case 'heading':
      crescent(c, 5, -22 * p, 50 * p, -.75, true)
      sword(c, 0, 5 - 12 * p, 162 * p, -.35)
      burst(c, t, 41, 96, frost)
      break
    case 'quote':
      river(c, t, 99)
      invitation(c, -24, -9 * p, 68 * p, -.29, false)
      crescent(c, 15, -11, 45 * p, t * .74 - .69, true)
      mist(c, t, 19, true)
      break
    case 'double':
      cut(c, 94 * p, .76, 23, violet)
      cut(c, 96 * ease(phase(t, .09, .44)), -.76, -23, indigo)
      burst(c, phase(t, .16, 1), 38, 116, gold)
      break
    case 'combo':
      for (let i = -1; i <= 1; i++) {
        const span = ease(phase(t, .09 * (i + 1), .48 + i * .08))
        sword(c, 0, i * 23, span * 149, -.43 + i * .41)
      }
      burst(c, t, 47, 117, indigo, .5)
      break
    case 'cascade':
      glow(c, 0, 0, 114 * p, violet)
      for (let i = 0; i < 5; i++) {
        c.rotate(tau / 5)
        invitation(c, 0, -68 * p, 44 * p, 1 - p)
      }
      crown(c, 26 * p, t * .26)
      burst(c, t, 45, 114, gold, 1.5)
      break
    case 'flick':
      cut(c, 105 * p, angle ?? -.46, 4, indigo)
      break
    case 'stroke':
      c.rotate(angle ?? -.36)
      sash(c, 198 * p, 39, 1.8 + t * 4, 8)
      crescent(c, 97 * p, 0, 15, t)
      break
    case 'wheel':
      c.rotate(angle ?? 0)
      mist(c, t, 48)
      for (let j = -1; j <= 1; j++) {
        frostStar(c, j * 32, 136 * t - 62 - 15 * Math.cos(j * 4), p * (17 - Math.abs(j) * 8), t * 3.4)
      }
      break
    case 'dwell':
      crown(c, 53 * p, Math.sin(t * 9) * .39)
      flare(c, -3, 42, 11 * shine, gold)
      break
    case 'selection':
      underline(c, [[-88, -25, 173, 12], [-88, 2, 121, 12], [-88, 29, 151, 12]], t)
      break
    case 'all':
      moon(c, 45 * p, p)
      for (const side of [-1, 1]) {
        c.save()
        c.translate(side * 74 * p, 0)
        c.rotate(Math.PI / 2)
        sash(c, 144, 22, t * 5, 7)
        c.restore()
      }
      for (let i = 0; i < 5; i++) glint(c, 0, (i - 2) * 19, 65 * p, 0, indigo)
      break
    case 'input':
      frostStar(c, 14 * t, -55 * p, shine * 23, t * 4)
      burst(c, t, 12, 61, frost)
      break
    case 'task':
      invitation(c, 0, 0, 88 * p, -.08, false)
      c.beginPath()
      c.moveTo(-32, -2)
      c.lineTo(-8, 23)
      c.lineTo(-8 + 59 * p, 23 - 65 * p)
      beam(c, violet, 6)
      burst(c, t, 32, 106, gold)
      break
    case 'save':
      crescent(c, 0, 0, 65 * p, t * 2, true)
      invitation(c, 0, 0, 69 * p, 0, false)
      jewel(c, -5, -3, 15 * p)
      glint(c, -5, -3, 53 * shine, -.13, gold)
      break
    case 'milestone':
      mist(c, t, 52)
      for (let i = 0; i < 17; i++) {
        const u = (t * 1.24 + noise(i)) % 1
        sword(c, 210 * (noise(i + 20) - .5) - 57 * (u - .5), (u - .5) * 186, 47 * Math.sin(u * Math.PI), 1.89)
      }
      burst(c, phase(t, .36, 1), 88, 127, frost)
      break
    case 'focus':
      river(c, t, 118)
      c.translate(0, -15 * p)
      moon(c, 43 * p, .54)
      glint(c, 0, 48, 94 * p, 0, indigo)
      break
    case 'blossom':
      glow(c, 0, 0, 91 * p, lilac)
      mist(c, t, 52, true)
      for (let i = 0; i < 10; i++) {
        const a = i * tau / 10 + t
        bloom(c, 69 * p * Math.cos(a), 64 * p * Math.sin(a), 9 + (i % 3) * 4, -a)
      }
      crown(c, 39 * p, .24 * Math.sin(t * 7))
      break
    case 'draw':
      c.rotate(-.41)
      sash(c, 215, 62 * (1 - p) + 14, t * 5, 8, indigo)
      sword(c, 29 * (p - 1), 0, 192 * p, -.5 * (1 - p))
      burst(c, phase(t, .28, 1), 42, 105, gold)
      break
    case 'crown':
      moon(c, p * 67, .88)
      ring(c, 77 * p, gold, .7, -t * 3, 5)
      crown(c, 55 * p, .23 * Math.cos(t * 11))
      glow(c, -7, 0, 7 * shine, frost)
      break
    case 'mirage':
      for (let j = -2; j <= 2; j++) {
        const a = j * p * .54
        crescent(c, 62 * Math.sin(a), -62 * Math.cos(a) + 31, 34, a - .55)
        sword(c, 48 * Math.sin(a), -48 * Math.cos(a) + 66, 118 * p, a - Math.PI / 2)
      }
      burst(c, t, 63, 124, violet, -1)
      break
    case 'snow':
      mist(c, t, 65)
      frostStar(c, 0, 0, 61 * p, t * .91)
      crescent(c, 0, 0, 69 * p, -1.5 + t, true)
      jewel(c, 0, 0, 10)
      break
    case 'edge':
      c.rotate(.06)
      for (let j = 0; j < 3; j++) {
        glint(c, 0, Math.sin(t * 7 + j) * 31 * (1 - p), 134 * p, 0, violet)
      }
      sword(c, -20 * (1 - p), 0, 206 * p, 0)
      flare(c, -97 + t * 210, -3, 24, frost)
      for (let i = 0; i < 16; i++) petal(c, 172 * (noise(i) - .5), (i % 2 ? 1 : -1) * t * 88, 9, i + 5 * t)
      break
    case 'letter':
      c.rotate(.16 - .51 * t)
      for (const sign of [-1, 1]) invitation(c, sign * p * 39, 0, 71 * p, sign * .43, false)
      invitation(c, 0, 0, 86 * p, 0)
      burst(c, phase(t, .2, 1), 59, 111, gold, .87)
      break
  }
}
