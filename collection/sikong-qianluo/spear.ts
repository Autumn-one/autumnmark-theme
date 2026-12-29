import { clamp, ease, tau, type Pen } from './api'
import { arc, blue, burst, dot, feather, fill, glow, gold, ice, ink, jade, orbit, silk, star, stroke, sun, white } from './brush'
import { fullChargeMs } from './techniques'

const edge = new Path2D('M41 0 Q61-1 71-8 L67-4 Q90-4 100 0 Q90 4 67 4 L71 8 Q61 1 41 0')
const collar = new Path2D('M62 0 Q47-2 42-14 Q39-4 47 0 Q39 4 42 14 Q47 2 62 0')

// The blade points along positive x, with the socket at 46 and the tip at 100.
export function spear(c: Pen, angle: number, scale: number, time: number, x = 0, y = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(scale, scale)
  c.beginPath()
  c.moveTo(-98, 0)
  c.lineTo(53, 0)
  stroke(c, ink, 3.8)
  c.beginPath()
  c.moveTo(-94, -.65)
  c.lineTo(49, -.65)
  stroke(c, '#94e6e0', .91)
  for (const u of [-91, -88, -38, -35, 18, 21, 33, 38]) {
    c.fillStyle = gold
    c.fillRect(u, -2.5, 1.5, 5)
    c.fillStyle = white
    c.fillRect(u, -1, 1.6, .9)
  }
  for (let i = 0; i < 4; i++) {
    const bend = Math.sin(time * 9 + i * 1.17) * 13 + i * 5
    const tail = -21 - i * 9
    c.beginPath()
    c.moveTo(43, -1)
    c.bezierCurveTo(20, bend - 10, 10, -bend, tail, bend)
    c.bezierCurveTo(14, 9 - bend, 21, bend + 1, 43, 1)
    fill(c, ['#9f2532', silk, '#f07329', '#f0ad37'][i])
    stroke(c, '#b14a2788', .48)
  }
  const metal = c.createLinearGradient(0, -6, 0, 6)
  for (const [i, color] of [ink, ice, white, '#16709b', '#153857'].entries()) metal.addColorStop(i / 4, color)
  c.fillStyle = metal
  c.fill(edge)
  c.strokeStyle = '#0d5670'
  c.lineWidth = .8
  c.stroke(edge)
  c.fillStyle = sun
  c.fill(collar)
  c.strokeStyle = '#b57928'
  c.stroke(collar)
  c.beginPath()
  c.moveTo(50, 0)
  c.lineTo(96, 0)
  stroke(c, white, 1)
  dot(c, 51, 0, 3.7, gold)
  dot(c, 51, 0, 2.65, jade)
  dot(c, 50, -.8, 1.1, white)
  glow(c, 99, 0, 11, ice)
  star(c, 99, 0, 8, white)
  c.restore()
}

export function thrust(c: Pen, t: number, angle: number, power: number) {
  const fly = ease(t * 2.55)
  c.save()
  c.rotate(angle)
  c.translate((fly - 1) * 112 + 27 * t * t, 0)
  const reach = 64 + 38 * power
  const wake = c.createLinearGradient(-130, 0, reach, 0)
  wake.addColorStop(0, '#11989f00')
  wake.addColorStop(.73, '#1186a283')
  wake.addColorStop(.94, ice)
  wake.addColorStop(1, white)
  c.beginPath()
  c.moveTo(-144, -6 - 28 * power)
  c.lineTo(reach, 0)
  c.lineTo(-144, 6 + 28 * power)
  fill(c, wake)
  for (let i = -2; i <= 2; i++) {
    const d = i * (8 + 7 * power)
    c.beginPath()
    c.moveTo(-112, d)
    c.quadraticCurveTo(5, -d * Math.cos(t * 8), reach + 8, 0)
    stroke(c, i % 2 ? gold : jade, .76)
  }
  for (let i = 0; i < 3; i++) {
    c.save()
    c.translate(reach * .63 - i * 49 - t * 60, 0)
    c.rotate(Math.PI / 2)
    orbit(c, (17 + 21 * power) * (1 + .21 * i) * fly, i === 1 ? gold : jade, 1.2, 0, .26)
    c.restore()
  }
  spear(c, 0, reach / 100, t)
  c.translate(reach, 0)
  glow(c, 0, 0, (32 + power * 21) * (1 - t), ice)
  star(c, 0, 0, 30 * (1 - t), white)
  burst(c, (t - .12) * 1.24, 42 + power * 23, 28)
  c.restore()
}

export function charge(c: Pen, seconds: number) {
  const power = clamp(seconds * 1000 / fullChargeMs)
  const spin = seconds * 3
  const full = power === 1
  const radius = 67 - power * 11
  const pulse = Math.sin(8 * seconds)
  glow(c, 0, 0, 42 + 49 * power + pulse * 7, full ? gold : ice, .7)
  for (let i = 0; i < 28; i++) {
    const u = (i * .421 + seconds * .83) % 1
    const a = i * 2.399 + u * 2
    const r = 112 - u * 95
    star(c, Math.cos(a) * r, Math.sin(a) * r, 6 * Math.sin(Math.PI * u), i % 2 ? jade : gold)
  }
  orbit(c, radius, ink, 1.5)
  orbit(c, radius + 6, gold, .75)
  orbit(c, radius, full ? gold : jade, 4.1, 0, 1, -tau / 4, tau * power)
  for (let i = 0; i < 7; i++) {
    const lit = power * 7 >= i + 1
    const a = tau * (i / 7 - .25)
    const x = radius * Math.cos(a)
    const y = radius * Math.sin(a)
    dot(c, x, y, 6.1, ink)
    dot(c, x, y, 4.6, lit ? gold : '#caf0ea')
    if (lit) {
      glow(c, x, y, 16, gold)
      star(c, x, y, 11, white)
      feather(c, x, y, 19 + pulse * 3, a + tau / 4 + .38, full ? silk : jade)
    }
  }
  for (let i = 0; i < 3; i++) arc(c, 76 + 6 * power, spin + tau * i / 3, 1.76, 8, full ? silk : blue)
  spear(c, -.73, .48 + .12 * power, seconds)
  if (full) {
    orbit(c, 87 + pulse * 4, gold, 1.2)
    star(c, 45, -40, 21 + pulse * 6, sun)
  }
}

export function breakthrough(c: Pen, t: number) {
  const release = clamp((t - .22) * 4.5)
  const r = 63 - 61 * ease(t / .27)
  const angle = -.56
  c.save()
  c.rotate(angle)
  for (let i = 0; i < 7; i++) {
    const a = tau * (i / 7 + .26 * ease(t * 3))
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    if (release < 1) {
      glow(c, x, y, 15, gold)
      star(c, x, y, 11, sun)
    }
    const f = clamp((t - .25 - i * .014) * 2.4)
    if (!f || f === 1) continue
    c.save()
    c.globalAlpha *= Math.sin(f * Math.PI)
    c.translate(49 - f * 133, 0)
    c.rotate(tau / 4)
    const size = 102 * ease(f)
    orbit(c, size, i % 2 ? jade : gold, 1.2, 0, .26)
    arc(c, size, f * 6 + i, 3.3, 9, i % 2 ? blue : gold, .26)
    c.restore()
  }
  c.restore()
  if (t < .29) {
    spear(c, angle - (1 - ease(t / .29)) * .7, .65, t)
    glow(c, 0, 0, 55 * t / .29, gold)
  } else {
    const u = (t - .29) / .71
    burst(c, u, 144, 78, true)
    for (const sign of [-1, 1]) {
      for (let i = 1; i <= 7; i++) {
        const a = angle + sign * (.09 * i + u * .44)
        const d = 65 * ease(u * 2)
        feather(c, -Math.cos(a) * d, -Math.sin(a) * d, (68 - i * 3) * (1 - u * .53), a - tau / 4, i % 2 ? gold : silk)
      }
    }
    thrust(c, u, angle, 1)
    glow(c, 0, 0, 109 * (1 - release), ice)
  }
}
