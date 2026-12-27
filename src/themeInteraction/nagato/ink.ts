export type Pen = CanvasRenderingContext2D
export const tau = Math.PI * 2
export const pearl = '#fff7ed'
export const iris = '#c3a0ff'
export const rain = '#9fdcff'
export const crimson = '#ff5269'
export const mint = '#83ffce'
export const gold = '#ffcb84'
export const clamp = (t: number) => Math.max(0, Math.min(t, 1))
export const ease = (t: number) => 1 - (1 - clamp(t)) ** 3
export const pulse = (t: number) => Math.sin(Math.PI * clamp(t))

// The same shard must keep its shape and speed at every frame rate, including gallery replays.
export function seed(i: number) {
  const n = Math.sin(i * 17.91 + 7.26) * 43758.5453
  return n - Math.floor(n)
}

export function halo(c: Pen, x: number, y: number, size: number, color: string, alpha: number) {
  if (size < 0.2 || alpha <= 0) return
  const light = c.createRadialGradient(x, y, 0, x, y, size)
  light.addColorStop(0, color)
  light.addColorStop(0.28, color + '75')
  light.addColorStop(1, color + '00')
  c.save()
  c.globalAlpha *= clamp(alpha)
  c.fillStyle = light
  c.fillRect(x - size, y - size, size * 2, size * 2)
  c.restore()
}

export function line(c: Pen, x: number, y: number, x2: number, y2: number, ink: string, width = 1) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x2, y2)
  c.lineWidth = width
  c.strokeStyle = ink
  c.stroke()
}

export function arc(c: Pen, r: number, ink: string, width = 1, from = 0, span = tau, ratio = 1) {
  if (r <= 0) return
  c.beginPath()
  c.ellipse(0, 0, r, r * ratio, 0, from, from + span)
  c.lineWidth = width
  c.strokeStyle = ink
  c.stroke()
}

export function disk(c: Pen, x: number, y: number, r: number, color: string | CanvasGradient) {
  if (r <= 0) return
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fillStyle = color
  c.fill()
}

export function spark(c: Pen, x: number, y: number, r: number, ink: string) {
  halo(c, x, y, r * 2.4, ink, 0.7)
  c.beginPath()
  c.moveTo(x - r * 1.6, y)
  c.quadraticCurveTo(x, y, x, y - r)
  c.quadraticCurveTo(x, y, x + r * 1.6, y)
  c.quadraticCurveTo(x, y, x, y + r)
  c.quadraticCurveTo(x, y, x - r * 1.6, y)
  c.fillStyle = pearl
  c.fill()
}

export function prism(c: Pen, fill: string, ...points: number[]) {
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.closePath()
  c.fillStyle = fill
  c.fill()
}

export function basalt(c: Pen, x: number, y: number, r: number, turn: number, i: number) {
  if (r < 0.35) return
  c.save()
  c.translate(x, y)
  c.rotate(turn)
  c.scale(r, r * (0.56 + seed(i + 73) * 0.66))
  const edge = 0.22 + seed(i) * 0.61
  prism(c, '#100d1a', -1, -0.5, -0.36, -1, edge, -0.74, 1, 0.28, 0.34, 1, -0.78, 0.6)
  prism(c, i % 3 ? '#4c405e' : '#67516e', -1, -0.5, -0.36, -1, edge, -0.74, 0.35, 0.05, -0.44, 0.23)
  prism(c, '#2b243d', 0.35, 0.05, edge, -0.74, 1, 0.28, 0.34, 1)
  prism(c, i % 5 ? '#c391f7' : '#ffc497', -1, -0.5, -0.36, -1, edge, -0.74, -0.32, -0.83)
  c.restore()
}

export function rings(c: Pen, r: number, t: number) {
  halo(c, 0, 0, r * 1.65, '#9056f5', 0.62)
  disk(c, 0, 0, r, '#ad9ae957')
  for (let i = 1; i <= 6; i++) {
    const radius = r * i / 6
    arc(c, radius, '#170e2db0', 1 + r / 42)
    arc(c, radius + 0.8, '#deceff', 0.8)
    arc(c, radius, pearl, 1.5, i * 2 + t * (i % 2 ? 2 : -2), 0.78)
  }
  disk(c, 0, 0, r * 0.105, '#120c23')
  spark(c, -r * 0.09, -r * 0.08, r * 0.065, iris)
}

export function paper(c: Pen, x: number, y: number, size: number, a: number) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(size, size)
  prism(c, '#a1c8c5', -1, 0.1, -0.52, -0.5, 1, -0.13, 0.51, 0.51)
  prism(c, '#fffbe5', -1, 0.1, -0.52, -0.5, 1, -0.13, 0.32, 0.07)
  prism(c, '#e0f2e9', -1, 0.1, 0.32, 0.07, 0.51, 0.51)
  c.restore()
}

export function rainField(c: Pen, t: number, w: number, h: number, count: number, direction = 1) {
  for (let i = 0; i < count; i++) {
    const z = seed(i)
    const p = (seed(i + 30) + t * (0.52 + z * 0.8)) % 1
    const y = (direction > 0 ? p : 1 - p) * (h + 60) - 30
    const x = seed(i + 181) * (w + 90) - y * 0.12
    const len = z * 34 + 4
    line(c, x, y, x + len * 0.12, y - len, i % 4 ? '#aad6ff95' : '#e7e0ffff', 0.4 + z * 0.9)
  }
}
