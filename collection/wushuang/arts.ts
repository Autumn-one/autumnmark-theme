import { clamp, ease, noise, tau, type Pen, type Rect } from './api'
import { arsenal, charge, crest, formation, release, seal } from './arsenal'
import { blades, disc, fire, gold, gradient, ice, light, lineLight, maple, ring, shape, sparks, star, stroke, sword, teal } from './forge'
import { bird, rising, thirteenth } from './vermilion'
import type { Action, Cast } from './techniques'

function frost(c: Pen, t: number, direction: number) {
  const radius = 14 + ease(t * 3.8) * 63
  c.save()
  c.translate(direction * radius * .34, 0)
  c.rotate(t * .42)
  light(c, 0, 0, radius * 1.4, ice)
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    c.beginPath()
    c.moveTo(0, -radius)
    c.lineTo(radius * .866, -radius * .5)
    c.lineTo(0, 0)
    c.closePath()
    c.fillStyle = gradient(c, 0, -radius, 0, 0, '#b9ffffc4', '#0f8dc64a', '#0f73bb9b')
    c.fill()
    lineLight(c, '#168cb2', 1)
    for (const side of [1, -1]) {
      c.beginPath()
      c.moveTo(side * 22, -radius * .9)
      c.lineTo(0, -radius * .6)
      c.lineTo(side * 10, -radius * .76)
      lineLight(c, ice, .95)
    }
    sword(c, 0, -radius, .12, 48, 1, 26)
  }
  c.rotate(-t * .42)
  sword(c, 0, 0, -tau / 4, radius * 1.57, 1)
  star(c, 0, -radius * .75, 18, ice)
  sparks(c, t, 39, 102, ice, 32)
  c.restore()
}

function cut(c: Pen, t: number, a: number, id: number, span = 92) {
  const color = blades[id][1]
  const x = span * (1.8 * ease(t * 1.27) - .94)
  c.save()
  c.rotate(a)
  c.beginPath()
  c.moveTo(-span, 7)
  c.quadraticCurveTo(x * .36 - 29, -6, x, 0)
  lineLight(c, color, 2)
  sword(c, x, 0, 0, 66, id, 48)
  star(c, x + 33, 0, 14, color, .3)
  light(c, 0, 0, 32 * Math.sin(Math.PI * t), color)
  sparks(c, t, 22, 74, color)
  c.restore()
}

function butterfly(c: Pen, x: number, y: number, r: number, t: number) {
  c.save()
  c.translate(x, y)
  c.rotate(.31 * Math.sin(t * 9))
  c.scale(r * (.6 + .33 * Math.sin(24 * t)) / 20, r / 20)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    shape(c, 'M0 2Q-2 -12 22 -18Q24 -5 14 0C23 3 12 16 6 16Q7 8 0 2',
      gradient(c, 0, 0, 19, -9, '#582569', '#cf4da8', '#ffa858', '#f54151'), '#ffe99a', 1)
    shape(c, 'M2 0Q12 -12 21 -16L7 -2L15 1L7 0L10 12Z', '#ffdb86')
    disc(c, 11, 6, 2, '#b03366')
    c.restore()
  }
  sword(c, 0, 0, -tau / 4, 29, 4)
  c.restore()
}

function apple(c: Pen, t: number) {
  c.save()
  c.translate(0, 26 * (1 - ease(t * 4)) + 7 * Math.sin(t * tau))
  c.rotate(.14 * Math.sin(t * 9))
  light(c, 0, 0, 78, gold)
  shape(c, 'M0 -23C-44 -48 -51 12 -25 33Q-14 41 0 35Q25 46 36 12C46 -23 23 -39 0 -23',
    gradient(c, -28, -32, 30, 26, '#ffbc4c', '#f14118', '#a61924', '#fe8d1b'), '#aa3421', 1.5)
  shape(c, 'M-28 2Q-29 -19 -12 -20Q-25 -13 -28 2', '#ffeeb0')
  shape(c, 'M0 -18Q-2 -39 14 -50L18 -47Q1 -35 2 -18', '#73461f')
  shape(c, 'M3 -33Q-5 -55 -27 -51Q-18 -33 3 -33', teal, '#bdcc64', 1)
  star(c, -23, -15, 11)
  const angle = t * tau
  sword(c, Math.cos(angle) * 70, Math.sin(angle) * 50, angle + tau / 4, 49, 0, 23)
  c.restore()
}

function leaves(c: Pen, t: number, n: number) {
  for (let i = 0; i < n; ++i) {
    const p = (noise(i) + t) % 1
    maple(c, 121 * (noise(i + 29) - .5) + Math.cos(p * 7 + i) * 27, 149 * p - 74, 27 * Math.sin(p * Math.PI), p * 5 + i)
  }
}

function shower(c: Pen, t: number, n: number, a: number) {
  c.save()
  c.rotate(a)
  for (let i = 0; i < n; i++) {
    const u = (i + .5) / n - .5
    const p = clamp(t * 1.67 - noise(i) * .55)
    const y = -105 + ease(p) * (164 - Math.abs(u) * 68)
    sword(c, u * 175, y, tau / 4, 68 - Math.abs(u) * 43, i, 62)
    star(c, u * 175, y + 32 - Math.abs(u) * 21, p * 11, blades[i % 12][1])
  }
  c.restore()
}

export function underline(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, w, h] of rows) {
    const right = x + w * ease(t * 1.6)
    c.beginPath()
    c.moveTo(x, y + h)
    c.lineTo(right, y + h)
    lineLight(c, gold, .76)
    star(c, right, y + h, 5, teal)
  }
}

export function draw(c: Pen, kind: Action, t: number, cast: Cast) {
  const a = cast.angle ?? 0
  const p = ease(t * 2.8)
  switch (kind) {
    case 'clockwise':
      formation(c, t, a)
      break
    case 'counterclockwise':
      rising(c, t, a)
      break
    case 'charge':
      charge(c, t)
      break
    case 'release':
      release(c, t, cast.power ?? .62)
      break
    case 'phoenix':
      thirteenth(c, t)
      break
    case 'arrival':
    case 'departure':
    case 'middle':
    case 'city':
      arsenal(c, t, kind)
      break
    case 'context':
      frost(c, t, a || -1)
      break
    case 'click':
      cut(c, t, -.61, 0, 76)
      break
    case 'double':
      for (const sign of [-1, 1]) cut(c, t, sign * .71, sign < 0 ? 10 : 11)
      break
    case 'combo':
      for (let i = 0; i < 3; i++) {
        c.translate(0, i ? 27 : -27)
        cut(c, clamp(t * 1.36 - i * .18), -.32, i)
      }
      break
    case 'cascade':
      for (let i = 0; i < 5; i++) {
        c.rotate(tau / 5)
        sword(c, 0, -97 + p * 48, tau / 4, 74, i, 35)
      }
      star(c, 0, 0, 53 * p, gold, t)
      sparks(c, t, 52, 92, gold)
      break
    case 'flick':
      cut(c, t, a, 5, 113)
      break
    case 'stroke':
      cut(c, t, a, 6, 118)
      c.rotate(a)
      for (const side of [-1, 1]) {
        c.beginPath()
        c.moveTo(-99, 0)
        c.quadraticCurveTo(0, side * 88 * p, 100, 0)
        lineLight(c, teal, 1.6)
      }
      break
    case 'dwell':
      apple(c, t)
      break
    case 'wheel':
      c.rotate(a)
      leaves(c, t, 11)
      sword(c, 0, 155 * t - 79, tau / 4, 64, 3, 43)
      break
    case 'selection':
      for (let i = -1; i <= 1; i++) {
        const y = i * 32
        c.fillStyle = '#35bfbb38'
        c.fillRect(-73, y - 20, 146 * p, 20)
        underline(c, [[-73, y - 23, 146, 23]], t)
      }
      break
    case 'all':
      shower(c, t, 12, .65)
      crest(c, 91 * p, t)
      break
    case 'input':
      for (let i = 0; i < 9; i++) {
        disc(c, Math.cos(i * 4) * t * 62, -t * 99 * noise(i + 6), 7 * (1 - t), i % 2 ? teal : gold)
      }
      star(c, 0, 0, 26 * (1 - t), teal)
      break
    case 'task':
      c.beginPath()
      c.moveTo(-39, -2)
      c.lineTo(-11, 28)
      c.lineTo(-11 + 69 * p, 28 - 77 * p)
      lineLight(c, teal, 5)
      sword(c, -11 + 69 * p, 28 - 77 * p, -.84, 52, 8)
      sparks(c, t, 35, 72, gold)
      break
    case 'save':
      c.rotate(-.12)
      c.scale(1.5 - p * .5, 1.5 - p * .5)
      seal(c, '双', 43, '#ac2717')
      crest(c, p * 72, t, fire)
      sparks(c, t, 22, 99, gold)
      break
    case 'milestone':
      for (let i = 0; i < 4; ++i) {
        c.beginPath()
        c.moveTo(-108, 57 + 7 * i)
        for (let j = 1; j < 15; j++) c.lineTo(15 * j - 108, 48 + i * 7 - noise(j + i * 9) * (46 - i * 8))
        stroke(c, i % 2 ? gold : teal, 1.4)
      }
      shower(c, t, 9, -.28)
      sparks(c, t, 88, 113, gold, -30)
      break
    case 'focus':
      c.save()
      c.scale(1, .39)
      for (let i = 0; i < 4; ++i) ring(c, 113 * ((i / 4 + t) % 1), i % 2 ? teal : gold, 1.2)
      c.restore()
      sword(c, 0, -28, -tau / 4, 87 * p, 8)
      star(c, 0, -71, 15, teal)
      break
    case 'quote':
      for (let i = 0; i < 6; ++i) {
        const angle = tau * i / 6 + t * 3
        butterfly(c, Math.cos(angle) * 80 * p, Math.sin(angle) * 54 * p - t * 27, 17 + i * 2, t + i)
      }
      sparks(c, t, 32, 86, '#bb369d')
      break
    case 'heading':
      for (let i = 1; i <= 4; i++) ring(c, i * 19 * p, i % 2 ? teal : gold, 1.3, t * tau + i, 4)
      cut(c, t, .06, 2)
      break
    case 'sign':
      cut(c, t, -.07, 0)
      cut(c, t, -tau / 4, 1)
      star(c, 0, 0, 54, ice)
      break
    case 'smile':
      leaves(c, t, 8)
      butterfly(c, 46 * Math.sin(t * tau), 45 - t * 112, 47, t)
      break
    case 'fan':
      for (let i = -2; i <= 2; ++i) {
        c.save()
        c.translate(0, 49)
        c.rotate(i * p * .52)
        sword(c, 0, -81 * p, -tau / 4, 92, i + 2, 46)
        c.restore()
      }
      sparks(c, t, 42, 91, teal)
      break
    case 'shadow':
      shower(c, t, 7, 1.28)
      cut(c, t, 2.8, 5, 106)
      break
    case 'forget':
      for (let i = 0; i < 7; i++) {
        const theta = t * 4 + i * tau / 7
        sword(c, Math.cos(theta) * 78, Math.sin(theta) * 67, theta + tau / 4, 45, 9, 26)
      }
      seal(c, '忘', p * 31)
      break
    case 'challenge':
      crest(c, 94 * p, t * 2)
      for (let i = 0; i < 10; i++) {
        const x = (i - 4.5) * 19.6
        sword(c, x, 74 - 115 * p + Math.abs(x) * .52, -tau / 4, 81, i, 54)
      }
      sparks(c, t, 97, 123, gold)
      break
    case 'vermilion':
      bird(c, t)
      sword(c, 0, 17, -tau / 4, 129 * p, 12)
      star(c, 0, 0, 22, fire)
      break
    case 'move': {
      const x = t * 180 - 90
      c.beginPath()
      for (let i = -94; i <= x; ++i) c.lineTo(i, 19 * Math.sin(i * .045))
      lineLight(c, teal, 1.3)
      sword(c, x, 19 * Math.sin(x * .045), Math.atan(.855 * Math.cos(x * .045)), 42, 9)
      break
    }
  }
}
