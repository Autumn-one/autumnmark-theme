import { clamp, crescent, ease, embers, flare, gold, haze, ice, jade, lilac, rim, ripples, seed, smooth, star, tau, type Pen } from './ink'
import { fire, orb } from './moon'

function pagoda(c: Pen, x: number, base: number, scale: number) {
  c.save()
  c.translate(x, base)
  c.scale(scale, scale)
  c.fillStyle = '#b46029'
  c.fillRect(-14, -87, 28, 87)
  c.fillRect(-1, -114, 2, 29)
  for (let i = 0; i < 4; i++) {
    const w = 42 - 5 * i
    c.translate(0, -21)
    c.fillStyle = '#7c4229'
    c.beginPath()
    c.moveTo(-w, -4)
    c.quadraticCurveTo(-w * 0.62, 4, 0, -20)
    c.quadraticCurveTo(w * 0.62, 4, w, -4)
    c.lineTo(w * 0.72, 2)
    c.lineTo(-w * 0.72, 2)
    c.closePath()
    c.fill()
    c.strokeStyle = '#ffed9c'
    c.lineWidth = 1.5
    c.stroke()
    c.fillStyle = '#ffe189'
    for (let j = -2; j <= 2; j++) c.fillRect(j * 5 - 1, 3, 2.7, 8)
  }
  c.restore()
}

function door(c: Pen, side: number, open: number) {
  c.save()
  c.scale(side, 1)
  c.translate(88 * open, 0)
  c.transform(1 - open * 0.38, -open * 0.18, 0, 1, 0, 0)
  const burnish = c.createLinearGradient(0, 0, 94, 0)
  burnish.addColorStop(0, '#ffd585')
  burnish.addColorStop(0.09, '#9e5327')
  burnish.addColorStop(0.26, '#482e29')
  burnish.addColorStop(0.72, '#102438')
  burnish.addColorStop(1, '#050e1e')
  c.fillStyle = burnish
  c.fillRect(0, -141, 94, 272)
  c.strokeStyle = gold
  for (const inset of [1, 5, 12, 15]) {
    c.lineWidth = inset === 5 ? 3 : 0.85
    c.strokeRect(inset, -141 + inset, 94 - 2 * inset, 272 - 2 * inset)
  }
  for (const sign of [-1, 1]) {
    c.save()
    c.translate(47, sign * 73)
    c.scale(1, sign * 1.63)
    c.rotate(Math.PI / 4)
    for (const r of [14, 18, 20]) c.strokeRect(-r, -r, r * 2, r * 2)
    c.rotate(-Math.PI / 4)
    star(c, 0, 0, 10, gold)
    c.restore()
  }
  c.translate(32, -3)
  rim(c, 14, '#ffe3a6', 3)
  rim(c, 19, gold, 0.8)
  star(c, 0, 0, 9, gold)
  c.translate(0, 14)
  rim(c, 11, gold, 3)
  c.restore()
}

export function gate(c: Pen, t: number) {
  const open = smooth((t - 0.12) * 2.3)
  haze(c, 0, 0, 344, '#110e20')
  haze(c, 0, 0, 266, '#dc7f24', 0.92)
  c.save()
  c.rotate(t * 0.57)
  for (let i = 0; i < 88; i++) {
    c.rotate(tau / 88)
    const r = 150 + 143 * seed(i + 47)
    c.fillStyle = i % 3 ? '#ffbc5527' : '#ffe89c57'
    c.beginPath()
    c.moveTo(0, -64)
    c.lineTo(-1 - 6 * seed(i), -r)
    c.lineTo(2, -r * 0.78)
    c.fill()
  }
  rim(c, 182, '#fbc37c87', 0.75)
  rim(c, 176, '#ffd982b0')
  c.restore()
  const sky = c.createLinearGradient(0, -141, 0, 130)
  sky.addColorStop(0, '#8f4328')
  sky.addColorStop(0.48, '#ffdf8c')
  sky.addColorStop(0.77, '#fffccb')
  sky.addColorStop(1, '#f8a544')
  c.fillStyle = sky
  c.fillRect(-90, -141, 180, 271)
  haze(c, 0, -48, 70, '#fffeee')
  pagoda(c, -50, 53, 0.7)
  pagoda(c, 48, 45, 0.82)
  pagoda(c, 0, 56, 1.19)
  for (let i = 0; i < 13; i++) {
    haze(c, 80 * Math.sin(i * 5 + t * 2), 44 + seed(i) * 70, 52, '#fff2ce', 0.82, 0.19)
  }
  for (const side of [-1, 1]) {
    door(c, side, open)
    haze(c, side * open * 88, 0, 180, '#ffe390', 0.8, 1.36)
    flare(c, side * open * 88, 126, 15, gold)
  }
  haze(c, 0, 130, 334, '#ffc061', 0.96, 0.09)
  ripples(c, 145, 340, t * 1.75, gold)
  embers(c, t, 319, gold, 118)
  for (let i = 0; i < 80; i++) {
    const y = 138 + seed(i + 1) * 76
    c.fillStyle = i % 4 ? '#ffe599ad' : '#fffcec'
    c.fillRect((seed(i) - 0.5) * 200 + Math.sin(y + t * 9) * 12, y, 5 + 31 * seed(i + 4), 1.4)
  }
}

function wing(c: Pen, side: number, t: number, lower: boolean) {
  c.save()
  c.scale(side * (0.22 + ease(t * 3.4) * 0.78), 1)
  c.rotate(0.09 * Math.sin(9 * t) + (lower ? 0.68 : -0.22))
  if (lower) c.scale(0.72, 0.87)
  const glass = c.createLinearGradient(0, 0, 220, -74)
  glass.addColorStop(0, '#eefaffd4')
  glass.addColorStop(0.32, '#43bddf65')
  glass.addColorStop(0.68, '#b9a0ff8a')
  glass.addColorStop(1, '#fffdded9')
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(34, -68, 159, -85, 246, -92)
  c.bezierCurveTo(235, -2, 114, 55, 0, 0)
  c.fillStyle = glass
  c.fill()
  c.strokeStyle = ice
  c.lineWidth = 1.8
  c.stroke()
  c.clip()
  for (let i = 0; i < 13; i++) {
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(118, -70 + i * 10, 247 - i * 12, -96 + i * 15)
    c.strokeStyle = i % 3 ? '#c2fbffac' : '#fff8c7'
    c.lineWidth = i % 3 ? 0.7 : 1.7
    c.stroke()
  }
  for (let j = 0; j < 42; j++) {
    const x = seed(j) * 235
    const y = seed(j + 15) * 133 - 100
    star(c, x, y, 1 + 3 * Math.sin(j + t * 7), ice)
  }
  c.restore()
}

export function mantle(c: Pen, t: number) {
  haze(c, 0, 0, 251, '#3773b8', 0.64)
  const r = 102 * ease(t * 3)
  rim(c, r, ice, 1.5)
  rim(c, r * 1.15, '#ceafffac', 0.8)
  for (const s of [-1, 1]) {
    wing(c, s, t, true)
    wing(c, s, t, false)
  }
  orb(c, 0, 0, 22)
  crescent(c, 0, -4, 49, 0, gold)
  flare(c, 0, -26, 9, lilac)
  embers(c, t, 253, lilac, 47)
}

function sword(c: Pen, length: number, angle: number, color: string) {
  c.save()
  c.rotate(angle)
  c.scale(length / 280, length / 280)
  const edge = c.createLinearGradient(-13, 0, 13, 0)
  edge.addColorStop(0, ice)
  edge.addColorStop(0.22, color)
  edge.addColorStop(0.51, '#ffffff')
  edge.addColorStop(0.55, '#3f76ae')
  edge.addColorStop(0.88, color)
  edge.addColorStop(1, ice)
  c.fillStyle = edge
  c.beginPath()
  c.moveTo(0, -220)
  c.lineTo(-12, -178)
  c.lineTo(-13, 0)
  c.lineTo(13, 0)
  c.lineTo(12, -178)
  c.closePath()
  c.fill()
  c.strokeStyle = ice
  c.lineWidth = 1.6
  c.stroke()
  c.fillStyle = gold
  c.fillRect(-5, -1, 10, 48)
  c.fillStyle = '#1e6f8e'
  c.fillRect(-3, -1, 6, 48)
  for (let i = 0; i < 5; i++) star(c, 0, -20 - 18 * i, 6 - i * 0.65, '#ffebbd')
  crescent(c, 0, -12, 45, 0, gold)
  crescent(c, 0, 5, 31, 0)
  star(c, 0, 49, 8, gold)
  flare(c, 0, 8, 9, color)
  c.restore()
}

export function charge(c: Pen, power: number, seconds: number) {
  const r = 53 + 72 * power
  haze(c, 0, 0, 193, '#06386a')
  fire(c, r, -seconds * 2.2, 53, 27)
  rim(c, r, '#efffff6b', 1.1)
  rim(c, r, gold, 3.6, -tau / 4, tau * (power - 0.25))
  const a = tau * (power - 0.25)
  flare(c, Math.cos(a) * r, Math.sin(a) * r, 9, gold)
  for (let i = 0; i < 7; i++) {
    const p = (seconds * 1.22 + i / 7) % 1
    const turn = i * 2.4 + seconds * 2.8
    c.save()
    c.rotate(turn)
    c.translate((1 - p) * r, 0)
    sword(c, 32 + 43 * p, tau / 4, jade)
    c.restore()
  }
  orb(c, 0, 0, 14 + 20 * power)
  flare(c, 0, 0, 13 + 8 * power + 4 * Math.sin(12 * seconds))
}

export function cleave(c: Pen, t: number, power: number, angle: number) {
  const impact = ease(t * 4)
  const span = 380 + 250 * power
  c.save()
  c.rotate(angle)
  haze(c, 0, 0, span, '#1666df', 0.83, 0.17)
  haze(c, 0, 0, span, jade, 1, 0.043)
  haze(c, 0, 0, span, '#ffffff', 1, 0.009)
  for (let i = 0; i < 32; i++) {
    const x = span * (seed(i) - 0.5)
    const y = (i % 2 ? -1 : 1) * seed(i + 44) * 82 * impact
    const length = span * seed(i + 1) * (1 - t) * 0.54
    c.fillStyle = i % 3 ? '#a9fffcb6' : '#ffffff'
    c.fillRect(x - length / 2, y, length, 0.5 + seed(i))
  }
  c.translate(-span * 0.65 + 352 * impact, 0)
  sword(c, 330 + 102 * power, Math.PI / 2, jade)
  c.restore()
  flare(c, 0, 0, 44 * (1 - t))
  embers(c, t, 263 + power * 122, ice, 75)
}

export function rain(c: Pen, t: number) {
  for (let i = -2; i <= 2; i++) {
    c.save()
    const p = clamp(t * 1.43 - Math.abs(i) * 0.1)
    c.globalAlpha *= Math.sin(p * Math.PI)
    c.rotate(i * 0.35)
    c.translate(0, -286 + ease(p * 1.33) * 223)
    sword(c, 146 + 35 * (2 - Math.abs(i)), Math.PI, i % 2 ? lilac : jade)
    c.restore()
  }
  const burst = clamp((t - 0.26) * 1.37)
  flare(c, 0, 71, 34 * Math.sin(burst * Math.PI), ice)
  ripples(c, 82, 219, burst, jade)
}
