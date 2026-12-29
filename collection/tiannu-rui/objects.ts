import { tau, type Pen } from './api'
import { coral, disc, fill, glint, gold, gradient, halo, ink, ivory, jade, pearl, plum, red, ring, stroke, teal } from './brush'

const edge = new Path2D('M-8 -6 Q14 -3 37 -12 Q28 1 -6 5 L-12 0Z')
const guard = new Path2D('M-12 0 Q-16 -4 -15 -12 Q-8 -6 -3 -5 L1 0 Q-10 5 -14 10 Q-17 4 -12 0Z')
const hilt = new Path2D('M-31 -2 L-10 -2.8 V2.8 L-31 2Z')

export function knife(c: Pen, x: number, y: number, angle: number, size: number, dark = false) {
  if (size <= .01) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  const metal = gradient(c.createLinearGradient(0, -8, 3, 4), ink, '#bce6ee', '#fff', '#81a1b7', '#fffde8')
  const enamel = gradient(c.createLinearGradient(0, -8, 0, 8), gold, ivory, '#b9550a', '#ffed86')
  c.fillStyle = metal
  c.fill(edge)
  c.strokeStyle = ink
  c.lineWidth = .86
  c.stroke(edge)
  c.beginPath()
  c.moveTo(-7, 1)
  c.quadraticCurveTo(15, 0, 36, -11)
  stroke(c, ivory, 1)
  c.beginPath()
  c.moveTo(-7, -3.5)
  c.quadraticCurveTo(6, -3, 21, -6)
  stroke(c, dark ? teal : red, 1.05)
  c.fillStyle = dark ? ink : plum
  c.strokeStyle = '#a26420'
  c.fill(hilt)
  c.stroke(hilt)
  c.beginPath()
  for (let i = 0; i < 5; i++) {
    c.moveTo(-30 + 3.4 * i, -2)
    c.lineTo(-27 + 3.4 * i, 2)
  }
  stroke(c, gold, 1.12)
  c.fillStyle = enamel
  c.fill(guard)
  c.strokeStyle = '#843121'
  c.stroke(guard)
  pearl(c, -10, -.4, 3.95, true)
  disc(c, -31, 0, 3, enamel)
  c.beginPath()
  c.moveTo(-32, 0)
  c.bezierCurveTo(-38, -7, -40, 7, -53, 3)
  c.bezierCurveTo(-43, 12, -38, -3, -32, 0)
  fill(c, dark ? teal : red)
  glint(c, 34, -10, 5)
  c.restore()
}

export function lantern(c: Pen, x: number, y: number, size: number, tilt = 0) {
  if (size < .5) return
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  c.scale(size / 30, size / 30)
  halo(c, 0, 0, 53, coral)
  halo(c, 0, 0, 36)
  c.beginPath()
  c.ellipse(0, 0, 21, 24, 0, 0, tau)
  fill(c, gradient(c.createRadialGradient(-2, 1, 1, 0, 0, 25), ivory, '#ffd557', '#f54226', red, plum))
  stroke(c, gold, 1)
  for (const w of [8, 15]) {
    c.beginPath()
    c.ellipse(0, 0, w, 24, 0, 0, tau)
    stroke(c, '#ffdb7799', 1)
  }
  const cap = gradient(c.createLinearGradient(-12, 0, 12, 0), plum, gold, ivory, gold, plum)
  for (const sign of [1, -1]) {
    c.beginPath()
    c.roundRect(-13, sign * 22 - 3, 26, 6, 2)
    fill(c, cap)
  }
  for (const sign of [0, -1, 1]) {
    c.beginPath()
    c.moveTo(0, 24)
    c.lineTo(sign * 4, 41 - Math.abs(sign) * 4)
    stroke(c, red, 2)
  }
  disc(c, 0, 28, 3, cap)
  glint(c, -3, -1, 9)
  c.restore()
}

const faces = [
  [[0, 0, 1], 1], [[0, 0, -1], 6], [[1, 0, 0], 2],
  [[-1, 0, 0], 5], [[0, 1, 0], 3], [[0, -1, 0], 4]
] as const

// Opposite sides total seven. Project the pips with the same basis vectors as each porcelain face.
export function die(c: Pen, x: number, y: number, size: number, yaw: number, pitch: number) {
  if (size <= .01) return
  const cy = Math.cos(yaw)
  const sy = Math.sin(yaw)
  const sp = Math.sin(pitch)
  const cp = Math.cos(pitch)
  const axis = [[cy, sy * sp, -sy * cp], [0, cp, sp], [sy, -cy * sp, cy * cp]]
  for (const [normal, number] of faces) {
    const i = normal.findIndex(n => !!n)
    const sign = normal[i]
    const [dx, dy, dz] = axis[i]
    if (sign * dz < .001) continue
    const a = axis[(i + 1) % 3]
    const b = axis[(i + 2) % 3]
    c.save()
    c.translate(x, y)
    c.scale(size, size)
    c.transform(a[0], a[1], b[0], b[1], dx * sign, dy * sign)
    c.beginPath()
    c.roundRect(-1, -1, 2, 2, .15)
    fill(c, gradient(c.createLinearGradient(-1, -1, .9, 1), '#fffefc', '#fff2cb', dy * sign < 0 ? '#ffd99c' : '#dcaa73'))
    stroke(c, '#9e5b2d', .066)
    const color = number === 1 || number === 4 ? red : ink
    if (number % 2) disc(c, 0, 0, number === 1 ? .39 : .18, color)
    for (const side of [-.54, .54]) {
      if (number >= 2) disc(c, side, side, .17, color)
      if (number >= 4) disc(c, side, -side, .17, color)
      if (number === 6) disc(c, side, 0, .17, color)
    }
    c.restore()
  }
}

export function cup(c: Pen, y: number, size: number) {
  c.save()
  c.translate(0, y)
  c.scale(size, size)
  c.beginPath()
  c.moveTo(-25, 14)
  c.lineTo(-17, -16)
  c.quadraticCurveTo(0, -22, 17, -16)
  c.lineTo(25, 14)
  c.quadraticCurveTo(0, 20, -25, 14)
  fill(c, gradient(c.createLinearGradient(-23, 0, 23, 0), ink, teal, '#29b492', teal, ink))
  stroke(c, gold, 1.65)
  for (const top of [-16, -12, 9, 13]) {
    c.beginPath()
    const w = 20 + top * .24
    c.moveTo(-w, top)
    c.quadraticCurveTo(0, top + 5, w, top)
    stroke(c, ivory, 1.08)
  }
  pearl(c, 0, -21, 5)
  pearl(c, 0, .5, 6)
  c.restore()
}

export function court(c: Pen, size: number, turn: number, green = false, count = 24) {
  c.save()
  c.rotate(turn)
  c.scale(size, size)
  const rim = green ? teal : red
  ring(c, 1, rim, .012)
  ring(c, .965, gold, .015)
  ring(c, .88, green ? jade : gold, .008)
  for (let i = 0; i < count; i++) {
    c.rotate(tau / count)
    c.beginPath()
    c.moveTo(.91, -.064)
    c.lineTo(1.06, 0)
    c.lineTo(.91, .064)
    c.lineTo(.84, 0)
    c.closePath()
    fill(c, i % 3 === 0 ? rim : '#fff3cbdd')
    stroke(c, gold, .012)
    disc(c, .94, 0, .022, i % 3 === 0 ? ivory : rim)
  }
  c.restore()
}
