import { clamp, ease, noise, tau, type Pen, type Rect } from './api'
import { blue, burst, crystal, cut, cyan, flake, flare, glow, gold, line, night, poly, red, ribbon, ring } from './brush'
import { book, orbitPages, page, scroll, seal, sword } from './relics'
import { chargeMs, type Action, type Cast } from './techniques'
import { frost } from './trail'
import { cleave, constellation, dreamGate, mountains, seven } from './visions'

export function underline(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, w, h] of rows) {
    if (w < 3 || h <= 0) continue
    const end = x + w * ease(t * 1.7)
    line(c, x, y + h, end, y + h, blue, 1.64)
    line(c, x, y + h - 2, end, y + h - 2, gold, 1.04)
    crystal(c, end, y + h, 5.4, Math.PI / 2)
    flare(c, end, y + h, 5.3)
  }
}

function gatherFrost(c: Pen, seconds: number) {
  const power = clamp(seconds * 1000 / chargeMs)
  const radius = 42 + power * 39
  const pulse = Math.sin(seconds * 7)
  glow(c, 0, 0, 63 + power * 51, '#1548a5', .4 + power * .41)
  for (let i = 0; i < 3; i++) {
    ribbon(c, radius - i * 3, 3 * seconds + i * tau / 3, 2.04, 4.4 + 3 * power)
  }
  for (let i = 0; i < 37; i++) {
    const p = (seconds + noise(i)) % 1
    const a = i * 2.4 - 1.7 * p
    const r = 123 * (1 - p)
    crystal(c, r * Math.cos(a), r * Math.sin(a), 4.2 * Math.sin(p * Math.PI), a - 1.57)
  }
  constellation(c, seconds, power, radius + 11)
  flake(c, 0, 0, radius * .68, -seconds * 1.39)
  sword(c, 0, 0, radius * 1.4, 0, power >= 1)
  flare(c, 0, 17, 4 + power * 6 + pulse, power === 1 ? gold : cyan)
}

function swordRain(c: Pen, t: number) {
  const drop = ease(t * 3)
  glow(c, 0, 0, 110 * drop, '#144e9c', .58)
  c.save()
  c.translate(0, 47)
  c.scale(1, .23)
  ribbon(c, 92 * drop, 8 * t, 5.6, 13)
  ring(c, drop * 102, blue, 1.4)
  c.restore()
  for (const i of [-3, 3, -2, 2, -1, 1, 0]) {
    const p = clamp((t - (3 - Math.abs(i)) * .106) * 4.65)
    if (p === 0) continue
    const x = i * 25
    const y = 44 - 132 * (1 - p ** 2) - 3.9 * Math.abs(i)
    const length = 126 - Math.abs(i) * 14
    line(c, x, y - 80, x, y, '#47e1ff77', 9)
    sword(c, x, y - length * .5, length, Math.PI)
    if (p === 1) {
      flare(c, x, y + 5, 10 + Math.cos(t * 12 + i) * 3)
      for (let j = -3; j <= 3; j++) crystal(c, x + j * 4, y + j * 1.7, noise(j + 9 * i) * 24, j * .22)
    }
  }
  burst(c, (t - .29) * 1.37, 47, 124)
}

function flight(c: Pen, t: number, count: number) {
  c.save()
  c.rotate(-.42)
  for (let i = 0; i < count; i++) {
    const k = (t * 1.4 + noise(i + 2)) % 1
    const x = 222 * (k - .5)
    const y = (noise(i + 14) - .5) * 118 + Math.sin(t * 5 + i) * 12
    const size = 29 + 51 * noise(i + 5)
    c.save()
    c.globalAlpha *= Math.sin(k * Math.PI) ** .8
    line(c, x - 45, y, x, y, blue, 2.5)
    line(c, x - 45, y, x, y, cyan)
    sword(c, x, y, size, Math.PI / 2, i % 5 === 0)
    c.restore()
  }
  c.restore()
}

function wing(c: Pen, x: number, y: number, t: number, size: number) {
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  for (const side of [1, -1]) {
    c.save()
    c.scale(side, 1)
    c.rotate(Math.cos(t * 10) * .43)
    poly(c, night, 0, 0, 21, -10, 48, -5, 25, -2, 3, 5)
    poly(c, '#e4fcff', 2, 1, 19, -11, 37, -6, 20, -4, 5, 3)
    c.restore()
  }
  poly(c, blue, -4, 7, 0, -13, 4, 7, 0, 17)
  crystal(c, 0, -9, 6, 0, true)
  c.restore()
}

export function draw(c: Pen, kind: Action, t: number, { angle = 0, power = 1 }: Cast) {
  const grow = ease(t * 3.5)
  const rise = Math.sin(t * Math.PI)
  switch (kind) {
    case 'clockwise':
      seven(c, t, angle)
      break
    case 'counterclockwise':
      dreamGate(c, t, angle)
      break
    case 'charge':
      gatherFrost(c, t)
      break
    case 'release':
      cleave(c, t, power)
      break
    case 'click':
      ribbon(c, 26 + grow * 38, -.8 + ease(t * 1.4) * 4, 2.5, 10)
      cut(c, t, -.53, 120)
      burst(c, t, 24, 94)
      break
    case 'context':
      ribbon(c, 64 + grow * 17, 3.4 * t, 4.65, 9, true)
      burst(c, t, 42, 98, true)
      scroll(c, grow, '仙人书')
      break
    case 'middle':
      swordRain(c, t)
      break
    case 'move': {
      const points = Array.from({ length: 48 }, (_, i) => ({
        x: (i - 24) * 4.81, y: Math.sin(i / 7.6 - t * 4) * 35, time: i, index: i
      }))
      frost(c, points, 48, 59)
      break
    }
    case 'arrival':
      c.save()
      c.globalAlpha *= grow * .7
      mountains(c, 0)
      c.restore()
      ribbon(c, 83 * grow, t * tau, 3.4, 7)
      for (let i = 0; i < 3; i++) wing(c, 70 * i - 66, 84 - t * 149 - (i % 2) * 24, t + i, .58 + .28 * (i % 2))
      burst(c, t, 40, 105)
      break
    case 'departure':
      c.rotate(-t * .44)
      book(c, 0, 24 - t * 57, 1 - t * .6, 1 - ease(t * 1.34), t)
      for (let i = 0; i < 7; i++) page(c, (i - 3) * 27 * grow, 35 - 112 * t + Math.sin(i) * 32, 23, i + t, t * 4 + i)
      ribbon(c, 80 * (1 - t), -6 * t, -3.68, 6, true)
      break
    case 'double':
    case 'combo': {
      const strikes = kind === 'combo' ? [-.6, .76, -1.46] : [-.79, .79]
      strikes.forEach((a, i) => cut(c, (t - i * .14) * 1.16, a, 109, i === 1))
      burst(c, t, 35, 92)
      break
    }
    case 'cascade':
      flight(c, t, 24)
      cut(c, t, -.42, 150)
      break
    case 'flick':
    case 'stroke':
      cut(c, t, angle, 109)
      if (kind === 'stroke') {
        c.rotate(angle)
        for (let i = 0; i < 21; i++) {
          crystal(c, i * 10 - 100, 0, 23 * noise(i + 18) * ease(t * 4 - i * .078), i % 2 ? 2.62 : -.42)
        }
      }
      break
    case 'wheel':
      c.rotate(angle)
      for (let i = 0; i < 5; i++) {
        const a = t * 4 + i * .63
        page(c, Math.sin(a) * 41, (i - 2) * 27 + t * 60 - 28, 42, a / 3, a)
      }
      break
    case 'dwell':
      flake(c, 0, 0, grow * 66, t * .61)
      constellation(c, t, 1, 80 * grow)
      break
    case 'selection':
      underline(c, [[-84, -19, 140, 16], [-84, 8, 167, 16], [-84, 35, 94, 16]], t)
      break
    case 'all':
      for (let i = -3; i <= 3; i++) {
        page(c, grow * i * 26, i * i * 4 - 13, 74, i * .18, .38 * i * rise)
      }
      ribbon(c, 93, -5 * t, -2.62, 7, true)
      break
    case 'input':
      glow(c, 0, 0, 45, cyan, .88)
      burst(c, t, 14, 94)
      crystal(c, 0, -14 * t, rise * 20, t)
      break
    case 'task':
      ring(c, grow * 54, blue, 5, -1.57, tau * grow)
      line(c, -31, -1, -10, 23, blue, 9)
      line(c, -10, 23, -10 + grow * 56, 23 - grow * 63, gold, 9)
      burst(c, t, 23, 101, true)
      break
    case 'save':
      seal(c, 0, 0, 1.25 + .54 * (1 - grow), '白衣')
      burst(c, t, 41, 103, true)
      break
    case 'milestone':
      orbitPages(c, t * .88, 11, 84, false)
      scroll(c, grow, '下笔千言', 0)
      orbitPages(c, t * .88, 11, 84, true)
      burst(c, t, 40, 120, true)
      break
    case 'focus':
      glow(c, 0, 0, 73, '#9bcfff')
      ring(c, 85 - 36 * grow, blue, .78)
      ribbon(c, 83 - 35 * grow, 4.5 * t, tau * grow, 5.52)
      flake(c, 0, 0, 31 * grow, t * .3)
      break
    case 'snow':
      for (let i = 0; i < 31; i++) {
        const y = (noise(i + 6) + t) % 1
        flake(c, (noise(i) - .5) * 196, (y - .5) * 180, 12 * Math.sin(y * Math.PI), i + t)
      }
      sword(c, 0, 0, 137 * grow, .54)
      break
    case 'academy':
      scroll(c, grow, '君子之道')
      wing(c, 44 - 96 * t, 34 - 111 * t, t, .85)
      seal(c, 56, 26, .43 * grow, '学宫')
      break
    case 'road':
      for (let i = 0; i < 4; i++) {
        ribbon(c, 26 + i * 15, t * 5 + i * .36, 2.5, 5, i % 2 === 1)
      }
      flight(c, t, 3)
      break
    case 'tome':
      orbitPages(c, t * .68, 8, 94, false)
      book(c, 0, -2, 1.19, grow, t)
      orbitPages(c, t * .68, 8, 94, true)
      break
    case 'dream':
      glow(c, 0, 0, 109 * grow, red)
      ribbon(c, 64, -tau * t, -5.9, 16, true)
      burst(c, t, 57, 119, true, -1.4)
      seal(c, 0, 0, grow, '入梦')
      break
    case 'junyu':
      flake(c, 0, 0, 87 * grow, t)
      sword(c, 0, 0, 166, -.46)
      cut(c, t, .12, 129)
      break
    case 'summit':
      c.rotate(-.22)
      mountains(c, ease((t - .33) * 1.72))
      cut(c, (t - .24) * 1.42, 1.57, 111, true)
      burst(c, (t - .33) * 1.54, 57, 115)
      break
    case 'legacy':
      for (let i = -3; i <= 3; i++) {
        const a = i * grow * .35
        sword(c, 67 * Math.sin(a), 43 - 68 * Math.cos(a), 102, a, !i)
      }
      ribbon(c, 65, 1.6 + t, 2.81, 7, true)
      flare(c, 0, 44, 14 * rise, gold)
      break
  }
}
