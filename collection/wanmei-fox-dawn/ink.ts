import type { Pen } from './api'

export const turn = 2 * Math.PI
export const rose = '#ea377d'
export const gold = '#ffb342'
export const iris = '#8655e5'
export const jade = '#32c0c7'
export const clamp = (t: number) => Math.max(0, Math.min(1, t))
export const out = (t: number) => 1 - (1 - clamp(t)) ** 3
export const noise = (i: number) => (Math.sin(i * 81.53 + 1) * 39927.73 % 1 + 1) % 1

export function stroke(c: Pen, color: string | CanvasGradient, width = 1) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function path(c: Pen, d: Path2D, paint: string | CanvasGradient, edge?: string, width = 1) {
  c.fillStyle = paint
  c.fill(d)
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = width
    c.stroke(d)
  }
}

export function gradient(c: Pen, x: number, y: number, x2: number, y2: number, ...stops: string[]) {
  const g = c.createLinearGradient(x, y, x2, y2)
  stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color))
  return g
}

export function halo(c: Pen, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, '#fffde9')
  g.addColorStop(.12, color + 'cd')
  g.addColorStop(.45, color + '63')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

const spark = new Path2D('M0 -1 Q.06 -.08 .75 0 Q.06 .08 0 1 Q-.06 .08 -.75 0 Q-.06 -.08 0 -1')
const petal = new Path2D('M0 0 Q-1 -.82 -.18 -1.34 L0 -1.18 Q.36 -1.58 .5 -.94 Q.62 -.45 0 0')
const jewel = new Path2D('M0 -1 L.44 0 0 1 -.44 0Z')
export function glint(c: Pen, x: number, y: number, r: number, color = '#fffef3') {
  c.save()
  c.translate(x, y)
  c.scale(r, r)
  path(c, spark, color)
  c.restore()
}

export function fleck(c: Pen, x: number, y: number, r: number, a: number, color: string, leaf = false) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(r * (.6 + .4 * Math.cos(3 * a)), r)
  path(c, leaf ? petal : jewel, color, '#fff4c4', .09)
  c.restore()
}

export function ring(c: Pen, r: number, color: string, width = 1, angle = 0, sweep = turn) {
  c.beginPath()
  c.arc(0, 0, r, angle, angle + sweep)
  stroke(c, color, width)
}

export function burst(c: Pen, t: number, count: number, distance: number, color: string, petals = false) {
  for (let i = 0; i < count; i++) {
    const u = clamp(t * 1.32 - noise(i) * .32)
    if (!u || u === 1) continue
    const a = i * 2.4 + .45 * u
    const r = distance * (.26 + noise(69 + i) * .78) * out(u)
    const x = r * Math.cos(a)
    const y = r * Math.sin(a) + u * u * (petals ? 65 : 24)
    c.save()
    c.globalAlpha *= Math.sin(Math.PI * u) ** .55
    if (i % 4 === 0) {
      halo(c, x, y, 16, color)
      glint(c, x, y, 9)
    } else {
      fleck(c, x, y, 2 + 10 * noise(26 + i), petals ? i + 4 * u : a + 1.57, i % 3 ? color : gold, petals)
    }
    c.restore()
  }
}

const curl = new Path2D('M-45 11 C-15 7 -30 -34 -6 -40 Q-15 -30 -11 -24 C-3 -15 19 -28 20 -10 C22 6 1 4 3 -6 Q7 1 14 -4 C23 -25 -17 -10 -18 -27 Q-28 7 -45 11')
export function pearl(c: Pen, x: number, y: number, r: number, t: number) {
  c.save()
  c.translate(x, y)
  c.scale(r / 50, r / 50)
  halo(c, 0, 0, 122, rose)
  const g = c.createRadialGradient(-14, -17, 2, -4, 0, 54)
  g.addColorStop(0, '#fff6ff')
  g.addColorStop(.15, '#ffa4e9')
  g.addColorStop(.45, '#fc368c')
  g.addColorStop(.8, '#951756')
  g.addColorStop(.93, '#f842a0')
  g.addColorStop(1, '#fff6cc')
  ring(c, 50, '#fff2a5', 2)
  c.fillStyle = g
  c.fill()
  c.save()
  c.rotate(t * 2)
  for (let j = 0; j < 3; j++) {
    c.rotate(turn / 3)
    path(c, curl, gradient(c, 0, -42, 0, 3, '#fffcd3', '#dc842e', '#ffffab'), '#a94842', .75)
  }
  c.restore()
  ring(c, 45, '#ffdfbc', 2, 1.55, 1.25)
  ring(c, 43, '#ffffffa1', 5, 3.87, .67)
  glint(c, -25, -34, 15)
  glint(c, 31, 30, 8)
  c.restore()
}

const face = new Path2D('M0 -31 Q13 -30 21 -27 Q32 -51 50 -58 Q53 -34 42 -12 L47 -6 L40 -4 L50 3 Q35 20 21 26 Q8 41 0 43 Q-8 41 -21 26 Q-35 20 -50 3 L-40 -4 L-47 -6 L-42 -12 Q-53 -34 -50 -58 Q-32 -51 -21 -27 Q-13 -30 0 -31Z')
const ear = new Path2D('M46 -48 Q33 -39 29 -25 L38 -18 Q46 -37 46 -48')
const eye = new Path2D('M8 14 C14 1 26 8 39 -8 Q31 16 8 14')
const cheek = new Path2D('M9 27 Q17 20 33 15 Q23 23 22 26 Q37 17 44 6 Q25 14 19 14 Q9 17 9 27')
const brow = new Path2D('M6 1 Q15 -14 32 -13 Q13 -23 6 1')
const nose = new Path2D('M-7 32 Q0 29 7 32 Q0 43 -7 32')
export function mask(c: Pen, x: number, y: number, scale: number, angle: number, accent = rose) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(scale, scale)
  halo(c, 0, 0, 98, accent)
  path(c, face, gradient(c, -50, -40, 50, 19, '#efafe5', '#fffaff', '#fff5d9', '#f6c7e7'), '#863859', 3.6)
  path(c, face, '#ffffff33', '#ffc563', 1.8)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    path(c, ear, accent, '#d37b52', 1.35)
    path(c, eye, '#372155', '#cc7786')
    path(c, cheek, accent)
    path(c, brow, '#be7832')
    glint(c, 20, 9, 5, '#6df7fc')
    c.restore()
  }
  path(c, nose, '#812253')
  fleck(c, 0, -23, 17, 0, '#b22260')
  fleck(c, 0, -2, 7, 0, '#833faa')
  glint(c, 0, -23, 7)
  c.restore()
}
