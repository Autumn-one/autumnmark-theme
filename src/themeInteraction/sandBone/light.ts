import type { Pen } from '../arcs/ink'
import { dot, glow, place, poly } from './ink'

export const ember = '#ff7021'
export const jade = '#24d9c0'
export const deep = '#0a4149'

export function gradient(paint: CanvasGradient, ...colors: string[]) {
  colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color))
  return paint
}

export function flare(c: Pen, x: number, y: number, length: number, color: string, angle = 0) {
  if (length < 1) return
  place(c, x, y, angle, length / 40)
  glow(c, 0, 0, 34, color, 0.9)
  poly(c, [-42, 0, -2, -2, 0, -15, 2, -2, 42, 0, 2, 2, 0, 15, -2, 2], '#fffde3')
  dot(c, 0, 0, 3.8, '#ffffff')
  c.restore()
}

export function ripple(c: Pen, t: number, radius: number, color: string, tilt = 0, squash = 1) {
  if (t <= 0 || t >= 1) return
  const r = radius * (1 - (1 - t) ** 2)
  place(c, 0, 0, tilt, 1, squash)
  c.globalAlpha *= 1 - t
  const wave = c.createRadialGradient(0, 0, 0, 0, 0, r)
  wave.addColorStop(0.6, color + '00')
  wave.addColorStop(0.94, color + '65')
  wave.addColorStop(0.973, '#fff8d6')
  wave.addColorStop(1, color)
  dot(c, 0, 0, r, wave)
  c.restore()
}
