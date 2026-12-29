import type { Pen } from './api'
import { cut, nineTails, realm } from './formations'
import { burst, clamp, fleck, glint, gold, gradient, halo, iris, jade, mask, noise, out, pearl, ring, rose, stroke, turn } from './ink'

function silk(c: Pen, t: number, distance: number, count: number, color: string, twist: number) {
  c.save()
  c.rotate(t * twist)
  const g = gradient(c, 0, 0, distance, 0, color + '00', color, '#fff9dc', color + '50')
  for (let i = 0; i < count; i++) {
    c.rotate(turn / count)
    const radius = distance * (.84 + .16 * Math.sin(i + t * 9))
    const bend = radius * (.4 + .35 * Math.cos(i + t * 8))
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(radius * .28, -bend, radius * .85, bend, radius, 0)
    c.bezierCurveTo(radius * .63, bend * .63, radius * .21, -bend * 1.23, 0, 0)
    c.fillStyle = g
    c.fill()
    stroke(c, color, 1)
    glint(c, radius, 0, 8.5, '#ffbd47')
  }
  c.restore()
}

function touch(c: Pen, t: number) {
  const u = out(1.45 * t)
  halo(c, 0, 0, 190 * u, rose)
  for (let i = 0; i < 4; i++) {
    ring(c, 152 * u, '#ed5c97', 4, t * 3 + i * turn / 4, 1.2)
    ring(c, 141 * u, '#ffb957', 2, -t * 4 + i * turn / 4, .86)
  }
  pearl(c, 0, 0, 68 * Math.sin(Math.PI * t) + 4, t)
  burst(c, t, 27, 180, rose, true)
}

function mirrors(c: Pen, t: number) {
  const spread = Math.sin(Math.PI * out(.86 * t))
  const x = 112 * spread
  const y = 38 * Math.sin(t * turn)
  for (const sign of [-1, 1]) {
    const color = sign > 0 ? rose : iris
    c.save()
    c.translate(x * sign, y * sign)
    c.rotate(sign * (.56 - t * .7))
    c.save()
    c.scale(.64, 1)
    for (let i = 0; i < 3; i++) {
      ring(c, 128 - 8 * i, i % 2 ? '#eeb658' : color, 2, i + sign * t * 4, 4.74)
    }
    c.restore()
    silk(c, t, spread * 116, 4, color, sign * 3)
    mask(c, 0, 0, .37 + .72 * spread, -.22 * sign, color)
    c.restore()
  }
  burst(c, t, 38, 210, '#bd5ed6', true)
  pearl(c, 0, 0, 13 + 23 * (1 - spread), t)
}

function gather(c: Pen, t: number) {
  for (let i = 0; i < 45; i++) {
    const a = i * 2.4 + t * 5.7
    const u = (noise(i) + t * 1.87) % 1
    const r = 202 - 155 * u
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    fleck(c, x, y, 8 * u, a + .58, i % 2 ? rose : gold)
  }
  silk(c, t, 153, 5, rose, -4)
  ring(c, 118, '#99206885', 2)
  ring(c, 118, '#ffae22', 5, -Math.PI / 2, turn * t)
  glint(c, Math.sin(t * turn) * 118, -Math.cos(t * turn) * 118, 18, gold)
  pearl(c, 0, 0, 19 + t * 58, t)
}

function release(c: Pen, t: number) {
  const open = out(t * 2.3)
  const radius = 184 * open
  halo(c, 0, 0, 242, rose)
  for (let i = 0; i < 3; i++) {
    c.save()
    c.rotate(i * turn / 3 - t * 1.5)
    c.scale(1, .35 + .16 * Math.sin(t * 7))
    ring(c, radius, '#bd2975', 4)
    ring(c, radius - 7 * open, '#fff1b3', 3)
    c.restore()
  }
  silk(c, t, 208 * open, 9, '#ec3870', 1.6)
  for (let i = 0; i < 9; i++) {
    const a = turn * i / 9 + t * 1.6
    const d = radius * (.7 + .18 * Math.sin(i + t * 9))
    pearl(c, d * Math.cos(a), d * Math.sin(a), 17 * open, t + i)
  }
  burst(c, t, 104, 254, rose, true)
  pearl(c, 0, 0, 48 * (1 - t) + 8, t)
  c.save()
  c.rotate(t * 1.8)
  for (let i = 0; i < 3; i++) {
    c.rotate(turn / 3)
    c.save()
    c.scale(.16, 1)
    glint(c, 0, 0, 107 * Math.sin(t * Math.PI) ** 3)
    c.restore()
  }
  c.restore()
}

function sprout(c: Pen, depth: number, seed: number, length: number, t: number) {
  const growth = out(5.6 * t - .38 * (6 - depth))
  if (!growth) return
  const bend = (noise(seed) - .5) * length * .72
  const h = length * growth
  c.beginPath()
  c.moveTo(0, 0)
  c.quadraticCurveTo(bend * 1.3, -h * .6, 0, -h)
  stroke(c, '#995537', depth * 1.85 + .6)
  stroke(c, '#ffd586', depth * 1.26)
  c.translate(0, -h)
  if (depth > 0) {
    for (const side of [-1, 1]) {
      c.save()
      c.rotate(side * (.4 + noise(seed + side) * .55) * growth)
      sprout(c, depth - 1, seed * 2 + side, length * (.68 + noise(seed + side * 3) * .27), t)
      c.restore()
    }
  } else {
    for (let i = 0; i < 6; i++) {
      c.rotate(turn / 6)
      const color = i % 3 === 0 ? '#fff383' : noise(seed - i) < .55 ? '#228974' : '#7fe0a1'
      fleck(c, 0, -5, growth * (14 + 11 * noise(i + seed)), i * .12, color, true)
    }
    if (seed % 3 === 0) {
      halo(c, 0, 0, 26, gold)
      glint(c, 0, 0, 14)
    }
  }
}

function awaken(c: Pen, t: number) {
  c.save()
  c.translate(0, 114)
  c.save()
  c.scale(1, .23)
  for (let j = 1; j <= 3; j++) ring(c, 67 * j * out(3 * t), j % 2 ? '#36a690' : '#f5ac44', 4)
  c.restore()
  halo(c, 0, -122, 213, jade)
  sprout(c, 6, 6, 68, t)
  c.restore()
  burst(c, t, 67, 236, '#e6a343', true)
  pearl(c, 0, 0, 9 + Math.sin(Math.PI * t) * 12, t)
}

function returnToPearl(c: Pen, t: number) {
  const close = 1 - t ** 1.65
  silk(c, t, 212 * close, 7, iris, -4)
  for (let i = 0; i < 3; i++) {
    const a = turn * i / 3 - t * 4
    mask(c, Math.sin(a) * close * 126, Math.cos(a) * close * 109, .65 * close, -a)
  }
  pearl(c, 0, 0, 23 + 24 * t, t)
  burst(c, 1 - t, 46, 200, rose)
}

function drift(c: Pen, t: number) {
  for (let j = 0; j < 3; j++) {
    const y = 15 * j - 25
    const wind = Math.sin(t * 5) * 80
    c.beginPath()
    c.moveTo(-190 + t * 147, y)
    c.bezierCurveTo(-70, y + wind, 70, y - wind, 48 + t * 147, y)
    stroke(c, gradient(c, -182, 0, 182, 0, '#ec7aac00', j === 1 ? gold : rose, '#fff6ea00'), j === 1 ? 5 : 2.5)
  }
  for (let j = 0; j < 18; j++) {
    const k = t + noise(j) * .5 - .26
    fleck(c, k * 316 - 158, 48 * Math.sin(7 * k + j), 7 + noise(j) * 8, k * 9, j % 4 ? rose : gold, true)
  }
}

function wink(c: Pen, t: number) {
  mask(c, 0, 8 * Math.cos(t * turn), .55 + out(t * 3) * 1.06, Math.sin(turn * t) * .21)
  burst(c, t, 26, 170, '#f278ac', true)
}

function brand(c: Pen, t: number) {
  const r = 120 * out(t * 4)
  for (let i = 0; i < 4; i++) {
    c.rotate(turn / 4)
    ring(c, r, rose, 6, .17, 1.2)
    fleck(c, r, 0, 22, Math.PI / 2, gold)
  }
  mask(c, 0, 0, 1.44, 0)
  burst(c, t, 28, 149, gold)
}

export const spells = { touch, mirrors, realm, gather, release, cut, nineTails, awaken, returnToPearl, drift, wink, brand }
export type Spell = keyof typeof spells
export const chapters: Spell[] = ['release', 'nineTails', 'cut', 'realm', 'awaken']
export const duration: Record<Spell, number> = {
  touch: 680, mirrors: 1320, realm: 2170, gather: 1350, release: 1820, cut: 1980, nineTails: 2360,
  awaken: 1760, returnToPearl: 880, drift: 790, wink: 1080, brand: 930
}

export function paint(c: Pen, spell: Spell, x: number, y: number, radius: number, t: number, angle = 0) {
  const opacity = Math.min(clamp(t * 13), spell === 'gather' ? 1 : clamp((1 - t) * 3.6))
  if (!opacity || radius <= 0) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(radius / 200, radius / 200)
  c.globalAlpha *= opacity
  spells[spell](c, t)
  c.restore()
}
