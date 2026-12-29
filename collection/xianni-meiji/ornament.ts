import type { Pen } from './api'

export const tau = Math.PI * 2
export const clamp = (u: number) => Math.max(0, Math.min(1, u))
export const ease = (u: number) => 1 - (1 - clamp(u)) ** 3
export const noise = (i: number) => {
  const v = Math.sin(i * 127.1 + 81.35) * 43758.54
  return v - Math.floor(v)
}

export const gold = '#ffcf73'
export const rose = '#f25299'
export const violet = '#852bc9'
export const plum = '#51164f'
export const sun = '#fff3b7'

export function stroke(c: Pen, color: string | CanvasGradient, width: number) {
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

export function silk(c: Pen, width: number, ...colors: string[]) {
  const g = c.createLinearGradient(-width, 0, width, 0)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}

export function glow(c: Pen, x: number, y: number, r: number, color: string, alpha = 1) {
  if (r < .1 || alpha <= 0) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(.46, color + '72')
  g.addColorStop(1, color + '00')
  c.save()
  c.globalAlpha *= clamp(alpha)
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
  c.restore()
}

export function spark(c: Pen, x: number, y: number, r: number, color = sun) {
  if (r <= 0) return
  c.fillStyle = color
  c.beginPath()
  c.moveTo(x - r, y)
  c.quadraticCurveTo(x, y - r * .05, x, y - r * 1.25)
  c.quadraticCurveTo(x, y, x + r, y)
  c.quadraticCurveTo(x, y, x, y + r * 1.25)
  c.quadraticCurveTo(x, y + r * .05, x - r, y)
  c.fill()
}

export function ring(c: Pen, radius: number, color: string | CanvasGradient, width = 1, sweep = tau) {
  c.beginPath()
  c.arc(0, 0, radius, 0, sweep)
  stroke(c, color, width)
}

const leafShape = new Path2D('M0 0C-6 -9 -32 -10 -26 -45C-22 -68 -3 -72 0 -100C5 -72 28 -63 27 -37C26 -12 6 -10 0 0Z')
const veins = new Path2D('M0 -2Q-5 -44 0 -94M-2 -28Q-15 -38 -22 -39M-2 -42Q11 -54 23 -55M-2 -57Q-15 -69 -17 -69M-1 -30Q10 -38 22 -41M-2 -44Q-12 -52 -22 -54M-1 -56L13 -68')

export function leaf(c: Pen, x: number, y: number, angle: number, length: number, color: string, thin = 1) {
  if (length < .5 || thin < .01) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(length * thin / 100, length / 100)
  c.fillStyle = silk(c, 28, color + '30', color, color + '9a', sun)
  c.fill(leafShape)
  c.lineWidth = Math.max(1.65, 60 / length)
  c.strokeStyle = gold
  c.stroke(leafShape)
  if (length > 11) {
    c.strokeStyle = sun
    c.lineWidth = 1.8
    c.stroke(veins)
  }
  c.restore()
}

export function crest(c: Pen, size: number, phase: number, color = violet) {
  c.save()
  c.rotate(phase)
  for (let i = 0; i < 9; i++) {
    leaf(c, 0, -size * .08, 0, size * .92, i % 3 ? color : rose, .82)
    c.rotate(tau / 9)
  }
  glow(c, 0, 0, size * .55, gold)
  spark(c, 0, 0, size * .29, '#ffffff')
  c.restore()
}

export function runes(c: Pen, radius: number, angle: number, count: number, color: string) {
  c.save()
  c.rotate(angle)
  c.beginPath()
  for (let i = 0; i < count; i++) {
    c.rotate(tau / count)
    const y = -radius
    const s = Math.min(9, radius * 1.9 / count)
    c.moveTo(0, y - s)
    c.lineTo(0, y + s)
    c.lineTo(-s * .65, y + s * .38)
    c.lineTo(0, y - s * .34)
    c.lineTo(s * .72, y + s * .18)
    c.lineTo(s * .82, y - s)
    c.moveTo(-s * .6, y - s * .48)
    c.lineTo(-s * 1.2, y - s * (i % 3 ? .95 : -.4))
  }
  stroke(c, color, 1.35)
  c.restore()
}

// The taper gives the trailing end a point even when the arc spans more than one turn.
export function curl(c: Pen, radius: number, angle: number, turn: number, width: number, color: string, inner = .1) {
  c.save()
  c.rotate(angle)
  c.beginPath()
  for (let i = 0; i <= 96; i++) {
    const f = i <= 48 ? i / 48 : (96 - i) / 48
    const r = radius * (1 - f * (1 - inner)) + (i < 48 ? 1 : -1) * width * Math.sin(f * Math.PI) ** 2
    c.lineTo(r * Math.cos(turn * f), r * Math.sin(turn * f))
  }
  c.fillStyle = silk(c, radius, color + '00', color + '86', color, sun)
  c.fill()
  stroke(c, gold + 'ab', .9)
  spark(c, radius, 0, 6)
  c.restore()
}

export function shower(c: Pen, phase: number, radius: number, count: number, color: string, inward = false) {
  for (let i = 0; i < count; i++) {
    const u = (noise(i + 20) + phase * (.6 + noise(i))) % 1
    const a = tau * noise(i + 4) + (inward ? -1 : 1) * u * (1 + noise(i))
    const d = (.2 + .8 * noise(i + 27)) * radius * (inward ? 1 - u : ease(u))
    const x = d * Math.cos(a)
    const y = d * Math.sin(a) + (inward ? 0 : radius * .13 * u ** 3)
    const k = Math.sin(u * Math.PI)
    if (i % 7 === 0) leaf(c, x, y, a + phase * 4, k * radius * .12, color)
    else spark(c, x, y, k * (2 + 6 * noise(i + 13)), i % 3 ? gold : color)
  }
}

export function radiance(c: Pen, t: number, radius: number, color: string, inward = false) {
  c.save()
  const beam = c.createLinearGradient(0, 0, radius, 0)
  beam.addColorStop(0, color + '00')
  beam.addColorStop(.32, '#fffae8a1')
  beam.addColorStop(.64, color + 'af')
  beam.addColorStop(1, color + '00')
  c.fillStyle = beam
  c.rotate(t * (inward ? -1 : 1))
  for (let i = 0; i < 63; i++) {
    c.rotate(tau / 63)
    const u = (noise(i + 99) + t * 1.7) % 1
    const pulse = Math.sin(u * Math.PI)
    const r = radius * (.63 + .37 * noise(i))
    const w = pulse * (i % 5 ? 2.6 : 9)
    c.beginPath()
    c.moveTo(r * .2, -w)
    c.lineTo(r, 0)
    c.lineTo(r * .2, w)
    c.fill()
    const x = r * (.56 + .44 * (inward ? 1 - u : u))
    c.beginPath()
    c.moveTo(x - pulse * 16, 0)
    c.lineTo(x, 0)
    stroke(c, i % 4 ? sun : color, .5 + pulse)
  }
  c.restore()
}
