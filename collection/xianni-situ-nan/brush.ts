import { clamp, noise, tau, type Pen } from './api'

export const red = '#b31621'
export const flame = '#fc4b16'
export const gold = '#ffb132'
export const ivory = '#fff8cf'
export const ink = '#142b4d'
export const teal = '#037f96'
export const frost = '#4ce7fa'
export const ice = '#e2ffff'

export function at(c: Pen, x: number, y: number, scale: number, angle: number, paint: () => void) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(scale, scale)
  paint()
  c.restore()
}

export function stroke(c: Pen, color: string | CanvasGradient, width: number) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function dot(c: Pen, x: number, y: number, r: number, color: string | CanvasGradient) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fillStyle = color
  c.fill()
}

export function glow(c: Pen, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(.4, color + '65')
  g.addColorStop(1, color + '00')
  dot(c, x, y, r, g)
}

export function star(c: Pen, x: number, y: number, size: number, color = ivory) {
  c.beginPath()
  c.moveTo(x - size, y)
  c.quadraticCurveTo(x, y, x, y - size * 1.4)
  c.quadraticCurveTo(x, y, x + size, y)
  c.quadraticCurveTo(x, y, x, y + size * 1.4)
  c.quadraticCurveTo(x, y, x - size, y)
  c.fillStyle = color
  c.fill()
}

export function ring(c: Pen, r: number, color: string, width: number, angle = 0, sweep = tau) {
  c.beginPath()
  c.arc(0, 0, r, angle, angle + sweep)
  stroke(c, color, width)
}

export function seal(c: Pen, r: number, turn: number, cold = false) {
  const base = cold ? teal : red
  const edge = cold ? frost : gold
  const high = cold ? ice : ivory
  at(c, 0, 0, r / 100, turn, () => {
    ring(c, 100, base + '93', .9)
    ring(c, 95, base + 'cc', 2)
    ring(c, 94, edge, 1.3)
    ring(c, 83, base + 'a1', .7)
    c.beginPath()
    for (let i = 0; i < 96; i++) {
      const a = i * tau / 96
      const d = i % 4 === 0 ? 85 : 89
      c.moveTo(d * Math.cos(a), d * Math.sin(a))
      c.lineTo(92 * Math.cos(a), 92 * Math.sin(a))
    }
    stroke(c, base + 'd5', 1.1)
    for (let i = 0; i < 8; i++) {
      c.rotate(tau / 8)
      c.beginPath()
      c.moveTo(76, 0)
      c.lineTo(96, 6)
      c.lineTo(108, 0)
      c.lineTo(96, -6)
      c.closePath()
      c.fillStyle = base
      c.fill()
      stroke(c, edge, 1)
      star(c, 95, 0, 3.7, high)
    }
  })
}

export function pearl(c: Pen, x: number, y: number, r: number, t: number, cold = true) {
  const bright = cold ? frost : gold
  const dark = cold ? ink : '#6d1128'
  at(c, x, y, r / 24, 0, () => {
    glow(c, 0, 0, 46, bright)
    const g = c.createRadialGradient(-5, -8, 1, 0, 0, 25)
    for (const [i, color] of [ice, bright, cold ? teal : flame, dark, dark, bright].entries()) {
      g.addColorStop(i / 5, color)
    }
    dot(c, 0, 0, 24, g)
    ring(c, 24, dark, 1)
    ring(c, 23, ivory, .9)
    for (let j = 0; j < 5; j++) {
      at(c, 0, 0, 1, t + tau * j / 5, () => {
        c.beginPath()
        c.moveTo(0, -3)
        c.bezierCurveTo(0, -12, 17, -9, 11, -20)
        c.quadraticCurveTo(15, -12, 5, -9)
        stroke(c, ivory + 'cc', 1.3)
      })
    }
    glow(c, -7, -9, 7, ice)
    star(c, -7, -9, 4, ice)
  })
}

export function feather(c: Pen, x: number, y: number, length: number, a: number, cold = false) {
  at(c, x, y, length / 64, a, () => {
    const g = c.createLinearGradient(0, 0, 64, 0)
    g.addColorStop(0, cold ? ink : '#81122c')
    g.addColorStop(.56, cold ? teal : flame)
    g.addColorStop(1, cold ? frost : gold)
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(17, -16, 30, -2, 64, -21)
    c.quadraticCurveTo(52, -9, 35, -2)
    c.lineTo(44, -4)
    c.quadraticCurveTo(21, 9, 8, 2)
    c.lineTo(20, 1)
    c.closePath()
    c.fillStyle = g
    c.fill()
    stroke(c, cold ? frost : gold, .85)
    c.beginPath()
    c.moveTo(-5, 2)
    c.quadraticCurveTo(38, -2, 61, -19)
    stroke(c, ivory, 1)
  })
}

export function shower(c: Pen, t: number, count: number, radius: number, cold = false) {
  const base = cold ? teal : flame
  const edge = cold ? frost : gold
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const u = clamp(t * 1.5 - .5 * noise(i + 101))
    if (u === 0 || u === 1) continue
    const a = i * 2.4 + noise(i) * .56 + (cold ? -.36 : .36) * u
    const d = (.25 + .74 * noise(i + 7)) * radius * (1 - (1 - u) ** 2)
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d + 14 * u * u
    c.globalAlpha = alpha * Math.sin(u * Math.PI)
    const s = 1 + 3.3 * noise(i + 55)
    if (i % 4 === 0) {
      glow(c, x, y, s * 2.8, edge)
      star(c, x, y, s)
    } else {
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + Math.cos(a) * s * (4 - u * 3), y + Math.sin(a) * s * (4 - u * 3))
      stroke(c, i % 3 === 0 ? edge : base, s * .52)
    }
  }
  c.restore()
}
