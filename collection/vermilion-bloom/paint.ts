import { clamp, ease, noise, tau, type Pen } from './api'

export const gold = '#ffb332'
export const ember = '#f64a17'
export const garnet = '#ae102c'
export const light = '#fff4b6'

type Ink = string | CanvasGradient

export function ramp(c: Pen, x: number, y: number, u: number, v: number, ...colors: string[]) {
  const g = c.createLinearGradient(x, y, u, v)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}

export function trace(c: Pen, path: Path2D, ink: Ink, width = 1) {
  c.strokeStyle = ink
  c.lineWidth = width
  c.stroke(path)
}

export function shape(c: Pen, path: Path2D, ink: Ink, edge?: Ink, width = 1) {
  c.fillStyle = ink
  c.fill(path)
  if (edge) trace(c, path, edge, width)
}

export function orb(c: Pen, x: number, y: number, r: number, ink: Ink) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fillStyle = ink
  c.fill()
}

export function arc(c: Pen, r: number, a: number, span: number, ink: Ink, width = 1) {
  c.beginPath()
  c.arc(0, 0, r, a, a + span, span < 0)
  c.lineWidth = width
  c.strokeStyle = ink
  c.stroke()
}

export function glow(c: Pen, x: number, y: number, r: number, color = ember) {
  if (r < .1) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(.32, color + 'a8')
  g.addColorStop(.7, color + '37')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

const flash = new Path2D('M0-1Q.055-.075 .72 0Q.055.075 0 1Q-.055.075-.72 0Q-.055-.075 0-1')

export function star(c: Pen, x: number, y: number, r: number, color = light, a = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(r, r)
  shape(c, flash, color)
  c.restore()
}

export function flare(c: Pen, x: number, y: number, r: number) {
  glow(c, x, y, r * 1.35, gold)
  glow(c, x, y, r * .51, light)
  star(c, x, y, r, '#fffef0')
  c.save()
  c.translate(x, y)
  c.scale(1, .035)
  glow(c, 0, 0, r * 3, '#fffcdc')
  c.restore()
}

export function burst(c: Pen, t: number, count: number, radius: number) {
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + .26 * noise(i + 71)
    const u = clamp(t * 1.23 - noise(i + 19) * .27)
    if (u >= 1 || u <= 0) continue
    const d = radius * (.2 + noise(i + 87) * .8) * ease(u * .96)
    const x = d * Math.cos(a)
    const y = d * Math.sin(a) + 48 * u * u
    const r = 1 + 3.3 * noise(i + 61)
    c.globalAlpha = alpha * Math.sin(Math.PI * Math.sqrt(u))
    const color = i % 3 ? gold : ember
    if (i % 4) {
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x - r * (1 - u) * 6 * Math.cos(a), y - r * (1 - u) * 6 * Math.sin(a))
      c.strokeStyle = color
      c.lineWidth = r * .55
      c.stroke()
      orb(c, x, y, r / 2, light)
    } else {
      glow(c, x, y, r * 3, color)
      star(c, x, y, r * 2.7, '#fffbd4', a + u)
    }
  }
  c.globalAlpha = alpha
}

const lobe = new Path2D('M0 0C-14-16-43-23-38-69C-35-93-14-106 0-93C20-112 42-87 39-61C35-31 10-23 0 0Z')
const vein = new Path2D('M0 0Q-13-32-18-62L-4-41L3-80L4-46L26-70Q11-26 0 0')

export function petal(c: Pen, x: number, y: number, size: number, a: number, tilt = 1) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(tilt * size / 100, size / 100)
  shape(c, lobe, ramp(c, 4, -2, -16, -100, '#ffb54a', '#db1830', '#ff513d', '#ffbb81'), '#d43e2d', 2)
  shape(c, vein, '#ffdb725c')
  trace(c, lobe, '#fff3a8ae', 1.5)
  c.restore()
}

export function flower(c: Pen, x: number, y: number, r: number, a = 0) {
  if (r < .2) return
  c.save()
  c.translate(x, y)
  c.rotate(a)
  const rich = r > 19
  if (rich) glow(c, 0, 0, r * 1.42, '#ff7231')
  for (let i = 0; i < 5; i++) {
    if (rich) petal(c, 0, 0, r, tau * i / 5)
    else {
      c.rotate(tau / 5)
      c.save()
      c.scale(r / 100, r / 100)
      shape(c, lobe, i % 2 ? '#f43c30' : '#da1734', '#ff9e4f', 6)
      c.restore()
    }
  }
  if (rich) {
    for (let i = 0; i < 10; i++) {
      c.rotate(tau / 10)
      const d = r * (i % 2 ? .32 : .49)
      c.beginPath()
      c.moveTo(0, 0)
      c.quadraticCurveTo(0, -d * .65, d * .23, -d)
      c.lineWidth = r * .014
      c.strokeStyle = '#ffde70'
      c.stroke()
      orb(c, d * .23, -d, r * .033, '#fff8c5')
    }
    flare(c, 0, 0, r * .46)
  } else orb(c, 0, 0, .26 * r, light)
  c.restore()
}

// Taper the leading curls into separate filaments so they stay visible over white paper.
export function wisps(c: Pen, t: number, r: number, spin: number) {
  if (r < 16) return
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < 43; i++) {
    const f = (noise(i + 33) + t * (1.1 + noise(i + 2))) % 1
    const a = spin * (2.4 * i + 3 * t + f * .67)
    const d = r * (.74 + .26 * noise(i + 3) + .17 * f)
    const x = d * Math.cos(a)
    const y = d * Math.sin(a)
    const color = i % 3 ? '#ff901a' : '#f3401b'
    c.globalAlpha = alpha * Math.sin(Math.PI * f)
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(x + spin * y * .19, y - spin * x * .19,
      .84 * d * Math.cos(a - spin * .46), .84 * d * Math.sin(a - spin * .46))
    c.strokeStyle = ramp(c, x, y, x * .83, y * .83, color, color + '00')
    c.lineWidth = .7 + noise(i + 66) * 1.5
    c.stroke()
    if (i % 5) orb(c, x, y, 1.9, light)
    else flare(c, x, y, 9)
  }
  c.restore()
}

export function swirl(c: Pen, a: number, r: number, width: number, spin: number, color = ember) {
  if (r <= 3) return
  c.save()
  c.rotate(a)
  c.scale(1, spin)
  const tail = new Path2D()
  tail.arc(0, 0, r, -2.5, 0)
  tail.bezierCurveTo(r - Math.min(width, r * .38), -.65 * r, r * .11, -1.25 * r, r * Math.cos(-2.5), r * Math.sin(-2.5))
  shape(c, tail, ramp(c, -r, 0, r, 0, color + '00', color, '#ffb217', '#fffeb7'))
  arc(c, r, -2, 2, gold, 1.7)
  arc(c, r - 3, -1.6, 1.6, '#fff8ba', 1)
  flare(c, r, 0, width * .72)
  c.restore()
}

const ruby = new Path2D('M0-1C.18-.48 .78-.06 .62.49Q.5.94 0 1Q-.65.91-.66.32C-.7-.1-.23-.5 0-1Z')

export function blood(c: Pen, x: number, y: number, r: number) {
  c.save()
  c.translate(x, y)
  c.scale(r, r)
  glow(c, 0, 0, 2.17, '#ff8031')
  shape(c, ruby, ramp(c, -.4, -.8, .42, 1, '#ffea97', '#ff4021', '#b1001d', '#ff5910'), '#ffeb87', .056)
  star(c, -.24, -.08, .35, '#fffcee', -.23)
  c.restore()
}
