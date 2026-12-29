import { clamp, ease, noise, tau, type Pen } from './api'
import { arc, burst, ember, flare, flower, garnet, glow, gold, light, orb, petal, ramp, shape, star, trace } from './paint'
import { petals, ripples } from './grove'

const flame = new Path2D('M0 37C-47 34-39 0-24-13Q-28 2-12 6C-20-18 9-19-1-52Q34-26 20 3Q31-3 33-15Q55 25 0 37')

export function torch(c: Pen, x: number, y: number, scale: number, t: number) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  glow(c, 0, 0, 93)
  c.transform(1, 0, .16 * Math.sin(t * 26), .96 + .12 * Math.cos(t * 27), 0, 0)
  shape(c, flame, ramp(c, 0, -50, 0, 36, '#ffb015', '#fc2e0c', '#bf1226'), gold, 2)
  c.scale(.73, .69)
  c.translate(0, 13)
  shape(c, flame, ramp(c, 0, -40, 0, 36, '#ffa414', '#ffed78', '#fffed6'))
  flare(c, 0, 14, 32)
  c.restore()
}

const roll = new Path2D('M-8-102H8V102H-8Z')
const fire = new Path2D('M0-42Q5 12-38 35M0-11Q9 16 37 34M-33-21Q-16-9-22 0M27-29L13-8')
const strokes = [
  new Path2D('M0-8L6-2L-1 6L-6-3ZM0-8V8M-8 0H8'),
  new Path2D('M-8-6Q0 0 8-6M0-8L-1 7M-5 0L-6 6L6 6L5 0'),
  new Path2D('M-4-7H5L-5 5H6M0-6V8M-7-1H6')
]

export function scripture(c: Pen, t: number) {
  const f = ease(t * 3.4)
  const w = 5 + 146 * f
  glow(c, 0, 0, w * 1.52)
  c.save()
  c.rotate((1 - f) * -.15)
  for (let i = 0; i < 16; i++) {
    const x = (noise(i + 31) * 2 - 1) * w
    const h = 90 + noise(i + 1) * 98
    c.fillStyle = ramp(c, x, -h, x, h, '#ffaa1b00', '#ff9f1866', '#fff7a3', '#ffb93c00')
    c.fillRect(x, -h, 3 + i % 6, h * 2)
  }
  c.fillStyle = ramp(c, 0, -91, 0, 91, '#ffc76c', '#fff2c7', '#ffe19b', '#fff0be', '#e98f32')
  c.fillRect(-w, -91, 2 * w, 182)
  c.strokeStyle = '#b3431a'
  c.lineWidth = 2
  c.strokeRect(-w, -84, w * 2, 168)
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side * w, 0)
    shape(c, roll, ramp(c, -8, 0, 8, 0, '#881522', '#e85122', '#ffc548', '#a01915'), '#ffda74', 1.9)
    for (const d of [-1, 1]) {
      c.fillStyle = '#af580b'
      c.fillRect(-11, d * 95 - 7, 22, 14)
      c.fillStyle = gold
      c.fillRect(-11, d * 95 - 3, 22, 6)
      orb(c, 0, d * 107, 6, garnet)
      flare(c, 0, d * 104, 12)
    }
    c.restore()
  }
  for (let i = -5; i <= 5; i++) {
    const x = i * 24
    if (Math.abs(x) + 18 >= w) continue
    for (let j = -3; j <= 3; j++) {
      if (Math.hypot(x, j * 21) < 55) continue
      c.save()
      c.translate(x, j * 21)
      const lit = Math.cos(i - t * 13 + j * .65) > .48
      if (lit) glow(c, 0, 0, 14, light)
      trace(c, strokes[Math.abs(i + j) % 3], lit ? ember : '#9c271c', 1.6)
      c.restore()
    }
  }
  c.scale(f, f)
  orb(c, 0, 0, 53, ramp(c, 0, -52, 0, 52, garnet, '#fc5117', '#b61e1a'))
  arc(c, 48, 0, tau, gold, 2)
  trace(c, fire, '#ffbb31', 8)
  trace(c, fire, light, 4)
  flare(c, 0, 0, 29 + 6 * Math.cos(18 * t))
  c.restore()
  c.save()
  c.scale(1, .68)
  for (let i = 0; i < 2; i++) {
    const a = t * 4 + Math.PI * i
    arc(c, 203 * f, a - 2.3, 2.3, '#f3881f', 2.2)
    arc(c, 196 * f, a - 1.7, 1.7, '#e84f1d')
    flare(c, 203 * f * Math.cos(a), 203 * f * Math.sin(a), 17)
  }
  c.restore()
  burst(c, Math.max(0, t - .2), 53, 242)
}

const lamp = new Path2D('M-16-14Q0-24 16-14L10 16Q0 22-10 16Z')
const threads = new Path2D('M-7-16L-4 16M8-16L4 16M-10 16Q0 11 10 16M0 17V31')
export function lantern(c: Pen, x: number, y: number, size: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  c.rotate(angle)
  glow(c, 0, 0, 41, gold)
  shape(c, lamp, ramp(c, 0, -21, 0, 18, '#ab1a33', '#ff5625', '#ffb448', light), '#d36219')
  trace(c, threads, '#aa341f', .82)
  orb(c, 0, 29, 1.8, garnet)
  flare(c, 0, 12, 9)
  c.restore()
}

const roof = new Path2D('M-61-28Q-51-13 0-44Q51-13 61-28Q54-12 0-16Q-54-12-61-28Z')
function tower(c: Pen, x: number, y: number, size: number) {
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  c.fillStyle = '#991f26'
  c.fillRect(-41, -17, 82, 39)
  c.fillRect(-24, -46, 48, 22)
  for (let j = -2; j < 3; j++) {
    c.fillStyle = '#ffd365'
    c.fillRect(j * 15 - 4, -11, 8, 17)
  }
  for (let i = 0; i < 2; i++) {
    shape(c, roof, ramp(c, 0, -39, 0, -16, '#fe7332', '#731c30'), '#ffca5e', 1.8)
    c.translate(0, -38)
    c.scale(.69, .67)
  }
  c.restore()
}

export function city(c: Pen, t: number, night = false) {
  const f = ease(3 * t)
  const y = 77 - f * 104
  glow(c, 0, y, 203 * f, night ? '#b85768' : '#ff9231')
  orb(c, 0, y, 94 * f, ramp(c, 0, y - 92, 0, y + 78, '#fffdbc', '#ffbe42', '#ff6732'))
  c.save()
  c.translate(0, y)
  arc(c, 104 * f, 0, tau, '#ffc534', 1.3)
  for (let i = 0; i < 36; i++) {
    c.rotate(tau / 36)
    star(c, 111 * f, 0, (i % 2 ? 9 : 15) * f, '#f68a27')
  }
  c.restore()
  c.save()
  c.scale(f, f)
  for (let i = -3; i <= 3; i++) tower(c, i * 47, 55 + 13 * Math.abs(i), .65)
  tower(c, -92, 72, 1.13)
  tower(c, 109, 76, 1)
  tower(c, 0, 57, 1.52)
  c.restore()
  ripples(c, t, 103, 208)
  for (let i = 0; i < (night ? 26 : 8); i++) {
    const u = (t + noise(i + 53)) % 1
    const x = 324 * (noise(i + 34) - .5) + 21 * Math.sin(4 * u + i)
    lantern(c, x, 154 - 323 * u, f * Math.sin(Math.PI * u) * (.47 + noise(73 + i)), .16 * Math.cos(i + u * 7))
  }
  if (!night) petals(c, t, 16)
}

export function farewell(c: Pen, t: number) {
  const u = clamp(t * 1.28)
  ripples(c, t, 94, 212)
  const y = 88 * u * u
  for (let i = 0; i < 26; i++) {
    const a = 2.4 * i - u * 3
    const r = (61 + 153 * noise(i + 34)) * (1 - u)
    petal(c, r * Math.cos(a), r * Math.sin(a) + y, 24, a + u)
  }
  flower(c, 0, y, 50 - u * 22, t * 3)
  flare(c, 0, y, 32 * u)
}
