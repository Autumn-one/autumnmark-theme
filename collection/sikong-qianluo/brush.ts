import { clamp, noise, tau, type Pen } from './api'

export const jade = '#078e83'
export const ink = '#0d435f'
export const blue = '#1675be'
export const ice = '#80f7f4'
export const silk = '#d94325'
export const gold = '#f1a426'
export const sun = '#ffe88c'
export const white = '#fffff0'
type Paint = string | CanvasGradient

export function stroke(c: Pen, color: Paint, width = 1) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function fill(c: Pen, color: Paint) {
  c.fillStyle = color
  c.fill()
}

export function dot(c: Pen, x: number, y: number, r: number, color: Paint) {
  if (r <= 0) return
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  fill(c, color)
}

export function glow(c: Pen, x: number, y: number, r: number, color: string, alpha = 1) {
  if (r <= 0 || alpha <= 0) return
  const light = c.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, white)
  light.addColorStop(.15, color + 'ef')
  light.addColorStop(.41, color + '76')
  light.addColorStop(1, color + '00')
  c.save()
  c.globalAlpha *= clamp(alpha)
  c.fillStyle = light
  c.fillRect(x - r, y - r, r * 2, r * 2)
  c.restore()
}

const glint = new Path2D('M0-1 Q.04-.08 .75 0 Q.05.09 0 1 Q-.06.1-.75 0 Q-.06-.11 0-1')
export function star(c: Pen, x: number, y: number, r: number, color = gold) {
  if (r <= 0) return
  c.save()
  c.translate(x, y)
  c.scale(r, r)
  c.fillStyle = color
  c.fill(glint)
  c.scale(.52, .65)
  c.fillStyle = white
  c.fill(glint)
  c.restore()
}

export function orbit(c: Pen, r: number, color: Paint, width = 1, y = 0, aspect = 1, a = 0, sweep = tau) {
  if (r <= 0) return
  c.beginPath()
  c.ellipse(0, y, r, r * aspect, 0, a, a + sweep, sweep < 0)
  stroke(c, color, width)
}

// A translucent brush stroke with a sharp leading edge and a vanishing tail.
export function arc(c: Pen, r: number, angle: number, turn: number, width: number, color: string, aspect = 1) {
  if (r <= width || width <= 0) return
  c.save()
  c.scale(1, aspect)
  c.rotate(angle)
  if (turn < 0) c.scale(1, -1)
  const length = Math.abs(turn)
  const g = c.createLinearGradient(r, 0, -r, 0)
  g.addColorStop(0, white)
  g.addColorStop(.18, color)
  g.addColorStop(1, color + '22')
  c.beginPath()
  c.arc(0, 0, r, -length, 0)
  for (let i = 1; i <= 28; i++) {
    const f = i / 28
    const k = r - width * Math.sin(Math.PI * f) * (1 - f * .82)
    c.lineTo(k * Math.cos(f * length), -k * Math.sin(f * length))
  }
  fill(c, g)
  orbit(c, r, color, .72, 0, 1, -length, length)
  orbit(c, r + width * .25, color + '9a', .4, 0, 1, -length * .78, length * .67)
  c.restore()
}

export function burst(c: Pen, t: number, radius: number, count: number, hot = false) {
  if (t <= 0 || t >= 1) return
  c.save()
  for (let i = 0; i < count; i++) {
    const p = clamp(t * 1.26 - noise(i + 15) * .26)
    const a = tau * noise(i + 5)
    const r = radius * (.29 + .71 * noise(i + 30))
    const x = r * (1 - (1 - p) ** 3)
    const y = r * .21 * p * p
    const hue = i % 4 === 0 ? gold : hot ? silk : i % 2 ? jade : blue
    c.save()
    c.globalAlpha *= Math.sin(p ** .62 * Math.PI)
    c.rotate(a)
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x - 2 - r * (.23 + .22 * noise(i + 9)) * (1 - p) ** 2, y - 1)
    stroke(c, hue, .34 + 1.22 * noise(i + 71))
    if (i % 4 === 0) star(c, x, y, 2 + noise(i) * 5, hue)
    else dot(c, x, y, 1.14, hot ? sun : ice)
    c.restore()
  }
  c.restore()
}

const plume = new Path2D('M0 0 Q-7-9-5-18 L-2-15 Q-7-26 0-36 Q7-26 4-19 L2-17 L5-18 Q5-6 0 0')
export function feather(c: Pen, x: number, y: number, size: number, angle: number, color = jade) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size / 36, size / 36)
  c.fillStyle = color
  c.fill(plume)
  c.beginPath()
  c.moveTo(0, 4)
  c.quadraticCurveTo(-2, -10, 0, -30)
  stroke(c, sun, .97)
  dot(c, 0, -25, 2.55, white)
  dot(c, 0, -25, 1.75, color === silk ? gold : blue)
  c.restore()
}

export function bird(c: Pen, x: number, y: number, span: number, angle: number, phase: number, color = ink) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(span / 40, span / 40)
  const lift = Math.sin(phase) * 7
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(1, sign)
    c.beginPath()
    c.moveTo(4, 0)
    c.quadraticCurveTo(6, -9, -8 - lift, -16 - lift)
    c.quadraticCurveTo(-3, -11, -6, -11)
    c.quadraticCurveTo(-3, -7, -5, -8)
    c.lineTo(-3, -2)
    c.lineTo(-14, -6)
    c.quadraticCurveTo(-11, -2, -5, 0)
    fill(c, color)
    c.restore()
  }
  dot(c, 4, 0, 2.9, color)
  c.beginPath()
  c.moveTo(3, 1)
  c.lineTo(9, 0)
  c.lineTo(3, -1)
  fill(c, gold)
  c.restore()
}

export function petals(c: Pen, t: number, count: number, rise = false) {
  c.save()
  for (let i = 0; i < count; i++) {
    const u = (noise(i) + t) % 1
    const x = (noise(2 * i + 3) - .5) * 179 + 18 * Math.sin(7 * u + i)
    const y = (rise ? -1 : 1) * (u - .5) * 170
    c.save()
    c.globalAlpha *= Math.sin(u * Math.PI)
    c.translate(x, y)
    c.rotate(u * 8 + i * 1.6)
    c.scale((.6 + noise(i + 1)) * Math.cos(i + u * 5), .42 + noise(i + 18))
    c.beginPath()
    c.moveTo(0, 5)
    c.quadraticCurveTo(-7, -1, -2, -6)
    c.lineTo(0, -4)
    c.bezierCurveTo(4, -9, 7, -1, 0, 5)
    fill(c, rise ? '#5cbfb5' : i % 3 ? '#f28c78' : '#efbe4e')
    stroke(c, rise ? jade : '#cf5a39', .46)
    c.restore()
  }
  c.restore()
}
