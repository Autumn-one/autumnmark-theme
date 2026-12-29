import { clamp, ease, noise, type Pen, tau } from './api'

export const scarlet = '#ff4525'
export const gold = '#ffb850'
export const ice = '#68cfff'
export const white = '#fff8e5'
export type Curve = (t: number) => [number, number]

export function stroke(c: Pen, color: string, width: number) {
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

export function gradient(c: Pen, left: number, right: number, ...colors: string[]) {
  const ink = c.createLinearGradient(left, 0, right, 0)
  colors.forEach((color, i) => ink.addColorStop(i / (colors.length - 1), color))
  return ink
}

export function glow(c: Pen, x: number, y: number, r: number, color: string) {
  if (r < .1) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(.2, color + 'a0')
  g.addColorStop(.5, color + '37')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

export function flash(c: Pen, x: number, y: number, r: number, color: string, angle = 0) {
  if (r < .1) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.globalCompositeOperation = 'lighter'
  glow(c, 0, 0, r * 1.6, color)
  c.scale(1, .076)
  glow(c, 0, 0, r * 3.2, color)
  glow(c, 0, 0, r * 1.7, white)
  c.scale(.15, 2.5)
  glow(c, 0, 0, r * 2, white)
  c.restore()
}

export function star(c: Pen, x: number, y: number, size: number, angle = 0, color = gold) {
  if (size < .1) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  for (let i = 0; i < 8; i++) {
    c.rotate(tau / 8)
    c.beginPath()
    c.moveTo(0, -1)
    c.lineTo(.141, -.34)
    c.lineTo(0, 0)
    c.lineTo(-.141, -.34)
    c.closePath()
    c.fillStyle = '#2d1917'
    c.fill()
    stroke(c, color, .022)
    c.beginPath()
    c.moveTo(0, -1)
    c.lineTo(-.141, -.34)
    c.lineTo(0, 0)
    c.fillStyle = i % 3 ? color : white
    c.fill()
  }
  c.restore()
}

export function sparks(c: Pen, t: number, count: number, span: number, color: string, angle = 0, spread = tau) {
  if (t < 0 || t >= 1) return
  c.save()
  const a = c.globalAlpha
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < count; i++) {
    const life = clamp((t - .085 * noise(i + 21)) * (1 + .47 * noise(i + 17)))
    if (life <= 0 || life >= 1) continue
    const dir = angle + spread * (noise(i + 13) - .5)
    const d = span * (.22 + noise(i + 63) * .78)
    const r = d * (1 - (1 - life) ** 2)
    const tail = (1 - life) * (i % 4 ? 3 : 32) * noise(i + 1)
    const u = Math.cos(dir)
    const v = Math.sin(dir)
    const gravity = 86 * life ** 2
    c.globalAlpha = a * (1 - life ** 2)
    c.beginPath()
    c.moveTo((r - tail) * u, (r - tail) * v + gravity - life * 3)
    c.lineTo(r * u, r * v + gravity)
    stroke(c, i % 5 ? color : white, .7 + 2.2 * noise(i + 30))
  }
  c.restore()
}

export function shock(c: Pen, t: number, r: number, color: string, height = .47) {
  if (t < 0 || t >= 1) return
  c.save()
  c.scale(1, height)
  c.globalAlpha *= (1 - t) ** 1.5
  for (const factor of [1, .87, .63]) {
    c.beginPath()
    c.arc(0, 0, (12 + r * ease(t)) * factor, 0, tau)
    stroke(c, color + '4a', 15 * (1 - t))
    stroke(c, factor === 1 ? white : color, 3.5 * (1 - t))
  }
  c.restore()
}

export function impact(c: Pen, t: number, color: string, angle = -.14) {
  if (t < 0 || t >= 1) return
  c.save()
  c.rotate(angle)
  shock(c, t * 1.35, 195, color)
  sparks(c, t, 87, 240, color)
  c.globalAlpha *= 1 - ease(t * 1.55)
  for (let i = 0; i < 28; i++) {
    c.rotate(tau / 28)
    const len = (38 + noise(i + 51) * 151) * (.55 + ease(t * 4))
    c.beginPath()
    c.moveTo(-6, 0)
    c.lineTo(0, -len)
    c.lineTo(6, -8)
    c.fillStyle = i % 3 ? color : white
    c.fill()
  }
  flash(c, 0, 0, 90, color)
  c.restore()
}

// The thin edge and trailing streaks sample the same curve as the leading heel.
export function sweep(c: Pen, curve: Curve, head: number, tail: number, width: number, color: string) {
  const from = Math.max(0, head - tail)
  const to = Math.min(1, head)
  if (from >= to) return
  const points = []
  for (let i = 0; i <= 64; i++) {
    const f = i / 64
    const u = from + (to - from) * f
    const [x, y] = curve(u)
    const [x2, y2] = curve(u + .0001)
    const a = Math.atan2(y2 - y, x2 - x)
    const size = width * Math.pow(f, .72) * (.36 + .64 * Math.sin(Math.PI * f))
    points.push({ x, y, nx: -Math.sin(a) * size, ny: Math.cos(a) * size, a })
  }
  c.save()
  c.globalCompositeOperation = 'lighter'
  const start = points[0]
  const end = points[64]
  for (const [w, ink] of [[1.3, color + '36'], [.7, color + 'b0'], [.22, white]] as const) {
    const g = c.createLinearGradient(start.x, start.y, end.x, end.y)
    g.addColorStop(0, color + '00')
    g.addColorStop(.65, ink)
    g.addColorStop(1, ink)
    c.fillStyle = g
    c.beginPath()
    for (const { x, y, nx, ny } of points) c.lineTo(x + nx * w, y + ny * w)
    for (let i = 64; i >= 0; i--) {
      const p = points[i]
      c.lineTo(p.x - p.nx * w, p.y - p.ny * w)
    }
    c.fill()
  }
  for (let i = 1; i <= 13; i++) {
    const offset = (i % 2 ? -1 : 1) * (.52 + 1.8 * noise(i))
    c.beginPath()
    for (let j = Math.floor(noise(i + 7) * 36); j < 64 - noise(i + 4) * 8; j++) {
      const p = points[j]
      const d = offset + .026 * noise(j + i)
      c.lineTo(p.x + p.nx * d, p.y + p.ny * d)
    }
    stroke(c, i % 4 ? color + 'b0' : white, noise(i + 3) * 1.6 + .4)
  }
  flash(c, end.x, end.y, width * 1.5, color, end.a)
  c.restore()
}

export function cracks(c: Pen, t: number, color: string, radius = 200) {
  if (t < 0 || t >= 1) return
  c.save()
  c.globalAlpha *= 1 - t ** 2
  for (let i = 0; i < 14; i++) {
    c.rotate(tau / 14)
    const len = radius * (.51 + noise(i + 4) * .49) * ease(t * 3)
    c.beginPath()
    c.moveTo(0, 0)
    for (let j = 1; j <= 8; j++) {
      const x = j * len / 8
      const y = len * .11 * (noise(j * 33 + i) - .5)
      c.lineTo(x, y)
      if (j === 4 || j === 6) {
        c.lineTo(x + 14, y - 12)
        c.lineTo(x + 28, y - 28)
        c.moveTo(x, y)
      }
    }
    stroke(c, '#110d0fda', 4)
    stroke(c, color, 1.35)
  }
  c.restore()
}
