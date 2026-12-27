import type { Point } from '../canvas'

export type Pen = CanvasRenderingContext2D
export const tau = 2 * Math.PI
export const jade = '#5ef1b1'
export const frost = '#65edff'
export const amber = '#ffae34'
export const cream = '#fff7d3'
export const clamp = (v: number) => Math.max(0, Math.min(1, v))
export const out = (v: number) => 1 - (1 - clamp(v)) ** 3
export const ramp = (t: number, start: number, end: number) => clamp((t - start) / (end - start))
export const fade = (t: number, attack = 0.08, decay = 0.66) => ramp(t, 0, attack) * ramp(t, 1, decay)
export const wave = (n: number) => Math.sin(n * 138.53 + 27.2) * 0.5 + 0.5

export function halo(c: Pen, x: number, y: number, size: number, color: string, alpha = 1) {
  if (size <= 0 || alpha <= 0) return
  const light = c.createRadialGradient(x, y, 0, x, y, size)
  light.addColorStop(0, color)
  light.addColorStop(0.3, color + '55')
  light.addColorStop(1, color + '00')
  c.save()
  c.globalAlpha *= alpha
  c.fillStyle = light
  c.fillRect(x - size, y - size, size * 2, size * 2)
  c.restore()
}

export function flare(c: Pen, x: number, y: number, r: number, color: string, angle = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  halo(c, 0, 0, r * 0.68, color)
  c.scale(1, 0.065)
  halo(c, 0, 0, r * 1.8, color)
  halo(c, 0, 0, r, '#ffffff')
  c.restore()
}

export function filament(c: Pen, path: Path2D, width: number, color: string, alpha = 1) {
  c.save()
  const opacity = c.globalAlpha * alpha
  c.strokeStyle = color
  c.lineWidth = width * 5
  c.globalAlpha = opacity * 0.12
  c.stroke(path)
  c.lineWidth = width * 2
  c.globalAlpha = opacity * 0.46
  c.stroke(path)
  c.strokeStyle = '#fffff2'
  c.lineWidth = width * 0.72
  c.globalAlpha = opacity
  c.stroke(path)
  c.restore()
}

export function arc(c: Pen, r: number, angle: number, span: number, w: number, color: string, alpha = 1) {
  const p = new Path2D()
  p.arc(0, 0, Math.max(0, r), angle, angle + span)
  filament(c, p, w, color, alpha)
}

export function leaf(c: Pen, x: number, y: number, length: number, angle: number, color: string) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(length, length)
  c.fillStyle = color
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(0.42, -0.14, 0.65, -0.03, 1, 0.28)
  c.quadraticCurveTo(0.46, 0.24, 0, 0)
  c.fill()
  c.strokeStyle = cream
  c.lineWidth = 0.035
  c.beginPath()
  c.moveTo(0, 0)
  c.quadraticCurveTo(0.44, 0.02, 0.98, 0.27)
  c.stroke()
  c.restore()
}

export function sparks(c: Pen, t: number, radius: number, count: number, color: string, gravity = 0) {
  c.save()
  const opacity = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const p = clamp(t * 1.18 - wave(i * 6) * 0.18)
    const a = i * 2.39996
    const d = out(p) * radius * (0.26 + 0.8 * wave(i * 53))
    const x = d * Math.cos(a)
    const y = d * Math.sin(a) + gravity * p * p
    c.globalAlpha = opacity * fade(p, 0.035, 0.36)
    c.fillStyle = i % 3 ? color : cream
    const size = 0.8 + 2.1 * wave(i * 7)
    c.beginPath()
    c.ellipse(x, y, size * (1 + 4 * (1 - p)), size * 0.52, a, 0, tau)
    c.fill()
    if (i % 7 === 0) halo(c, x, y, size * 6, color)
  }
  c.restore()
}

export function bolt(c: Pen, start: Point, end: Point, seed: number, w: number, color = amber) {
  const path = new Path2D()
  const forks = new Path2D()
  const dx = end.x - start.x
  const dy = end.y - start.y
  const jitter = (i: number) => wave(i * 17.2 + seed * 33) - 0.5
  path.moveTo(start.x, start.y)
  for (let i = 1; i <= 26; i++) {
    const u = i / 26
    const deviation = Math.sin(u * Math.PI) * (jitter(i) * 0.13 + Math.sin(u * 13 + seed) * 0.043)
    const x = start.x + dx * u - dy * deviation
    const y = start.y + dy * u + dx * deviation
    path.lineTo(x, y)
    if (i % 6 !== 0 || i > 21) continue
    const fork = jitter(i + 1) * 0.42
    forks.moveTo(x, y)
    for (let k = 1; k < 8; k++) {
      const v = fork * k / 7 + jitter(k + i) * 0.045
      forks.lineTo(x + k * dx * 0.019 - dy * v, y + k * dy * 0.019 + dx * v)
    }
  }
  filament(c, forks, w * 0.42, color, 0.7)
  filament(c, path, w, color)
}

const marks = [
  'M-5 6L0-9 5 6 0 3Z M0 4V10', 'M-5-8L5-4-5 2 5 6 M0-9V9',
  'M-6-4L0-9 6-4 0 1Z M-5 4H5 M0 1V10', 'M0-10V9 M-6-6L0-1 6-6 M-6-1L0 5 6-1'
].map(d => new Path2D(d))

export function inscription(c: Pen, r: number, angle: number, color: string) {
  c.save()
  c.rotate(angle)
  c.scale(r / 150, r / 150)
  arc(c, 134, 0, tau, 1.3, color, 0.85)
  arc(c, 165, 0, tau, 0.85, color, 0.68)
  c.strokeStyle = color
  c.lineWidth = 2.3
  for (let i = 0; i < 32; i++) {
    c.save()
    c.translate(0, -150)
    c.stroke(marks[i % marks.length])
    c.restore()
    if (i % 4 === 0) {
      arc(c, 171, 0.06, Math.PI / 4 - 0.12, 2, color)
      flare(c, 170, 0, 15, color)
    }
    c.rotate(tau / 32)
  }
  c.restore()
}
