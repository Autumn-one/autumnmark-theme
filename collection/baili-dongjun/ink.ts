import { clamp, ease, noise, tau, type Pen } from './api'

export const ink = '#0a4057'
export const jade = '#007886'
export const foam = '#72f6eb'
export const wine = '#be4b21'
export const gold = '#ffc65f'
export const pearl = '#fffce2'
export const rose = '#d73868'
export const pink = '#ffabb9'

export type Paint = string | CanvasGradient

export function wash(c: Pen, x: number, y: number, endX: number, endY: number, ...colors: string[]) {
  const g = c.createLinearGradient(x, y, endX, endY)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}

export function glow(c: Pen, x: number, y: number, r: number, color: string) {
  if (r <= 0) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color + 'df')
  g.addColorStop(.36, color + '73')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

export function oval(c: Pen, x: number, y: number, rx: number, ry: number, fill: Paint, edge?: Paint, width = 1) {
  if (rx <= 0 || ry <= 0) return
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, tau)
  c.fillStyle = fill
  c.fill()
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = width
    c.stroke()
  }
}

export function line(c: Pen, x: number, y: number, x2: number, y2: number, color: Paint, width: number) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x2, y2)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

const shapes = new Map<string, Path2D>()

// Only fixed silhouettes belong in the cache. Fluid paths are built directly on the context.
export function shape(c: Pen, d: string, fill: Paint, edge?: Paint, width = 1) {
  let path = shapes.get(d)
  if (!path) {
    path = new Path2D(d)
    shapes.set(d, path)
  }
  c.fillStyle = fill
  c.fill(path)
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = width
    c.stroke(path)
  }
}

export function star(c: Pen, x: number, y: number, size: number, color = gold) {
  if (size <= 0) return
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  shape(c, 'M-1 0Q-.1 -.06 0 -1.3Q.07 -.08 1 0Q.08 .03 0 1.3Q-.09 .05 -1 0Z', color, pearl, .065)
  c.restore()
}

export function petal(c: Pen, x: number, y: number, size: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size * (.64 + .33 * Math.sin(angle * 2)))
  shape(c, 'M-1 0C-.55 -1 1.32 -.96 .87 -.22L.69 -.04C1.58 .3 .38 1.12 -1 0', pink, rose, .086)
  shape(c, 'M-1 0Q-.13 -.43 .6 -.3Q.17 -.21 -1 0', pearl)
  shape(c, 'M-1 0Q-.29 .19 .42 .17Q-.5 .46 -1 0', rose)
  c.restore()
}

export function blossom(c: Pen, x: number, y: number, r: number, tilt = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  c.scale(r / 10, r / 10)
  const blush = wash(c, 0, -10, 0, 0, '#ffebd8', pink, rose)
  for (let i = 0; i < 5; i++) {
    c.rotate(tau / 5)
    shape(c, 'M0 0C-7 -4 -3 -13 0 -9C3 -13 7 -4 0 0', blush, '#b72d58', .35)
    line(c, 0, 0, 0, -5, pearl, .25)
    oval(c, 0, -4.6, .59, .65, gold)
  }
  oval(c, 0, 0, 1.4, 1.4, gold, pearl, .35)
  c.restore()
}

export function rays(c: Pen, t: number, angle: number, warm = false) {
  const u = ease(2.7 * t)
  const alpha = c.globalAlpha
  c.save()
  c.rotate(angle)
  const edge = warm ? wine : '#0a72a6'
  const light = warm ? gold : foam
  for (let i = 0; i < 42; i++) {
    const v = noise(i + 10)
    const flicker = .68 + .32 * Math.cos(13 * t + i * 17)
    const r = (86 + 58 * v) * u * (.93 + .07 * flicker)
    const root = r * (.16 + .52 * noise(i))
    c.rotate(2.4)
    c.globalAlpha = alpha * (.26 + .3 * v) * flicker
    c.beginPath()
    c.moveTo(-3 * v, -root)
    c.lineTo(1.2, -r)
    c.lineTo(3.6 * v, -root)
    c.fillStyle = i % 3 === 0 ? edge : light
    c.fill()
    line(c, 0, -root, .92, -r, pearl, .77)
    if (i % 4 === 0) star(c, 1, -r, 4 * flicker, light)
  }
  c.restore()
}

export function scatter(c: Pen, t: number, count: number, r: number, color = gold, flowers = false) {
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const u = clamp((t - noise(i + 9) * .25) / (.52 + .32 * noise(i)))
    if (u <= 0 || u >= 1) continue
    const a = i * 2.4 + u * .51
    const radius = r * (.39 + .65 * noise(i + 12)) * ease(u)
    const x = Math.cos(a) * radius
    const y = Math.sin(a) * radius * .89 + u * u * r * .29
    c.globalAlpha = alpha * Math.sin(u * Math.PI)
    if (flowers && i % 3 === 0) petal(c, x, y, 2.6 + noise(i + 39) * 4.4, a + u * 5)
    else if (i % 5 === 0) star(c, x, y, 1.2 + noise(i + 8) * 4, color)
    else {
      const tail = r * .19 * (1 - u) ** 2
      line(c, x - Math.cos(a) * tail, y - Math.sin(a) * tail, x, y, color, .65 + noise(i + 15) * 1.1)
      oval(c, x, y, .6, .6, pearl)
    }
  }
  c.restore()
}

export function ripples(c: Pen, x: number, y: number, r: number, t: number, warm = false) {
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < 3; i++) {
    const u = clamp((t - i * .13) * 1.38)
    const radius = ease(u) * r
    c.globalAlpha = alpha * (1 - u)
    oval(c, x, y, radius, radius * .21, warm ? '#ffb44613' : '#34c7c615', warm ? wine : jade, 1.7)
    oval(c, x, y, radius * .96, radius * .19, 'transparent', pearl, .9)
  }
  c.restore()
}

// The two ends of a flowing brush stroke taper independently of the projected ellipse.
export function ribbon(c: Pen, start: number, sweep: number, r: number, width: number, color: Paint, height = 1, grow = 0) {
  const steps = 14 + Math.ceil(Math.abs(sweep) * 9)
  c.beginPath()
  for (const side of [1, -1]) {
    for (let i = 0; i <= steps; i++) {
      const u = side === 1 ? i / steps : 1 - i / steps
      const a = start + sweep * u
      const radius = r + u * grow + side * width * Math.sin(u * Math.PI) / 2
      c.lineTo(Math.cos(a) * radius, Math.sin(a) * radius * height)
    }
  }
  c.closePath()
  c.fillStyle = color
  c.fill()
}

export function current(c: Pen, start: number, sweep: number, r: number, w: number, warm = false, height = 1, grow = 0) {
  const base = warm ? wine : jade
  const bright = warm ? gold : foam
  ribbon(c, start - .07, sweep, r, w * 1.8, bright + '45', height, grow)
  ribbon(c, start, sweep, r, w, wash(c, -r, -r, r, r, base + '72', base, bright, base), height, grow)
  ribbon(c, start + .09, sweep * .94, r + w * .2, w * .41, bright, height, grow)
  ribbon(c, start - .03, sweep * .96, r + w * .33, w * .18, pearl, height, grow)
  ribbon(c, start + .18, sweep * .89, r + w * .97, 1, base, height, grow)
}
