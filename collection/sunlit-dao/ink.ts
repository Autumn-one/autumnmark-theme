import { type Pen, noise, tau } from './api'

type Ink = string | CanvasGradient
export const jade = '#075258'
export const amber = '#c37213'
export const silk = '#fff8bc'
export const pearl = '#fffef6'

export function wash(c: Pen, x: number, y: number, width: number, height: number, ...colors: string[]) {
  const g = c.createLinearGradient(x, y, x + width, y + height)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}

const paths = new Map<string, Path2D>()

export function shape(c: Pen, path: string, color: Ink, rim?: Ink, width = 1) {
  let p = paths.get(path)
  if (!p) {
    p = new Path2D(path)
    paths.set(path, p)
  }
  c.fillStyle = color
  c.fill(p)
  if (rim) {
    c.strokeStyle = rim
    c.lineWidth = width
    c.stroke(p)
  }
}

export function ring(c: Pen, x: number, y: number, r: number, ink: Ink, width = 1, start = 0, sweep = tau) {
  c.beginPath()
  c.arc(x, y, r, start, start + sweep)
  c.lineWidth = width
  c.strokeStyle = ink
  c.stroke()
}

export function sun(c: Pen, x: number, y: number, radius: number, color = '#ffaf16', core = pearl) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius)
  g.addColorStop(0, core)
  g.addColorStop(.22, color + 'ce')
  g.addColorStop(.56, color + '56')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

export function star(c: Pen, x: number, y: number, r: number, color: Ink = silk, angle = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r, r)
  shape(c, 'M0 -1Q.05 -.06 .58 0Q.05 .06 0 1Q-.05 .06 -.58 0Q-.05 -.06 0 -1', color)
  c.restore()
}

export function sparks(c: Pen, t: number, count = 68, radius = 240, color = amber) {
  c.save()
  c.rotate(.3 * t)
  for (let i = 0; i < count; i++) {
    const a = i * 2.4
    const f = (t + noise(i) * .57) % 1
    const r = (1 - (1 - f) ** 2) * radius * (.4 + .7 * noise(i + 12))
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    const size = Math.sin(f * Math.PI) * (1 + noise(i + 44) * 4.8)
    if (i % 6 === 0) {
      sun(c, x, y, 3.5 * size)
      star(c, x, y, size * 2.5, pearl, a)
    } else {
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + Math.cos(a) * size * 2, y + Math.sin(a) * size * 2)
      c.strokeStyle = i % 2 ? color : '#ffcf57'
      c.lineWidth = size * .48
      c.stroke()
    }
  }
  c.restore()
}

export function seed(c: Pen, x: number, y: number, s: number, phase: number) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  sun(c, 0, 0, 68)
  for (let i = 0; i < 3; i++) {
    c.save()
    c.rotate(phase + i * Math.PI / 3)
    c.beginPath()
    c.ellipse(0, 0, 36, 22, .6, 0, tau)
    c.strokeStyle = i ? '#ffe07a' : '#bd7026'
    c.lineWidth = 1.8
    c.stroke()
    c.restore()
  }
  shape(c, 'M0 -32 C-7 -15 -30 0 -15 18Q-9 24 0 29Q9 24 15 18C30 0 7 -15 0 -32',
    wash(c, -20, -12, 40, 22, '#081f31', '#0d8d7d', '#082334'), '#ffe08a', 2.6)
  shape(c, 'M0 -29Q-2 -1 -15 9L0 25Q-5 6 0 -29', '#72fbd7a0')
  star(c, 0, 0, 19, '#ffdb65')
  star(c, 0, 0, 12, pearl)
  c.restore()
}

// The seal's large points and short ticks keep its orientation legible as it rotates.
export function dial(c: Pen, r: number, angle: number, color: string, count = 12) {
  c.save()
  c.rotate(angle)
  ring(c, 0, 0, r, color, 1.4)
  ring(c, 0, 0, r * .865, color, 2)
  ring(c, 0, 0, r * .83, silk, 1)
  c.beginPath()
  for (let i = 0; i < count * 6; i++) {
    c.moveTo(0, -.975 * r)
    c.lineTo(0, -(i % 3 ? .945 : .893) * r)
    c.rotate(tau / (count * 6))
  }
  c.strokeStyle = color
  c.lineWidth = 1.4
  c.stroke()
  for (let i = 0; i < count; i++) {
    c.save()
    c.translate(0, -r)
    c.scale(r / 165, r / 165)
    shape(c, 'M0 -16L4 -2 15 4 5 3 0 21 -5 3 -15 4 -4 -2Z', color, silk, 1.1)
    shape(c, 'M0 -7L2 1 0 10 -2 1Z', pearl)
    c.restore()
    c.rotate(tau / count)
  }
  c.restore()
}

export function leaf(c: Pen, x: number, y: number, size: number, angle: number, gold = false) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size / 40, size / 40)
  shape(c, 'M0 0Q10 -10 41 2Q19 1 12 4Q3 6 0 0', gold ? '#cf7917' : '#11796a')
  shape(c, 'M0 0Q10 -10 41 2Q18 -3 0 0', gold ? '#ffda73' : '#8ac785')
  shape(c, 'M-6 2Q10 -4 29 0Q10 -2 -6 2', silk)
  c.restore()
}
