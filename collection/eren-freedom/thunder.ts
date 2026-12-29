import { clamp, ease, noise, tau, type Pen } from './api'
import { brass, disc, flare, glow, light, path, polygon, ramp, ripple, sparks, teal } from './paint'

// The bright core and the two hot edges follow the same fracture, including the forks.
export function bolt(c: Pen, x: number, y: number, u: number, v: number, seed: number, width: number, cold = false) {
  const dx = u - x
  const dy = v - y
  const p = new Path2D()
  p.moveTo(x, y)
  for (let i = 1; i < 15; i++) {
    const f = i / 15
    const jitter = (noise(seed + i) - .5) * .18 * Math.sin(f * Math.PI)
    const a = x + dx * f + dy * jitter
    const b = y + dy * f - dx * jitter
    p.lineTo(a, b)
    if (width > 2 && i % 5 === 1) {
      const k = (noise(seed + i + 4) - .5) * .55
      bolt(c, a, b, a + dx * .2 + dy * k, b + dy * .2 - dx * k, seed + i, width * .31, cold)
    }
  }
  p.lineTo(u, v)
  path(c, p, cold ? '#0c71865e' : '#e7511566', width * 4.2)
  path(c, p, cold ? '#20deed' : '#ffae1a', width * 2.15)
  path(c, p, light, width)
}

export function lightning(c: Pen, t: number, count = 6) {
  const size = ease(t * 5)
  glow(c, 0, 0, 143 * size, '#f37a15', light)
  for (let i = 0; i < count; i++) {
    const a = i * tau / count - 1.68 + .35 * noise(i)
    const r = (109 + 91 * noise(i + 6)) * size
    bolt(c, 0, 0, r * Math.cos(a), r * Math.sin(a), i + Math.floor(t * 8), i % 3 ? 1.6 : 4.4)
  }
  ripple(c, 0, 0, 178 * ease(t * 1.4), 111 * ease(t * 1.4), '#ef6d1a99', 2.7)
  flare(c, 0, 0, 97 - 65 * t, '#ff9c14')
  sparks(c, t, 39, 181)
}

export function charge(c: Pen, t: number) {
  const power = clamp(t)
  const r = 135 - power * 68 + 6 * Math.sin(t * 9)
  glow(c, 0, 0, 129, '#b94c0f', '#742422')
  for (let i = 0; i < 7; i++) {
    const a = i * tau / 7 + t * 3.4
    const x = r * Math.cos(a)
    const y = r * Math.sin(a)
    const s = new Path2D()
    s.arc(0, 0, r, a - .65, a)
    path(c, s, '#cb4416', 7)
    path(c, s, '#fff3a3', 3)
    bolt(c, x, y, 0, 0, 9 * i + Math.floor(t * 10), 1 + power * 1.3)
    flare(c, x, y, 16)
  }
  for (let i = 0; i < 38; i++) {
    const u = (t * 1.8 + noise(i)) % 1
    const a = i * 4.17 + 2.8 * u
    const d = 211 * (1 - u)
    disc(c, d * Math.cos(a), d * Math.sin(a), 3.8 * Math.sin(Math.PI * u), i % 2 ? light : '#ff7121')
  }
  flare(c, 0, 0, 44 + power * 57, '#ffa21f')
  ripple(c, 0, 0, 171, 171, '#99441777', 2)
  c.beginPath()
  c.arc(0, 0, 171, -tau / 4, tau * (power - .25))
  c.strokeStyle = power === 1 ? '#ff6b0d' : brass
  c.lineWidth = 6
  c.stroke()
}

export function strike(c: Pen, t: number) {
  const fan = ease(t * 3)
  const fall = ease(t * 8)
  const pulse = Math.exp(-4 * t)
  c.save()
  c.scale(1, .51)
  lightning(c, t, 13)
  c.restore()
  c.save()
  c.globalAlpha *= clamp((.87 - t) * 2)
  glow(c, 0, 0, 183 * fan, '#fa571a', '#ffd545')
  for (let i = -2; i <= 2; i++) {
    const x = i * 57 - 21
    const y = -273 + 57 * Math.abs(i)
    bolt(c, x, y, x * (1 - fall), y * (1 - fall), 30 * i + Math.floor(t * 11), i === 0 ? 7 + 8 * pulse : 2.1)
  }
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = sign * (34 + i * 33) * fan
      const y = -(35 + noise(i) * 113) * fan
      polygon(c, ramp(c, 0, 0, x, y, '#fffbab', '#ff821d98', '#ffefbc00'), 0, 0, x, y, x * .7, -3)
    }
  }
  c.restore()
  for (let i = 0; i < 3; i++) {
    const u = clamp(1.38 * t - i * .18)
    const d = 234 * ease(u)
    ripple(c, 0, 37 * u, d, d * .27, '#c74c19', 1 + 8 * (1 - u))
    ripple(c, 0, 37 * u, d, d * .27, light, 1 + 4 * (1 - u))
  }
  flare(c, 0, 0, 92 * (1 - t), '#ff8222')
  sparks(c, t, 88, 205)
}

export function spire(c: Pen, x: number, y: number, h: number, w: number, angle: number) {
  if (h <= 0) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  const outline = new Path2D()
  outline.moveTo(-w, 0)
  outline.lineTo(-w * .76, -h * .48)
  outline.lineTo(0, -h)
  outline.lineTo(w, -h * .26)
  outline.lineTo(w * .82, 0)
  outline.closePath()
  c.fillStyle = ramp(c, 0, -h, 0, 0, '#fffee5', '#c2f3fa', '#499cb2', '#132e4a')
  c.fill(outline)
  path(c, outline, teal, 1.8)
  polygon(c, '#ffffffeb', 0, -h, w * .15, -h * .35, -w * .71, -h * .48)
  polygon(c, '#1f4676a9', w * .15, -h * .35, w, -h * .26, w * .82, 0, -w * .5, 0)
  polygon(c, '#89e6f6', -w, 0, -w * .4, -h * .28, w * .15, -h * .35, -w * .55, 0)
  polygon(c, '#fff', w * .15, -h * .35, w, -h * .26, 0, -h)
  polygon(c, '#c5fff7', -w, 0, -w * .26, 0, w * .15, -h * .35)
  flare(c, 0, -h, 12, '#20c4dc')
  c.restore()
}

export function harden(c: Pen, t: number) {
  glow(c, 0, 1, 195 * ease(4 * t), '#42bfda', '#eafcff')
  const d = ease(t * 2) * 190
  ripple(c, 0, 63, d, d * .28, teal, 4)
  ripple(c, 0, 63, d, d * .28, light, 2)
  for (let i = -5; i <= 5; i++) {
    const h = (244 - 22 * Math.abs(i) - noise(i) * 38) * ease((t - .033 * Math.abs(i)) * 6)
    spire(c, 10 * i, 63, h, 19, i * .22)
  }
  for (let i = -3; i <= 3; i++) spire(c, i * 17, 80, (72 + noise(i) * 34) * ease(5 * t - .9), 16, i * .43)
  flare(c, 0, 55, 55 * Math.sin(t * Math.PI), '#19b8c8')
  sparks(c, t, 41, 176, true)
}
