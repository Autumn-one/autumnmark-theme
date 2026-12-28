import type { Pen } from './api'

export const tau = 2 * Math.PI
export const clamp = (n: number) => Math.max(0, Math.min(1, n))
export const ease = (n: number) => 1 - (1 - clamp(n)) ** 3
export const blue = '#147599'
export const gold = '#d99547'
export const red = '#bd3454'
export const ice = '#85ebff'

// Keep the same facets, trajectories and highlights when the gallery seeks backwards.
export function noise(i: number) {
  const v = Math.sin(i * 43.811 + 2.84) * 18002
  return v - Math.floor(v)
}

export function line(c: Pen, colour: string | CanvasGradient, width = 1) {
  c.strokeStyle = colour
  c.lineWidth = width
  c.stroke()
}

export function halo(c: Pen, x: number, y: number, radius: number, colour: string, strength = 1) {
  if (radius < .1) return
  c.save()
  c.globalAlpha *= strength
  const g = c.createRadialGradient(x, y, 0, x, y, radius)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(.12, colour + 'ee')
  g.addColorStop(.44, colour + '69')
  g.addColorStop(1, colour + '00')
  c.fillStyle = g
  c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
  c.restore()
}

const glint = new Path2D('M0 -1 Q.06 -.06 .75 0 Q.06 .06 0 1 Q-.06 .06 -.75 0 Q-.06 -.06 0 -1')
export function star(c: Pen, x: number, y: number, size: number, colour = '#ffffff') {
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  c.fillStyle = colour
  c.fill(glint)
  c.restore()
}

export function ring(c: Pen, radius: number, colour: string, width = 1, height = radius) {
  c.beginPath()
  c.ellipse(0, 0, Math.max(0, radius), Math.max(0, height), 0, 0, tau)
  line(c, colour, width)
}

const shard = new Path2D('M0 0 L-15 -31 L-11 -69 L0 -100 L14 -40 L9 -18Z')
const facets = [
  ['M0 -100L-11 -69L-3 -37L5 -64Z', '#f6ffffcb'],
  ['M0 0L-3 -37L5 -64L14 -40Z', '#13598599'],
  ['M-15 -31L-3 -37L-11 -69Z', '#189bb5ba'],
  ['M-3 -37L0 0L9 -18Z', '#ffffffba']
].map(([path, fill]) => ({ path: new Path2D(path), fill }))

// Local origin is the root of the crystal. Length extends along its negative Y axis.
export function prism(c: Pen, x: number, y: number, angle: number, length: number, width = 1, warm = false) {
  if (length < 1) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(length * width / 100, length / 100)
  const g = c.createLinearGradient(-12, -5, 18, -94)
  g.addColorStop(0, warm ? '#a53258' : '#146293')
  g.addColorStop(.28, warm ? '#ffbc9d' : '#51bfe4')
  g.addColorStop(.54, '#f3ffff')
  g.addColorStop(.59, warm ? '#e77991' : '#59daeb')
  g.addColorStop(.84, warm ? '#f7c697' : '#317ebc')
  g.addColorStop(1, '#ffffff')
  c.fillStyle = g
  c.fill(shard)
  for (const facet of facets) {
    c.fillStyle = facet.fill
    c.fill(facet.path)
  }
  c.lineWidth = 1.15
  c.strokeStyle = warm ? '#ad5547' : '#196d99'
  c.stroke(shard)
  c.beginPath()
  c.moveTo(-10, -68)
  c.lineTo(0, -99)
  c.lineTo(-3, -37)
  c.lineTo(13, -40)
  line(c, '#ffffff', 1.45)
  c.restore()
}

const quill = new Path2D('M0 0 Q-30 -19 -16 -51 L-14 -41 Q-12 -60 0 -73 Q15 -89 12 -106 Q33 -70 13 -46 L20 -49 Q16 -31 6 -26 L13 -28 Q6 -8 0 0Z')
export function plume(c: Pen, x: number, y: number, angle: number, length: number, rose = false) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(length / 106, length / 106)
  const g = c.createLinearGradient(-15, -32, 19, -29)
  g.addColorStop(0, rose ? '#b43b58' : '#0d6084')
  g.addColorStop(.28, rose ? '#ffc09e' : '#51c8dd')
  g.addColorStop(.46, '#fffcf1')
  g.addColorStop(.84, rose ? '#f89192' : '#99dbf6')
  g.addColorStop(1, rose ? '#b3454c' : '#4973b6')
  c.fillStyle = g
  c.fill(quill)
  c.strokeStyle = '#fff8e4'
  c.lineWidth = .8
  c.stroke(quill)
  c.clip(quill)
  c.beginPath()
  for (let i = 0; i < 18; i++) {
    const y = -4 - i * 5
    const x = 6 - 10 * Math.sin((i + 3) * .25)
    c.moveTo(x - 22, y - 30)
    c.quadraticCurveTo(x - 12, y - 6, x, y)
    c.quadraticCurveTo(x + 8, y - 2, x + 25, y - 29)
  }
  line(c, '#ffffff99', .8)
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(-15, -46, 15, -62, 12, -106)
  line(c, '#aa712f', 2)
  line(c, '#fff5ce', 1)
  c.restore()
}

const centre = new Path2D('M0 -42C-1 -25 -18 -15 -4 2Q-8 -8 0 -24Q8 -8 4 2C18 -15 1 -25 0 -42ZM0 -12Q-8 -1 0 15Q8 -1 0 -12ZM0 15L3 21L0 26L-3 21Z')
const branch = new Path2D('M-5 13C-6 -5 -22 -8 -22 -23L-14 -14L-17 -13L-10 -3Q-30 -15 -28 -9Q-17 -5 -5 13ZM-8 16C-18 -1 -34 9 -44 -5C-39 11 -18 7 -8 16ZM-27 0L-38 -9L-34 -1Z')

export function mark(c: Pen, size: number, colour = red) {
  c.save()
  c.scale(size / 44, size / 44)
  c.fillStyle = colour
  c.fill(centre)
  c.fill(branch)
  c.scale(-1, 1)
  c.fill(branch)
  c.restore()
}
