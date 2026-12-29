import { clamp, noise, tau, type Pen } from './api'

export const ink = '#132c58'
export const blue = '#207dc7'
export const ice = '#90eeff'
export const red = '#c32925'
export const flame = '#ff6a1d'
export const gold = '#ffbc48'
export const white = '#fff9df'
export const violet = '#6938a6'
export const ramp = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
export type Color = string | CanvasGradient

export function stamp(c: Pen, path: Path2D, fill: Color, edge?: Color, width = 1) {
  c.fillStyle = fill
  c.fill(path)
  if (edge) {
    c.lineWidth = width
    c.strokeStyle = edge
    c.stroke(path)
  }
}

export function line(c: Pen, x: number, y: number, x2: number, y2: number, color: Color, width = 1) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x2, y2)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function ring(c: Pen, x: number, y: number, r: number, color: Color, width = 1, ratio = 1) {
  c.beginPath()
  c.ellipse(x, y, r, r * ratio, 0, 0, tau)
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

export function mist(c: Pen, x: number, y: number, r: number, color: string, core = color) {
  if (r < .01) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, core)
  g.addColorStop(.38, color + 'a0')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

const spark = new Path2D('M0 -1 Q.04 -.12 .16 -.1 L.84 0 Q.04 .07 0 1 Q-.04 .12 -.16 .1 L-.84 0 Q-.05 -.03 0 -1')
const maple = new Path2D('M0 4 L-6 5 L-5 3 L-10 1 L-7 0 L-10 -5 L-4 -2 L-5 -8 L-2 -5 L0 -12 L2 -5 L5 -8 L4 -2 L10 -5 L7 0 L10 1 L5 3 L6 5 Z')

export function gleam(c: Pen, x: number, y: number, size: number, color = gold, angle = .24) {
  if (size <= .02) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  stamp(c, spark, color, color, .08)
  c.scale(.53, .66)
  stamp(c, spark, white)
  c.restore()
}

export function leaf(c: Pen, x: number, y: number, r: number, a: number) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(r / 10, r * (.68 + .29 * Math.cos(3 * a)) / 10)
  stamp(c, maple, '#e95228', '#b32a15', .55)
  line(c, 0, 9, 0, -8, '#f3ac44', 1.2)
  line(c, -6, -2, 0, 3, '#ffbd63', .68)
  line(c, 6, -2, 0, 3, '#ffbd63', .68)
  c.restore()
}

export function burst(c: Pen, t: number, count: number, radius: number, hue = gold, inward = false) {
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const phase = clamp((t - noise(i + 6) * .19) * 1.24)
    if (phase === 0 || phase === 1) continue
    const p = inward ? 1 - phase : phase
    const length = radius * (.34 + noise(i + 13) * .69)
    const a = i * 2.39996 + noise(i) * .17 + (inward ? 1.65 * p : 0)
    const d = length * (.18 + .82 * p * (2 - p))
    const w = (1.3 + noise(i + 5) * 4.1) * Math.sin(phase * Math.PI)
    const x = Math.cos(a)
    const y = Math.sin(a)
    c.globalAlpha = alpha * Math.min(1, (1 - phase) * 4)
    if (i % 4 === 0) gleam(c, d * x, d * y, w * 1.46, hue, a)
    else line(c, d * x, d * y, (d - w * 2.1) * x, (d - w * 2.1) * y, i % 3 ? hue : white, .38 * w)
  }
  c.globalAlpha = alpha
}

export function sweep(c: Pen, r: number, a: number, arc: number, width: number, color: Color, curl = 0) {
  const steps = 32
  c.beginPath()
  for (let i = 0; i <= steps * 2; i++) {
    const u = 1 - Math.abs(i - steps) / steps
    const theta = a + u * arc
    const d = r - u * curl - (i > steps ? width * Math.sin(u * Math.PI) * (.5 + u) : 0)
    c.lineTo(Math.cos(theta) * d, Math.sin(theta) * d)
  }
  c.fillStyle = color
  c.fill()
}

export function flares(c: Pen, t: number, radius: number, heat: boolean) {
  const color = heat ? '#ff5b22' : '#399cef'
  const alpha = c.globalAlpha
  for (let i = 0; i < 76; i++) {
    const u = (noise(i + 31) + t * (1.4 + noise(i + 64))) % 1
    const a = (heat ? 1 : -1) * (i * 2.39996 + t * 1.3 + u * .57)
    const d = radius * (.46 + .58 * (heat ? u : 1 - u))
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d
    const size = (1 + 3 * noise(i + 6)) * Math.sin(Math.PI * u)
    c.globalAlpha = alpha * Math.sin(Math.PI * u)
    if (i % 6 === 0) {
      mist(c, x, y, 4.7 * size, color, white)
      gleam(c, x, y, size * 2.3, white, a - .3)
    } else {
      const end = a - .057 * size
      const inner = d * (1 - .043 * size)
      line(c, x, y, inner * Math.cos(end), inner * Math.sin(end), i % 3 ? color : white, size * .24)
    }
  }
  c.globalAlpha = alpha
}

export function gale(c: Pen, t: number, r: number, color = blue, turn = 1) {
  for (let i = 0; i < 3; i++) {
    const a = i * tau / 3 + t * turn
    sweep(c, r, a, turn * 2.27, 6, color, 7)
    sweep(c, r + 2, a + .25 * turn, turn * 1.5, 1.3, gold, 4)
    sweep(c, r - 3, a + .3 * turn, turn * 1.68, 1.4, white, 7)
  }
}

const body = new Path2D('M0 -80 L6 -59 L5 -7 L9 -2 L0 5 L-9 -2 L-5 -7 L-6 -59Z')
const ridge = new Path2D('M0 -78 L4.8 -59 L3.8 -6 L0 1Z')
const rune = new Path2D('M0 -54 L2.4 -32 L0 -20 L-2.4 -32Z M0 -17 L3 -12 L0 -4 L-3 -12Z')
const guard = new Path2D('M0 -10 Q6 -2 19 -11 Q17 -3 10 -2 L14 3 Q6 1 0 9 Q-6 1 -14 3 L-10 -2 Q-17 -3 -19 -11 Q-6 -2 0 -10Z')
const pommel = new Path2D('M0 17 L5 21 L0 25 L-5 21Z')

export function sword(c: Pen, x: number, y: number, angle: number, scale: number, dark = false) {
  if (scale < .01) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(scale, scale)
  line(c, 0, 1, 0, 21, '#602b2a', 5.6)
  for (let i = 4; i < 20; i += 3) line(c, -2, i + 1, 2, i - 1, gold, 1.1)
  const g = c.createLinearGradient(0, -80, 0, 0)
  g.addColorStop(0, white)
  g.addColorStop(.28, dark ? '#ff9850' : '#aceaff')
  g.addColorStop(.88, dark ? '#ac0b29' : '#3864a8')
  g.addColorStop(1, ink)
  stamp(c, body, g, dark ? '#590e32' : ink, 1.35)
  const shadow = c.createLinearGradient(0, -73, 4, 0)
  shadow.addColorStop(0, dark ? '#681531' : '#153574')
  shadow.addColorStop(.4, dark ? '#b73328' : '#257ca6')
  shadow.addColorStop(.43, dark ? '#ee6140' : '#6bb9d5')
  shadow.addColorStop(.52, dark ? '#60112d' : '#11346b')
  shadow.addColorStop(1, '#1a1634')
  stamp(c, ridge, shadow)
  line(c, -4.4, -57, -3.6, -7, dark ? '#ffcc82' : white, .71)
  line(c, 4.4, -57, 3.6, -7, dark ? '#ff8234' : ice, .66)
  line(c, 0, -75, 0, -3, white, .9)
  stamp(c, rune, gold, white, .49)
  stamp(c, guard, dark ? '#741939' : ink, gold, 1.55)
  line(c, -12, -4, 0, 2, '#ef8644', 1.5)
  line(c, 12, -4, 0, 2, '#ef8644', 1.5)
  stamp(c, pommel, dark ? red : blue, gold, 1.1)
  gleam(c, 0, -1, 6, gold, 0)
  c.restore()
}

const bladeArc = new Path2D('M-118 18 Q-21 -27 121 -9 Q-28 -10 -118 18')
export function slash(c: Pen, t: number, a: number, scale = 1, color = red) {
  const p = clamp(t)
  if (p === 0 || p === 1) return
  c.save()
  c.rotate(a)
  c.scale(scale, scale * Math.sin(Math.PI * p ** .6))
  c.globalAlpha *= 1 - p ** 2
  const edge = -119 + 240 * (1 - (1 - p) ** 5)
  c.beginPath()
  c.rect(-121, -42, 122 + edge, 84)
  c.clip()
  stamp(c, bladeArc, color, color, 1.6)
  c.translate(0, -3)
  stamp(c, bladeArc, white)
  c.translate(0, -3)
  c.scale(.88, .51)
  stamp(c, bladeArc, gold)
  c.restore()
}
