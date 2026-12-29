import { reflection } from '../../src/themeInteraction/reflection'
import { gilt } from '../../src/themeInteraction/steel'
import { clamp, ease, noise, tau, type Pen } from './api'

export const teal = '#047d98'
export const ink = '#0d2246'
export const white = '#faffff'
export const ice = '#51f5ff'
export const gold = '#efba61'
export const violet = '#7545dc'
type Paint = string | CanvasGradient

export function line(c: Pen, x: number, y: number, a: number, b: number, color: Paint, width = 1) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(a, b)
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

export function face(c: Pen, points: number[], fill: Paint, edge?: Paint, width = .6) {
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.closePath()
  c.fillStyle = fill
  c.fill()
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = width
    c.stroke()
  }
}

export function light(c: Pen, x: number, y: number, r: number, color: string) {
  if (r < .05) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

export function ring(c: Pen, x: number, y: number, r: number, h: number, color: Paint, width = 1, start = 0, sweep = tau) {
  if (r <= 0 || h <= 0) return
  c.strokeStyle = color
  c.lineWidth = width
  c.beginPath()
  c.ellipse(x, y, r, h, 0, start, start + sweep)
  c.stroke()
}

export function glint(c: Pen, x: number, y: number, r: number, color = ice) {
  light(c, x, y, 1.35 * r, color)
  face(c, [x - r, y, x - r * .1, y - r * .12, x, y - 1.45 * r, x + r * .1, y - r * .12,
    x + r, y, x + r * .1, y + r * .12, x, y + 1.45 * r, x - r * .1, y + r * .12], white)
}

export function shard(c: Pen, x: number, y: number, size: number, angle: number, dark = false) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  face(c, [-.32, .39, .05, -.94, .41, -.2, .14, .75], dark ? '#251454' : '#c7f7ffde', dark ? violet : '#288fad', .045)
  face(c, [-.32, .39, .05, -.94, .12, -.09], dark ? '#6740b6' : white)
  face(c, [.14, .75, .41, -.2, .12, -.09], dark ? '#0c0723' : '#1787ae')
  face(c, [-.32, .39, .14, .75, .12, -.09], dark ? '#975fee' : '#788ad4')
  line(c, -.32, .39, .41, -.2, dark ? '#deafff' : white, .055)
  c.restore()
}

export function scatter(c: Pen, t: number, count: number, span: number, dark = false) {
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const u = clamp((t - noise(i + 2) * .18) * 1.24)
    if (u === 0 || u === 1) continue
    const phase = i * 2.39996 + .4 * u
    const r = (6 + span * ease(u)) * (.36 + .64 * noise(i + 12))
    const x = r * Math.cos(phase)
    const y = r * Math.sin(phase) + u ** 2 * 14
    c.globalAlpha = alpha * Math.min(1, (1 - u) * 2.4)
    if (i % 4 === 0) glint(c, x, y, 1 + 4 * noise(i + 33), dark ? violet : teal)
    else shard(c, x, y, (2 + 10 * noise(i + 8)) * (1 - u * .56), phase + u * (2 + i % 6), dark)
  }
  c.globalAlpha = alpha
}

export function ripples(c: Pen, t: number, r: number, y: number, color = teal) {
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < 4; i++) {
    const u = clamp((t - .095 * i) * 1.32)
    if (u === 0 || u >= 1) continue
    const a = r * Math.sqrt(u)
    c.globalAlpha = alpha * (1 - u ** 2)
    ring(c, 0, y, a, a * .19, color, 1 - u * .7)
    ring(c, 0, y - 1, a * .97, a * .19, white, 1.2, i + t, 3)
    ring(c, 0, y, a * .85, a * .16, ice, .85, i - t, 2.6)
  }
  c.restore()
}

export function moon(c: Pen, x: number, y: number, radius: number, angle: number, color = white) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(radius, radius)
  c.beginPath()
  c.arc(0, 0, 1, -.56, Math.PI + .56)
  c.bezierCurveTo(-1.32, 1.18, 1.32, 1.18, Math.cos(.56), -Math.sin(.56))
  c.fillStyle = color
  c.fill()
  c.restore()
}

export function orb(c: Pen, r: number, t: number) {
  c.save()
  c.scale(r, r)
  light(c, 0, 0, 2, '#8745ffd1')
  const g = c.createRadialGradient(-.08, .07, 0, 0, 0, 1)
  for (const [stop, color] of [[0, '#010017'], [.34, '#0a0134'], [.41, '#966eff'], [.44, white], [.54, '#71afff'],
    [.75, '#5022a9'], [.9, '#18064b'], [.98, '#bfb7ff'], [1, '#352266']] as const) g.addColorStop(stop, color)
  c.beginPath()
  c.arc(0, 0, 1, 0, tau)
  c.fillStyle = g
  c.fill()
  for (let i = 0; i < 24; i++) {
    const a = i * tau / 24 + t * 1.8
    const length = .54 + .32 * noise(i)
    line(c, .43 * Math.cos(a), .43 * Math.sin(a), length * Math.cos(a + .14), length * Math.sin(a + .14), '#e5d9ffb5', .022)
  }
  ring(c, 0, 0, .88, .88, white, .076, 3.72, .84)
  ring(c, 0, 0, .95, .95, ice, .055, .52, .54)
  glint(c, -.56, -.64, .25, '#928fff')
  c.restore()
}

export function slash(c: Pen, t: number, angle: number, color = teal, span = 108) {
  if (t < 0 || t >= 1) return
  c.save()
  c.rotate(angle)
  const left = (2 * clamp((t - .37) / .63) ** 2 - 1) * span
  const right = (2 * ease(t * 2.45) - 1) * span
  const h = (1 - t) * 6
  const mid = (left + right) / 2
  face(c, [left, 0, mid, -h, right, 0, mid, h * .7], color)
  face(c, [left, 0, mid, -h * .5, right, 0, mid, h * .11], white)
  line(c, left, h * 1.23, right, h * .46, color, .65)
  glint(c, right, 0, 15 * (1 - t), color)
  c.restore()
}

const mirrorEdge = new Path2D('M-3.2 -33H2.6L2 52L-.6 67L-2.6 58Z')

export function blade(c: Pen, size = 1) {
  c.save()
  c.scale(size, size)
  const silver = c.createLinearGradient(-3, 0, 2.6, 0)
  silver.addColorStop(0, '#d6ffff')
  silver.addColorStop(.36, '#164579')
  silver.addColorStop(.52, '#4799bb')
  silver.addColorStop(.56, white)
  silver.addColorStop(1, '#81d8ef')
  c.fillStyle = silver
  c.fill(mirrorEdge)
  c.lineWidth = .83
  c.strokeStyle = ink
  c.stroke(mirrorEdge)
  const { a, b } = c.getTransform()
  reflection(c, mirrorEdge, [0, -33], [0, 63], .53 + .26 * a / (Math.hypot(a, b) || 1), '#060d549d', '#cafbffdc')
  face(c, [1.6, -32, .7, 54, -.6, 65, .1, 51], white)
  face(c, [-3, -65, 3, -65, 3, -35, -3, -35], '#103f46', ink)
  for (let i = 0; i < 5; i++) {
    const y = -62 + 5.6 * i
    face(c, [0, y - 2.5, 1.75, y, 0, y + 2.5, -1.75, y], '#bcf5dc')
  }
  face(c, [-11, -36, 11, -36, 10, -32, -10, -32], gilt(c, -11, -35, 11, -32), '#614325')
  line(c, -3, -65, 3, -65, gold, 2)
  c.restore()
}
