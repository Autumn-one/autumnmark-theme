import type { Pen } from './api'

export const red = '#c81733'
export const ember = '#ff5530'
export const gold = '#eaa341'
export const ink = '#21192b'
export const violet = '#6634ca'
export const light = '#fff0b3'
export const jade = '#2faea9'
export const tau = 2 * Math.PI
export const clamp = (x: number) => Math.min(1, Math.max(0, x))
export const ease = (x: number) => 1 - (1 - clamp(x)) ** 3
export const pulse = (x: number) => Math.sin(Math.PI * clamp(x))
export const noise = (i: number) => {
  const n = Math.sin(i * 74.71 + 52.1) * 14523.27
  return n - Math.floor(n)
}
export const tint = (hex: string, alpha: number) =>
  hex + Math.round(clamp(alpha) * 255).toString(16).padStart(2, '0')

export function line(c: Pen, color: string | CanvasGradient, width: number, ...points: number[]) {
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function halo(c: Pen, x: number, y: number, r: number, color: string, opacity: number, aspect = 1) {
  if (r < .1 || opacity <= 0 || aspect <= 0) return
  c.save()
  c.translate(x, y)
  c.scale(1, aspect)
  const fill = c.createRadialGradient(0, 0, 0, 0, 0, r)
  fill.addColorStop(0, tint(color, opacity))
  fill.addColorStop(.42, tint(color, opacity * .55))
  fill.addColorStop(1, tint(color, 0))
  c.fillStyle = fill
  c.fillRect(-r, -r, r * 2, r * 2)
  c.restore()
}

export function orbit(c: Pen, r: number, color: string, width = 1, tilt = 1, start = 0, arc = tau) {
  c.beginPath()
  c.ellipse(0, 0, r, r * tilt, 0, start, start + arc)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function star(c: Pen, x: number, y: number, r: number, color = light) {
  c.save()
  c.translate(x, y)
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < 4; i++) {
    c.lineTo(0, -r)
    c.quadraticCurveTo(r * .06, -r * .06, r, 0)
    c.rotate(Math.PI / 2)
  }
  c.fill()
  c.restore()
}

export function crystal(c: Pen, x: number, y: number, r: number, hue = violet) {
  c.save()
  c.translate(x, y)
  c.scale(r / 34, r / 34)
  line(c, ink, 1.6, -22, -19, 0, 29, 22, -19)
  line(c, red, 1.2, 0, 17, 0, 51)
  const corners = [0, -38, 14, -6, 0, 28, -14, -6, 0, -38]
  const colors = [hue, ink, hue, '#ffe4ec']
  for (let i = 0; i < 4; i++) {
    c.fillStyle = colors[i]
    c.beginPath()
    c.moveTo(-3, -9)
    c.lineTo(corners[i * 2], corners[i * 2 + 1])
    c.lineTo(corners[i * 2 + 2], corners[i * 2 + 3])
    c.fill()
  }
  line(c, gold, 1.4, ...corners)
  star(c, 0, -48, 5, red)
  star(c, -3, -9, 8)
  c.restore()
}

export function petal(c: Pen, x: number, y: number, size: number, phase: number) {
  c.save()
  c.translate(x, y)
  c.rotate(phase)
  c.scale(size, size * (.34 + Math.abs(Math.sin(phase)) * .5))
  c.beginPath()
  c.moveTo(-1, 0)
  c.bezierCurveTo(-.34, -1.15, .72, -.82, 1, -.3)
  c.quadraticCurveTo(.7, -.25, .69, 0)
  c.bezierCurveTo(1.02, .5, -.25, .98, -1, 0)
  const paint = c.createLinearGradient(-1, .4, .5, -.75)
  paint.addColorStop(0, '#8f0e2c')
  paint.addColorStop(.63, '#e93142')
  paint.addColorStop(1, '#ff9a78')
  c.fillStyle = paint
  c.fill()
  c.restore()
}

export function fragments(c: Pen, t: number, count: number, radius: number, hue: string, flowers = false) {
  if (t <= 0 || t >= 1) return
  for (let i = 0; i < count; i++) {
    const p = clamp((t - .16 * noise(i)) * 1.24)
    if (!p || p === 1) continue
    const f = pulse(p)
    const a = i * 2.4 + noise(i) + (flowers ? p : 0)
    const length = radius * (.26 + .74 * noise(i + 158)) * ease(p)
    const size = 1 + noise(i + 207) * 7
    const x = Math.cos(a) * length
    const y = Math.sin(a) * length + p * p * (flowers ? 86 : 28)
    if (flowers && i % 3) petal(c, x, y, size * f * 1.55, a + t * 7)
    else if (i % 5 === 0) star(c, x, y, size * f * 1.42, i % 2 ? light : gold)
    else {
      const tail = size * (1 - p) * 4
      line(c, tint(i % 3 ? hue : light, f), .4 + size * .24, x, y, x - tail * Math.cos(a), y - tail * Math.sin(a))
    }
  }
}

// Subdivide the same channel at several scales so the forks stay attached as the pulse brightens.
function channel(length: number, seed: number, steps: number) {
  const points = [0, 0]
  const subdivide = (x: number, y: number, ex: number, ey: number, depth: number, key: number) => {
    if (depth === 0) {
      points.push(ex, ey)
      return
    }
    const offset = (noise(key + seed) - .5) * .36
    const u = .38 + .24 * noise(142 + seed + key)
    const mx = x + (ex - x) * u + (ey - y) * offset
    const my = y + (ey - y) * u - (ex - x) * offset
    subdivide(x, y, mx, my, depth - 1, key * 2)
    subdivide(mx, my, ex, ey, depth - 1, key * 2 + 1)
  }
  subdivide(0, 0, length, 0, steps, 1)
  return points
}

export function bolt(c: Pen, x: number, y: number, endX: number, endY: number, seed: number, color: string, width = 2) {
  const length = Math.hypot(endX - x, endY - y)
  if (width < .08 || length < 1) return
  c.save()
  c.translate(x, y)
  c.rotate(Math.atan2(endY - y, endX - x))
  c.lineJoin = 'round'
  const points = channel(length, seed, 6)
  for (let i = 0; i < 7; i++) {
    const index = 2 * (4 + i * 8 + Math.floor(6 * noise(seed + i)))
    const branch = channel(length * (.09 + .24 * noise(i + seed * 13)), seed + i * 71, 4)
    const sign = i % 2 ? 1 : -1
    c.save()
    c.translate(points[index], points[index + 1])
    c.rotate(sign * (.49 + .88 * noise(index)))
    line(c, tint(color, .31), width * 1.47, ...branch)
    line(c, tint(color, .94), width * .64, ...branch)
    line(c, light, width * .31, ...branch.slice(0, 22))
    if (i % 2 === 0) {
      c.translate(branch[14], branch[15])
      c.rotate(-sign * .74)
      line(c, tint(color, .72), width * .39, ...channel(length * .12, seed - i, 3))
    }
    c.restore()
  }
  const core = new Path2D()
  core.moveTo(0, 0)
  for (let i = 2; i < points.length; i += 2) core.lineTo(points[i], points[i + 1])
  for (const [size, opacity] of [[13, .037], [8, .09], [5, .16], [3, .33], [1.72, .91], [.84, 1]]) {
    c.strokeStyle = size < 1 ? '#fffdf2' : tint(color, opacity)
    c.lineWidth = width * size
    c.stroke(core)
  }
  c.restore()
}
