import { clamp, ease, noise, type Pen, tau } from './api'

export const gold = '#d58c30'
export const lilac = '#9447ce'
export const jade = '#179cae'
export const pearl = '#fffbda'

type Paint = string | CanvasGradient
type Vertex = [number, number]

export function gradient(c: Pen, x: number, y: number, u: number, v: number, ...colors: string[]) {
  const g = c.createLinearGradient(x, y, u, v)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}

export function metal(c: Pen, size: number) {
  return gradient(c, -size, -size * .57, size, size * .57,
    '#8e4520', '#ffe092', '#fff9dc', '#c07524', '#f1b349', '#fff7c2', '#b36422')
}

export function glow(c: Pen, x: number, y: number, r: number, color: string) {
  if (r <= 0) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color + 'ee')
  g.addColorStop(.4, color + '63')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

export function line(c: Pen, color: Paint, width = 1) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function polygon(c: Pen, color: Paint, points: Vertex[], edge?: Paint, width = 1) {
  c.beginPath()
  c.moveTo(...points[0])
  for (let i = 1; i < points.length; i++) c.lineTo(...points[i])
  c.closePath()
  c.fillStyle = color
  c.fill()
  if (edge) line(c, edge, width)
}

export function rim(c: Pen, r: number, color: Paint, width = 1, y = 1, from = 0, to = tau) {
  c.beginPath()
  c.ellipse(0, 0, Math.max(0, r), Math.max(0, r * y), 0, from, to)
  line(c, color, width)
}

export function star(c: Pen, x: number, y: number, size: number, color: Paint = pearl, tilt = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  c.scale(size, size)
  c.beginPath()
  c.moveTo(0, -1.34)
  c.quadraticCurveTo(.07, -.08, .9, 0)
  c.quadraticCurveTo(.07, .08, 0, 1.34)
  c.quadraticCurveTo(-.07, .08, -.9, 0)
  c.quadraticCurveTo(-.07, -.08, 0, -1.34)
  c.fillStyle = color
  c.fill()
  c.restore()
}

export function flare(c: Pen, x: number, y: number, size: number, color = gold) {
  glow(c, x, y, size * 1.32, color)
  star(c, x, y, size, '#fffdeb')
  star(c, x, y, size * .58, pearl, .78)
}

export function dust(c: Pen, t: number, count: number, radius: number, color = lilac, pull = false) {
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const f = clamp((t - noise(i + 33) * .23) * 1.4)
    const a = i * 2.4 + (pull ? -f * f * 3 : f * .66)
    const r = radius * (.53 + .47 * noise(i + 9)) * (pull ? 1 - f ** 2 : ease(f))
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r + (pull ? 0 : 36 * f * f)
    const light = i % 3 === 0 ? gold : color
    c.globalAlpha = alpha * Math.sin(f * Math.PI)
    const size = 2.3 + noise(i * 3) * 6
    star(c, x, y, size, light, a)
    if (i % 4 === 0) star(c, x, y, size * .59, pearl, a)
  }
  c.restore()
}

// The two tips share a rotating equator. Back faces show through the near facets.
export function crystal(c: Pen, x: number, y: number, size: number, turn: number, tilt = 0) {
  const top: Vertex = [0, -100]
  const tip: Vertex = [0, 106]
  const faces = Array.from({ length: 8 }, (_, i) => {
    const a = turn + i * tau / 8
    return { x: 48 * Math.cos(a), z: Math.sin(a) }
  })
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  c.scale(size / 100, size / 100)
  const bright = ['#ecdfff', '#846bfe', '#5d24b0', '#f4c6ff', '#fffbff', '#835acb', '#e291ff', '#777bfe']
  const dark = ['#7135b9', '#cea8fd', '#8a2dc0', '#613584', '#ee95ff', '#6933aa', '#915bbe', '#f0e3ff']
  for (const near of [false, true]) {
    c.save()
    c.globalAlpha *= near ? .86 : .57
    for (let i = 0; i < 8; i++) {
      const a = faces[i]
      const b = faces[(i + 1) % 8]
      if ((a.z + b.z > 0) !== near) continue
      const p: Vertex = [a.x, -12 + a.z * 13]
      const q: Vertex = [b.x, -12 + b.z * 13]
      const m: Vertex = [(p[0] + q[0]) * .36, 23 + (a.z + b.z) * 4]
      polygon(c, bright[i], [p, top, q], '#fffaffba', 1.3)
      polygon(c, dark[i], [p, tip, q], '#f5d7ff', 1)
      polygon(c, '#fffafa8c', [p, q, m])
      polygon(c, '#fffbff76', [q, top, [q[0] * .56, -43]])
    }
    c.restore()
  }
  glow(c, 0, 0, 58, '#ffc5fc')
  star(c, 0, -2, 27)
  c.restore()
}

export function feather(c: Pen, x: number, y: number, length: number, angle: number, pink = false) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(length / 100, length / 100)
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(-13, -59, -46, -62, 11, -100)
  c.bezierCurveTo(3, -74, 58, -57, 0, 0)
  c.fillStyle = gradient(c, -20, -18, 27, -82, pink ? '#c95095' : '#7943bb', '#e2adff', '#fff6fd')
  c.fill()
  c.quadraticCurveTo(9, -41, 11, -100)
  line(c, '#ffe6ad', 2.2)
  c.restore()
}

export function setting(c: Pen, r: number, turn: number, count = 12) {
  c.save()
  c.rotate(turn)
  const g = metal(c, r)
  rim(c, r, '#8b4765', 5)
  rim(c, r, g, 3.4)
  rim(c, r * .907, g, 1.5)
  rim(c, r * 1.048, '#cc914e', .9)
  for (let i = 0; i < count; i++) {
    c.rotate(tau / count)
    const w = .24 * r * Math.PI / count
    c.beginPath()
    c.moveTo(-w * 4, -r * .91)
    c.quadraticCurveTo(-w, -r * .86, 0, -r * 1.13)
    c.quadraticCurveTo(w, -r * .86, w * 4, -r * .91)
    line(c, g, 1.9)
    polygon(c, i % 2 ? '#a556ce' : '#fff3c5',
      [[0, -r * 1.095], [w, -r], [0, -r * .9], [-w, -r]], g, 1.5)
    star(c, 0, -r, w, pearl)
    for (let j = 1; j < 6; j++) {
      const a = j * tau / (6 * count)
      const d = j === 3 ? r * .88 : r * .945
      c.beginPath()
      c.moveTo(Math.sin(a) * d, -Math.cos(a) * d)
      c.lineTo(Math.sin(a) * r, -Math.cos(a) * r)
      line(c, g, 1.45)
    }
  }
  c.restore()
}

export function pendant(c: Pen, x: number, y: number, scale: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(scale, scale)
  const g = metal(c, 61)
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    c.beginPath()
    c.moveTo(0, -13)
    c.bezierCurveTo(13, -61, 50, -42, 68, -80)
    c.bezierCurveTo(66, -19, 41, -8, 8, -12)
    c.bezierCurveTo(29, -9, 39, 8, 56, -1)
    c.bezierCurveTo(45, 21, 20, 21, 0, -13)
    c.fillStyle = gradient(c, 0, -2, 39, -65, '#7130ab', '#ce94fb', '#fffcfb')
    c.fill()
    line(c, g, 4)
    c.beginPath()
    c.moveTo(12, -18)
    c.quadraticCurveTo(45, -20, 61, -61)
    c.moveTo(9, -12)
    c.bezierCurveTo(46, -26, 69, -4, 88, -39)
    line(c, g, 2)
    star(c, 88, -39, 10, gold)
    c.restore()
  }
  c.translate(0, -17)
  setting(c, 21, 0, 6)
  crystal(c, 0, 0, 20, 0)
  c.beginPath()
  c.moveTo(0, 20)
  c.lineTo(0, 47)
  line(c, g, 3)
  for (let i = 0; i < 4; i++) star(c, 0, 23 + i * 7, 4, gold)
  crystal(c, 0, 89, 47, angle * 2)
  flare(c, -10, 80, 11, '#ee95ff')
  c.restore()
}
