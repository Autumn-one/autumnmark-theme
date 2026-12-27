export type Pen = CanvasRenderingContext2D
export const tau = Math.PI * 2
export const gold = '#ffd590'
export const lilac = '#e1aeff'
export const purple = '#a945ff'
export const jade = '#5dffcb'
export const ruby = '#ff3765'
export const frost = '#fffcff'
export const clamp = (n: number) => Math.max(0, Math.min(n, 1))
export const ease = (n: number) => 1 - (1 - clamp(n)) ** 3
export const pulse = (t: number) => Math.sin(Math.PI * clamp(t))
export const gate = (t: number, start: number, end: number) => clamp((t - start) / (end - start))
export const seed = (i: number) => (Math.sin(59.41 * i + 4.3) * 17997.31 % 1 + 1) % 1

export function glow(c: Pen, x: number, y: number, radius: number, color: string, opacity = 1) {
  if (radius < 0.2 || opacity <= 0) return
  const g = c.createRadialGradient(x, y, 0, x, y, radius)
  g.addColorStop(0, color)
  g.addColorStop(0.32, color + '77')
  g.addColorStop(1, color + '00')
  const alpha = c.globalAlpha
  c.globalAlpha *= opacity
  c.fillStyle = g
  c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
  c.globalAlpha = alpha
}

export function stroke(c: Pen, color: string, width: number) {
  c.strokeStyle = color
  c.lineWidth = Math.max(0.38, width)
  c.stroke()
}

export function line(c: Pen, color: string, width: number, x: number, y: number, x2: number, y2: number) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x2, y2)
  stroke(c, color, width)
}

export function arc(c: Pen, radius: number, color: string, width: number, start = 0, sweep = tau) {
  c.beginPath()
  c.arc(0, 0, Math.max(0, radius), start, start + sweep)
  stroke(c, color, width)
}

export function star(c: Pen, x: number, y: number, size: number, color: string) {
  if (size < 0.3) return
  glow(c, x, y, size * 1.9, color, 0.75)
  c.fillStyle = frost
  c.beginPath()
  c.moveTo(x, y - size)
  for (let i = 1; i <= 8; i++) {
    const radius = i % 2 ? size * 0.16 : size
    c.lineTo(x + Math.sin(i * tau / 8) * radius, y - Math.cos(i * tau / 8) * radius)
  }
  c.fill()
}

export function jewel(c: Pen, x: number, y: number, r: number, color: string) {
  if (r < 0.3) return
  c.save()
  c.translate(x, y)
  c.scale(r, r)
  const g = c.createLinearGradient(-0.5, -0.95, 0.4, 1)
  for (const [i, tint] of [frost, color, '#371655', color, frost].entries()) g.addColorStop(i / 4, tint)
  c.fillStyle = g
  c.beginPath()
  c.moveTo(0, -1)
  c.lineTo(0.66, -0.1)
  c.lineTo(0, 1)
  c.lineTo(-0.66, -0.1)
  c.closePath()
  c.fill()
  c.strokeStyle = '#fff3ce'
  c.lineWidth = 0.06
  c.stroke()
  c.fillStyle = '#fff7'
  c.beginPath()
  c.moveTo(0, -1)
  c.lineTo(-0.62, -0.1)
  c.lineTo(0.13, 0.1)
  c.lineTo(0, 1)
  c.fill()
  c.restore()
}

export function ring(c: Pen, r: number, angle: number, color: string, count = 12) {
  if (r < 1) return
  c.save()
  c.rotate(angle)
  arc(c, r, color + '33', 0.051 * r)
  arc(c, r, color, 0.01 * r)
  arc(c, r * 0.905, color + 'ae', 0.005 * r)
  for (let i = 0; i < count; i++) {
    c.rotate(tau / count)
    arc(c, r * 0.96, color, 0.012 * r, 0.48 / count, 5.24 / count)
    line(c, frost, 0.85, r * 0.92, 0, r * 1.04, 0)
    if (i % 3 === 0) {
      star(c, r, 0, 0.06 * r, color)
    } else {
      line(c, color, 0.65, r * 0.92, r * 0.02, r * 0.98, r * 0.044)
    }
  }
  c.restore()
}

export function burst(c: Pen, r: number, t: number, color: string, n = 42, inward = false) {
  if (t <= 0 || t >= 1) return
  c.save()
  const opacity = c.globalAlpha
  for (let i = 0; i < n; i++) {
    const a = tau * seed(i) + t * (inward ? -2.4 : 0.2)
    const p = clamp(1.55 * t - seed(i + 101) * 0.55)
    const d = r * (0.15 + seed(i + 7)) * ease(inward ? 1 - p : p)
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d
    c.globalAlpha = opacity * pulse(p)
    if (i % 4 === 0) star(c, x, y, r * (0.011 + 0.026 * seed(i + 24)), color)
    else line(c, i % 3 ? color : frost, 0.55 + 1.8 * seed(i), x, y, x * (1 + 0.23 * (1 - p)), y * (1 + 0.23 * (1 - p)))
  }
  c.restore()
}

export function petal(c: Pen, x: number, y: number, size: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size * (0.56 + 0.38 * Math.cos(angle * 2.3)))
  const g = c.createLinearGradient(0, -0.75, 0.2, 0.7)
  g.addColorStop(0, '#fff6ed')
  g.addColorStop(0.5, '#ffbeda')
  g.addColorStop(1, '#aa5aad')
  c.beginPath()
  c.moveTo(-1, 0)
  c.bezierCurveTo(-0.35, -0.91, 0.95, -0.88, 1, -0.15)
  c.bezierCurveTo(0.66, 0.94, -0.55, 0.48, -1, 0)
  c.fillStyle = g
  c.fill()
  c.restore()
}
