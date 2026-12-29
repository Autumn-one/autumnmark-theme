import { reflection } from '../reflection'
import { gilt } from '../steel'
export type Pen = CanvasRenderingContext2D

export const tau = Math.PI * 2
export const mint = '#62ffb4'
export const jade = '#14ce97'
export const white = '#f9fff4'
export const ice = '#8eecff'
export const violet = '#cb87ff'
export const red = '#ff493b'
export const gold = '#ffcf72'
export const ink = '#040f19'
export const steel = [white, red, violet]

export const clamp = (t: number) => Math.max(0, Math.min(1, t))
export const ramp = (t: number, start: number, end: number) => clamp((t - start) / (end - start))
export const ease = (t: number) => 1 - (1 - clamp(t)) ** 3
export const fade = (t: number, start = 0.52) => 1 - ramp(t, start, 1)

// Keep a shard's trajectory stable across frames and on replay.
export function noise(i: number) {
  const value = Math.sin(46.47 * i + 1.23) * 5123.86
  return value - Math.floor(value)
}

export function glow(c: Pen, x: number, y: number, r: number, color: string, alpha = 1) {
  if (r <= 0 || alpha <= 0) return
  c.save()
  c.globalAlpha *= clamp(alpha)
  const fill = c.createRadialGradient(x, y, 0, x, y, r)
  fill.addColorStop(0, color)
  fill.addColorStop(0.3, color + '65')
  fill.addColorStop(1, color + '00')
  c.fillStyle = fill
  c.fillRect(x - r, y - r, r * 2, r * 2)
  c.restore()
}

export function glint(c: Pen, x: number, y: number, r: number, color: string) {
  if (r <= 0) return
  glow(c, x, y, r * 1.2, color, 0.75)
  c.save()
  c.translate(x, y)
  c.fillStyle = white
  c.beginPath()
  for (let i = 0; i < 4; i++) {
    c.lineTo(r, 0)
    c.quadraticCurveTo(r * 0.04, r * 0.04, 0, r * 0.65)
    c.rotate(tau / 4)
  }
  c.fill()
  c.restore()
}

export function arc(c: Pen, radius: number, from: number, length: number, width: number, color: string) {
  if (radius <= 0 || width <= 0) return
  c.strokeStyle = color
  c.lineWidth = width
  c.beginPath()
  c.arc(0, 0, radius, from, from + length, length < 0)
  c.stroke()
}

// The bright cutting edge runs on one side of the ink wash so it reads on light and dark paper.
export function cut(c: Pen, angle: number, reach: number, bow: number, weight: number, color: string) {
  if (weight <= 0 || reach <= 0) return
  c.save()
  c.rotate(angle)
  const sweep = (offset: number, size: number, fill: string) => {
    c.beginPath()
    c.moveTo(-reach, bow)
    c.quadraticCurveTo(-reach * 0.08, -bow + offset, reach, bow * 0.36)
    c.quadraticCurveTo(reach * 0.28, -bow + offset + size, -reach, bow)
    c.fillStyle = fill
    c.fill()
  }
  sweep(-weight, 5 * weight, color + '36')
  sweep(0, 2.25 * weight, ink)
  sweep(-0.4 * weight, weight * 1.7, color)
  sweep(-0.42 * weight, weight * 0.62, white)
  sweep(weight * 4, weight * 0.16, color)
  c.restore()
}

export function sparks(c: Pen, t: number, count: number, reach: number, color: string, angle?: number) {
  if (t <= 0 || t >= 1) return
  for (let i = 0; i < count; i++) {
    const p = clamp((t - noise(i + 95) * 0.12) * (1 + noise(i + 19) * 0.48))
    if (p <= 0 || p >= 1) continue
    const a = angle === undefined ? i * 2.4 : angle + (noise(i) - 0.5) * 0.9 + (i % 2) * Math.PI
    const r = reach * (0.24 + 0.76 * noise(i + 2)) * ease(p)
    const len = (2 + 31 * noise(i + 113)) * (1 - p)
    c.save()
    c.globalAlpha *= fade(p, 0.32)
    c.translate(0, p * p * 38)
    c.rotate(a)
    c.fillStyle = i % 4 === 0 ? white : i % 4 === 1 ? gold : color
    c.beginPath()
    c.moveTo(r - len, 0)
    c.lineTo(r, -0.7)
    c.lineTo(r + len * 0.32, 0)
    c.lineTo(r - len * 0.2, 0.7 + noise(i + 5) * 1.8)
    c.fill()
    c.restore()
  }
}

export function lightning(c: Pen, angle: number, r: number, time: number, color: string) {
  c.save()
  c.rotate(angle)
  c.beginPath()
  c.moveTo(0, 0)
  const phase = Math.floor(time * 14) + Math.round(12 * angle)
  for (let i = 1; i <= 11; i++) {
    const x = (i - (i % 3 === 0 ? 1.4 : 0)) * r / 11
    const y = (noise(i + phase) - 0.5) * r * 0.23
    c.lineTo(x, y)
    if (i % 4 === 0) {
      c.lineTo(x * 1.19, 1.5 * y + 8)
      c.lineTo(x * 1.35, 1.8 * y + 6)
      c.moveTo(x, y)
    }
  }
  for (const [i, tint] of [color + '45', color, '#14061b', white].entries()) {
    c.lineWidth = [10, 4.8, 2.8, 0.85][i]
    c.strokeStyle = tint
    c.stroke()
  }
  c.restore()
}

const blade = new Path2D('M0 -4 Q93 -3 163 -18 Q155 -9 144 -7 Q75 5 0 5 Z')
const edge = new Path2D('M0 2 Q76 3 151 -11 L163 -18 Q155 -9 144 -7 Q75 5 0 5Z')
const temper = new Path2D('M7 -2Q96 -2 158 -16Q88 1 7 -1ZM12 4Q94 2 147 -8Q94 4 12 4Z')
const hamon = new Path2D('M10 1 Q24 2 30 -2 Q33 0 29 1 Q42 1 49 -3 Q53 -1 48 0 Q60 0 71 -5 Q73 -3 69 -2 L111 -7 Q96 -2 10 1')
const lobe = new Path2D('M-19 -11 C-31 -45 31 -45 19 -11 C54 -4 24 47 0 23 C-24 47 -54 -4 -19 -11Z')

export function guard(c: Pen, size: number, color: string) {
  c.save()
  c.scale(size / 36, size / 36)
  c.strokeStyle = color
  c.fillStyle = '#08151ee6'
  c.fill(lobe)
  c.lineWidth = 2
  c.stroke(lobe)
  c.scale(0.86, 0.86)
  c.lineWidth = 0.85
  c.stroke(lobe)
  for (let i = 0; i < 3; i++) {
    c.beginPath()
    c.moveTo(-11, -7)
    c.quadraticCurveTo(-21, -33, 0, -33)
    c.quadraticCurveTo(-17, -27, -11, -7)
    c.fillStyle = color
    c.fill()
    c.rotate(tau / 3)
  }
  c.fillRect(-2, -12, 4, 24)
  c.restore()
}

// Local origin is the guard. The hilt extends left, and the point lies 163 units to the right.
export function katana(c: Pen, index: number, size: number, sheathed = false) {
  c.save()
  c.scale(size, size)
  const color = steel[index]
  const paint = c.createLinearGradient(0, -5, 1, 5)
  const tone = ['#b4ced7', '#91233e', '#623897'][index]
  paint.addColorStop(0, ink)
  paint.addColorStop(.21, tone)
  paint.addColorStop(.32, sheathed ? color : '#8daabb')
  paint.addColorStop(.48, tone)
  paint.addColorStop(.82, ink)
  paint.addColorStop(1, tone)
  c.fillStyle = paint
  c.strokeStyle = color
  c.lineWidth = 1
  c.fill(blade)
  c.stroke(blade)
  const { a, b } = c.getTransform()
  const roll = .48 + .25 * b / (Math.hypot(a, b) || 1)
  if (sheathed) {
    c.save()
    c.globalAlpha *= .78
    c.fillStyle = ['#eee7d6', '#981e30', '#4c246d'][index]
    c.fill(blade)
    c.restore()
    reflection(c, blade, [0, 0], [163, -8], roll, '#1f052640', '#fffaff70')
  } else {
    c.fillStyle = white
    c.fill(edge)
    c.fillStyle = color
    c.fill(hamon)
    reflection(c, blade, [0, 0], [163, -8], roll, '#060a2599', color)
    c.fillStyle = '#edffff'
    c.fill(temper)
  }
  c.fillStyle = index === 0 ? white : index === 1 ? '#241422' : '#63359e'
  c.fillRect(-53, -4, 52, 8)
  c.fillStyle = index === 0 ? '#364942' : color
  for (let i = 0; i < 6; i++) {
    const x = -46 + i * 7
    c.beginPath()
    c.moveTo(x - 3.4, 0)
    c.lineTo(x, -2.4)
    c.lineTo(x + 3.4, 0)
    c.lineTo(x, 2.4)
    c.fill()
  }
  c.fillStyle = gilt(c, -4, -12, 2, 12)
  c.fillRect(-55, -4.5, 5, 9)
  c.fillRect(-6, -5, 14, 10)
  c.scale(0.26, 1)
  if (index === 2) guard(c, 16, gold)
  else {
    c.beginPath()
    if (index === 0) c.arc(0, 0, 15, 0, tau)
    else c.rect(-12, -14, 24, 28)
    c.fill()
  }
  c.restore()
}
