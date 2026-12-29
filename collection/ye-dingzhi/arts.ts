import { ease, noise, tau, type Pen, type Rect } from './api'
import { blue, burst, flame, gale, gleam, gold, ice, ink, leaf, line, mist, red, ring, slash, sword, white } from './ink'
import { cleave, demonArray, gather, palmSeal, prison, voidArt } from './formations'
import { chapter, cleft, gates, lights, pendant, sheathe, stillWater, vow } from './scenes'
import { drawTrail } from './trail'
import type { Action, Cast } from './techniques'

export function underline(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, w, h] of rows) {
    const length = w * ease(t * 2)
    line(c, x, y + h - 2, x + length, y + h - 2, blue, 1.4)
    line(c, x, y + h + 1, x + length * .67, y + h + 1, red, .8)
    gleam(c, x + length, y + h - 2, 6, gold)
  }
}

function seal(c: Pen, t: number, saved: boolean) {
  const s = ease(t * 3)
  c.save()
  c.rotate(-.16 + .08 * s)
  c.scale(s, s)
  c.fillStyle = '#b22520'
  c.beginPath()
  c.roundRect(-34, -34, 68, 68, [3, 11])
  c.fill()
  c.lineWidth = 2
  c.strokeStyle = gold
  c.stroke()
  c.strokeStyle = white
  c.strokeRect(-28, -28, 56, 56)
  if (saved) {
    c.fillStyle = white
    c.font = 'bold 46px STKaiti, KaiTi, serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText('叶', 0, 2)
  } else {
    line(c, -19, 0, -5, 16, white, 7)
    line(c, -5, 16, 23, -17, white, 7)
  }
  c.restore()
  burst(c, t, 32, 108, saved ? red : gold)
}

function gust(c: Pen, t: number, angle: number) {
  c.rotate(angle)
  for (let i = 0; i < 12; i++) {
    const p = (t + noise(i + 7)) % 1
    const x = 51 * Math.sin(p * 4 + i)
    const y = (p - .5) * 178
    line(c, x, y, x + 9, y - 16, '#31669a94', .92)
    leaf(c, x, y, 11 * Math.sin(Math.PI * p), 8 * p + i)
  }
}

export function draw(c: Pen, kind: Action, t: number, { angle = 0, power = 1 }: Cast) {
  switch (kind) {
    case 'clockwise': return demonArray(c, t, angle)
    case 'counterclockwise': return voidArt(c, t, angle)
    case 'context': return palmSeal(c, t)
    case 'middle': return prison(c, t)
    case 'charge': return gather(c, t)
    case 'release': return cleave(c, t, power)
    case 'arrival': return gates(c, t)
    case 'departure': return sheathe(c, t)
    case 'heading': return cleft(c, t)
    case 'quote': return vow(c, t)
    case 'wheel': return gust(c, t, angle)
    case 'dwell': return pendant(c, t)
    case 'milestone': return lights(c, t)
    case 'focus': return stillWater(c, t)
    case 'task':
    case 'save': return seal(c, t, kind === 'save')
    case 'move':
      drawTrail(c, Array.from({ length: 60 }, (_, i) => ({
        x: -95 + i * 3.21, y: Math.sin(i * .11 + t * tau) * 29, time: i * 12, index: i
      })), 720, 730)
      break
    case 'selection':
      underline(c, [[-80, -51, 121, 24], [-80, -21, 152, 24], [-80, 9, 90, 24]], t)
      break
    case 'click':
      mist(c, 0, 0, 48, blue, white)
      slash(c, t, -.71, .91, ink)
      gleam(c, 0, 0, 19 * (1 - t), gold)
      burst(c, t, 25, 88, flame)
      break
    case 'double':
    case 'combo':
      slash(c, t * 1.2, .64, 1, blue)
      slash(c, (t - .12) * 1.1, -.64)
      if (kind === 'combo') slash(c, (t - .22) * 1.3, 1.54, .84, ink)
      mist(c, 0, 0, 34, flame, white)
      burst(c, t, 36, 125)
      break
    case 'cascade':
      c.rotate(.36)
      for (let i = 0; i < 11; i++) {
        const y = (t - .5) * 240 + noise(i + 1) * 90 - 65
        const x = 15 * (i - 5)
        line(c, x, y - 58, x, y + 18, '#429ddd88', 3)
        sword(c, x, y, Math.PI, .34 + .59 * noise(i), i % 3 === 1)
      }
      break
    case 'flick':
      slash(c, t, angle, 1.13, blue)
      gleam(c, Math.cos(angle) * (ease(t) * 190 - 95), Math.sin(angle) * (ease(t) * 190 - 95), 13, ice)
      break
    case 'stroke':
      slash(c, t, angle, .98, ink)
      c.rotate(angle)
      for (let i = -10; i <= 10; i++) {
        const y = Math.sin(i * 14) * 46 * t
        line(c, i * 9, y, i * 9 + 3, y + 6 * Math.cos(i), i % 2 ? red : blue, 2)
      }
      break
    case 'all':
      c.scale(1.12, .74)
      for (let i = 0; i < 16; i++) {
        c.rotate(tau / 16)
        sword(c, 0, -82 * ease(t * 4), Math.PI - .4 * t, .59, i % 2 === 0)
      }
      gale(c, t * 3, 92)
      ring(c, 0, 0, 69, gold, 1.6)
      break
    case 'input':
      gleam(c, 0, -21 * t, 16 * (1 - t), red)
      burst(c, t, 12, 72, gold)
      break
    default: chapter(c, kind, t)
  }
}
