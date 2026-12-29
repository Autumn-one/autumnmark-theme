import { ease, tau, type Pen, type Rect } from './api'
import { at, feather, flame, frost, glow, gold, ice, ink, ivory, pearl, red, ring, seal, shower, star, stroke, teal } from './brush'
import { bird, iceFlame, shard, vermilion, vortex } from './realms'
import { charge, fracture, pillar, portal, ward } from './spells'
import type { Action, Cast } from './techniques'

export function underline(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, w, h] of rows) {
    const end = x + ease(t * 1.8) * w
    c.beginPath()
    c.moveTo(x, y + h)
    c.lineTo(end, y + h)
    stroke(c, red, 1.6)
    stroke(c, gold, .85)
    feather(c, end - 5, y + h, Math.min(17, h), -.35)
  }
}

function orbits(c: Pen, t: number, count: number) {
  const d = ease(t * 3.5) * (count === 3 ? 59 : 73)
  const colors = [teal, flame, '#7440b8', '#319562', gold]
  for (let i = 0; i < count; i++) {
    const a = i * tau / count + (count === 3 ? -4 : 5) * t
    const color = count === 3 ? teal : colors[i]
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d
    ring(c, d, color, 4, a - 4 / count, 4 / count)
    ring(c, d - 4 * ease(t * 3.5), gold, 1, a - 4 / count, 4 / count)
    glow(c, x, y, 28, color)
    pearl(c, x, y, 12, a * 2, count === 3 || i % 2 === 0)
    if (count === 3) shard(c, x, y, 28, a + Math.PI / 2)
    else star(c, x, y, 16)
  }
  pearl(c, 0, 0, 20, t * 5, count !== 3)
  shower(c, t, 38, 119, count === 3)
}

function wine(c: Pen, t: number) {
  at(c, 0, 14 - 24 * Math.sin(t * Math.PI), ease(t * 5), -.24 + .42 * t, () => {
    c.beginPath()
    c.moveTo(-38, -12)
    c.bezierCurveTo(-35, 29, 33, 29, 38, -12)
    c.closePath()
    c.fillStyle = teal
    c.fill()
    stroke(c, ink, 2)
    c.beginPath()
    c.ellipse(0, -12, 38, 9, 0, 0, tau)
    c.fillStyle = red
    c.fill()
    stroke(c, gold, 3)
    c.fillStyle = ink
    c.fillRect(-15, 18, 30, 4)
    feather(c, -18, 9, 36, .15)
    for (let i = 0; i < 4; i++) {
      const u = (t * 1.4 + i * .27) % 1
      const x = Math.cos(i * 9 + u * 4) * 16
      glow(c, x, -57 * u - 12, 9, gold)
      star(c, x, -57 * u - 12, 5)
    }
  })
}

function royalSeal(c: Pen, t: number, king: boolean) {
  const size = ease(t * 4)
  at(c, 0, 0, size, king ? 0 : -.15, () => {
    if (king) seal(c, 86, t * 2)
    c.beginPath()
    c.roundRect(-37, -37, 74, 74, 10)
    c.fillStyle = red
    c.fill()
    stroke(c, gold, 3)
    c.beginPath()
    c.roundRect(-31, -31, 62, 62, 7)
    stroke(c, ivory, 1.5)
    if (king) {
      c.beginPath()
      for (const h of [-20, 0, 20]) {
        c.moveTo(h === 20 ? -23 : -19, h)
        c.lineTo(h === 20 ? 23 : 19, h)
      }
      c.moveTo(0, -20)
      c.lineTo(0, 20)
      stroke(c, ivory, 5)
      for (let i = 0; i < 9; i++) feather(c, 0, -39, 62 - Math.abs(4 - i) * 7, -2.3 + .26 * i)
    } else pearl(c, 0, 0, 22, t * 2)
  })
  shower(c, t, king ? 80 : 35, 122)
}

function wake(c: Pen, t: number, kind: 'move' | 'stroke' | 'flick') {
  const d = ease(t * 1.4) * 205
  const cold = kind === 'stroke'
  for (let i = 0; i < 3; i++) {
    c.beginPath()
    c.moveTo(-102, 10)
    c.bezierCurveTo(-102 + d * .46, -59 + 18 * i, -106 + d * .56, 61 - 18 * i, d - 102, -10)
    stroke(c, i === 2 ? gold : cold ? teal : red, i === 0 ? 4 : 1.5)
  }
  if (cold) {
    for (let i = 0; i < 12; i++) shard(c, -102 + d * i / 12, 0, 20 + 14 * Math.cos(i), i % 2 ? .51 : 2.64)
  } else if (kind === 'move') {
    for (let i = 0; i < 6; i++) feather(c, -102 + i * d / 6, 14 * Math.sin(3 + i), 23, 1.3 * Math.sin(i + t))
  } else feather(c, d - 151, 0, 56, .22)
  glow(c, d - 102, -10, 22, cold ? frost : gold)
  star(c, d - 102, -10, 11)
}

function stars(c: Pen, t: number, count: number) {
  for (let i = 0; i < count; i++) {
    const a = tau * i / count + t
    const r = 67 + Math.cos(5 * t + i * 9) * 12
    const x = r * Math.cos(a)
    const y = r * Math.sin(a)
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(66 * Math.cos(a + 2.5), 66 * Math.sin(a + 2.5))
    stroke(c, teal, 1.25)
    glow(c, x, y, 13, gold)
    star(c, x, y, 6)
  }
}

export function draw(c: Pen, kind: Action, t: number, cast: Cast) {
  const a = cast.angle ?? 0
  const u = ease(t * 3.4)
  switch (kind) {
    case 'clockwise':
      vermilion(c, t, a)
      break
    case 'counterclockwise':
      vortex(c, t, a)
      break
    case 'click':
      fracture(c, t, .12)
      break
    case 'context':
      iceFlame(c, t)
      break
    case 'middle':
      ward(c, t)
      break
    case 'charge':
      charge(c, t)
      break
    case 'release':
      pillar(c, t, cast.power ?? 1)
      break
    case 'arrival':
    case 'departure':
      portal(c, t, kind === 'arrival')
      break
    case 'double':
    case 'companion':
      for (const sign of [-1, 1]) {
        const paired = kind === 'companion'
        const x = sign * (paired ? 37 : 65 - u * 53)
        const y = paired ? 46 - 101 * t : 0
        at(c, x, y, sign < 0 ? .88 : 1, 0, () => {
          if (paired) {
            for (let i = 0; i < 4; i++) feather(c, 0, 0, 50 + 9 * i, 1.53 + .25 * i, sign < 0)
          } else ring(c, 44 * u, sign > 0 ? red : teal, 2, sign * t * 6, 4)
          pearl(c, 0, 0, 17, t * sign * 6, sign < 0)
        })
      }
      shower(c, t, 44, 110, kind === 'companion')
      break
    case 'combo':
      orbits(c, t, 3)
      break
    case 'cascade':
      orbits(c, t, 5)
      break
    case 'flick':
    case 'stroke':
    case 'move':
      c.rotate(a)
      wake(c, t, kind)
      break
    case 'wheel':
      c.rotate(a)
      for (let i = 0; i < 4; i++) {
        at(c, 0, 52 - (i * 22 + 82 * t) % 90, 1, 0, () => {
          c.scale(1, .32)
          ring(c, 55 + i * 7, teal, 4)
          ring(c, 58 + i * 7, frost, 2)
        })
      }
      shard(c, 0, 36, 94 * u, 0)
      break
    case 'dwell':
      wine(c, t)
      break
    case 'selection':
      underline(c, [[-78, -42, 143, 20], [-78, -12, 161, 20], [-78, 18, 109, 20]], t)
      break
    case 'all':
      seal(c, 94 * u, t, true)
      stars(c, t, 14)
      pearl(c, 0, 0, 16, t)
      break
    case 'input':
      feather(c, -22, -38 * u, 51, -t)
      shower(c, t, 13, 81)
      break
    case 'task':
      seal(c, 58 * u, 1.5 * t)
      feather(c, 0, 22, 29, -2.12)
      feather(c, 0, 22, 76 * u, -.53)
      shower(c, t, 26, 100)
      break
    case 'save':
    case 'milestone':
      royalSeal(c, t, kind === 'milestone')
      break
    case 'focus':
      for (let i = 1; i <= 6; i++) ring(c, i * 13 * u, teal, 1, t * i, 5.2)
      pearl(c, 0, 0, 21, -t)
      break
    case 'pearl':
      glow(c, 0, 0, 92 * u, flame)
      bird(c, t)
      pearl(c, 0, 23, 17, -t * 2)
      break
    case 'void':
      c.rotate(.89)
      fracture(c, t, .84)
      for (let i = -1; i <= 1; i++) {
        at(c, 0, 29 * i, 1, 0, () => {
          c.scale(1, .1)
          ring(c, u * 118, gold, 5)
        })
      }
      break
    case 'oath':
      for (const sign of [-1, 1]) {
        pearl(c, 23 * sign, 0, 12, sign * t, false)
        at(c, sign * 46, 68, u, 0, () => {
          c.scale(sign, 1)
          for (let i = 0; i < 8; i++) feather(c, i * 4, -i * 6, 63 + i * 4, -1.95 + i * .15, true)
        })
      }
      shower(c, t, 46, 119, true)
      break
    case 'rebirth':
      for (let i = 0; i < 16; i++) {
        c.rotate(tau / 16)
        shard(c, 0, -30 * u, u * (i % 2 ? 68 : 48), .37)
      }
      pearl(c, 0, 0, 26, t * 3, false)
      shower(c, t, 63, 128)
      break
    case 'ascend':
      stars(c, t, 7)
      for (let i = 0; i < 6; i++) {
        at(c, 0, 72 - i * 25 * u, 1, 0, () => {
          c.scale(1, .21)
          ring(c, 84 - i * 8, i % 2 ? teal : gold, 3, i * t, 5.55)
        })
      }
      star(c, 0, -66 * u, 26, gold)
      star(c, 0, -66 * u, 15, ice)
  }
}
