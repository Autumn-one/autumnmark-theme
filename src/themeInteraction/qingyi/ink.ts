export type Pen = CanvasRenderingContext2D
export const tau = 2 * Math.PI
export const ice = '#d6ffff'
export const jade = '#52f9de'
export const gold = '#ffcf84'
export const lilac = '#c4acff'
export const rose = '#ffb5cb'
export const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n))
export const ease = (n: number) => 1 - (1 - clamp(n)) ** 3
export const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n))
export const seed = (n: number) => {
  const v = Math.sin(n * 78.233 + 3.37) * 43758.5453
  return v - Math.floor(v)
}

export function haze(c: Pen, x: number, y: number, radius: number, color: string, strength = 1, aspect = 1) {
  if (radius <= 0 || strength <= 0) return
  c.save()
  c.globalAlpha *= Math.min(1, strength)
  c.translate(x, y)
  c.scale(1, aspect)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, radius)
  g.addColorStop(0, color)
  g.addColorStop(0.32, color + '7c')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(-radius, -radius, radius * 2, radius * 2)
  c.restore()
}

export function rim(c: Pen, radius: number, color: string, width = 1, start = 0, end = tau) {
  c.beginPath()
  c.arc(0, 0, Math.max(0, radius), start, end)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function star(c: Pen, x: number, y: number, r: number, color: string) {
  if (r <= 0) return
  c.fillStyle = color
  c.beginPath()
  c.moveTo(x - r, y)
  c.quadraticCurveTo(x, y + r * 0.09, x, y + r * 1.42)
  c.quadraticCurveTo(x, y + r * 0.09, x + r, y)
  c.quadraticCurveTo(x, y - r * 0.09, x, y - r * 1.42)
  c.quadraticCurveTo(x, y - r * 0.09, x - r, y)
  c.fill()
}

export function flare(c: Pen, x: number, y: number, r: number, color = jade) {
  haze(c, x, y, r * 3, color, 0.72)
  haze(c, x, y, r * 6, color, 0.75, 0.038)
  star(c, x, y, r, '#ffffff')
}

export function crescent(c: Pen, x: number, y: number, r: number, rot: number, color = ice) {
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.scale(r, r)
  c.fillStyle = color
  c.beginPath()
  c.moveTo(-0.96, -0.48)
  c.bezierCurveTo(-1.18, 1.18, 1.18, 1.18, 0.96, -0.48)
  c.bezierCurveTo(0.69, 0.58, -0.69, 0.58, -0.96, -0.48)
  c.fill()
  c.restore()
}

export function petal(c: Pen, x: number, y: number, size: number, angle: number, color = rose) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size * (0.75 + 0.23 * Math.sin(angle * 3)), size)
  c.beginPath()
  c.moveTo(0, 1)
  c.bezierCurveTo(-0.87, 0.3, -0.94, -1, -0.16, -0.92)
  c.lineTo(0, -0.64)
  c.quadraticCurveTo(1.22, -1.36, 0, 1)
  c.fillStyle = color + 'd5'
  c.fill()
  c.fillStyle = '#fff6fba1'
  c.beginPath()
  c.moveTo(0, 0.94)
  c.quadraticCurveTo(0.8, -0.98, 0, -0.62)
  c.fill()
  c.restore()
}

export function embers(c: Pen, t: number, reach: number, color: string, count: number, spiral = 0) {
  c.save()
  const opacity = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const p = clamp((t - 0.19 * seed(i * 7)) * 1.25)
    const a = i * 2.39996 + spiral * p
    const d = (0.09 + ease(p) * 0.91) * reach * (0.38 + 0.62 * seed(i))
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d + p * p * reach * 0.12
    c.globalAlpha = opacity * Math.sin(Math.PI * p) ** 0.6
    if (i % 6 === 0) star(c, x, y, 2 + 4 * seed(i + 12), i % 12 ? color : ice)
    else {
      c.lineWidth = 0.5 + seed(i + 38)
      c.strokeStyle = i % 2 ? color : ice
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x * (0.98 - 0.11 * (1 - p) ** 3), y * (0.98 - 0.11 * (1 - p) ** 3))
      c.stroke()
    }
  }
  c.restore()
}

export function ripples(c: Pen, y: number, radius: number, t: number, color: string) {
  c.save()
  c.translate(0, y)
  c.scale(1, 0.17)
  for (let i = 0; i < 4; i++) {
    const p = (t + i / 4) % 1
    const r = radius * (0.09 + 0.91 * p)
    const a = 2.4 * i + t
    c.save()
    c.globalAlpha *= Math.sin(Math.PI * p)
    rim(c, r, color + '5a', 2)
    rim(c, r + 1, color, 2.2, a, a + 1.9)
    rim(c, r + 4, ice, 1.25, a + 3, a + 4.4)
    c.restore()
  }
  c.restore()
}

export function silk(c: Pen, width: number, height: number, phase: number, color: string, count = 8) {
  const g = c.createLinearGradient(-width, 0, width, 0)
  g.addColorStop(0, color + '00')
  g.addColorStop(0.38, color)
  g.addColorStop(0.62, ice)
  g.addColorStop(1, color + '00')
  c.save()
  c.strokeStyle = g
  const opacity = c.globalAlpha
  for (let i = 0; i < count; i++) {
    c.globalAlpha = opacity * (i ? 0.24 : 0.85)
    c.lineWidth = i ? 0.6 : 1.3
    c.beginPath()
    for (let j = -40; j <= 40; j++) {
      const f = j / 40
      const bend = phase + f * (4 + i / count) + i / count * 1.6
      c.lineTo(f * width, height * (Math.sin(bend) + 0.31 * Math.cos(1.7 * bend - phase * 2)))
    }
    c.stroke()
  }
  c.restore()
}
