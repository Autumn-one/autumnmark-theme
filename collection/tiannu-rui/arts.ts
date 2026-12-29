import { clamp, ease, noise, tau, type Pen, type Rect } from './api'
import { coral, disc, glint, gold, halo, ivory, jade, lotus, pearl, petal, red, ribbon, ring, shower, stroke, sweep, teal } from './brush'
import { isChapter, scenes, wagerDice } from './chapters'
import { deflect, gather, pearlWager, threeBlades, volley } from './dance'
import { court, die, knife, lantern } from './objects'
import type { Action, Cast } from './techniques'

export function underline(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, w, h] of rows) {
    const extent = w * ease(t * 2.3)
    if (extent < 1) continue
    const top = y + h - 1
    c.beginPath()
    c.moveTo(x, top)
    c.lineTo(x + extent, top)
    stroke(c, red, 1.5)
    for (let i = 8; i < extent; i += 13) pearl(c, x + i, top, 2.6, i % 3 === 0)
    glint(c, x + extent, top, 9)
  }
}

function curtains(c: Pen, t: number, open: boolean) {
  const u = open ? ease(t * 1.5) : 1 - t * t
  const w = u * 88 + 9
  if (open) lotus(c, 0, 28, 49 * u, .55 * t)
  else die(c, 0, 0, u * 24, 5 * t, .7)
  for (const sign of [-1, 1]) {
    const x = sign * w
    ribbon(c, v => [x * (.39 + .75 * Math.sin(v * 2.62)) + sign * 7 * Math.cos(v * 11), (v - .5) * 210], 43)
    lantern(c, x * .69, -36, 23, sign * (.54 - u * .7))
    for (let i = 0; i < 8; i++) {
      pearl(c, x * .77 - sign * Math.sin(i * .7 + 3 * t) * 5, -2 + i * 10, 3.4)
    }
  }
  shower(c, t, 96, 29, !open, true)
}

function silk(c: Pen, t: number, count: number) {
  for (let i = 0; i < count; i++) {
    const f = (s: number): [number, number] =>
      [(s - .5) * 218, 29 * Math.sin(s * tau + t * 5 + i * .63) + 16 * (i - (count - 1) / 2)]
    ribbon(c, f, 9 + count * 1.4, i % 3 === 2)
    for (let j = 0; j < 9; j++) {
      const p = (j / 9 + .76 * t) % 1
      const [x, y] = f(p)
      pearl(c, x, y - 6, 4 * Math.sin(p * Math.PI), j % 4 === 2)
    }
  }
}

function crest(c: Pen, t: number, rank: number) {
  const d = ease(2.3 * t)
  for (const sign of [-1, 1]) {
    ribbon(c, u => [sign * u * 102 * d, -54 * u * u + 23 * Math.sin(u * 7)], 17)
    for (let j = 1; j <= rank; j++) {
      const x = sign * (29 + j * 9)
      const y = (47 + 16 * Math.sin(j * .9 + t * 4)) * d
      c.beginPath()
      c.moveTo(x, -4)
      c.lineTo(x, y)
      stroke(c, gold, .85)
      pearl(c, x, y, 4.3, j % 2 === 0)
    }
  }
  court(c, 35 * d, t, false, 18)
  lotus(c, 0, 0, 28 * d, -t)
  pearl(c, 0, 0, 13 * d, true)
}

export function draw(c: Pen, kind: Action, t: number, cast: Cast) {
  if (isChapter(kind)) {
    scenes[kind](c, t)
    return
  }
  const u = ease(1.9 * t)
  const wave = Math.sin(t * Math.PI)
  const angle = cast.angle ?? 0
  switch (kind) {
    case 'clockwise':
      threeBlades(c, t, angle)
      break
    case 'counterclockwise':
      pearlWager(c, t, angle)
      break
    case 'click':
      sweep(c, 58 * u, 4.2 * u - 3.5, 2.83, 16)
      knife(c, (u - .5) * 62, 12 - u * 22, 1.94 * u - 2.15, 1.06)
      shower(c, t, 89, 17, false, true)
      break
    case 'context':
      wagerDice(c, t)
      break
    case 'middle':
      deflect(c, t)
      break
    case 'canopy':
      for (let i = 0; i < 6; i++) {
        c.rotate(tau / 6)
        ribbon(c, v => [35 * Math.sin(v * 4 + t * 4), -v * u * 111], 23)
        lantern(c, 35 * Math.sin(4 + t * 4), -u * 103, 16 * u, -t)
      }
      lotus(c, 0, 0, 40 * u, -2 * t)
      break
    case 'charge':
      gather(c, t)
      break
    case 'release':
      volley(c, t, cast.power ?? .63, false)
      break
    case 'salvo':
      volley(c, t, 1, true)
      break
    case 'move':
      silk(c, t, 1)
      petal(c, 110 * t - 50, 22 * Math.cos(t * 8), 16, 5 * t)
      break
    case 'arrival':
    case 'departure':
      curtains(c, t, kind === 'arrival')
      break
    case 'heading':
      crest(c, t, cast.power ?? 4)
      break
    case 'quote':
      for (const side of [-1, 1]) {
        c.beginPath()
        c.moveTo(side * 17, -34)
        c.quadraticCurveTo(side * (43 + u * 23), -53, side * 89, 23)
        stroke(c, gold, 1.8)
        petal(c, 83 * side, 21, 37, side * 1.92)
      }
      lantern(c, 0, 28 - u * 35, 48 * u, Math.sin(t * 5) * .2)
      break
    case 'double':
      for (const sign of [-1, 1]) {
        c.save()
        c.rotate(sign * .68)
        const x = (u - .52) * 102
        ribbon(c, v => [x - 109 * (1 - v), 19 * (1 - v) ** 2], 11, sign > 0)
        knife(c, x, 0, .29, 1.23, sign > 0)
        c.restore()
      }
      glint(c, 0, 0, wave * 29)
      break
    case 'combo':
      for (let i = 0; i < 3; i++) {
        const v = clamp(t * 1.36 - i * .18)
        const lift = 4 * v * (1 - v)
        const x = 47 * (i - 1)
        ribbon(c, s => [x + 12 * Math.sin(s * 6 + i), 73 - 137 * s * lift], lift * 11, i === 1)
        knife(c, x, 73 - lift * 137, tau * v, .79 * lift, i === 1)
      }
      break
    case 'cascade':
      for (let i = 0; i < 5; i++) {
        c.rotate(tau / 5)
        lotus(c, 0, -70 * u, 32 * ease(t * 2.9 - i * .17), 2 * t, false, 5)
      }
      glint(c, 0, 0, 29 * wave, coral)
      shower(c, t, 129, 50, false, true)
      break
    case 'flick':
      c.rotate(angle)
      ribbon(c, v => [v * 211 - 105, 2 - 8 * v * v], 11)
      knife(c, 152 * u - 81, -2, .19, .82)
      glint(c, 152 * u - 57, -5, wave * 22)
      break
    case 'stroke':
      c.rotate(angle)
      silk(c, t, 3)
      break
    case 'wheel':
      c.rotate(angle)
      for (let i = -3; i <= 3; i++) {
        const x = i * 16 + Math.cos(i + 4 * t) * 4
        const y = (t - .5) * 134 + 27 - Math.abs(i) * 15
        for (let n = 0; n < 5; n++) pearl(c, x, y - n * 12, 4.5 - n * .6, i % 2 === 0)
        petal(c, x, y, 26, Math.PI + Math.sin(i + 5 * t) * .3)
      }
      break
    case 'dwell':
      lantern(c, 0, 24 - t * 64, 49 * u, Math.sin(5 * t) * .26)
      for (let n = 0; n < 3; n++) {
        c.beginPath()
        c.ellipse(0, 60, 36 * u + 16 * n, 9 * u + 4 * n, 0, 0, tau)
        stroke(c, n % 2 ? teal : gold, 1.22)
      }
      break
    case 'selection':
      underline(c, [[-88, 16, 176, 10], [-88, -21, 125, 10], [-88, -58, 163, 10]], t)
      break
    case 'all':
      court(c, 103 * u, t, true)
      for (let i = 0; i < 55; i++) {
        const b = t * 4 + 2.4 * i
        const d = Math.sqrt(i) * u * 11
        pearl(c, d * Math.cos(b), d * Math.sin(b), 7, i % 4 === 0)
      }
      break
    case 'input':
      for (const side of [-1, 1]) petal(c, side * t * 17, -t * 37, 42 * wave, side * u)
      glint(c, 0, -7, wave * 17)
      break
    case 'task':
      die(c, 0, 2 - 22 * wave, 31, u * 5.91, -u * .54)
      c.beginPath()
      c.moveTo(-43, 9)
      c.lineTo(-10, 35)
      c.lineTo(-10 + 71 * u, 35 - 85 * u)
      stroke(c, ivory, 10)
      stroke(c, teal, 6)
      shower(c, t, 93, 26, true)
      break
    case 'save':
      c.rotate(-.15)
      c.scale(1.4 - u * .64, 1.4 - u * .64)
      halo(c, 0, 0, 96, gold)
      c.beginPath()
      c.roundRect(-55, -55, 110, 110, 18)
      stroke(c, red, 7)
      stroke(c, ivory, 2)
      lotus(c, 0, 0, 50, 0)
      shower(c, t, 112, 30)
      break
    case 'milestone':
      for (let i = 0; i < 18; i++) {
        const top = (t + noise(i + 1)) % 1
        lantern(c, noise(i + 33) * 209 - 104, 119 - top * 238, (9 + noise(i) * 17) * Math.sin(Math.PI * top), .2 * Math.sin(i + 5 * t))
      }
      shower(c, t, 126, 31)
      break
    case 'focus':
      halo(c, 0, 0, 112 * u, jade)
      ring(c, 79 * u, teal, 1, 0, tau * u)
      ring(c, 86 * u, gold, .65, -1.6, tau * u)
      lotus(c, 0, 0, 63 * u, -.5 * t, true, 12)
      for (let i = 0; i < 12; i++) {
        c.rotate(Math.PI / 6)
        disc(c, 100 * u, 0, 3, jade)
      }
      break
  }
}
