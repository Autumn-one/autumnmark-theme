import type { Point } from '../canvas'

export type Brush = CanvasRenderingContext2D
export const turn = 2 * Math.PI
export const gold = '#ffb641'
export const ice = '#84c8ff'
export const jade = '#60ffd7'
export const pearl = '#fff5cc'
export const violet = '#c4a6ff'
export const clamp = (x: number, min = 0, max = 1) => Math.max(min, Math.min(max, x))
export const out = (x: number) => 1 - (1 - clamp(x)) ** 3
export const polar = (angle: number, radius: number) => ({ x: Math.cos(angle) * radius, y: Math.sin(angle) * radius })

// Stable per-particle variation keeps the same orbit and brightness across refresh rates.
export function seed(n: number) {
  const noise = Math.sin(n * 53.23 + 0.41) * 48271.72
  return noise - Math.floor(noise)
}

const lights = new Map<string, HTMLCanvasElement>()

export function glow(c: Brush, x: number, y: number, radius: number, color: string, alpha = 1, height = radius) {
  if (radius <= 0 || height <= 0 || alpha <= 0) return
  let light = lights.get(color)
  if (!light) {
    light = document.createElement('canvas')
    light.width = light.height = 192
    const pen = light.getContext('2d')
    if (!pen) return
    const gradient = pen.createRadialGradient(96, 96, 0, 96, 96, 96)
    gradient.addColorStop(0, '#fffde8')
    gradient.addColorStop(0.09, color + 'ef')
    gradient.addColorStop(0.28, color + '80')
    gradient.addColorStop(0.61, color + '29')
    gradient.addColorStop(1, color + '00')
    pen.fillStyle = gradient
    pen.fillRect(0, 0, 192, 192)
    lights.set(color, light)
  }
  const before = c.globalAlpha
  c.globalAlpha *= clamp(alpha)
  c.drawImage(light, x - radius, y - height, radius * 2, height * 2)
  c.globalAlpha = before
}

export function star(c: Brush, x: number, y: number, size: number, color: string) {
  glow(c, x, y, size, color, 0.83)
  glow(c, x, y, size * 2.8, color, 1, size * 0.13)
  glow(c, x, y, size * 0.11, pearl, 0.9, size * 1.4)
}

export function ink(c: Brush, color: string, width: number) {
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

export function filament(c: Brush, color: string, width = 1.2) {
  ink(c, color + '17', width * 7)
  ink(c, color + '73', width * 2.6)
  ink(c, pearl, width)
}

export function arc(c: Brush, radius: number, color: string, width: number, angle = 0, sweep = turn, ratio = 1) {
  c.beginPath()
  c.ellipse(0, 0, radius, radius * ratio, 0, angle, angle + sweep, sweep < 0)
  ink(c, color, width)
}

export function leaf(c: Brush, x: number, y: number, a: number, size: number, color = jade) {
  if (size < 0.5) return
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(size, size)
  c.beginPath()
  c.moveTo(-0.86, 0)
  c.quadraticCurveTo(-0.15, -0.76, 1.1, -0.1)
  c.quadraticCurveTo(0.1, 0.67, -0.86, 0)
  c.fillStyle = color + 'a8'
  c.fill()
  ink(c, '#ffe590', 0.067)
  c.beginPath()
  c.moveTo(-1, 0)
  c.quadraticCurveTo(-0.45, -0.16, 0.83, -0.06)
  ink(c, pearl, 0.07)
  glow(c, -0.1, 0, 0.56, color)
  c.restore()
}

export function sparks(c: Brush, r: number, t: number, color: string, count: number, leaves = false) {
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const v = clamp((t - seed(i) * 0.2) * 1.28)
    if (v === 0 || v === 1) continue
    const angle = seed(i + 51) * turn + (leaves ? -v * 0.86 : 0)
    const pos = polar(angle, r * (0.26 + seed(186 + i) * 0.91) * out(v * 0.89))
    pos.y += v * v * r * (leaves ? 0.32 : 0.16)
    c.globalAlpha = alpha * Math.sin(Math.PI * Math.sqrt(v))
    const size = (0.008 + 0.026 * seed(i + 11)) * r
    if (leaves && i % 3 === 0) {
      leaf(c, pos.x, pos.y, angle + v * 5, size * 1.24, i % 2 ? jade : gold)
    } else if (i % 8 === 0) {
      star(c, pos.x, pos.y, size * 1.7, color)
    } else {
      const length = (1 - v) ** 2 * 0.18
      c.beginPath()
      c.moveTo(pos.x * (1 - length), pos.y * (1 - length))
      c.lineTo(pos.x, pos.y)
      ink(c, i % 3 ? color : pearl, 0.7 + size * 0.22)
      glow(c, pos.x, pos.y, size, color)
    }
  }
  c.globalAlpha = alpha
}

export function coronet(c: Brush, r: number, spin: number, lit: number, color = gold) {
  c.save()
  c.rotate(spin)
  arc(c, r, color + 'cc', 1.1)
  arc(c, r * 0.96, color + '88', 0.7)
  arc(c, r * 0.78, color + '85', 0.8)
  c.setLineDash([r * 0.02, r * 0.034])
  arc(c, r * 0.825, color + '77', r * 0.026)
  c.setLineDash([])
  for (let i = 0; i < 10; i++) {
    const active = lit > i
    c.save()
    c.translate(0, -r * 0.92)
    c.scale(r / 100, r / 100)
    c.beginPath()
    c.moveTo(0, -24)
    c.lineTo(5, -6)
    c.lineTo(15, -12)
    c.quadraticCurveTo(10, 0, 0, 11)
    c.quadraticCurveTo(-10, 0, -15, -12)
    c.lineTo(-5, -6)
    c.closePath()
    c.fillStyle = active ? color + '66' : '#061427bb'
    c.fill()
    ink(c, active ? pearl : color + '60', 0.86)
    if (active) {
      glow(c, 0, 0, 17, color)
      c.beginPath()
      c.moveTo(0, -14)
      c.lineTo(3.4, -2)
      c.lineTo(0, 9)
      c.lineTo(-3.4, -2)
      c.closePath()
      c.fillStyle = pearl
      c.fill()
    }
    c.restore()
    c.rotate(turn / 10)
  }
  c.restore()
}

export function polyline(c: Brush, points: Point[]) {
  c.beginPath()
  for (const p of points) c.lineTo(p.x, p.y)
}
