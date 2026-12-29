import { clamp, ease, noise, tau, type Pen, type Rect } from './api'
import { cup, moon, narcissus, persimmons } from './emblems'
import { charge, cyclone, disintegrate, fireball, reforge, slash } from './haineko'
import {
  at, blue, burst, crescent, disc, flash, gold, guard, halo, ink, line, palette, rose, seal,
  shard, silk, steel, steelArc, white, wine
} from './ink'
import type { Action, Cast } from './techniques'

function curtain(c: Pen, t: number, angle: number) {
  if (angle) c.scale(-1, 1)
  const progress = ease(t * 3.6)
  at(c, -37 * progress, 0, progress, -.21, () => {
    for (let i = 0; i < 4; i++) {
      const a = 1.28 + i * .33 + .4 * Math.sin(i - t * 5)
      steelArc(c, 49 + i * 12, a, 2.25, 11 - i * 2)
    }
    for (let i = 0; i < 125; i++) {
      const u = (t * (1 + noise(i + 14)) + noise(i)) % 1
      const a = 1.32 + u * 3.33
      const d = 32 + 78 * noise(i + 31)
      shard(c, d * Math.cos(a), d * Math.sin(a), 5 * Math.sin(u * Math.PI), a + 1.57, palette[i % 7])
    }
    at(c, 0, 0, 1.1, .21, () => guard(c))
    flash(c, -31, -20, 13)
  })
}

function enclosure(c: Pen, t: number, angle: number) {
  for (let i = 0; i < 4; i++) {
    at(c, 0, 0, ease(t * 3), angle + i * tau / 4 + t * 3.5, () => {
      c.scale(1, .35 + .14 * Math.sin(i + t * 6))
      steelArc(c, 103, angle + i * 3 + t * 8, 3.7, 8)
    })
  }
  burst(c, 1 - t, 123, 120)
  at(c, 0, 0, 1.19 * ease(2.5 * t), 0, () => guard(c))
}

function insignia(c: Pen, t: number, saved: boolean) {
  const u = ease(t * 3)
  const size = saved ? 1.84 - u : u
  at(c, 0, 0, size, saved ? .18 : -.65 * (1 - u), () => {
    if (!saved) silk(c, t)
    halo(c, 0, 0, 63, gold)
    seal(c)
    flash(c, 0, -43, 12)
  })
  burst(c, t, 110, 65, [rose, gold, ink])
}

export function underline(c: Pen, rows: Rect[], t: number) {
  const u = ease(t * 2.9)
  for (const [x, y, w, h] of rows) {
    const right = x + w * u
    const base = y + h
    c.beginPath()
    c.moveTo(x, base)
    c.quadraticCurveTo(x + w * u / 2, base + 8 * (1 - u), right, base)
    line(c, blue, 2.7)
    line(c, white, .9)
    for (let i = x + 7; i < right; i += 24) shard(c, i, base, 4, 0, wine)
    flash(c, right, base, 7)
  }
}

export function draw(c: Pen, kind: Action, t: number, { angle = 0 }: Cast) {
  const rise = ease(3 * t)
  switch (kind) {
    case 'clockwise':
      cyclone(c, t, angle)
      break
    case 'counterclockwise':
      reforge(c, t, angle)
      break
    case 'click':
      slash(c, t, -.49, .91)
      break
    case 'context':
      curtain(c, t, angle)
      break
    case 'middle':
      fireball(c, t)
      break
    case 'charge':
      charge(c, t)
      break
    case 'release':
      burst(c, t, 144, 175)
      at(c, 0, 0, rise, .21, () => {
        c.scale(.89, .79)
        steelArc(c, 116, t * 9, 4.85, 12)
        steelArc(c, 94, t * 9 + 1, 2.1, 5)
      })
      slash(c, t, -.7, 1.18)
      slash(c, t - .16, -.22)
      slash(c, t - .28, .36, .88)
      break
    case 'move':
      silk(c, t, .86)
      for (let i = 0; i < 55; i++) {
        const x = 200 * noise(i) - 100
        shard(c, x, 18 * Math.sin(x / 32 + t * 5 + 3) - x / 6 + 13 * noise(i + 2), 5 * noise(i + 8), -.4, palette[i % 7])
      }
      break
    case 'arrival':
    case 'save':
      insignia(c, t, kind === 'save')
      break
    case 'departure':
      c.rotate(-.13 - t * .28)
      c.scale(1 - .27 * t, 1 - .27 * t)
      disintegrate(c, t + .15)
      break
    case 'double':
      slash(c, t, -.75)
      slash(c, t - .15, .75)
      break
    case 'combo':
      for (let i = -1; i < 2; i++) {
        at(c, i * 26, i * 7, .85, -1.06 - i * .11, () => slash(c, t - .09 * (1 + i), 0))
      }
      break
    case 'cascade':
      for (let i = 0; i < 5; i++) {
        at(c, -71 + 34 * i, Math.sin(i * 2) * 29, .72, 1.82, () => slash(c, 1.45 * t - i * .13, 0))
      }
      burst(c, t, 140, 98)
      break
    case 'flick':
      c.rotate(angle)
      c.scale(1, .28)
      silk(c, t, .93)
      slash(c, t, 0)
      break
    case 'stroke':
      c.rotate(angle)
      slash(c, t, 0)
      at(c, -98 + 188 * rise, 0, .56, -.26, () => guard(c))
      break
    case 'wheel':
      c.rotate(angle)
      for (let i = 0; i < 3; i++) {
        at(c, 0, 110 * t - 92 + i * 28, 1 - .18 * i, 0, () => {
          c.scale(1, .52)
          steelArc(c, 80, -.02 + .58 * t, 2.67, 7)
        })
      }
      break
    case 'dwell':
      narcissus(c, t)
      burst(c, t, 91, 36, [rose, gold])
      break
    case 'selection':
      underline(c, [[-100, -52, 200, 30], [-100, -10, 146, 30], [-100, 32, 185, 30]], t)
      break
    case 'all':
      enclosure(c, t, 0)
      break
    case 'input':
      flash(c, 18, -17 * rise, 16, steel)
      burst(c, t, 66, 20, [blue, steel, wine])
      break
    case 'task':
      at(c, 0, 0, .79 * rise, 0, () => guard(c))
      c.beginPath()
      c.moveTo(-41, 3)
      c.lineTo(-15, 31)
      c.lineTo(-15 + 78 * rise, 31 - 82 * rise)
      line(c, wine, 8)
      line(c, '#ffe4ab', 4)
      burst(c, t, 78, 43, [rose, gold, blue])
      break
    case 'milestone':
      for (const sign of [-1, 1]) {
        at(c, sign * (96 - 60 * rise), 0, .85, sign * (-.26 + .54 * rise), () => cup(c, t))
      }
      burst(c, clamp((t - .2) * 1.34), 108, 95, [gold, wine, rose])
      break
    case 'focus':
      moon(c, t)
      break
    case 'roofs':
      at(c, -21, -26, .85 * rise, 0, () => narcissus(c, t))
      at(c, 0, 32, .98, -.15, () => silk(c, t))
      burst(c, t, 115, 61, [wine, rose, gold])
      break
    case 'shikai':
      c.rotate(.38)
      disintegrate(c, t)
      break
    case 'veranda':
      halo(c, 0, 0, 82, gold)
      at(c, 0, 17, 1.47 * rise, -.24 * Math.sin(7 * t), () => cup(c, t))
      break
    case 'storm':
      for (let i = 0; i < 6; i++) {
        const a = t * 12 + i * tau / 6
        at(c, 48 * rise * Math.cos(a), 48 * rise * Math.sin(a), rise, a, () => {
          steelArc(c, 69, -.72, 2.9, 9)
          crescent(c, 77, -.86, 1.79, 4, wine)
        })
      }
      burst(c, 1 - t, 142, 103)
      disc(c, 0, 0, 25 * rise, ink)
      flash(c, 0, 0, 40, rose)
      break
    case 'persimmon':
      at(c, 27, -12, .92, 0, () => moon(c, t))
      at(c, -18, 18, rise, 0, () => persimmons(c, t))
      break
  }
}
