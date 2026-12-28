import { ease, turn, unit, type Pen } from '../arcs/ink'
import { arc, drift, fade, fireline, rnd, seal, spark, star } from './paint'
import { aura } from './sprites'

const { cos, sin, PI } = Math
const gold = '#ffbb56'
const scarlet = '#ff381b'
const rose = '#ff3571'

function plume(c: Pen, length: number, breadth: number, curl: number) {
  c.save()
  c.scale(length / 200, breadth / 36)
  const heat = c.createLinearGradient(0, 0, 200, 0)
  heat.addColorStop(0, '#ff381b15')
  heat.addColorStop(0.38, '#ff251ea6')
  heat.addColorStop(0.8, '#ff7219cd')
  heat.addColorStop(1, '#ffe898')
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(52, -41, 154, curl + 6, 200, curl - 29)
  c.quadraticCurveTo(165, curl + 5, 114, curl + 7)
  c.lineTo(146, curl + 10)
  c.bezierCurveTo(82, curl + 23, 58, 6, 0, 0)
  c.fillStyle = heat
  c.fill()
  c.strokeStyle = '#ffaf5bb0'
  c.lineWidth = 0.85
  c.stroke()
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(65, -15, 137, curl + 13, 200, curl - 29)
  c.strokeStyle = '#ffe5a1'
  c.lineWidth = 1.5
  c.stroke()
  c.restore()
}

// Canvas angles increase clockwise. The first sweep follows the user's radius before the seal opens.
function sweep(c: Pen, t: number, radius: number, origin: number, spin: number) {
  const p = unit(t / 0.38)
  if (p === 1) return
  const angle = origin + spin * turn * (1 - (1 - p) ** 2)
  const r = radius * (1 - ease((p - 0.45) / 0.55))
  c.save()
  c.rotate(angle)
  c.scale(1, spin)
  c.globalAlpha *= 1 - p ** 3
  for (let i = 0; i < 3; i++) {
    c.rotate(turn / 3)
    arc(c, r, -1.98, 0, 6, spin > 0 ? scarlet : rose, 0.38)
    arc(c, r, -1.89, 0, 1.8, '#fff2bd')
    star(c, r, 0, 21)
  }
  c.restore()
}

export function vermilionBird(c: Pen, t: number, radius: number, origin: number) {
  sweep(c, t, radius, origin, 1)
  const open = ease((t - 0.09) * 3.5)
  const beat = sin(t * 15 - 1.4)
  const scale = 0.68 + 0.39 * unit(radius / 195)
  c.scale(scale, scale)
  aura(c, 0, 0, 365, scarlet, fade(t, 0.21, 0.51))
  seal(c, 73 + 105 * open, origin + t * 2.1, 12, 0.77 * fade(t, 0.12, 0.46))
  c.save()
  c.globalAlpha *= fade(t, 0.2, 0.66)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    c.rotate(-0.85 * (1 - open) + 0.13 * beat)
    for (let i = 0; i < 13; i++) {
      const u = i / 12
      const lift = sin(PI * u)
      c.save()
      c.translate(13 + u * 114 * open, -16 - 63 * lift - 22 * u)
      c.rotate(0.89 - 1.31 * u + 0.1 * sin(16 * t - 3 * u))
      const length = (94 + 227 * u) * open
      const curl = -14 - 35 * u + 16 * sin(12 * t + i * 0.43)
      plume(c, length, 30 + 24 * u, curl)
      star(c, length, (curl - 29) * (30 + 24 * u) / 36, 8 + 13 * u, 0.72)
      c.restore()
    }
    for (let i = 0; i < 7; i++) {
      c.save()
      c.rotate(-0.84 + i * 0.2)
      plume(c, (173 - 13 * i) * open, 24, 25)
      c.restore()
    }
    c.restore()
    for (let j = 0; j < 3; j++) {
      const tail: [number, number][] = []
      for (let i = 0; i <= 32; i++) {
        const p = i / 32
        const x = p * (26 + 37 * j + 39 * sin(6 * p - 9 * t + j))
        const y = p * (288 - j * 24) * open
        tail.push([side * x, y])
        if (i % 4 === 0) spark(c, side * x, y, 1.5, PI / 2)
      }
      fireline(c, tail, 2.4 - j * 0.65)
      star(c, ...tail[32], 16)
    }
  }
  c.fillStyle = '#ff862e'
  c.fill(new Path2D('M0 67 Q-50 -5 -9 -52 Q12 -75 -14 -101 Q9 -100 17 -83 L45 -73 L18 -68 Q8 -42 24 -15 Q38 11 0 67'))
  for (let i = 0; i < 3; i++) {
    fireline(c, [[6, -87], [-12, -93 - i * 4], [-45 - i * 11, -90 - i * 15 + 6 * beat]], 1.3)
  }
  star(c, 10, -80, 8)
  star(c, 0, 0, 64 + 13 * beat)
  c.restore()
  drift(c, unit((t - 0.15) / 0.85), 178, 420, -58, origin, 9, 1.3)
}

function petal(c: Pen, length: number, width: number, twist: number) {
  c.save()
  c.scale(length / 160, width / 80)
  const tint = c.createLinearGradient(0, 0, 160, 0)
  tint.addColorStop(0, '#ffc25375')
  tint.addColorStop(0.46, '#ff235766')
  tint.addColorStop(0.83, '#ff356c9e')
  tint.addColorStop(1, '#ffb68d')
  c.fillStyle = tint
  c.strokeStyle = '#ffdb99cc'
  c.lineWidth = 1.3
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(54, -11, 91, twist - 69, 158, twist - 12)
  c.quadraticCurveTo(150, twist, 163, twist + 9)
  c.bezierCurveTo(121, twist + 65, 63, 21, 0, 0)
  c.fill()
  c.stroke()
  for (let i = -1; i <= 1; i++) {
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(97, twist + 29 * i, 146, twist + 9 * i)
    c.strokeStyle = '#ffb47999'
    c.stroke()
  }
  c.restore()
}

export function fireBloom(c: Pen, t: number, radius: number, origin: number) {
  sweep(c, t, radius, origin, -1)
  const scale = 0.69 + 0.43 * unit(radius / 180)
  c.scale(scale, scale)
  const open = ease((t - 0.12) * 3.3)
  const scatter = unit((t - 0.57) / 0.43) ** 2
  const spin = origin - 1.1 * open - t * 1.28
  aura(c, 0, 0, 370, rose, fade(t, 0.21, 0.52))
  for (let i = 0; i < 110; i++) {
    const p = unit(t * 1.82 - 0.56 * rnd(i))
    const r = (1 - p) ** 2 * (192 + rnd(i + 5) * 240) + 19
    const a = i * 2.4 - 4 * p
    spark(c, r * cos(a), r * sin(a), 0.7 + rnd(i + 192), a + 0.9, sin(PI * p), 4)
  }
  for (let layer = 0; layer < 3; layer++) {
    const k = ease((t - 0.1 - layer * 0.055) * 3.9)
    if (k === 0) continue
    c.save()
    c.globalAlpha *= fade(t, 0.22, 0.62) * (0.63 + layer * 0.16)
    for (let i = 0; i < 6; i++) {
      const a = spin + i * turn / 6 + layer * (0.57 - 0.13 * t)
      c.save()
      c.rotate(a)
      c.translate((360 - 75 * layer) * scatter, 0)
      c.rotate(-1.3 * (1 - k) - 2.1 * scatter)
      petal(c, (218 - 51 * layer) * k, (114 - 22 * layer) * k, -19 + sin(9 * t + i) * 9)
      star(c, (220 - 51 * layer) * k, -22 * k, 18)
      c.restore()
    }
    c.restore()
  }
  for (let j = 0; j < 3; j++) {
    const a = spin * 2.5 + turn * j / 3
    const r = 272 * open + 90 * scatter
    c.save()
    c.globalAlpha *= fade(t, 0.35, 0.65)
    arc(c, r, a, a + 1.78, 1.8, rose)
    arc(c, r - 7, a, a + 1.21, 1, gold)
    c.translate(r * cos(a), r * sin(a))
    c.rotate(a + PI / 2)
    const flap = 0.27 + 0.73 * Math.abs(cos(24 * t + j))
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side * flap, 1)
      petal(c, 44, 30, -54)
      petal(c, 29, 30, 33)
      c.restore()
    }
    star(c, 0, 0, 23)
    c.restore()
  }
  star(c, 0, 0, 94, fade(t))
  drift(c, unit((t - 0.49) * 2), 106, 358, 32, spin, 21, -1.47)
}

export function plumeBurst(c: Pen, t: number) {
  const open = ease(t * 5)
  const shoot = unit((t - 0.23) / 0.77)
  const flare = fade(t, 0.06, 0.44)
  aura(c, 0, 0, 233, scarlet, flare)
  seal(c, 86 * open, -t * 2, 8, 0.86 * flare)
  c.save()
  c.globalAlpha *= flare
  for (let i = 0; i < 8; i++) {
    const travel = shoot ** 2 * (i % 2 ? 246 : 342)
    c.save()
    c.rotate(i * turn / 8 - 0.72 + open * 0.56 + t * 0.41)
    const tip = (i % 2 ? 128 : 188) * open
    fireline(c, [[0, 0], [travel + tip * 0.57, -8], [travel + tip, -16]], 1.2)
    c.translate(travel, 0)
    plume(c, tip, 30, 10)
    star(c, tip, -16, i % 2 ? 18 : 29)
    c.restore()
  }
  c.restore()
  arc(c, 275 * ease(shoot * 1.7), 0, turn, 2, gold, fade(shoot, 0.1, 0.15))
  star(c, 0, 0, 72 + 81 * sin(PI * unit(shoot * 4)), flare)
  drift(c, shoot, 101, 312, 24, 0, 13, 0.48)
}
