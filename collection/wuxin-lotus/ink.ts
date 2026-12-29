import { clamp, ease, noise, tau, type Pen } from './api'

export const ink = '#173740'
export const jade = '#087568'
export const cinnabar = '#b51c38'
export const gold = '#d88b28'
export const light = '#fff7d6'
export const bronze = '#904621'
export const plum = '#501736'

type Paint = string | CanvasGradient

export function at(c: Pen, x: number, y: number, scale: number, angle: number, paint: () => void) {
  if (scale <= .001) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(scale, scale)
  paint()
  c.restore()
}

export function ramp(c: Pen, x: number, y: number, stops: string[]) {
  const fill = c.createLinearGradient(-x, -y, x, y)
  stops.forEach((s, i) => fill.addColorStop(i / (stops.length - 1), s))
  return fill
}

export function shape(c: Pen, d: string | Path2D, fill: Paint | null, line?: Paint, width = 1) {
  const path = typeof d === 'string' ? new Path2D(d) : d
  if (fill) {
    c.fillStyle = fill
    c.fill(path)
  }
  if (line) {
    c.strokeStyle = line
    c.lineWidth = width
    c.stroke(path)
  }
}

export function dot(c: Pen, x: number, y: number, r: number, color: Paint) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fillStyle = color
  c.fill()
}

export function glow(c: Pen, x: number, y: number, r: number, color = '#ffc354') {
  if (r <= .01) return
  const fill = c.createRadialGradient(x, y, 0, x, y, r)
  fill.addColorStop(0, light)
  fill.addColorStop(.26, color + 'bb')
  fill.addColorStop(.66, color + '52')
  fill.addColorStop(1, color + '00')
  c.fillStyle = fill
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

export function ring(c: Pen, r: number, color: Paint, width: number, angle = 0, sweep = tau) {
  c.beginPath()
  c.arc(0, 0, r, angle, angle + sweep)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

const spark = new Path2D('M0-10Q.7-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10Z')
export function star(c: Pen, x: number, y: number, size: number, color = light) {
  at(c, x, y, size / 10, 0, () => shape(c, spark, color))
}

export function pearl(c: Pen, x: number, y: number, r: number, color = ink) {
  const glass = c.createRadialGradient(x - .33 * r, y - .48 * r, 0, x, y, r)
  glass.addColorStop(0, light)
  glass.addColorStop(.28, color === ink ? '#4f7e76' : '#fc8746')
  glass.addColorStop(.71, color)
  glass.addColorStop(.92, '#271831')
  glass.addColorStop(1, '#ffcd6b')
  dot(c, x, y, r, glass)
}

export function mala(c: Pen, t: number, r: number, count: number, tilt = 1) {
  c.save()
  c.scale(1, tilt)
  ring(c, r, bronze, 1.6)
  ring(c, r, '#f9cf76', .65)
  c.restore()
  for (let i = 0; i < count; i++) {
    const a = t + i * tau / count
    const main = i % 6 === 0
    const size = Math.min(6.4, 2.48 * r / count) * (main ? 1.26 : 1)
    const x = r * Math.cos(a)
    const y = r * tilt * Math.sin(a)
    pearl(c, x, y, size, main ? cinnabar : ink)
    if (main) star(c, x - .38 * size, y - .5 * size, size * .85)
  }
}

const tear = new Path2D('M0 18C-23 1 0-9 1-23C2-8 19-2 0 18Z')
export function flame(c: Pen, x: number, y: number, size: number, color = cinnabar) {
  at(c, x, y, size / 23, 0, () => {
    shape(c, tear, color, '#fec055', 1.4)
    shape(c, 'M0 14Q-11 5 1-7Q1 0 4 3Q8 9 0 14Z', light)
    dot(c, 0, 23, 2.2, gold)
    dot(c, 1, -29, 2, color)
    dot(c, 1, -36, 1.3, color)
  })
}

const petal = new Path2D('M0 0C-17-9-16-21 0-44C7-33 26-13 0 0Z')
const vein = new Path2D('M0-3Q-5-13 0-33M1-4Q5-16 2-25')
export function leaf(c: Pen, x: number, y: number, length: number, a: number, tip = cinnabar) {
  at(c, x, y, length / 44, a, () => {
    const silk = c.createLinearGradient(0, 0, 0, -42)
    silk.addColorStop(0, '#ffb74d')
    silk.addColorStop(.38, '#fffbe7')
    silk.addColorStop(.72, tip + '87')
    silk.addColorStop(1, tip)
    shape(c, petal, silk, '#c77c3a', 1.15)
    shape(c, vein, null, '#a7572e8a', .9)
  })
}

export function lotus(c: Pen, x: number, y: number, r: number, bloom: number, color = cinnabar) {
  at(c, x, y, r / 48, 0, () => {
    const a = ease(bloom)
    for (const side of [-1, 1]) {
      leaf(c, 0, 0, 46, side * (.32 + 1.31 * a), jade)
      leaf(c, 0, 0, 47, side * (.22 + 1.01 * a), color)
      leaf(c, 0, 0, 43, side * (.14 + .54 * a), color)
    }
    leaf(c, 0, 0, 44, 0, color)
    for (const side of [-1, 1]) leaf(c, 0, 1, 29, side * (1.88 - .87 * a), gold)
    glow(c, 0, -8, 14)
    star(c, 0, -9, 9)
  })
}

export function ripple(c: Pen, x: number, y: number, r: number, t: number, color = jade) {
  at(c, x, y, r / 100, 0, () => {
    c.scale(1, .235)
    for (let i = 0; i < 3; i++) {
      const u = clamp(1.48 * t - .23 * i)
      if (u === 0 || u === 1) continue
      c.save()
      c.globalAlpha *= Math.sin(Math.PI * u) ** .56
      const radius = 9 + 94 * (1 - (1 - u) ** 2)
      ring(c, radius, color, 2.1)
      ring(c, radius - 4, '#ffc465', 3, 4 * t + i, 2.5)
      ring(c, radius + 2, '#fffee3', 1.4, i - 4 * t, 3.2)
      c.restore()
    }
  })
}

export function scatter(c: Pen, t: number, count: number, color = gold, max = 120) {
  if (t < 0 || t > 1) return
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const u = clamp(1.4 * t - .4 * noise(i))
    const a = tau * noise(i + 25)
    const r = (max * (.43 + .57 * noise(i + 51))) * (1 - (1 - u) ** 2)
    const x = r * Math.cos(a)
    const y = r * Math.sin(a) + 21 * u * u
    c.globalAlpha = alpha * Math.sin(Math.PI * u) ** .55
    if (i % 5 === 0) leaf(c, x, y, 8 + 9 * noise(i + 9), a + 7 * u, color)
    else if (i % 4 === 0) star(c, x, y, 2 + 6 * noise(i + 8), color)
    else dot(c, x, y, .46 + 1.1 * noise(i + 4), i % 2 ? gold : color)
  }
  c.globalAlpha = alpha
}
