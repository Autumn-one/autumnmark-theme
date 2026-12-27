export type Pen = CanvasRenderingContext2D
export const turn = 2 * Math.PI
export const gold = '#ffcd7c'
export const rose = '#ff4789'
export const pearl = '#fff2d5'
export const clamp = (n: number) => Math.min(1, Math.max(n, 0))
export const ease = (n: number) => 1 - (1 - clamp(n)) ** 3
export const fade = (n: number, start = 0.6) => clamp((1 - n) / (1 - start))

// Each chip and spark keeps its trajectory across repaints, including gallery replays.
export function seed(index: number) {
  const value = Math.sin(index * 97.317 + 43.3) * 43758.5453
  return value - Math.floor(value)
}

export function wash(c: Pen, radius: number, color: string) {
  const gradient = c.createRadialGradient(0, 0, 0, 0, 0, radius)
  gradient.addColorStop(0, color)
  gradient.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = gradient
  c.fillRect(-radius, -radius, 2 * radius, 2 * radius)
}

export function line(c: Pen, xy: number[], color: string, width: number) {
  c.beginPath()
  c.moveTo(xy[0], xy[1])
  for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1])
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function ring(c: Pen, radius: number, color: string, width: number, sweep = turn) {
  c.beginPath()
  c.arc(0, 0, radius, -Math.PI / 2, sweep - Math.PI / 2)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

const star = new Path2D('M0 -1 Q.05 -.08 .68 0 Q.05 .08 0 1 Q-.05 .08 -.68 0 Q-.05 -.08 0 -1')
export function glint(c: Pen, x: number, y: number, r: number, color = pearl) {
  c.save()
  c.translate(x, y)
  c.scale(r, r)
  c.fillStyle = color
  c.fill(star)
  c.restore()
}

const heart = new Path2D('M0 47 C-11 37 -50 11 -50 -15 C-50 -44 -20 -53 0 -30 C20 -53 50 -44 50 -15 C50 11 11 37 0 47Z')
const cuts = new Path2D('M-50 -15L-19 -32L0 -30L19 -32L50 -15L29 12L0 47L-29 12Z M-50 -15L0 -4L50 -15 M-19 -32L0 -4L19 -32 M-29 12L0 -4L29 12 M0 47L0 -4')
const gleam = new Path2D('M-41 -14Q-38 -39 -15 -33Q-33 -28 -41 -14M5 -24Q21 -45 36 -25L21 -31Z')

export function gem(c: Pen, r: number, stone = 0) {
  c.save()
  c.scale(r / 50, r / 50)
  const gradient = c.createLinearGradient(-6, -43, 13, 44)
  gradient.addColorStop(0, stone ? '#f2e6df' : '#ffccdb')
  gradient.addColorStop(0.28, stone ? '#aabac8' : '#ff4788')
  gradient.addColorStop(0.65, stone ? '#566784' : '#b3094a')
  gradient.addColorStop(1, stone ? '#283147' : '#52072b')
  c.fillStyle = gradient
  c.strokeStyle = stone ? '#cad4db' : gold
  c.lineWidth = r < 12 ? 6 : 2.5
  c.fill(heart)
  c.stroke(heart)
  if (r > 9) {
    c.strokeStyle = stone ? '#36445998' : '#fff1cb9a'
    c.lineWidth = 1.25
    c.stroke(cuts)
    c.fillStyle = '#fff5e3'
    c.fill(gleam)
  }
  c.restore()
}

export function pulse(c: Pen, r: number, alpha: number, edge = rose) {
  c.save()
  c.globalAlpha *= alpha
  c.scale(r / 50, r / 50)
  c.strokeStyle = edge + '45'
  c.lineWidth = 8
  c.stroke(heart)
  c.strokeStyle = edge
  c.lineWidth = 3.5
  c.stroke(heart)
  c.strokeStyle = '#fff4ea'
  c.lineWidth = 1
  c.stroke(heart)
  c.restore()
}

const feather = new Path2D('M-62 0L-75 -6L-64 -6L-52 0L-64 6L-75 6Z')
export function arrow(c: Pen, x: number, y: number, angle: number, size: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  const streak = c.createLinearGradient(-146, 0, 0, 0)
  streak.addColorStop(0, '#d0156800')
  streak.addColorStop(1, '#ff459bca')
  c.fillStyle = streak
  c.beginPath()
  c.moveTo(0, -6)
  c.lineTo(-146, 0)
  c.lineTo(0, 6)
  c.fill()
  line(c, [-78, 0, -4, 0], '#b83e42', 3.8)
  line(c, [-78, -0.6, -4, -0.6], '#fff0b2', 1.8)
  c.fillStyle = gold
  c.fill(feather)
  c.rotate(-Math.PI / 2)
  gem(c, 11)
  glint(c, 6, -5, 6)
  c.restore()
}

const petalShape = new Path2D('M-1 0Q-.2 -1 .9 -.38Q.73 -.3 1 -.19Q.6 .68 -1 0')
export function petal(c: Pen, x: number, y: number, size: number, phase: number) {
  c.save()
  c.translate(x, y)
  c.rotate(phase)
  c.scale(size, size * (0.18 + 0.82 * Math.cos(phase * 1.8)))
  c.fillStyle = Math.sin(phase) > 0 ? '#fb476e' : '#b81749'
  c.fill(petalShape)
  line(c, [-0.9, 0, 0.2, -0.2, 0.92, -0.34], '#ffa89f', 0.11)
  c.restore()
}

// Tapered gold coils and paired ruby eyes echo the earrings at the edges of a seal.
export function coils(c: Pen, radius: number, angle: number, sweep = 2.9) {
  c.save()
  c.rotate(angle)
  for (let n = 0; n < 2; n++) {
    c.rotate(Math.PI)
    const body = new Path2D()
    body.arc(0, 0, radius * 1.04, -sweep, 0)
    body.arc(0, 0, radius * 0.95, 0, -sweep, true)
    body.closePath()
    const gradient = c.createLinearGradient(-radius, 0, radius, 0)
    gradient.addColorStop(0, '#b65b28')
    gradient.addColorStop(0.54, '#ffe1a0')
    gradient.addColorStop(0.88, '#d07929')
    gradient.addColorStop(1, '#fff2be')
    c.fillStyle = gradient
    c.fill(body)
    for (let a = 0.16; a < sweep; a += 0.17) {
      c.save()
      c.rotate(-a)
      line(c, [0.95 * radius, 0, radius, 0.026 * radius, 1.04 * radius, 0], '#843335ba', radius * 0.013)
      c.restore()
    }
    c.save()
    c.translate(radius, 0)
    c.scale(radius / 90, radius / 90)
    c.fillStyle = '#ffda82'
    c.fill(new Path2D('M-4 -6Q-14 2 -3 16L3 16Q14 2 4 -6Z'))
    c.fillStyle = '#ab0a35'
    c.fillRect(-6, 3, 3.8, 5)
    c.fillRect(2.2, 3, 3.8, 5)
    line(c, [0, 16, -1, 23, -4, 26], rose, 1.6)
    line(c, [-1, 23, 1, 27], rose, 1.4)
    c.restore()
  }
  c.restore()
}
