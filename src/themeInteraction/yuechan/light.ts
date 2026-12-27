import { prepareSprite } from '../sprite'
import type { Point } from '../canvas'

export type Pen = CanvasRenderingContext2D
export const tau = Math.PI * 2
export const ice = '#99ddff'
export const teal = '#56fff1'
export const lilac = '#b494ff'
export const gold = '#ffcf7e'
export const pearl = '#fffbea'
export const ember = '#ff6947'
export const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(v, hi))
export const spread = (v: number) => 1 - (1 - clamp(v)) ** 3
export function smooth(v: number, a = 0, b = 1) {
  const p = clamp((v - a) / (b - a))
  return p * p * (3 - 2 * p)
}

const crops = {
  dragon: [0, 0, 622, 531],
  moon: [662, 26, 547, 547],
  bird: [16, 592, 599, 662],
  feather: [628, 774, 626, 228]
} as const
type Tile = keyof typeof crops
const art: Partial<Record<Tile, HTMLCanvasElement>> = {}

export async function prepareLight(src: string) {
  const sheet = new Image()
  sheet.src = src
  await sheet.decode()
  for (const name of Object.keys(crops) as Tile[]) {
    art[name] = prepareSprite(sheet, {
      crop: crops[name], blackMatte: true, feather: name === 'moon' ? 0.013 : 0.04
    })
  }
}

export function tile(c: Pen, name: Tile, x: number, y: number, size: number, opacity = 1, rotation = 0, pivot = 0.5) {
  const image = art[name]
  if (!image || size <= 0 || opacity <= 0) return
  const h = size * image.height / image.width
  c.save()
  c.translate(x, y)
  c.rotate(rotation)
  c.globalAlpha *= clamp(opacity)
  c.drawImage(image, -size * pivot, -h / 2, size, h)
  c.restore()
}

// Cache soft light at a single resolution. A burst can place hundreds of these in one frame.
const lights = new Map<string, HTMLCanvasElement>()
export function glow(c: Pen, x: number, y: number, r: number, tint: string, alpha = 1, aspect = 1) {
  if (r <= 0 || alpha <= 0) return
  let light = lights.get(tint)
  if (!light) {
    light = document.createElement('canvas')
    light.width = light.height = 160
    const pen = light.getContext('2d')
    if (!pen) return
    const gradient = pen.createRadialGradient(80, 80, 0, 80, 80, 80)
    gradient.addColorStop(0, tint)
    gradient.addColorStop(0.23, tint + '95')
    gradient.addColorStop(0.53, tint + '38')
    gradient.addColorStop(1, tint + '00')
    pen.fillStyle = gradient
    pen.fillRect(0, 0, 160, 160)
    lights.set(tint, light)
  }
  const previous = c.globalAlpha
  c.globalAlpha *= clamp(alpha)
  c.drawImage(light, x - r, y - r * aspect, r * 2, r * 2 * aspect)
  c.globalAlpha = previous
}

export function flare(c: Pen, x: number, y: number, size: number, tint: string, opacity = 1) {
  glow(c, x, y, size, tint, 0.64 * opacity)
  glow(c, x, y, size * 1.4, pearl, opacity, 0.045)
  glow(c, x, y, size * 0.061, pearl, opacity, 13)
  glow(c, x, y, size * 0.26, pearl, opacity)
}

export function stroke(c: Pen, tint: string | CanvasGradient, alpha: number, width = 1) {
  const previous = c.globalAlpha
  c.strokeStyle = tint
  c.lineWidth = width
  c.globalAlpha *= clamp(alpha)
  c.stroke()
  c.globalAlpha = previous
}

export function arc(c: Pen, r: number, tint: string, alpha: number, start = 0, sweep = tau, width = 1) {
  if (r <= 0) return
  c.beginPath()
  c.arc(0, 0, r, start, start + sweep, sweep < 0)
  stroke(c, tint, alpha, width)
}

export function moon(c: Pen, r: number, tint = ice) {
  if (r <= 0) return
  glow(c, 0, 0, 2.1 * r, tint, 0.7)
  tile(c, 'moon', 0, 0, r * 2.06)
  arc(c, r, pearl, 0.84, 0, tau, Math.max(0.8, r / 80))
  glow(c, -r * 0.74, -r * 0.65, r * 0.53, pearl, 0.65)
}

export function jewel(c: Pen, x: number, y: number, r: number, tint: string, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.beginPath()
  c.moveTo(0, -r)
  c.lineTo(r * 0.4, r * 0.16)
  c.lineTo(0, r)
  c.lineTo(-r * 0.4, r * 0.16)
  c.closePath()
  c.fillStyle = tint + 'a0'
  c.fill()
  stroke(c, pearl, 0.88, 0.8)
  c.lineTo(0, r)
  stroke(c, tint, 0.45, 1.2)
  c.restore()
}

// The outer points rotate with the dial, while the inner petals follow the opposite orbit.
export function seal(c: Pen, radius: number, angle: number, tint: string, density = 12) {
  if (radius < 2) return
  c.save()
  c.rotate(angle)
  for (const ratio of [0.74, 0.77, 0.975, 1]) arc(c, radius * ratio, ratio === 1 ? pearl : tint, 0.65)
  c.beginPath()
  for (let i = 0; i < density * 8; i++) {
    c.rotate(tau / (density * 8))
    c.moveTo(radius * 0.99, 0)
    c.lineTo(radius * (i % 8 ? 0.94 : 0.85), 0)
  }
  stroke(c, tint, 0.84, 1.1)
  for (let i = 0; i < density; i++) {
    c.rotate(tau / density)
    jewel(c, radius * 0.85, 0, radius * 0.067, i % 2 ? tint : gold, Math.PI / 2)
    if (!(i % 3)) flare(c, radius, 0, radius * 0.17, tint)
  }
  c.rotate(-angle * 2)
  c.beginPath()
  for (let i = 0; i < density; i++) {
    c.rotate(tau / density)
    c.moveTo(0.37 * radius, 0)
    for (const d of [1, -1]) {
      c.quadraticCurveTo(0.56 * radius, d * radius * 0.17, (d === 1 ? 0.77 : 0.37) * radius, 0)
    }
  }
  stroke(c, tint, 0.58)
  c.restore()
}

export function sparks(c: Pen, radius: number, time: number, tint: string, count: number, spiral = 0) {
  for (let i = 0; i < count; i++) {
    const p = clamp(time * 1.35 - (i * 0.271 % 0.35))
    const alpha = Math.sin(p * Math.PI)
    if (alpha < 0.01) continue
    const a = i * 2.39996 + spiral * p
    const d = radius * (0.08 + 0.92 * spread(p)) * (0.37 + (i * 0.371 % 0.63))
    const x = d * Math.cos(a)
    const y = d * Math.sin(a)
    if (i % 8 === 0) flare(c, x, y, radius * 0.076, tint, alpha)
    else {
      glow(c, x, y, 3.8 + i % 5, tint, alpha * 0.7)
      c.fillStyle = i % 3 ? pearl : tint
      c.fillRect(x, y, 1.8 * alpha, 2.7 * alpha)
    }
  }
}

export function silk(c: Pen, path: Point[], time: number, tint: string, width = 1) {
  const last = path.at(-1)
  if (!last || path.length < 2) return
  for (let i = 1; i < path.length; i++) {
    const p = path[i - 1]
    const q = path[i]
    const w = i / path.length
    c.beginPath()
    c.moveTo(p.x, p.y)
    c.lineTo(q.x, q.y)
    stroke(c, tint, 0.1 + w * 0.19, (2 + w * 8) * width)
    stroke(c, pearl, 0.35 + w * 0.52, (0.45 + w * 1.6) * width)
    const offset = (1 - w) * Math.sin(w * 12 - 4 * time) * 12
    glow(c, q.x + offset, q.y - offset, w * 4 + 1, tint, 0.67)
  }
  flare(c, last.x, last.y, 20 * width, tint)
}
