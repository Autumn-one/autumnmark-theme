import { clamp, noise, tau, type Pen } from './api'

export const ink = '#102f3b'
export const jade = '#007e83'
export const silver = '#acfff9'
export const vermilion = '#ad172c'
export const gold = '#ffc46c'
export const pearl = '#fffdf1'
export const ribs = 17
export const sector = tau / ribs

export function at(c: Pen, x: number, y: number, scale: number, angle: number, paint: () => void) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(scale, scale)
  paint()
  c.restore()
}

export function stroke(c: Pen, color: string | CanvasGradient, width: number) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function line(c: Pen, x: number, y: number, endX: number, endY: number, color: string, width = 1) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(endX, endY)
  stroke(c, color, width)
}

export function dot(c: Pen, x: number, y: number, radius: number, color: string | CanvasGradient) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, radius, 0, tau)
  c.fill()
}

export function haze(c: Pen, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

export function star(c: Pen, x: number, y: number, r: number, color = gold) {
  if (r <= 0) return
  haze(c, x, y, r * 1.7, color)
  c.beginPath()
  c.moveTo(x - r * 1.6, y)
  c.quadraticCurveTo(x, y, x, y - r)
  c.quadraticCurveTo(x, y, x + r * 1.6, y)
  c.quadraticCurveTo(x, y, x, y + r)
  c.quadraticCurveTo(x, y, x - r * 1.6, y)
  c.fillStyle = '#ffffff'
  c.fill()
}

export function drop(c: Pen, x: number, y: number, r: number, angle = 0) {
  at(c, x, y, r, angle, () => {
    c.beginPath()
    c.moveTo(0, -2.6)
    c.bezierCurveTo(.22, -1.45, 1, -.95, 1, 0)
    c.bezierCurveTo(1, 1.5, -1, 1.5, -1, 0)
    c.quadraticCurveTo(-.95, -.65, 0, -2.6)
    c.fillStyle = '#82e1e8c9'
    c.fill()
    stroke(c, '#14607b', .23)
    dot(c, -.28, -.38, .34, pearl)
    line(c, -.32, .73, .48, .57, silver, .2)
  })
}

export function arc(c: Pen, radius: number, start: number, span: number, color: string, width: number) {
  c.beginPath()
  c.arc(0, 0, radius, start, start + span, span < 0)
  stroke(c, color, width)
}

export function ripple(c: Pen, x: number, y: number, r: number, t: number, color = jade) {
  at(c, x, y, r / 100, 0, () => {
    c.scale(1, .226)
    for (let i = 0; i < 3; i++) {
      const k = clamp(t * 1.35 - i * .16)
      if (!k || k === 1) continue
      c.save()
      c.globalAlpha *= (1 - k) ** .6
      const radius = 96 * Math.sqrt(k)
      arc(c, radius, 0, tau, color, 3)
      arc(c, radius - Math.min(3, radius), .2, 2.5, pearl, 3)
      arc(c, radius + 2.1, 3.5, 2.1, silver, 2)
      c.restore()
    }
  })
}

// The stroke tapers into the leading edge. Reversing the span reverses the taper too.
export function sweep(c: Pen, r: number, start: number, span: number, width: number, color = jade) {
  if (r < 1) return
  const end = start + span
  c.beginPath()
  c.arc(0, 0, r, start, end, span < 0)
  for (let i = 24; i >= 0; i--) {
    const k = i / 24
    const a = start + span * k
    const d = r - width * Math.sin(k * Math.PI) * (1.1 - .75 * k)
    c.lineTo(d * Math.cos(a), d * Math.sin(a))
  }
  c.fillStyle = color
  c.fill()
  arc(c, r - .6, start + .12 * span, span * .88, pearl, .75)
}

export function spray(c: Pen, t: number, count: number, size: number, sparks = false) {
  for (let i = 0; i < count; i++) {
    const u = clamp((t - noise(i) * .2) * 1.4)
    if (u === 0 || u === 1) continue
    const a = i * 2.4 + noise(i * 2)
    const r = size * (.28 + .75 * noise(i + 9)) * (1 - (1 - u) ** 2)
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r + (sparks ? 6 : size * .58) * u ** 2
    const s = (.7 + noise(i + 13) * 2.1) * (1 - u * .75)
    if (sparks || i % 5 === 0) star(c, x, y, 1.7 * s, i % 3 === 0 ? silver : gold)
    else drop(c, x, y, s, a - Math.PI * .5 + u * Math.cos(a))
  }
}

export function bamboo(c: Pen, x: number, y: number, length: number, angle: number) {
  at(c, x, y, length / 40, angle, () => {
    c.fillStyle = '#17665f'
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(16, -13, 40, 3)
    c.quadraticCurveTo(19, -2, 0, 0)
    c.fill()
    c.beginPath()
    c.moveTo(1, 0)
    c.quadraticCurveTo(18, -7, 39, 3)
    stroke(c, '#82bca3', .7)
  })
}
