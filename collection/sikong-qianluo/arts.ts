import { clamp, ease, noise, tau, type Pen, type Rect } from './api'
import { arc, bird, blue, burst, dot, feather, glow, gold, ice, ink, jade, orbit, petals, silk, star, stroke, sun, white } from './brush'
import { guard, hundredBirds, wildfire } from './phoenix'
import { breakthrough, charge, spear, thrust } from './spear'
import { cloud, cloudburst, crescent, ripples, tower } from './storm'
import type { Action, Cast } from './techniques'

export function underline(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, w, h] of rows) {
    if (w < 1 || h <= 0) continue
    const tip = w * ease(t * 1.6)
    const r = Math.min(7, h * .28)
    c.beginPath()
    c.moveTo(x, y + h)
    c.quadraticCurveTo(x + tip * .58, y + h + 2.4, x + tip, y + h + 1)
    stroke(c, jade, 1.6)
    c.lineTo(x + tip - r, y + h - 1)
    stroke(c, gold, .83)
    star(c, x + tip, y + h + 1, r)
  }
}

function seal(c: Pen, t: number) {
  c.save()
  c.rotate(-.19)
  const size = 1.62 - .62 * ease(t * 3)
  c.scale(size, size)
  c.beginPath()
  c.roundRect(-43, -43, 86, 86, 9)
  c.fillStyle = '#a72a1de3'
  c.fill()
  stroke(c, sun, 2.4)
  c.beginPath()
  c.roundRect(-38, -38, 76, 76, 7)
  stroke(c, white, 1)
  c.font = 'bold 34px STKaiti,KaiTi,serif'
  c.textAlign = 'center'
  c.fillStyle = white
  c.fillText('雪月', 0, 8)
  c.translate(0, 23)
  spear(c, 0, .33, t)
  c.restore()
  burst(c, (t - .16) * 1.31, 104, 23, true)
}

function lantern(c: Pen, x: number, y: number, s: number) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  glow(c, 0, 0, 39, gold)
  dot(c, 0, 0, 15, silk)
  for (const ratio of [.45, .78]) {
    c.save()
    c.scale(ratio, 1)
    orbit(c, 15, sun, .94)
    c.restore()
  }
  c.fillStyle = '#9f4520'
  c.fillRect(-8, -16, 16, 4)
  c.fillRect(-8, 12, 16, 4)
  c.fillRect(-1, 14, 2, 13)
  star(c, 0, 0, 9, white)
  c.restore()
}

function flock(c: Pen, t: number, count: number) {
  for (let i = 0; i < count; i++) {
    const u = (noise(i + 1) + t) % 1
    const a = t * 3.5 + i * 2.39
    const x = Math.cos(a) * (88 - 51 * u)
    const y = 105 - 209 * u
    bird(c, x, y, (19 + noise(i + 4) * 17) * Math.sin(u * Math.PI), -1.58 - .83 * Math.sin(a), u * 27, i % 3 ? ink : jade)
  }
}

function jewels(c: Pen, t: number) {
  const open = ease(t * 4)
  for (const sign of [-1, 1]) {
    const color = sign === -1 ? jade : blue
    c.save()
    c.scale(sign, open)
    c.translate(33 * open, 0)
    glow(c, 0, 0, 48, color)
    c.rotate(-.31)
    c.beginPath()
    c.moveTo(-27, 0)
    c.quadraticCurveTo(0, -31, 39, -10)
    c.quadraticCurveTo(16, 24, -27, 0)
    stroke(c, ink, 3)
    orbit(c, 12, color, 7)
    dot(c, 0, 0, 7, ink)
    star(c, 4, -4, 7, white)
    arc(c, 46, 3 + t * 3, 2.82, 10, color)
    c.restore()
  }
}

export function draw(c: Pen, kind: Action, t: number, cast: Cast) {
  const a = cast.angle ?? -.38
  const spin = tau * t
  const u = ease(t * 2.2)
  switch (kind) {
    case 'clockwise':
      hundredBirds(c, t, a)
      break
    case 'counterclockwise':
      cloudburst(c, t, a)
      break
    case 'context':
      guard(c, t)
      break
    case 'middle':
      wildfire(c, t)
      break
    case 'charge':
      charge(c, t)
      break
    case 'release':
      thrust(c, t, -.3, cast.power ?? .66)
      break
    case 'breakthrough':
      breakthrough(c, t)
      break
    case 'click':
      c.translate(-32 * u, 11 * u)
      thrust(c, t, -.39, .14)
      break
    case 'double':
      jewels(c, t)
      break
    case 'combo':
      for (let i = -1; i <= 1; i++) {
        const p = clamp((t - .084 * (i + 1)) * 1.32)
        const angle = -.28 + .39 * i
        spear(c, angle, .72, p, 120 * (ease(p * 2.3) - 1), i * 14)
        star(c, 68, Math.sin(angle) * 73 + i * 14, 13 * ease(p * 3), gold)
      }
      burst(c, t, 102, 27)
      break
    case 'cascade':
      for (let i = 0; i < 5; i++) {
        c.rotate(tau / 5)
        arc(c, 73 * u, t * 4, 1.04, 11, silk)
        feather(c, Math.cos(t * 4) * u * 72, Math.sin(t * 4) * u * 72, 43, 2.77 + t * 4, jade)
      }
      petals(c, t, 28)
      spear(c, t * 5, .68, t)
      break
    case 'move':
      for (let i = 0; i < 47; i++) {
        const p = t - i * .012
        const x = 165 * p - 48
        const y = Math.sin(p * 8) * 22
        dot(c, x, y, 2.9 - i / 17, i % 2 ? gold : jade)
        if (i % 11 === 0) feather(c, x, y, 21, p * 3 + .41, i % 2 ? blue : jade)
      }
      spear(c, Math.cos(t * 8) * .57, .32, t, t * 165 - 48, Math.sin(t * 8) * 22)
      break
    case 'arrival':
      tower(c, t)
      flock(c, t, 8)
      break
    case 'departure':
      crescent(c, (76 - 35 * t) * (1 - t ** 4), -.45 - t, ice)
      arc(c, 88 - 66 * t, -spin, -4.6, 13, blue)
      spear(c, -.4 + t * 4.7, 1 - t, t)
      for (let i = 0; i < 12; i++) {
        const angle = i * tau / 12 - spin
        const d = 97 * (1 - t)
        feather(c, d * Math.cos(angle), d * Math.sin(angle), 29 * (1 - t), angle, jade)
      }
      break
    case 'heading':
      cloud(c, -83 * u, -9, .72)
      cloud(c, 83 * u, 11, .91)
      spear(c, -.79 + .8 * u, 1.05, t, 175 * (u - 1))
      break
    case 'quote':
      for (let i = 0; i < 5; i++) {
        const x = (t * 2 - 1) * 96 - 22 * Math.abs(i - 2)
        bird(c, x, (i - 2) * 18, 37, -.2, t * 18 + i)
        star(c, x - 15, (i - 2) * 18, 5)
      }
      cloud(c, 66 * t, 44, .78)
      break
    case 'flick':
      c.rotate(a)
      arc(c, 102, 1.7 * u, 2.81, 24, jade, .31)
      spear(c, 0, .81, t, (u - .78) * 140)
      break
    case 'stroke':
      c.rotate(a)
      petals(c, t, 21)
      for (let i = 0; i < 5; i++) {
        const d = (i - 2) * 17
        c.beginPath()
        c.moveTo(-95, d)
        c.bezierCurveTo(-37, -d, 8, Math.cos(spin) * d, 93 * u, 0)
        stroke(c, i % 2 ? silk : gold, 3.1 - t * 2)
      }
      star(c, 93 * u, 0, 15)
      break
    case 'wheel':
      petals(c, t, 18)
      ripples(c, t, 46, 91)
      break
    case 'updraft':
      arc(c, 70, spin - 2.42, 3.1, 16, jade)
      flock(c, t, 13)
      break
    case 'dwell':
      spear(c, -.72, .75, t, -49, 48)
      bird(c, 8, -14 - 51 * (1 - u), 55, -.04, 10 * t)
      break
    case 'selection':
      underline(c, [[-79, -36, 151, 19], [-79, -9, 162, 19], [-79, 18, 98, 19]], t)
      break
    case 'all':
      for (let i = 0; i < 99; i++) {
        const p = (noise(i) + t * .81) % 1
        star(c, (noise(i + 2) - .5) * 236 + 8 * Math.sin(spin + i), p * 186 - 93, 1.5 + 5 * noise(i + 19), i % 3 ? jade : blue)
      }
      for (let i = 0; i < 3; i++) cloud(c, (i - 1) * 69, 43 + i % 2 * 21, 1)
      break
    case 'input':
      feather(c, 0, 8 - t * 54, 50, .57 + t)
      star(c, 7, 0, 24 * (1 - t))
      break
    case 'task':
      arc(c, 52, spin, tau * u, 13, silk)
      c.beginPath()
      c.moveTo(-37, 0)
      c.lineTo(-14, 24 * u)
      c.lineTo(-14 + 66 * u, 24 * u - 72 * u)
      stroke(c, jade, 9)
      stroke(c, sun, 2.1)
      burst(c, t, 87, 17, true)
      break
    case 'save':
      seal(c, t)
      break
    case 'milestone':
      flock(c, t, 29)
      for (const side of [-1, 1]) {
        c.save()
        c.scale(side, 1)
        for (let i = 0; i < 9; i++) feather(c, i * 6, 20 - i, (101 - i * 5) * u, .15 + i * .175, i % 2 ? gold : jade)
        c.restore()
      }
      spear(c, -1.57, .99, t, 0, 135 * (1 - u))
      break
    case 'focus':
      crescent(c, 45 * u, -.76, '#ffcb61')
      ripples(c, t * .68, 49, 111)
      break
    case 'wind':
      for (let i = 0; i < 3; i++) {
        arc(c, (55 + 21 * i) * u, spin + i * 1.6, 3.12, 11, i ? jade : gold, .73)
        feather(c, -36 + i * 33, 4 + Math.cos(spin + i) * 39, 49, t * 3 + i * .81, i === 1 ? blue : jade)
      }
      break
    case 'ride':
      for (let i = 0; i < 5; i++) {
        const p = ease((t - .076 * i) * 5)
        if (p === 0) continue
        c.save()
        c.translate(-73 + 34 * i, 38 - i * 17 + (i % 2 ? 12 : -12))
        c.rotate(1.05)
        orbit(c, 12 * p, ink, 4.1, 0, 1.12, -.74, 4.64)
        orbit(c, 12 * p, gold, 1, 0, 1.12, -.74, 4.64)
        burst(c, t - .076 * i, 44, 14)
        c.restore()
      }
      break
    case 'silver':
      crescent(c, 72 * u, t * 2.2, ice)
      arc(c, 86, spin, 4.9, 10, blue)
      spear(c, -1.4 + u * 1.39, 1.09, t)
      break
    case 'rest':
      glow(c, 0, 0, 70, gold)
      dot(c, 0, 0, 25 * u, sun)
      for (let i = 0; i < 4; i++) cloud(c, (i % 2 ? 1 : -1) * (16 + 57 * u), (i - 1.5) * 25, .86)
      petals(c, t * .43, 9, true)
      break
    case 'magpie':
      petals(c, t, 29)
      bird(c, 56 * Math.sin(spin - 2.55), 14 * Math.cos(spin), 81, -.52, 26 * t)
      feather(c, -28, 37 * t, 36, 4 * t, blue)
      break
    case 'gate':
      for (let i = 0; i < 9; i++) {
        const p = (t * .76 + noise(i + 28)) % 1
        lantern(c, (i - 4) * 23 + Math.cos(spin + i) * 11, 110 - p * 215, (i === 4 ? 1.77 : .84) * Math.sin(p * Math.PI))
      }
      break
    case 'sky':
      for (const sign of [-1, 1]) {
        for (let i = 0; i < 8; i++) {
          const k = (i * .05 + .19)
          spear(c, -1.62 + sign * (.43 + t * 1.2), k, t, sign * (i * 6 + 47 * u), i * 13 - 49)
        }
      }
      spear(c, -1.57, 1.15, t, 0, 128 * (1 - u))
      burst(c, t, 108, 41)
      break
    case 'moon':
      glow(c, 0, -10, 94, ice)
      dot(c, 0, -10, u * 52, white)
      orbit(c, u * 52, gold, .92, -10)
      for (const side of [-1, 1]) {
        const theta = t * 4 + side * tau / 4
        bird(c, 59 * Math.cos(theta), 47 * Math.sin(theta) - 10, 37, theta + 1.57, 22 * t + side)
      }
      ripples(c, t, 57, 96)
      break
    default:
      kind satisfies never
  }
}
