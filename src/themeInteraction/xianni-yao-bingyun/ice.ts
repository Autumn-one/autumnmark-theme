export type Pen = CanvasRenderingContext2D
export const turn = 2 * Math.PI
export const frost = '#8be3ff'
export const gold = '#ffcd86'
export const rose = '#ff7099'
export const white = '#f1fdff'
export const clamp = (x: number) => Math.max(0, Math.min(1, x))
export const out = (x: number) => 1 - (1 - clamp(x)) ** 3
export const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
export const fade = (t: number, start = 0.66) => 1 - smooth((t - start) / (1 - start))
export const seed = (i: number) => Math.abs(Math.sin(i * 357.31 + 1) * 1789.321) % 1

export function line(p: Pen, color: string, width: number, ...points: number[]) {
  p.beginPath()
  p.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) p.lineTo(points[i], points[i + 1])
  p.strokeStyle = color
  p.lineWidth = width
  p.stroke()
}

export function ring(p: Pen, r: number, color: string, w = 1, start = 0, sweep = turn) {
  p.beginPath()
  p.arc(0, 0, r, start, start + sweep, sweep < 0)
  p.lineWidth = w
  p.strokeStyle = color
  p.stroke()
}

export function glow(p: Pen, x: number, y: number, r: number, color: string, opacity = 1) {
  if (r < 0.2 || opacity <= 0) return
  p.save()
  p.globalAlpha *= clamp(opacity)
  const light = p.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, color)
  light.addColorStop(0.28, color + '78')
  light.addColorStop(1, color + '00')
  p.fillStyle = light
  p.fillRect(x - r, y - r, r * 2, r * 2)
  p.restore()
}

export function star(p: Pen, x: number, y: number, r: number, color = frost) {
  if (r < 0.3) return
  p.save()
  p.translate(x, y)
  glow(p, 0, 0, r * 1.25, color, 0.8)
  p.scale(r, r)
  p.beginPath()
  p.moveTo(1, 0)
  for (let i = 0; i < 4; i++) {
    p.quadraticCurveTo(0.06, 0.06, 0, 1)
    p.rotate(turn / 4)
  }
  p.fillStyle = white
  p.fill()
  p.restore()
}

// The moving ridge changes which face catches the light as a shard tumbles.
export function crystal(p: Pen, x: number, y: number, w: number, h: number, angle: number, phase: number, tint = frost) {
  if (w < 0.25 || h < 0.25) return
  p.save()
  p.translate(x, y)
  p.rotate(angle)
  const ridge = w * Math.sin(phase) * 0.76
  const y0 = -h * 0.45
  const path = new Path2D()
  path.moveTo(0, -h)
  path.lineTo(w, -h * 0.38)
  path.lineTo(w * 0.63, h * 0.56)
  path.lineTo(-0.21 * w, h)
  path.lineTo(-w, h * 0.27)
  path.lineTo(-w * 0.87, -0.56 * h)
  path.closePath()
  const sheen = p.createLinearGradient(-w, 0, w, 0)
  sheen.addColorStop(0, white + 'db')
  sheen.addColorStop(0.17, tint + '62')
  sheen.addColorStop(0.45 + 0.32 * Math.sin(phase), '#3253a6ab')
  sheen.addColorStop(0.84, tint + 'cd')
  sheen.addColorStop(1, white)
  p.fillStyle = sheen
  p.fill(path)
  p.lineWidth = Math.min(1.25, w * 0.25)
  p.strokeStyle = '#cbf6ffcf'
  p.stroke(path)
  p.beginPath()
  p.moveTo(0, -h)
  p.lineTo(ridge, y0)
  p.lineTo(-w, h * 0.27)
  p.lineTo(-w * 0.87, -h * 0.56)
  p.fillStyle = '#d6ffff7a'
  p.fill()
  if (w > 2.5) {
    line(p, '#fffcefca', 0.88, 0, -h, ridge, y0, w * 0.63, h * 0.56, -w, h * 0.27, ridge, y0, w, -0.38 * h)
    line(p, tint, 0.72, -0.21 * w, h, ridge, y0, -w * 0.87, -0.56 * h)
  }
  p.restore()
}

export function plume(p: Pen, x: number, y: number, length: number, a: number, phase: number) {
  p.save()
  p.translate(x, y)
  p.rotate(a)
  p.scale(length, length * (0.42 + 0.58 * Math.abs(Math.cos(phase))))
  const wash = p.createLinearGradient(0, -0.2, 0, 0.08)
  wash.addColorStop(0, '#ebfaff')
  wash.addColorStop(0.55, '#72cfffaa')
  wash.addColorStop(1, '#fbb7e44a')
  p.beginPath()
  p.moveTo(-0.5, 0)
  p.bezierCurveTo(-0.22, -0.21, 0.1, -0.28, 0.54, -0.19)
  p.bezierCurveTo(0.29, -0.16, 0.22, 0.15, -0.5, 0)
  p.fillStyle = wash
  p.fill()
  p.beginPath()
  p.moveTo(-0.65, 0.1)
  p.quadraticCurveTo(-0.28, -0.08, 0.5, -0.19)
  p.strokeStyle = '#ffefc5db'
  p.lineWidth = 0.022
  p.stroke()
  for (let i = 0; i < 6; i++) {
    const t = i / 7
    line(p, '#d3faffaf', 0.014, -0.33 + t * 0.66, -0.027 - t * 0.12, -0.11 + t * 0.65, -0.19 - t * 0.025)
  }
  p.restore()
}

export function flake(p: Pen, r: number, growth: number, angle: number) {
  p.save()
  p.rotate(angle)
  const length = r * out(growth)
  for (let i = 0; i < 6; i++) {
    p.rotate(turn / 6)
    line(p, '#69bdfa69', 4, 0, 0, length, 0)
    line(p, white, 1.15, 0, 0, length, 0)
    for (let k = 1; k <= 3; k++) {
      const x = k * 0.2 * r
      const size = clamp((length - x) / r * 3) * r * (0.31 - k * 0.043)
      line(p, frost, 1.1, x + size, -size, x, 0, x + size, size)
    }
    crystal(p, length * 0.9, 0, r * 0.05, length * 0.19, Math.PI / 2, angle + i)
  }
  p.restore()
}

export function dial(p: Pen, r: number, angle: number, count: number, tone: string) {
  p.save()
  p.rotate(angle)
  ring(p, r, tone + 'c9', 1.35)
  ring(p, r * 0.94, tone + '83', 0.8)
  const sector = turn / count
  for (let i = 0; i < count; i++) {
    p.rotate(sector)
    ring(p, r * 1.045, tone, 1.5, 0.07, sector - 0.14)
    for (let k = 0; k < 6; k++) {
      p.rotate(sector / 6)
      line(p, tone, 0.8, r * 0.96, 0, r * (k === 5 ? 1.12 : 0.99), 0)
    }
    const s = r * 0.058
    line(p, tone, 1.2, r - s * 1.5, 0, r, s, r + s * 1.5, 0, r, -s, r - s * 1.5, 0)
    star(p, r, 0, s, tone)
  }
  p.restore()
}

export function scatter(p: Pen, t: number, radius: number, count: number, tone = frost) {
  for (let i = 0; i < count; i++) {
    const life = clamp((t - seed(i) * 0.14) * 1.24)
    if (life <= 0 || life >= 1) continue
    const a = i * 2.39996
    const distance = radius * (0.34 + seed(i + 21) * 0.98) * (1 - (1 - life) ** 2)
    const x = Math.cos(a) * distance
    const y = Math.sin(a) * distance + radius * 0.45 * life ** 2
    const size = (1 - life) * (0.35 + seed(i + 58))
    if (i % 3 === 0) crystal(p, x, y, size * 5, size * 22, a + life * 4, i + life * 9, tone)
    else if (i % 3 === 1) star(p, x, y, size * 9, tone)
    else line(p, tone + 'be', 1, x, y, x - Math.cos(a) * 28 * size, y - Math.sin(a) * 28 * size)
  }
}
