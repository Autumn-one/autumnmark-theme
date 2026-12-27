export type Pen = CanvasRenderingContext2D
export const tau = 2 * Math.PI
export const ivory = '#fff5dc'
export const red = '#ff345d'
export const gold = '#ffbe68'
const ink = '#140b1c'
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x))
export const ease = (x: number) => 1 - (1 - clamp(x)) ** 3
export const noise = (i: number) => Math.abs(Math.sin(133.7 * i + 12.1) * 1947.21) % 1

export function path(c: Pen, data: string | Path2D, fill: string | CanvasGradient, edge = '', width = 1) {
  const p = typeof data === 'string' ? new Path2D(data) : data
  c.fillStyle = fill
  c.fill(p)
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = width
    c.stroke(p)
  }
}

export function arc(c: Pen, radius: number, width: number, color: string, a = 0, b = tau) {
  c.beginPath()
  c.arc(0, 0, Math.max(0, radius), a, b)
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

export function gradient(c: Pen, y: number, end: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, y, 0, end)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}

export function light(c: Pen, r: number, color: string, power = 1) {
  if (r <= 0 || power <= 0) return
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color + '00')
  c.save()
  c.globalAlpha *= clamp(power)
  c.globalCompositeOperation = 'lighter'
  c.fillStyle = g
  c.fillRect(-r, -r, r * 2, r * 2)
  c.restore()
}

const flare = new Path2D('M-90 0L-6 -2L-1 -4L0 -24L2 -4L6 -1L90 0L6 2L1 4L0 24L-2 4L-6 1Z')
export function glint(c: Pen, size: number, color = red) {
  c.save()
  c.scale(size, size)
  light(c, 46, color, .8)
  path(c, flare, ivory)
  c.restore()
}

const glass = new Path2D('M-7 1L-3 -20L8 -6L4 16Z')
const facet = new Path2D('M-3 -20L4 16L8 -6Z')
export function shard(c: Pen, size: number, color: string) {
  c.save()
  c.scale(size, size)
  path(c, glass, color + '7a', color, 1.1)
  path(c, facet, '#fff7ed87')
  c.restore()
}

export function debris(c: Pen, t: number, radius: number, count: number, color = gold, glassy = false) {
  if (t <= 0 || t >= 1) return
  c.save()
  c.globalAlpha *= clamp(3.5 * (1 - t))
  for (let i = 0; i < count; i++) {
    const u = noise(i)
    const a = i * 2.39996
    const r = radius * (.35 + u * .7) * ease(t)
    c.save()
    c.translate(Math.cos(a) * r, Math.sin(a) * r + (glassy ? 60 : 23) * t * t)
    c.rotate(a + 1.57 + (glassy ? (noise(i + 3) - .5) * t * 9 : 0))
    if (glassy) {
      c.scale(Math.cos(t * 7 + i), 1)
      shard(c, .34 + .93 * u, i % 3 ? color : ivory)
    } else {
      c.scale(.4 + u, 1 + u)
      c.fillStyle = i % 3 ? color : ivory
      c.beginPath()
      c.ellipse(0, 0, 1.35, 1 + 11 * (1 - t) ** 2, 0, 0, tau)
      c.fill()
    }
    c.restore()
  }
  c.restore()
}

// A tapered, inked bolt keeps a dark core even against the lit center of a hit.
export function haki(c: Pen, power: number, phase: number) {
  if (power <= 0) return
  c.save()
  c.rotate(phase * .38)
  for (let i = 0; i < 7; i++) {
    c.rotate(tau / 7)
    c.save()
    c.scale(power * (.72 + .35 * noise(i)), i % 2 ? 1 : -1)
    const bolt = new Path2D()
    const sway = 12 * Math.sin(phase * 15 + i)
    bolt.moveTo(0, 4)
    bolt.lineTo(50, -13)
    bolt.lineTo(45, 2)
    bolt.lineTo(88, -24 + sway)
    bolt.lineTo(106, -18 + sway)
    bolt.lineTo(137, -40)
    bolt.lineTo(133, -31)
    bolt.lineTo(196, -46 + sway)
    bolt.lineTo(128, -25)
    bolt.lineTo(131, -32)
    bolt.lineTo(108, -13 + sway)
    bolt.lineTo(86, -18 + sway)
    bolt.lineTo(35, 13)
    bolt.lineTo(42, -4)
    bolt.closePath()
    path(c, bolt, ink, red, 2.2)
    c.restore()
  }
  c.restore()
}

const surface = new Path2D('M-61 2C-61 -31 -32 -53 0 -51C35 -57 56 -35 59 -5C65 27 33 53 3 52C-34 57 -59 35 -61 2ZM-31 1C-31 19 -17 26 1 26C16 26 32 15 31 -1C30 -17 14 -26 -3 -26C-20 -26 -32 -16 -31 1Z')
export function mochi(c: Pen, size: number, rotation: number) {
  c.save()
  c.rotate(rotation)
  c.scale(size, size)
  path(c, surface, gradient(c, -51, 52, '#fffdf1', '#ffe9c8', '#cc805f'), '#872637', 1.6)
  path(c, 'M-58 0Q-53 -45 -4 -48Q-37 -39 -43 -10L-43 -21ZM16 -49Q49 -45 56 -12Q45 -31 16 -49M-32 6Q-20 43 25 19Q-9 48 -32 6', '#fffdf5')
  path(c, 'M-47 31Q-5 59 43 27Q11 60 -28 45L-25 53Q-32 47 -47 31M28 -10Q18 -27 -15 -23Q10 -43 28 -10', '#bb664a')
  for (let i = 0; i < 5; i++) {
    c.rotate(1.26)
    path(c, 'M43 -35Q69 -13 71 5Q66 -9 59 -10L57 -2Z', ivory)
  }
  c.restore()
}

const knuckle = new Path2D('M-10 -17Q-5 -23 7 -21L13 -14L12 9L6 17L-7 16L-12 9Z')
export function fist(c: Pen, size: number) {
  c.save()
  c.scale(size, size)
  path(c, 'M-43 -19L-23 -45L14 -48L40 -34L51 9L29 40L-20 42L-47 17Z', ink, red, 3)
  path(c, 'M-14 -27L12 -46L36 -31L44 -1L39 5L26 -21Z', '#8e2950')
  const lacquer = gradient(c, -22, 18, '#ffc693', '#8f2946', '#371329', '#100c1a', '#4e1730')
  for (let i = 0; i < 4; i++) {
    c.save()
    c.translate(i * 22 - 33, [-2,-9,-7,0][i])
    c.rotate(-.07)
    c.scale(1, i === 3 ? .83 : 1.06)
    path(c, knuckle, lacquer, '#0a0811', 2.2)
    path(c, 'M-8 -12L-6 -18L6 -19L8 -16L-3 -15L-9 -6Z', '#fff3e0')
    path(c, 'M-7 5L0 11L10 7L5 13L-5 13Z', '#9e3554')
    c.restore()
  }
  path(c, 'M-45 1L-23 20L7 15L18 23L13 35L-15 43L-40 30L-50 14Z', gradient(c, 3, 43, '#ec4866', '#581533', ink, '#b4314f'), '#120a17', 2)
  path(c, 'M-45 6L-23 22L5 18L10 21L-23 27Z', '#ffc6a4')
  c.restore()
}

export function drum(c: Pen, size: number, rotation: number) {
  c.save()
  c.rotate(rotation)
  c.scale(size, size)
  const lacquer = gradient(c, -58, 60, '#c52c57', '#250e26', '#080811', '#701531')
  for (let i = 0; i < 12; i++) {
    c.rotate(tau / 12)
    path(c, 'M-15 -42L2 -81L14 -41Z', ink, red, 2)
    path(c, 'M-10 -49L2 -81L0 -48Z', '#ff967d')
  }
  c.beginPath()
  c.arc(0, 0, 52, 0, tau)
  c.fillStyle = lacquer
  c.fill()
  arc(c, 52, 3, red)
  arc(c, 46, 2, ivory, -2.85, -1.25)
  for (let i = 0; i < 5; i++) {
    c.rotate(tau / 5)
    path(c, 'M-13 -23L3 -43L14 -18L-3 -9Z', '#160b1b', '#bd3857', 1.6)
    path(c, 'M3 -42L-3 -9L-13 -23Z', '#922445')
  }
  c.restore()
}

const fork = new Path2D('M7 0L-48 -10L-43 -5L-104 -6L-93 -29L-56 -30L-62 -25L-17 -34L-62 -42L-56 -37L-98 -37L-119 -7L-138 -7L-138 7L-119 7L-98 37L-56 37L-62 42L-17 34L-62 25L-56 30L-93 29L-104 6L-43 5L-48 10Z')
export function mogura(c: Pen, twist: number) {
  c.save()
  c.fillStyle = gradient(c, -7, 7, '#ff7394', '#8f0d34', '#2a0a20')
  c.fillRect(-426, -7, 310, 14)
  for (let side = 0; side < 2; side++) {
    if (side) {
      c.save()
      c.scale(1, .8 + .2 * Math.cos(twist))
      path(c, fork, gradient(c, -42, 42, '#ffcedf', '#655376', '#fff1cf', '#9789aa', '#fce9cb'), '#362136', 2.5)
      path(c, 'M6 0L-49 -10L-43 -5L-104 -6L-119 0ZM-19 -34L-61 -41L-56 -37L-96 -37L-79 -34ZM-19 34L-61 25L-56 30L-96 30L-79 34Z', '#fffdf3')
      for (const offset of [-143, -136, -129]) {
        c.fillStyle = gradient(c, -11, 11, '#bf6944', '#ffe2a4', '#943544')
        c.fillRect(offset, -11, 6, 22)
      }
      c.restore()
    }
    for (let k = -3; k < 4; k++) {
      const x = -265 + 96 * k + (twist * 15 % 96) + side * 48
      if (x < -400 || x > -106) continue
      c.save()
      c.translate(x, 0)
      if (side) c.scale(1, -1)
      path(c, 'M-27 -23C-12 -33 8 38 38 19C19 49 -9 -20 -27 -23Z', ivory, '#e38c6b', 1)
      c.restore()
    }
  }
  c.restore()
}
