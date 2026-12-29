import { clamp, ease, noise, tau, type Pen, type Rect } from './api'
import { blue, crescent, disc, flame, fuse, gold, haze, ice, jade, light, orange, path, pin, red, ring, shower, spark, stroke } from './brush'
import { arrows, blades, charge, cross, formation, shield } from './fire'
import { crystal, iris, memories, prison, ripples } from './water'
import { fullChargeMs, type Action, type Cast } from './techniques'

export function underline(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, w, h] of rows) {
    const end = w * ease(t * 2.3)
    c.beginPath()
    c.moveTo(x, y + h - 1)
    c.quadraticCurveTo(x + end * .52, y + h + 2, x + end, y + h - 1)
    fuse(c, false, .45)
    flame(c, x + end, y + h, 10 + h * .25, t)
  }
}

function ribbon(c: Pen, t: number, count: number, cold = false) {
  const u = ease(1.55 * t)
  for (let i = 0; i < count; i++) {
    c.beginPath()
    for (let n = 0; n <= 40; n++) {
      const q = u * n / 40
      const y = Math.sin(q * tau + i * .5 - t * 4) * (31 + i * 3) + 12 * (i - (count - 1) / 2)
      c.lineTo(218 * q - 109, y)
      if (n === 40) spark(c, 218 * q - 109, y, 8, cold)
    }
    fuse(c, cold && i % 2 === 0, 1.2 - i * .15)
  }
}

function lamps(c: Pen, t: number, count: number) {
  for (let i = 0; i < count; i++) {
    const u = clamp((t - noise(i + 43) * .19) * 1.27)
    c.save()
    c.translate((noise(i + 1) - .5) * 177 + Math.sin(u * 6 + i) * 15, (1 - 2 * u) * 95 + 12 * noise(i))
    const scale = (.37 + noise(i + 77) * .62) * Math.sin(Math.PI * u)
    c.scale(scale, scale)
    haze(c, 0, 0, 35)
    path(c, 'M-13 -19Q0 -24 13 -19L8 10Q0 15 -8 10Z', '#cf3414', gold, 1.4)
    path(c, 'M-7 -18L7 -18L4 11H-4Z', '#ffad3a')
    disc(c, 0, 8, 4.5, light)
    c.restore()
  }
}

function smallFlames(c: Pen, t: number, count: number) {
  const k = ease(t * 3)
  for (let i = 0; i < count; i++) {
    c.save()
    c.translate((i - (count - 1) / 2) * 38 * k, 16 - t * 25)
    c.rotate((i - (count - 1) / 2) * .49)
    const size = k * (1 - .6 * t) * (count > 1 ? 70 : 93)
    haze(c, 0, -size * .4, size * .68)
    flame(c, 0, 0, size, t * 1.87 + i)
    c.restore()
  }
  shower(c, t, 31, 91)
}

export function draw(c: Pen, kind: Action, t: number, position: Cast) {
  const grow = ease(t * 3.15)
  const pulse = Math.sin(t * Math.PI)
  const angle = position.angle ?? 0
  switch (kind) {
    case 'clockwise':
      blades(c, t, angle)
      break
    case 'counterclockwise':
      memories(c, t, angle)
      break
    case 'click':
    case 'double':
      smallFlames(c, t, kind === 'double' ? 2 : 1)
      break
    case 'context':
      shield(c, t)
      break
    case 'middle':
      cross(c, t)
      break
    case 'charge':
      charge(c, t, clamp(t * 1000 / fullChargeMs))
      break
    case 'release':
      arrows(c, t, position.power ?? .65)
      break
    case 'salvo':
      arrows(c, t, 1, true)
      for (let i = 0; i < 3; i++) crescent(c, (93 + i * 12) * grow, t * 5 + i * 2, Math.PI * 1.24, 8)
      if (t > .45) {
        const recoil = ease((t - .45) / .47)
        ring(c, 128 * recoil, orange, 2.6)
        flame(c, 0, 36, 132 * recoil, 4 * t)
      }
      break
    case 'move':
      ribbon(c, t, 2, true)
      for (let i = 0; i < 10; i++) flame(c, 20 * i - 98, 27 * Math.sin(i * .57 - 4 * t), 12 + 8 * noise(i), t + i)
      break
    case 'arrival':
    case 'departure':
      prison(c, t, kind === 'departure')
      break
    case 'heading':
      pin(c, -106 + 135 * ease(t * 1.34), 5, -.14, 114)
      c.beginPath()
      c.moveTo(-124, 21)
      c.lineTo(105 * grow, -11)
      fuse(c, false, .84)
      shower(c, t, 19, 62)
      break
    case 'quote':
      crystal(c, .5 * (1 - pulse), 12, 68 * grow, -.7 * t)
      haze(c, 0, 0, 86 * pulse, '#077eb0', ice)
      flame(c, 0, 31, 86 * grow, 2 * t)
      ripples(c, t, 38, 94)
      break
    case 'combo':
      for (let i = -1; i <= 1; i++) {
        const a = t * 3 + i * tau / 3
        crescent(c, 59 * grow, a - 2.05, 2, 14 * grow)
        pin(c, 58 * grow * Math.cos(a), 58 * grow * Math.sin(a), a + 1.7, 64 * grow)
      }
      shower(c, t, 33, 80, false, 2)
      break
    case 'cascade':
      for (let i = 0; i < 5; i++) {
        const size = ease((t - .075 * i) * 2.84)
        c.save()
        c.rotate(i * tau / 5 + t * 2)
        crescent(c, 89 * size, -1.23, 1.19, 17 * size)
        flame(c, 36 * size, 0, 83 * size, t * 3 + i)
        c.restore()
      }
      spark(c, 0, 0, 45 * pulse)
      break
    case 'flick':
      c.rotate(angle)
      c.translate(-22 + 37 * grow, 50)
      c.scale(1.18, .63)
      crescent(c, 98, -2.99, 2.97 * grow, 24)
      spark(c, Math.cos(-2.99 + grow * 2.97) * 98, Math.sin(-2.99 + grow * 2.97) * 98, 15)
      break
    case 'stroke':
      c.rotate(angle)
      ribbon(c, t, 3)
      break
    case 'wheel':
      c.rotate(angle)
      for (let i = 0; i < 3; i++) {
        c.save()
        c.translate(0, -75 + 140 * t + i * 21)
        c.scale(1, .4)
        crescent(c, 73, .26, 2.61, 21, i === 1)
        c.restore()
      }
      break
    case 'dwell':
      c.beginPath()
      c.moveTo(0, -95)
      c.lineTo(0, -19)
      stroke(c, gold, .95)
      disc(c, 0, -21, 4, red)
      flame(c, 0, 34, 53 * grow, t * 2.2)
      ripples(c, t, 42, 72)
      break
    case 'selection':
      underline(c, [[-83, -49, 158, 25], [-83, -9, 133, 25], [-83, 31, 169, 25]], t)
      break
    case 'all':
      lamps(c, t, 22)
      ripples(c, t, 77, 104)
      break
    case 'input':
      spark(c, 0, -28 * t, 38 * pulse)
      shower(c, t, 15, 70)
      break
    case 'task':
      c.beginPath()
      c.moveTo(-52, -9)
      c.lineTo(-22, 25)
      c.lineTo(-22 + grow * 89, 25 - grow * 91)
      fuse(c, false, 3)
      flame(c, -22 + grow * 89, 25 - grow * 91, 37, t)
      shower(c, t, 22, 82)
      break
    case 'save':
      c.rotate(-.13)
      c.scale(grow, grow)
      c.beginPath()
      c.roundRect(-49, -58, 98, 116, [4, 20])
      c.fillStyle = '#921628eb'
      c.fill()
      stroke(c, gold, 3)
      c.strokeRect(-43, -52, 86, 104)
      flame(c, 0, 41, 81, 2 * t)
      shower(c, t, 28, 104)
      break
    case 'milestone':
      for (let i = 0; i < 9; i++) {
        c.save()
        c.rotate(.61)
        c.translate(-90 + i * 22, 212 * t - 133 + noise(i + 42) * 40)
        c.beginPath()
        c.moveTo(0, -48)
        c.lineTo(0, 0)
        fuse(c, false, 1.2)
        spark(c, 0, 0, 9, i % 3 === 0)
        c.restore()
      }
      shower(c, t, 53, 90)
      break
    case 'focus':
      ring(c, 74 * grow, blue, 1.4, grow * tau)
      crescent(c, 73 * grow, 3.2 * t, 2.86, 9, true)
      flame(c, 0, 23, 67 * pulse, t)
      ripples(c, t, 26, 99)
      break
    case 'ember':
      haze(c, 0, -7, 88 * pulse)
      flame(c, 0, 46, grow * 142, 3 * t)
      for (let i = 0; i < 2; i++) crescent(c, 69 * grow, t * tau + i * Math.PI, 2.9, 12)
      shower(c, t, 53, 110, false, 3)
      break
    case 'dance':
      for (let i = 0; i < 3; i++) {
        c.save()
        c.rotate(.75 * i + t * 4)
        c.scale(1, .42)
        crescent(c, (93 + 6 * i) * grow, i, 5.63, 24, i !== 1)
        c.restore()
      }
      ripples(c, t, 42, 97)
      shower(c, t, 58, 106, true, -2)
      break
    case 'heart':
      haze(c, 0, 0, 100 * pulse)
      c.beginPath()
      for (let i = 0; i <= 90; i++) {
        const a = i * tau / 90
        const x = grow * 81 * Math.sin(a) ** 3
        const y = -4.8 * grow * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))
        c.lineTo(x, y)
      }
      fuse(c, false, 2.55)
      flame(c, 0, 34, 64 * pulse, 2 * t)
      shower(c, t, 37, 102)
      break
    case 'volley':
      formation(c, 96 * grow, -t, clamp(t * 3), t * 2)
      for (let i = 0; i < 6; i++) {
        c.rotate(tau / 6)
        pin(c, 28 + ease(t * 1.33) * 33, 0, 0, 67 * grow)
      }
      shower(c, t, 56, 127)
      break
    case 'gaze':
      haze(c, 0, 0, 109 * grow, '#186e99', '#3a2555')
      iris(c, t, Math.min(1, pulse * 1.9))
      shower(c, t, 33, 119, false, -2.5)
      break
    case 'court':
      lamps(c, t, 10)
      c.scale(grow, grow)
      path(c, 'M-97 -16Q-34 -17 0 -71Q34 -17 97 -16L78 -5H-78ZM-69 1H-57V59H-69ZM-42 1H-29V59H-42ZM29 1H42V59H29ZM57 1H69V59H57ZM-81 60H81L94 70H-94Z', '#78192ae0', gold, 2)
      flame(c, 0, 57, 84 * grow, 2 * t)
      break
    case 'silk':
      c.rotate(-.42)
      ribbon(c, t, 5)
      pin(c, -44, 0, 0, 137 * grow)
      shower(c, t, 35, 112)
      break
    case 'moon':
      disc(c, 0, -16, 62 * grow, '#124363de')
      disc(c, 0, -16, 60 * grow, ice)
      disc(c, 14 * pulse, -24, 51 * grow, blue)
      spark(c, -38, -21, 12)
      c.translate(0, -16)
      crescent(c, 77, 4.1 - t * 4, 2.92, 10, true)
      ring(c, 83 * grow, jade)
      ripples(c, t, 84, 95)
      shower(c, t, 45, 103, true)
      break
  }
}
