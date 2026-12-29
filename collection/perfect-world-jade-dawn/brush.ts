import type { Pen } from './api'

export const tau = Math.PI * 2
export const clamp = (x: number) => Math.max(0, Math.min(1, x))
export const out = (x: number) => 1 - (1 - clamp(x)) ** 3
export const noise = (i: number) => {
  const n = Math.sin(i * 493.13 + 3.141) * 43758.5453
  return n - Math.floor(n)
}
export const jade = '#007661'
export const pine = '#06483e'
export const light = '#ffffce'
export const gold = '#cc882a'
export const mint = '#87ffcb'

export function wash(c: Pen, x: number, y: number, r: number, color: string) {
  if (r <= 0) return
  const glow = c.createRadialGradient(x, y, 0, x, y, r)
  glow.addColorStop(0, color)
  glow.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = glow
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

export function stroke(c: Pen, color: string | CanvasGradient, w = 1, path?: Path2D) {
  c.strokeStyle = color
  c.lineWidth = w
  if (path) c.stroke(path)
  else c.stroke()
}

export function thread(c: Pen, color = jade, width = 2) {
  stroke(c, color + '36', width * 3)
  stroke(c, color, width)
  stroke(c, light, width * .39)
}

export function orbit(c: Pen, x: number, y: number, r: number, flat: number, color: string, w = 1, tilt = 0) {
  c.beginPath()
  c.ellipse(x, y, r, r * flat, tilt, 0, tau)
  stroke(c, color, w)
}

const spear = new Path2D('M0 0Q17 -12 54 0Q26 8 0 0Z')
const edge = new Path2D('M0 0Q21 -3 54 0Q26 8 0 0Z')
const vein = new Path2D('M2 0Q25 -3 50 0')
export function leaf(c: Pen, x: number, y: number, a: number, length: number, amber = false, fold = 1) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(length / 54, length * fold / 54)
  c.fillStyle = amber ? '#ba711c' : jade
  c.fill(spear)
  c.fillStyle = amber ? '#ffe386' : '#61d6a0'
  c.fill(edge)
  stroke(c, amber ? '#fff7bf' : '#c5ffce', 1.2, vein)
  if (length > 24) stroke(c, '#ffeda6', .85, spear)
  c.restore()
}

export function rays(c: Pen, phase: number, size: number, spin: number, amber = false) {
  if (size < 1) return
  c.save()
  c.rotate(spin)
  const sun = c.createRadialGradient(0, 0, 0, 0, 0, size)
  sun.addColorStop(0, '#fffdf8be')
  sun.addColorStop(.28, amber ? '#ffd444cc' : '#8fffafaf')
  sun.addColorStop(.68, amber ? '#f3933751' : '#04bc974d')
  sun.addColorStop(1, '#fffbca00')
  c.fillStyle = sun
  c.beginPath()
  for (let i = 0; i < 82; i++) {
    const r = size * (.66 + .28 * noise(i) + .09 * Math.sin(i + phase * 17))
    const beam = 1 + noise(93 + i) ** 4 * 16
    c.rotate(tau / 82)
    c.moveTo(0, 0)
    c.lineTo(r, -beam)
    c.lineTo(r, beam)
  }
  c.fill()
  c.restore()
}

export function comet(c: Pen, x: number, y: number, size: number) {
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  wash(c, 0, 0, 39, '#fff579bd')
  sparkle(c, 0, 0, 18)
  c.scale(1, .05)
  wash(c, 0, 0, 84, '#fffbd5')
  c.restore()
}

const star = new Path2D('M-1 0Q-.09 -.07 0 -1Q.09 -.07 1 0Q.09 .07 0 1Q-.09 .07 -1 0')
export function sparkle(c: Pen, x: number, y: number, size: number, a = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(size, size * .78)
  c.fillStyle = light
  c.fill(star)
  stroke(c, '#d69229b8', .062, star)
  c.restore()
}

const drop = new Path2D('M0 -59C-9 -32 -49 7 0 46C49 7 9 -32 0 -59Z')
const veinCut = new Path2D('M0 -46L13 8L0 37L-11 9Z')
const crown = new Path2D('M0 58Q-9 30 -39 26Q-70 21 -82 -25Q-66 -3 -43 -6Q-58 -21 -48 -48Q-43 -25 -35 -19Q-41 14 0 58')
const gild = new Path2D('M-76 -15C-57 21 -23 3 0 58M-47 -38Q-45 6 0 58M-37 43Q-13 44 0 62')
export function insignia(c: Pen, x: number, y: number, scale: number, wings = true) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  const metal = c.createLinearGradient(0, -55, 0, 57)
  for (const [i, color] of ['#854819', '#ffd878', '#ffffd3', '#ca7e19', '#fffdb6'].entries()) {
    metal.addColorStop(i / 4, color)
  }
  if (wings) {
    for (let i = 0; i < 2; i++) {
      c.scale(-1, 1)
      c.fillStyle = '#05574abd'
      c.fill(crown)
      stroke(c, metal, 3.2, crown)
      stroke(c, metal, 2, gild)
    }
  }
  const crystal = c.createLinearGradient(-18, -10, 19, 4)
  crystal.addColorStop(0, pine)
  crystal.addColorStop(.34, '#39efab')
  crystal.addColorStop(.5, '#f4ffd2')
  crystal.addColorStop(.51, jade)
  crystal.addColorStop(1, '#003d49')
  c.fillStyle = crystal
  c.fill(drop)
  stroke(c, '#925e15', 5, drop)
  stroke(c, metal, 3.5, drop)
  stroke(c, '#fffaba', 1.2, veinCut)
  sparkle(c, -9, -23, 14)
  c.restore()
}

// The twig and its growing tips use the same quadratic so the leaves stay attached through the bend.
export function sprig(c: Pen, x: number, y: number, dx: number, dy: number, bend: number, phase: number, count: number, t: number, amber = false) {
  if (phase <= 0) return
  const u = clamp(phase)
  const len = Math.hypot(dx, dy)
  const nx = -dy / len * bend
  const ny = dx / len * bend
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.moveTo(0, 0)
  c.quadraticCurveTo((dx / 2 + nx) * u, (dy / 2 + ny) * u,
    dx * u + 2 * nx * u * (1 - u), dy * u + 2 * ny * u * (1 - u))
  thread(c, amber ? gold : jade, 1.6)
  for (let i = 1; i <= count; i++) {
    const f = i / (count + .5)
    if (f >= u) break
    const tangent = Math.atan2(dy + 2 * ny * (1 - 2 * f), dx + 2 * nx * (1 - 2 * f))
    const size = Math.min(44, len * 1.9 / count) * out((u - f) * 9) * (.6 + .55 * noise(i))
    leaf(c, dx * f + nx * 2 * f * (1 - f), dy * f + ny * 2 * f * (1 - f),
      tangent + (i % 2 ? .44 : -.44) + .2 * Math.sin(t * 6 + i), size, amber || i % 7 === 0)
  }
  c.restore()
}

export function sparks(c: Pen, t: number, radius: number, count: number, twist = .32) {
  c.save()
  for (let i = 0; i < count; i++) {
    const f = (t + noise(i) * .56) % 1
    const a = i * 2.4 + twist * f
    const r = (1 - (1 - f) ** 2) * radius * (.48 + noise(i + 7) * .58)
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    const z = Math.sin(f * Math.PI)
    if (i % 5 === 0) leaf(c, x, y, a + f * 3, 21 * z, i % 2 === 0, Math.cos(a + f * 4))
    else if (i % 3 === 0) sparkle(c, x, y, z * 11, t + i)
    else {
      c.fillStyle = i % 2 ? '#ffcc51' : '#47dda4'
      c.beginPath()
      c.arc(x, y, z * 2.1, 0, tau)
      c.fill()
    }
  }
  c.restore()
}
