export type Pen = CanvasRenderingContext2D
export const tau = Math.PI * 2
export const { sin, cos, PI } = Math
export const gold = '#ffda88'
export const jade = '#67ffdc'
export const ruby = '#ff4069'
export const white = '#fffae9'
export const ice = '#a4e0ff'
export const clamp = (n: number) => Math.max(0, Math.min(1, n))
export const ease = (n: number) => 1 - (1 - clamp(n)) ** 3
export const seed = (n: number) => (((sin(91.13 * n + 4.8) * 9453.67) % 1) + 1) % 1

export function wash(c: Pen, x: number, y: number, r: number, color: string, strength = 1) {
  if (r <= 0 || strength <= 0) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(0.36, color + '7a')
  g.addColorStop(1, color + '00')
  c.save()
  c.globalAlpha *= clamp(strength)
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
  c.restore()
}

export function streak(c: Pen, x: number, y: number, r: number, color: string) {
  c.save()
  c.translate(x, y)
  c.globalCompositeOperation = 'lighter'
  wash(c, 0, 0, r * 0.34, color, 0.72)
  c.scale(1, 0.046)
  wash(c, 0, 0, r, color)
  c.scale(0.5, 1)
  wash(c, 0, 0, r, white)
  c.scale(0.06, 6)
  wash(c, 0, 0, r, white)
  c.restore()
}

export function line(c: Pen, color: string, width = 1, opacity = 1) {
  c.save()
  c.strokeStyle = color
  c.globalAlpha *= clamp(opacity)
  c.lineWidth = width
  c.stroke()
  c.restore()
}

export function orbit(
  c: Pen,
  r: number,
  color: string,
  width = 1,
  opacity = 1,
  start = 0,
  length = tau
) {
  if (r <= 0) return
  c.beginPath()
  c.arc(0, 0, r, start, start + length)
  line(c, color, width, opacity)
}

export function oval(
  c: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  ink: string | CanvasGradient
) {
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, tau)
  c.fillStyle = ink
  c.fill()
}

export function gradient(c: Pen, y1: number, y2: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, y1, 0, y2)
  colors.forEach((color, index) => g.addColorStop(index / (colors.length - 1), color))
  return g
}

// Cache the individual barbs at double resolution. A single open fan can have over sixty plumes.
function makePlume() {
  const canvas = document.createElement('canvas')
  canvas.width = 240
  canvas.height = 700
  const c = canvas.getContext('2d')
  if (!c) return
  c.scale(2, 2)
  c.translate(60, 344)
  c.lineCap = 'round'
  wash(c, 0, -250, 58, '#0defb4', 0.46)
  const body = new Path2D('M0 0 C-4 -143 -84 -229 0 -338 C84 -229 4 -143 0 0')
  c.fillStyle = gradient(c, 0, -338, '#02344800', '#105565a1', '#093c56', '#00a78e', '#50967f00')
  c.fill(body)
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    for (let i = 0; i < 113; i++) {
      const u = i / 113
      const y = -34 - 246 * u
      const spread = 7 + 29 * sin(u * 2.4) ** 2 + 8 * seed(i + 1)
      c.beginPath()
      c.moveTo(0, y)
      c.bezierCurveTo(7, y - 15, spread, y - 24, spread * (1 - u * u * 0.7), y - 42 - 25 * seed(i))
      line(
        c,
        i % 9 === 0 ? gold : i % 2 ? '#57fed6' : '#04657a',
        0.3 + 0.85 * seed(i),
        0.36 + u * 0.46
      )
    }
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(0, -162, 85, -230, 0, -337)
    line(c, '#efcb78', 1.2, 0.86)
    c.restore()
  }
  c.fillStyle = gradient(c, 0, -250, '#4ac1ae00', '#70ffd3', '#ffe4a2')
  c.fill(new Path2D('M0 0 L-1.6 -240 H1.6Z'))
  const eye = new Path2D('M0 -308 C35 -282 36 -234 0 -224 C-36 -234 -35 -282 0 -308')
  c.fillStyle = gradient(c, -311, -222, white, '#bb752a', '#fff694', '#997635', gold)
  c.fill(eye)
  c.strokeStyle = '#ffffba'
  c.stroke(eye)
  oval(c, 0, -260, 20, 30, gradient(c, -290, -230, '#86ffff', '#00c9b2', '#063d70', '#7afffd'))
  oval(c, 0, -258, 14, 20, gradient(c, -280, -237, '#003258', '#091436', '#074897'))
  oval(c, 0, -243, 6, 8, '#09c6cb')
  oval(c, -6, -266, 4, 6, '#aefffa')
  streak(c, 0, -304, 20, gold)
  return canvas
}

let plume: HTMLCanvasElement | undefined
export function feather(c: Pen, angle: number, size: number, width = 1, opacity = 1) {
  if (size < 2) return
  plume ??= makePlume()
  if (!plume) return
  c.save()
  c.rotate(angle)
  c.globalAlpha *= clamp(opacity)
  c.drawImage(plume, -0.18 * size * width, -size, 0.36 * size * width, size * 1.02)
  c.restore()
}

export function petal(c: Pen, x: number, y: number, angle: number, size: number, hue: string) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(-0.22, -0.21, -0.64, -0.68, 0, -1)
  c.bezierCurveTo(0.15, -0.75, 0.52, -0.46, 0, 0)
  c.fillStyle = gradient(c, 0, -1, hue + '32', hue + 'd8', white)
  c.fill()
  line(c, white, 0.02, 0.74)
  c.restore()
}

export function blossom(c: Pen, r: number, angle: number, hue: string) {
  c.save()
  c.rotate(angle)
  for (let i = 0; i < 9; i++) petal(c, 0, 0, (tau * i) / 9, r, hue)
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 6; i++) petal(c, 0, 0, (tau * i) / 6 + 0.36, r * 0.66, gold)
  streak(c, 0, 0, r, hue)
  c.restore()
}

export function scatter(
  c: Pen,
  radius: number,
  t: number,
  color: string,
  count: number,
  twist = 0
) {
  c.save()
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < count; i++) {
    const u = clamp((t - seed(i + 8) * 0.24) * 1.32)
    if (!u || u >= 1) continue
    const theta = i * 2.4 + twist * u
    const r = radius * (0.26 + seed(i) * 0.87) * (0.16 + 0.84 * ease(u))
    const size = (0.7 + seed(i + 1) * 2.2) * sin(PI * u)
    const x = cos(theta) * r
    const y = sin(theta) * r + u * u * 22
    if (i % 8 === 0) streak(c, x, y, size * 7, color)
    else {
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + cos(theta) * size * (7 - 6 * u), y + sin(theta) * size * (7 - 6 * u))
      line(c, i % 3 ? color : white, size * 0.72)
    }
  }
  c.restore()
}
