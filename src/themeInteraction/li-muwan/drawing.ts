import type { Point } from '../canvas'

export type Pen = CanvasRenderingContext2D
export const turn = 2 * Math.PI
export const jade = '#6ffff0'
export const ice = '#a7eaff'
export const gold = '#ffd181'
export const fire = '#ff7a2a'
export const rose = '#ffb5c8'
export const white = '#fff9dd'
export const clamp = (v: number) => Math.max(0, Math.min(1, v))
export const out = (t: number) => 1 - (1 - clamp(t)) ** 3
export const wave = (t: number) => Math.sin(Math.PI * clamp(t))
export const fade = (t: number) => clamp((1 - t) * 4)
export const polar = (angle: number, r: number) => ({
  x: r * Math.cos(angle),
  y: r * Math.sin(angle)
})

// Stable particle seeds keep the same trajectory on fast and slow displays.
export function seed(i: number) {
  const x = Math.sin(832.132 * i + 17) * 8729
  return x - Math.floor(x)
}

export function glow(p: Pen, x: number, y: number, r: number, color: string, intensity = 1) {
  const g = p.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(0.26, color + '80')
  g.addColorStop(1, color + '00')
  const alpha = p.globalAlpha
  p.globalAlpha *= intensity
  p.fillStyle = g
  p.fillRect(x - r, y - r, r * 2, r * 2)
  p.globalAlpha = alpha
}

export function ring(p: Pen, r: number, color: string, width = 1, y = 1, start = 0, end = turn) {
  p.strokeStyle = color
  p.lineWidth = width
  p.beginPath()
  p.ellipse(0, 0, r, r * y, 0, start, end)
  p.stroke()
}

const glint = new Path2D('M0 -1 Q.08 -.08 .72 0 Q.08 .08 0 1 Q-.08 .08 -.72 0 Q-.08 -.08 0 -1')
export function star(p: Pen, x: number, y: number, size: number, color: string) {
  p.save()
  p.translate(x, y)
  p.scale(size, size)
  p.fillStyle = color
  p.fill(glint)
  p.restore()
}

const blade = new Path2D('M0 0 Q-35 -45 0 -100 Q38 -37 0 0')
const vein = new Path2D('M0 -6 Q-7 -35 0 -89')
export function petal(
  p: Pen,
  x: number,
  y: number,
  size: number,
  angle: number,
  color: string,
  width = 1
) {
  p.save()
  p.translate(x, y)
  p.rotate(angle)
  p.scale((size / 100) * width, size / 100)
  const g = p.createLinearGradient(-18, -5, 15, -95)
  g.addColorStop(0, color + '0a')
  g.addColorStop(0.6, color + '99')
  g.addColorStop(1, white)
  p.fillStyle = g
  p.fill(blade)
  p.strokeStyle = color
  p.lineWidth = Math.min(4, 105 / size)
  p.stroke(blade)
  p.strokeStyle = '#fffce48c'
  p.stroke(vein)
  p.restore()
}

export function lotus(p: Pen, r: number, amount: number, tint = rose) {
  for (let row = 0; row < 2; row++) {
    for (let i = -3; i <= 3; i++) {
      petal(
        p,
        0,
        0,
        r * (1 - 0.15 * row - 0.05 * Math.abs(i)),
        i * (0.13 + 0.39 * amount) + row * 0.17,
        row ? gold : tint,
        1.36
      )
    }
  }
  glow(p, 0, -r * 0.1, r * 0.55, tint, 0.6)
}

export function pearl(p: Pen, x: number, y: number, r: number, color: string) {
  glow(p, x, y, r * 3.6, color, 0.72)
  const g = p.createRadialGradient(x - r * 0.32, y - r * 0.4, 0, x, y, r)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(0.32, white)
  g.addColorStop(0.58, color)
  g.addColorStop(0.88, '#57311c')
  g.addColorStop(1, gold)
  p.fillStyle = g
  p.beginPath()
  p.arc(x, y, r, 0, turn)
  p.fill()
  star(p, x - r * 0.47, y - r * 0.74, r * 0.9, white)
}

// The double and broken bars around the rim form the eight trigrams.
export function seal(p: Pen, r: number, angle: number, color: string) {
  p.save()
  p.rotate(angle)
  ring(p, r, color, 1.4)
  ring(p, r * 0.97, color + 'aa')
  ring(p, r * 0.77, color)
  ring(p, r * 0.73, gold + '88')
  p.lineWidth = Math.max(1, r / 90)
  p.strokeStyle = color
  for (let i = 0; i < 8; i++) {
    p.rotate(turn / 8)
    p.beginPath()
    for (let j = 0; j < 3; j++) {
      const y = -(j * 0.046 + 0.817) * r
      p.moveTo(-0.095 * r, y)
      if (i & (1 << j)) {
        p.lineTo(-0.02 * r, y)
        p.moveTo(0.02 * r, y)
      }
      p.lineTo(0.095 * r, y)
    }
    p.stroke()
    p.save()
    p.rotate(turn / 16)
    star(p, 0, -0.87 * r, r * 0.118, gold)
    p.restore()
  }
  p.rotate(-1.7 * angle)
  p.lineWidth = 0.95
  p.strokeStyle = color + '99'
  p.beginPath()
  for (let i = 0; i < 8; i++) {
    p.rotate(turn / 8)
    p.moveTo(0, -0.72 * r)
    p.quadraticCurveTo(0.32 * r, -0.46 * r, 0, -0.19 * r)
    p.quadraticCurveTo(-0.32 * r, -0.46 * r, 0, -0.72 * r)
  }
  p.stroke()
  p.restore()
}

export function sparks(p: Pen, t: number, r: number, color: string, count: number, spin = 0) {
  p.save()
  const opacity = p.globalAlpha
  for (let i = 0; i < count; i++) {
    const time = clamp((t - 0.22 * seed(i + 13)) * 1.32)
    if (time === 0 || time === 1) continue
    const angle = i * 2.39996 + spin * time
    const dist = (0.25 + seed(i)) * out(time) * r
    const { x, y } = polar(angle, dist)
    p.globalAlpha = opacity * wave(time) ** 0.6
    if (i % 5 === 0) star(p, x, y, 3 + seed(i + 2) * 9, i % 2 ? white : color)
    else {
      const tail = polar(angle - spin * 0.021, dist * (0.91 + time * 0.09))
      p.strokeStyle = i % 3 ? color : white
      p.lineWidth = 1 + seed(i) * 1.6
      p.beginPath()
      p.moveTo(tail.x, tail.y)
      p.lineTo(x, y)
      p.stroke()
    }
  }
  p.restore()
}

export function silk(p: Pen, points: Point[], tint: string, width: number) {
  if (points.length < 2) return
  p.save()
  p.lineCap = 'round'
  p.lineJoin = 'round'
  const a = points[0]
  const b = points[points.length - 1]
  const g = p.createLinearGradient(a.x, a.y, b.x, b.y)
  g.addColorStop(0, tint + '00')
  g.addColorStop(0.7, tint)
  g.addColorStop(1, white)
  p.beginPath()
  p.moveTo(a.x, a.y)
  for (let i = 1; i < points.length; i++) p.lineTo(points[i].x, points[i].y)
  p.strokeStyle = g
  p.lineWidth = width
  p.stroke()
  p.globalAlpha *= 0.22
  p.lineWidth = width * 4
  p.stroke()
  p.restore()
}
