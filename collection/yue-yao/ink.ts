import { clamp, noise, tau, type Pen } from './api'

export const ink = '#193865'
export const frost = '#49bde8'
export const pearl = '#faffff'
export const rose = '#ca255b'
export const gold = '#e3a14e'

export function line(c: Pen, x: number, y: number, u: number, v: number, color: string, width: number) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function circle(c: Pen, x: number, y: number, r: number, color: string, width = 0, start = 0, end = tau) {
  c.beginPath()
  c.arc(x, y, Math.max(0, r), start, end)
  if (width) {
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  } else {
    c.fillStyle = color
    c.fill()
  }
}

export function glow(c: Pen, x: number, y: number, r: number, color: string) {
  if (r < .1) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, pearl)
  g.addColorStop(.17, color + 'df')
  g.addColorStop(.52, color + '53')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

const star = new Path2D('M0-1Q.04-.04.78 0Q.04.05 0 1Q-.05.05-.78 0Q-.05-.04 0-1')
const silk = new Path2D('M0 0C-1.14-.26-.76-1.25-.08-.96C.55-1.25 1.12-.21 0 0')
const stamens = new Path2D('M0 0L0-.6M0 0L.23-.46M0 0L-.22-.49')
const tip = new Path2D('M0 0L-18 1.64L-34 1.18L-37 0L-34-1.18L-18-1.64Z')
const facet = new Path2D('M0 0L-18 1.64L-34 1.18L-37 0Z')

export function flash(c: Pen, x: number, y: number, r: number, color = pearl) {
  c.save()
  c.translate(x, y)
  c.scale(r, r)
  c.fillStyle = color
  c.fill(star)
  c.restore()
}

export function petal(c: Pen, x: number, y: number, size: number, angle: number, blue = false) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size * (.36 + .22 * Math.sin(angle)), size)
  c.fillStyle = blue ? '#8fd4fe' : '#ef7897'
  c.fill(silk)
  c.scale(.64, .78)
  c.fillStyle = blue ? '#447ca7' : rose
  c.fill(silk)
  c.restore()
}

export function plum(c: Pen, x: number, y: number, size: number, angle = 0, blue = false) {
  if (size < .1) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  const fill = c.createLinearGradient(0, 0, 0, -1)
  fill.addColorStop(0, blue ? '#203783' : '#81133f')
  fill.addColorStop(.58, blue ? '#67bfe3' : '#e54274')
  fill.addColorStop(1, blue ? '#e3ffff' : '#ffb8c7')
  for (let i = 0; i < 5; i++) {
    c.rotate(tau / 5)
    c.lineWidth = .03
    c.strokeStyle = blue ? '#376995' : '#aa325c'
    c.fillStyle = fill
    c.fill(silk)
    c.stroke(silk)
    c.strokeStyle = '#ffe5a3'
    c.stroke(stamens)
    circle(c, 0, -.61, .048, '#fff8bd')
    circle(c, .24, -.47, .038, pearl)
    circle(c, -.22, -.5, .045, '#ffe6ba')
  }
  circle(c, 0, 0, .128, '#fff4c6')
  c.restore()
}

// Pin positions refer to the point, so a needle can land exactly on a moving ring.
export function needle(c: Pen, x: number, y: number, length: number, angle: number, blue = false) {
  if (length <= .1) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(length / 43, length / 43)
  c.fillStyle = pearl
  c.fill(tip)
  c.lineWidth = .65
  c.strokeStyle = ink
  c.stroke(tip)
  c.fillStyle = '#377ca8'
  c.fill(facet)
  line(c, -34, 0, -4, 0, '#b4faff', .55)
  line(c, -33, -1.5, -33, 1.5, gold, 1.5)
  line(c, -35, -1.5, -35, 1.5, gold, 1)
  if (length >= 25) plum(c, -39, 0, 4.25, .3, blue)
  else circle(c, -38, 0, 2.75, blue ? frost : rose)
  c.restore()
}

export function moon(c: Pen, x: number, y: number, r: number, phase: number) {
  if (r <= .1) return
  c.save()
  c.translate(x, y)
  c.rotate(-.6)
  glow(c, 0, 0, r * 1.68, '#65b9ff')
  const g = c.createLinearGradient(-r, -r, r, r)
  g.addColorStop(0, '#fff4d0')
  g.addColorStop(.42, pearl)
  g.addColorStop(1, '#97d3ff')
  c.fillStyle = g
  c.beginPath()
  c.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5)
  const w = r * (2 * clamp(phase) - 1)
  c.ellipse(0, 0, Math.abs(w), r, 0, -Math.PI / 2, Math.PI / 2, w < 0)
  c.closePath()
  c.fill()
  c.strokeStyle = '#5378a5'
  c.lineWidth = .55
  c.stroke()
  circle(c, 0, 0, r * 1.1, '#c99452', .64, 1.02, 4.52)
  c.restore()
}

export function drift(c: Pen, t: number, count: number, radius: number, inward = false) {
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const u = clamp(t * 1.42 - .4 * noise(i + 37))
    if (u === 0 || u === 1) continue
    const a = noise(i * 11 + 23) * tau + (inward ? -3.4 : 1.6) * u
    const r = radius * (.4 + .65 * noise(i * 7 + 37)) * (inward ? 1 - u * u : 1 - (1 - u) ** 2)
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r + 23 * u * (inward ? 1 - u : u)
    c.globalAlpha = alpha * Math.sin(Math.PI * u)
    if (i % 3 === 1) petal(c, x, y, 4 + 7 * noise(i + 3), a + 5 * u, inward)
    else flash(c, x, y, 1 + 5 * noise(i + 8), [gold, pearl, frost, rose][i % 4])
  }
  c.restore()
}

export function frostStar(c: Pen, x: number, y: number, size: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    line(c, 0, 0, 0, -1, '#5686b3', .09)
    line(c, -.22, -.74, 0, -.5, '#4792b7', .076)
    line(c, .22, -.74, 0, -.5, '#4792b7', .076)
    line(c, 0, 0, 0, -1, pearl, .044)
  }
  c.restore()
}
