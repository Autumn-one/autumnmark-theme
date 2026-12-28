export type Pen = CanvasRenderingContext2D
export const tau = 2 * Math.PI
export const snow = '#ffffff'
export const navy = '#133a77'
export const blue = '#136bd4'
export const aqua = '#51ecff'
export const scarlet = '#ad2449'
export const gold = '#ffc15c'
export const clamp = (n: number) => Math.min(1, Math.max(n, 0))
export const phase = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
export const out = (t: number) => 1 - (1 - clamp(t)) ** 3
export const pulse = (t: number) => Math.sin(Math.PI * clamp(t))
export const fade = (t: number, a = 0.08, b = 0.68) => phase(t, 0, a) * (1 - phase(t, b, 1))
export const seed = (i: number) => (Math.sin(i * 135.71 + 5.41) * 19473.19 % 1 + 1) % 1

export function line(c: Pen, tint: string, width: number, ...points: number[]) {
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.strokeStyle = tint
  c.lineWidth = Math.max(width, 0.4)
  c.stroke()
}

export function ring(c: Pen, r: number, tint: string, width: number, start = 0, sweep = tau) {
  if (r < 0.2) return
  c.beginPath()
  c.arc(0, 0, r, start, start + sweep)
  c.strokeStyle = tint
  c.lineWidth = Math.max(width, 0.45)
  c.stroke()
}

export function halo(c: Pen, x: number, y: number, r: number, color: string) {
  if (r < 0.3) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(0.32, color + '8a')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

const gleam = new Path2D('M0 -1L.11 -.12 1.45 0 .11 .12 0 1 -.11 .12 -1.45 0 -.11 -.12Z')
export function star(c: Pen, x: number, y: number, r: number, color = aqua) {
  if (r < 0.25) return
  c.save()
  c.translate(x, y)
  c.scale(r, r)
  halo(c, 0, 0, 1.9, color)
  c.fillStyle = snow
  c.fill(gleam)
  c.restore()
}

const sides = [
  new Path2D('M0 0L-.95 -.22 -1 -.56 .16 -1 .19 -.43Z'),
  new Path2D('M0 0L.19 -.43 .16 -1 1 -.46 .71 -.16Z'),
  new Path2D('M-.95 -.22L-1 -.56 .19 -.43 0 0Z'),
  new Path2D('M1 -.46L-.19 -.61 .16 -1Z'),
  new Path2D('M-.85 -.52L.16 -1 -.28 -.51 0 -.58 -.4 -.47Z')
]
const facet = new Path2D('M-.95 -.22L-1 -.56 .16 -1 1 -.46 .71 -.16 0 0Z')
const hues = {
  ice: ['#aaeaff', '#286dc2', '#448cda', '#4ecdfa', '#ffffffdd'],
  sea: ['#abffff', '#047497', '#27b0c3', '#33eddd', '#ffffffed'],
  dusk: ['#d5d8ff', '#3344b7', '#7377eb', '#89caff', '#fffeffef'],
  dawn: ['#ffedea', '#b13b62', '#e97284', '#ffa98f', '#fffdf1']
}
export type Hue = keyof typeof hues

// Length runs from the insertion point toward local negative Y, so fans can grow from a single crack.
export function crystal(c: Pen, x: number, y: number, size: number, width: number, angle = 0, hue: Hue = 'ice') {
  if (size < 0.5 || width < 0.1) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(width, size)
  const colors = hues[hue]
  for (let i = 0; i < sides.length; i++) {
    c.fillStyle = colors[i]
    c.fill(sides[i])
  }
  if (width > 4) {
    c.strokeStyle = '#eeffffea'
    c.lineWidth = 0.8 / size
    c.stroke(facet)
    c.beginPath()
    c.moveTo(0.16, -1)
    c.lineTo(0.19, -0.43)
    c.lineTo(-1, -0.56)
    c.lineTo(0.71, -0.16)
    c.stroke()
  }
  c.restore()
}

export function splinters(c: Pen, r: number, t: number, count: number, hue: Hue = 'ice', gravity = 0.33) {
  if (t <= 0 || t >= 1) return
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const a = tau * seed(i)
    const p = clamp(t * 1.28 - 0.28 * seed(i + 89))
    const d = r * (0.2 + 0.86 * seed(i + 24)) * (1 - (1 - p) ** 2)
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d + gravity * r * p ** 2
    const size = (3 + r * 0.083 * seed(i + 3)) * (1 - p * p)
    c.globalAlpha = alpha * fade(p, 0.035, 0.5)
    if (i % 5 === 0) star(c, x, y, size * 0.6, hue === 'dawn' ? gold : aqua)
    else if (i % 3 === 0) line(c, '#d2ffff', 1.6, x, y, x * 0.85, y * 0.85)
    else crystal(c, x, y, size, 0.22 * size, a + p * (i % 2 ? 8 : -7), hue)
  }
  c.restore()
}

export function cracks(c: Pen, r: number, t: number, count = 10) {
  if (t <= 0) return
  c.save()
  for (let i = 0; i < count; i++) {
    c.rotate(tau / count)
    const length = r * (0.52 + seed(i + 58) * 0.57) * out(t)
    const p = [0, 0]
    for (let n = 1; n <= 9; n++) {
      const x = n * length / 9
      const y = length * (seed(i * 12 + n) - 0.5) * (0.06 + 0.12 * n / 9)
      p.push(x, y)
      if (n === 3 || n === 6) {
        const bend = length * (n === 3 ? 0.08 : -0.13)
        line(c, '#3677ad', 1, x, y, x + length * 0.04, y + bend, x + length * 0.2, y + bend * 1.8)
      }
    }
    line(c, '#2258989c', 3, ...p)
    line(c, snow, 1.2, ...p)
  }
  c.restore()
}

const branch = new Path2D('M0 0V-1M-.21 -.8L0 -.6 .21 -.8M-.12 -.91L0 -.79 .12 -.91M-.21 -.58L0 -.37 .21 -.58M0 -.26L-.22 -.13 0 0 .22 -.13Z')
export function flake(c: Pen, x: number, y: number, r: number, a: number, tint = blue) {
  if (r < 0.3) return
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(r, r)
  c.lineJoin = 'round'
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    c.strokeStyle = tint
    c.lineWidth = Math.max(0.05, 1.2 / r)
    c.stroke(branch)
    if (r > 15) {
      c.lineWidth = 0.019
      c.strokeStyle = snow
      c.stroke(branch)
    }
  }
  c.restore()
}

export function shock(c: Pen, r: number, t: number, aspect = 0.29) {
  if (t <= 0 || t >= 1) return
  c.save()
  c.scale(1, aspect)
  c.globalAlpha *= fade(t, 0.035, 0.17)
  const radius = r * out(t)
  ring(c, radius, '#0c63c579', r * 0.069)
  ring(c, radius, snow, r * 0.027)
  ring(c, radius * 0.8, '#209ceb', r * 0.015)
  ring(c, radius * 1.09, '#5ffbff', 2)
  c.restore()
}
