import { clamp, ease, noise, tau, type Pen, type Rect } from './api'
import { arc, bronze, flower, glow, gold, jade, leaf, mint, petal, place, ribbon, rose, scatter, star, stroke, sword } from './brush'
import { astrolabe, battleArray, cleave, cloudGate, dial, dipper, gather } from './scores'
import { game, lantern, lights, moon, parasol, pavilion, pendant, ripples } from './scenes'
import type { Action, Cast } from './techniques'

export function underline(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, w, h] of rows) {
    if (w <= 1) continue
    const end = x + w * ease(t * 1.7)
    const base = y + h + 1
    c.beginPath()
    c.moveTo(x, base)
    c.lineTo(end, base)
    stroke(c, jade, 1.4)
    for (let px = x; px < end; px += 64) star(c, px, base, 3.8)
    star(c, end, base, 6.6)
  }
}

function glide(c: Pen, t: number, blade: boolean) {
  const x = ease(t * 1.5) * 194 - 97
  c.beginPath()
  c.moveTo(-96, 0)
  c.quadraticCurveTo(-24, -13, x, 0)
  c.quadraticCurveTo(-16, 6, -96, 0)
  c.fillStyle = jade
  c.fill()
  stroke(c, gold, .91)
  if (blade) sword(c, x - 51, 0, 0, .6, false, t * 12)
  else {
    leaf(c, x, 0, .22, 19)
    for (let i = 0; i < 12; i++) {
      petal(c, x - noise(i) * 68, 20 * Math.sin(i + t * 6), i + t * 8, 10)
    }
  }
}

export function draw(c: Pen, kind: Action, t: number, cast: Cast) {
  const a = cast.angle ?? -.64
  const open = ease(t * 3.35)
  switch (kind) {
    case 'clockwise':
      cloudGate(c, t, a)
      break
    case 'counterclockwise':
      battleArray(c, t, a)
      break
    case 'click':
      arc(c, 94 * ease(t), '#d78849bc', 1.6 - t)
      scatter(c, t, 19, 92)
      leaf(c, -27 * open, 23, -.6, open * 28)
      flower(c, 0, 0, .77 * t, 47 * open, open)
      break
    case 'context':
      game(c, t)
      break
    case 'middle':
      astrolabe(c, t)
      break
    case 'charge':
      gather(c, t)
      break
    case 'release':
      cleave(c, t)
      break
    case 'move':
      for (let i = 0; i < 52; i++) {
        const u = i / 51
        const x = u * 192 - 96
        const y = 20 * Math.sin(8 * u - t * 4)
        if (i % 6 === 1) petal(c, x, y - 8, i + t * 4, u * 16)
        if (i % 8 === 3) leaf(c, x, y + 7, u, 8)
        glow(c, x, y, 8 * u, jade)
        if (i % 10 === 1) star(c, x, y, 5)
      }
      break
    case 'arrival':
      pavilion(c, t, false)
      break
    case 'departure':
      ripples(c, t, 6)
      for (let i = 0; i < 35; i++) {
        const a = i * 2.4 + t * 5
        const r = (22 + noise(i) * 83) * (1 - t)
        petal(c, r * Math.cos(a) + 68 * t ** 2, r * Math.sin(a), a + t * 5, 15 - 9 * t)
      }
      leaf(c, t * 90, 2, .32, 26)
      break
    case 'double':
      for (const side of [0, Math.PI]) {
        const color = side ? jade : rose
        ribbon(c, open * 87, side + tau * t, 4.8, 26, color, .05)
        const x = 41 * Math.cos(side + t * tau)
        const y = 41 * Math.sin(side + t * tau)
        glow(c, x, y, 36, color)
        star(c, x, y, 14, color)
      }
      break
    case 'combo':
      for (let i = 0; i < 3; i++) {
        const u = ease((t - i * .12) * 4)
        const angle = i * tau / 3 + 1.8 * u
        sword(c, 0, 0, angle, u, i === 2)
        ribbon(c, 86 * u, angle, 1.9, 12, i === 2 ? rose : jade, .02)
      }
      break
    case 'cascade':
      scatter(c, t, 44, 117)
      for (let i = 0; i < 19; i++) {
        const r = Math.sqrt(i) * 23
        const size = (26 - i * .73) * ease((t - i * .014) * 5)
        flower(c, r * Math.cos(i * 2.4 + t), r * Math.sin(i * 2.4 + t), i + t, size)
      }
      break
    case 'stroke':
    case 'flick':
      c.rotate(a)
      glide(c, t, kind === 'stroke')
      break
    case 'wheel':
      c.rotate(cast.angle ?? 0)
      ripples(c, t, 44 * t - 15)
      for (let i = -2; i <= 2; i++) leaf(c, 29 * i + 11 * Math.cos(t * 6 + i), 80 * (t - .5) + i * 12, i + t * 5, 13)
      break
    case 'dwell':
      star(c, 0, -72 + 79 * ease(t * 2.5), 11)
      leaf(c, 0, 15, .36, 34)
      ripples(c, clamp((t - .29) * 1.42), 13)
      break
    case 'selection':
      for (const y of [-30, 0, 30]) {
        const x = y === 30 ? 56 : 91
        c.beginPath()
        c.moveTo(-93, y)
        c.lineTo(x * open, y)
        stroke(c, jade, 1.7)
        for (let p = -93; p < x * open; p += 35) star(c, p, y, 7.5)
      }
      break
    case 'all':
      game(c, t, true)
      for (let i = 0; i < 4; i++) ribbon(c, 98 * open, i * tau / 4 + t * 5, 1.48, 10, jade, .12)
      break
    case 'input':
      leaf(c, 25, -48 * t, -.5 - t * .72, 35 * open)
      star(c, 46, -54 * t, 15, mint)
      break
    case 'task':
      lantern(c, 0, 20 - 54 * t, open * 1.49, .16 * Math.sin(7 * t))
      break
    case 'save':
      pendant(c, t)
      break
    case 'milestone':
      moon(c, 0, -54, 32 * open)
      lights(c, t, 26)
      break
    case 'focus':
      moon(c, 0, -43 * open, 47 * open)
      ripples(c, t, 33)
      ribbon(c, 89, t * 3, 3.1, 7, jade)
      break
    case 'parasol':
      parasol(c, t)
      break
    case 'strategy':
      game(c, t, true)
      dipper(c, t, 1.5)
      break
    case 'lantern':
      lights(c, t, 9)
      scatter(c, t, 26, 109)
      lantern(c, 0, -12, 1.32 * open, Math.sin(t * 6) * .13)
      break
    case 'sleeve':
      for (const angle of [t * 6, t * 6 + Math.PI]) {
        const r = 92 * open
        ribbon(c, r, angle, 4.15, 15, jade, .19)
        sword(c, Math.cos(angle) * r * .53, Math.sin(angle) * r * .53, angle + 2, open * .82, false, t * 8)
      }
      flower(c, 0, 0, -t * 3, 27 * open)
      break
    case 'stars':
      moon(c, -37, -38, 27 * open)
      dipper(c, t, 1.65)
      ripples(c, t, 46, 1.16)
      arc(c, 93 * open, bronze, 1, t, 2.45)
      break
    case 'home':
      dial(c, -t * .8, open * 102, jade)
      pavilion(c, t, true)
      place(c, 0, 0, 0, ease((t - .24) * 3), () => pendant(c, t))
  }
}
