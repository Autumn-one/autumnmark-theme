import { gilt, polish, wrappedGrip } from '../../src/themeInteraction/steel'
import { clamp, noise, tau, type Pen } from './api'

export const gold = '#e5a033'
export const teal = '#008583'
export const fire = '#ef3c12'
export const ice = '#24c9e6'
export const ink = '#133f54'
export const blades = [
  ['云梭', '#0ecfd9'], ['青霜', '#5baffc'], ['凤箫', '#23bc89'], ['红叶', '#ff492c'],
  ['蝴蝶', '#d85cc3'], ['绝影', '#7767c4'], ['破劫', '#eb9b0a'], ['杀生', '#ae1f36'],
  ['玉如意', '#00a99c'], ['绕指柔', '#447ddb'], ['苍', '#9ed6e7'], ['茫', '#af7741']
] as const

export function stroke(c: Pen, color: string, width: number) {
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

export function shape(c: Pen, path: string, fill: string | CanvasGradient, outline?: string, weight = .5) {
  const p = new Path2D(path)
  c.fillStyle = fill
  c.fill(p)
  if (outline) {
    c.strokeStyle = outline
    c.lineWidth = weight
    c.stroke(p)
  }
}

export function gradient(c: Pen, x: number, y: number, x2: number, y2: number, ...colors: string[]) {
  const style = c.createLinearGradient(x, y, x2, y2)
  colors.forEach((color, i) => style.addColorStop(i / (colors.length - 1), color))
  return style
}

export function disc(c: Pen, x: number, y: number, r: number, color: string | CanvasGradient) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fillStyle = color
  c.fill()
}

export function light(c: Pen, x: number, y: number, r: number, color: string, center = '#fffffff7') {
  if (r <= 0) return
  const glow = c.createRadialGradient(x, y, 0, x, y, r)
  glow.addColorStop(0, center)
  glow.addColorStop(.26, color + 'a0')
  glow.addColorStop(1, color + '00')
  disc(c, x, y, r, glow)
}

export function star(c: Pen, x: number, y: number, r: number, color = gold, a = 0) {
  if (r <= .1) return
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(r / 10, r / 10)
  light(c, 0, 0, 10, color)
  shape(c, 'M0 -10Q.6 -1.1 6 0Q.6 1 0 10Q-.6 1 -6 0Q-.6 -1 0 -10', '#ffffed', color, .38)
  c.restore()
}

export function lineLight(c: Pen, color: string, width: number) {
  stroke(c, color + '20', width * 6)
  stroke(c, color + '6a', width * 2.6)
  stroke(c, color, width * 1.6)
  stroke(c, '#fffce8', width * .69)
}

export function ring(c: Pen, r: number, color: string, width = .6, start = 0, length = tau) {
  c.beginPath()
  c.arc(0, 0, r, start, start + length)
  stroke(c, color, width)
}

export function sparks(c: Pen, t: number, count: number, range: number, color: string, pull = 0) {
  const alpha = c.globalAlpha
  for (let i = 1; i <= count; ++i) {
    const p = clamp(t * 1.5 - noise(i) * .5)
    if (p <= 0 || p >= 1) continue
    const a = i * 2.39996 + p * .23
    const r = range * (.3 + .7 * noise(i + 76)) * (1 - (1 - p) ** 2)
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r + p * p * pull
    c.globalAlpha = alpha * Math.sin(p * Math.PI)
    if (i % 5 === 0) star(c, x, y, 2 + 6 * noise(i + 34), color, a)
    else {
      const len = 1 + 11 * (1 - p) * noise(i + 29)
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len)
      stroke(c, i % 3 ? color : '#ffb623', .48 + noise(i + 41) * .92)
    }
  }
  c.globalAlpha = alpha
}

const slim = new Path2D('M-25 -3.6L-19 -4.1L36 -2.1L50 0L36 2.1L-19 4.1L-25 3.6Z')
const broad = new Path2D('M-26 -3L-16 -6L-12 -4L25 -3.8L33 -4.6L50 0L33 4.6L25 3.8L-12 4L-16 6L-26 3Z')
const wave = new Path2D('M-25 -3Q-15 -7 -4 -3T16 -2T34 -1.7L50 0L34 1.7Q25 0 16 3T-4 3T-25 3Z')
const wing = new Path2D('M-31 0Q-27 -3 -34 -11L-27 -9L-20 -4L-16 0L-20 4L-27 9L-34 11Q-27 3 -31 0')
const cloud = new Path2D('M-30 0Q-29 -6 -23 -11Q-23 -6 -16 -5L-21 0L-16 5Q-23 6 -23 11Q-29 6 -30 0')

// The hilt and tip are at -length/2 and +length/2 along the flight vector.
export function sword(c: Pen, x: number, y: number, angle: number, length: number, id = 0, tail = 0) {
  if (length < .5) return
  const red = id === 12
  const color = red ? fire : blades[id % 12][1]
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  if (tail > 0) {
    const h = length * .14
    const from = -length * .34
    const stream = gradient(c, from - tail, 0, from, 0, color + '00', color + '68', color, '#fffed5')
    c.fillStyle = stream
    c.beginPath()
    c.moveTo(from, -h * .42)
    c.quadraticCurveTo(from - tail * .5, -h, from - tail, .25 * h)
    c.quadraticCurveTo(from - tail * .5, h * .25, from, h * .52)
    c.fill()
    c.fillRect(from - tail, -.35, tail, .7)
  }
  c.scale(length / 100, length / 100)
  const metal = gilt(c, -30, -11, -22, 11)
  const edge = red ? '#981323' : ink
  const body = id === 9 ? wave : [3, 6, 7, 11, 12].includes(id) ? broad : slim
  c.save()
  c.translate(8, 0)
  c.scale(1, .34)
  const glow = c.createRadialGradient(0, 0, 3, 0, 0, 52)
  glow.addColorStop(0, color + 'c0')
  glow.addColorStop(.52, color + '52')
  glow.addColorStop(1, color + '00')
  c.fillStyle = glow
  c.fillRect(-52, -52, 104, 104)
  c.restore()
  polish(c, body, {
    root: [-25, 0], tip: [50, 0], halfWidth: body === broad ? 5 : 3.8,
    shadow: red ? '#75132e' : ink, tint: color, light: red ? '#fff0a1' : '#edfffd'
  })
  wrappedGrip(c, [-45, 0], [-24, 0], 4.7, edge, '#ffdc8c')
  shape(c, 'M-50 0L-46 -3L-42 0L-46 3Z', metal, '#71381e', .75)
  disc(c, -46, 0, 1.3, color)
  const guard = id % 2 || id === 12 ? wing : cloud
  c.fillStyle = metal
  c.fill(guard)
  c.strokeStyle = '#743e13'
  c.stroke(guard)
  if (length > 54) {
    shape(c, guard === wing
      ? 'M-32 -9L-22 -3L-18 0L-25 -2ZM-32 9L-22 3L-18 0L-25 2Z'
      : 'M-24 -9Q-30 0 -24 9L-18 5L-22 0L-18 -5Z', edge)
    shape(c, 'M-30 0L-24 -4L-11 0L-24 4Z', metal, '#68371d')
  }
  disc(c, -24, 0, 3.2, edge)
  disc(c, -24, 0, 2, color)
  disc(c, -24, -.78, .8, '#fff')
  if (red) {
    for (const side of [-1, 1]) {
      c.save()
      c.scale(1, side)
      shape(c, 'M-24 -2Q-18 -11 -40 -19Q-36 -14 -28 -10L-36 -12Q-34 -6 -24 -2', metal, '#97351d')
      c.restore()
    }
  }
  c.restore()
}

export function maple(c: Pen, x: number, y: number, length: number, a: number) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(length / 20, length / 20)
  shape(c, 'M0 7L-8 6L-5 3L-11 -5L-3 -2L0 -11L3 -2L11 -5L5 3L8 6Z',
    gradient(c, -4, -8, 4, 7, '#ffc332', '#eb5222', '#a11621'), '#be521c', .5)
  shape(c, 'M0 12L-.6 4L-8 -3L0 3L0 -9L.6 3L8 -3L.6 4Z', '#ffe090')
  c.restore()
}
