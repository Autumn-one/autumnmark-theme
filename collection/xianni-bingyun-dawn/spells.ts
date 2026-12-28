import type { Pen } from './api'
import { blue, clamp, ease, gold, halo, ice, line, mark, noise, plume, prism, red, ring, star, tau } from './crystal'
import { dial, enclosure, fracture, prison, wings } from './formations'

export function frost(c: Pen, t: number) {
  const size = ease(t * 4)
  c.save()
  c.rotate(.41 * size)
  halo(c, 0, 0, size * 187, '#24accd', .78)
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    const r = size * 166
    prism(c, 0, 0, 0, r, .82)
    for (let j = 1; j < 4; j++) {
      const start = j * 33
      const len = clamp((r - start) / 34) * (81 - j * 11)
      for (const side of [-1, 1]) prism(c, 0, -start, .87 * side, len, 1.1)
    }
    star(c, 0, -r, 13, gold)
    star(c, 40, -r * 1.21 * t, 11, blue)
  }
  c.restore()
  halo(c, 0, 0, 67 * size, '#eaffff')
  mark(c, 33 * size)
}

function step(c: Pen, t: number) {
  c.save()
  c.rotate(-.3)
  const progress = ease(t * 1.33)
  for (let i = -2; i <= 2; i++) {
    const p = clamp((t - (i + 2) * .074) * 1.6)
    const r = 108 * Math.sin(p * Math.PI) ** .64
    if (r < 2) continue
    c.save()
    c.translate(i * 74, 0)
    c.scale(.36, 1)
    ring(c, r, blue, 6)
    ring(c, r - 3, '#ffffff', 3)
    ring(c, r + 9, gold, 2.8)
    ring(c, r * .87, '#5ac3d9', 1.8)
    halo(c, 0, 0, r, ice)
    c.restore()
  }
  for (let i = -3; i <= 3; i++) {
    c.beginPath()
    c.moveTo(-226, i * 9)
    c.bezierCurveTo(-118, -i * 32, -60, i * 28, 404 * progress - 193, 0)
    line(c, i % 2 ? '#198ab5ad' : '#e8af61', 1.4)
  }
  halo(c, 404 * progress - 193, 0, 47, '#1598da')
  star(c, 404 * progress - 193, 0, 34)
  c.restore()
}

export function vow(c: Pen, t: number) {
  const turn = 2.4 * Math.PI * ease(t * .85)
  const radius = 177 - 142 * ease((t - .2) * 1.35)
  const x = Math.cos(turn) * radius
  const y = Math.sin(turn) * radius * .49
  for (const side of [-1, 1]) {
    const tone = side > 0 ? red : gold
    c.save()
    c.scale(side, side)
    c.beginPath()
    for (let j = 0; j <= 60; j++) {
      const f = j / 60
      const a = turn - f * Math.PI
      const r = radius + f * 78
      c.lineTo(r * Math.cos(a), r * .49 * Math.sin(a) + Math.sin(f * tau) * 24)
    }
    line(c, tone + '38', 7)
    line(c, tone, 1.65)
    halo(c, x, y, 53, tone)
    plume(c, x, y, turn, 61, side > 0)
    star(c, x, y, 26)
    for (let i = 0; i < 23; i++) {
      const a = turn - noise(i) * Math.PI
      const r = radius + noise(i + 23) * 96
      star(c, r * Math.cos(a), r * .49 * Math.sin(a) + 25 * Math.cos(i), 2 + 6 * noise(i), tone)
    }
    c.restore()
  }
  c.beginPath()
  c.moveTo(-x, -y)
  c.bezierCurveTo(-90, 63, 113, 116, x, y)
  line(c, red, 2)
  mark(c, 24 * ease((t - .44) * 3))
}

function gather(c: Pen, t: number, seconds: number) {
  const r = 80 + t * 72
  halo(c, 0, 0, r * .91, blue)
  dial(c, 7, r, -seconds, gold)
  for (let i = 0; i < 33; i++) {
    const phase = (noise(i) + seconds * .91) % 1
    const d = r * (1.52 - 1.4 * phase)
    const a = i * 2.4 + phase * 2.8 - seconds
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d
    prism(c, x, y, a - 2.48, Math.sin(phase * Math.PI) * 51, 1.3, i % 5 === 0)
    star(c, x, y, 6)
  }
  for (let i = 0; i < 7; i++) {
    if (t * 7 >= i + 1) {
      const a = i * tau / 7 - seconds
      halo(c, r * Math.sin(a), -r * Math.cos(a), 35, '#ffb557')
    }
  }
  mark(c, r * .28, '#fff7d4')
}

function gate(c: Pen, t: number, leaving: boolean) {
  const f = leaving ? 1 - ease(t * 1.03) : ease(t * 1.25)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let i = 0; i < 11; i++) {
      const d = f * (80 + i * 14)
      const y = 165 - i * 32
      const h = 120 * (.3 + noise(i))
      prism(c, d, y, .18 + f * (1.35 - i * .23), h, 2, leaving && i % 3 === 0)
      star(c, d - 13, y, 6 + 11 * noise(i), gold)
    }
    c.restore()
  }
  c.save()
  c.scale(.12 + f * .82, 1)
  halo(c, 0, 0, 223, leaving ? '#ffbe9d' : ice)
  ring(c, 169, gold, 2)
  c.restore()
  if (leaving) mark(c, (1 - f) * 46)
  else plume(c, 8, 143 - f * 67, -.6 * f, 156)
}

function drift(c: Pen, t: number, seconds: number) {
  const rise = ease(t)
  for (let i = 0; i < 15; i++) {
    const x = (i - 7) * 28
    const y = (rise - .4) * (183 + 85 * noise(i)) + 53 * Math.sin(i * .5 + seconds * 3.8)
    if (i % 3 === 1) plume(c, x, y, t * 2.2 + i, 83, i === 7)
    else prism(c, x, y, Math.PI + .26, 76 * noise(i + 7) + 15)
    star(c, x + 13, y - 22, 12, blue)
  }
}

function comet(c: Pen, t: number) {
  const x = 366 * ease(t) - 172
  for (let i = -2; i <= 2; i++) {
    const d = x - Math.abs(i) * 24
    c.beginPath()
    c.moveTo(-216, i * 33)
    c.quadraticCurveTo(d - 86, i * 17, d, i * 15)
    line(c, i === 0 ? gold : blue, 2.2)
    prism(c, d - 68, i * 15, Math.PI / 2, 111, .54, i === 0)
  }
  halo(c, x + 35, 0, 50, ice)
}

function vigil(c: Pen, t: number) {
  for (let i = 0; i < 7; i++) {
    const a = i * tau / 7 + t * 1.8
    plume(c, Math.cos(a) * 57, Math.sin(a) * 57, a + 2.67, 132 * ease(t * 3), i === 4)
  }
  halo(c, 0, 0, 66, '#f4ba7d')
  mark(c, 39)
}

function seal(c: Pen, t: number) {
  const r = 102 * ease(t * 4)
  c.save()
  c.rotate(-.14)
  c.beginPath()
  c.roundRect(-r, -r, r * 2, r * 2, 14)
  c.fillStyle = '#b02b43ef'
  c.fill()
  line(c, '#d79e63', 7)
  c.beginPath()
  c.roundRect(-r + 9, -r + 9, r * 2 - 18, r * 2 - 18, 9)
  line(c, '#ffe8b7', 2)
  mark(c, .84 * r, '#fff9e2')
  c.restore()
  for (let i = 0; i < 12; i++) {
    const a = i * tau / 12
    star(c, Math.cos(a) * r * 1.6, Math.sin(a) * r * 1.6, noise(i) * 19, gold)
  }
}

export const chapters = ['wings', 'enclosure', 'step', 'fracture', 'vow'] as const
const designs = {
  frost, step, gather, wings, prison, fracture, enclosure, vow, drift, comet, vigil, seal,
  open: (c: Pen, t: number) => gate(c, t, false),
  close: (c: Pen, t: number) => gate(c, t, true)
}
export type Spell = keyof typeof designs
export const duration: Record<Spell, number> = {
  frost: 800, step: 1160, gather: 1600, wings: 1700, prison: 1740, fracture: 1780,
  enclosure: 2010, vow: 1980, drift: 1010, comet: 650, vigil: 1820, seal: 1120, open: 1300, close: 950
}

export function paint(c: Pen, spell: Spell, time: number, radius: number, angle = 0) {
  if (time < 0) return
  const t = clamp(time / duration[spell])
  c.save()
  c.rotate(angle)
  c.scale(radius / 240, radius / 240)
  c.globalAlpha *= spell === 'gather' ? 1 : clamp((1 - t) * 3.6)
  designs[spell](c, t, time / 1000)
  c.restore()
}
