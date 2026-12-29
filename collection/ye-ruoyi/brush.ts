import { clamp, ease, noise, tau, type Pen } from './api'

export const jade = '#00826e'
export const pine = '#074e4e'
export const mint = '#55f5cd'
export const blush = '#ff93a2'
export const rose = '#d13154'
export const bronze = '#bd7424'
export const gold = '#ffc358'
export const silk = '#fffbd6'
export const blue = '#193f68'
type Paint = CanvasGradient | string

export function place(c: Pen, x: number, y: number, angle: number, size: number, paint: () => void) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  paint()
  c.restore()
}

export function tint(c: Pen, a: number, paint: () => void) {
  c.save()
  c.globalAlpha *= clamp(a)
  paint()
  c.restore()
}

export function gradient(c: Pen, x: number, y: number, w: number, h: number, ...colors: string[]) {
  const g = c.createLinearGradient(x, y, x + w, y + h)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}

export function stroke(c: Pen, color: Paint, width: number) {
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

export function fill(c: Pen, color: Paint) {
  c.fillStyle = color
  c.fill()
}

export function dot(c: Pen, x: number, y: number, r: number, color: Paint) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  fill(c, color)
}

export function glow(c: Pen, x: number, y: number, r: number, color: string) {
  if (r <= 0) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, silk)
  g.addColorStop(.18, color + 'cb')
  g.addColorStop(.49, color + '46')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

export function arc(c: Pen, r: number, color: Paint, width = .7, angle = 0, length = tau) {
  c.beginPath()
  c.arc(0, 0, r, angle, angle + length)
  stroke(c, color, width)
}

export function star(c: Pen, x: number, y: number, size: number, color = gold) {
  glow(c, x, y, size * 1.8, color)
  place(c, x, y, 0, size, () => {
    c.beginPath()
    c.moveTo(0, -1.25)
    for (let j = 0; j < 4; j++) {
      c.quadraticCurveTo(.04, -.06, j % 2 ? 1.25 : .83, 0)
      c.rotate(Math.PI / 2)
    }
    fill(c, silk)
    stroke(c, color, .065)
  })
}

export function leaf(c: Pen, x: number, y: number, a: number, r: number) {
  place(c, x, y, a, r, () => {
    c.beginPath()
    c.moveTo(-1, 0)
    c.bezierCurveTo(-.1, -.14, 0, -.86, 1, -.2)
    c.quadraticCurveTo(.3, .52, -1, 0)
    fill(c, gradient(c, -.6, -.45, .2, .9, mint, jade, pine))
    c.beginPath()
    c.moveTo(-.85, -.02)
    c.quadraticCurveTo(0, -.2, .84, -.2)
    stroke(c, '#ffdf8f', .048)
  })
}

const petalPath = new Path2D('M0 0C-4-2-15-17-8-23Q-4-27 0-22Q7-29 10-19Q13-11 0 0Z')
export function petal(c: Pen, x: number, y: number, a: number, r: number, fold = 1) {
  place(c, x, y, a, r / 25, () => {
    c.scale(fold, 1)
    c.fillStyle = gradient(c, 0, 0, 4, -25, rose, blush, '#ffd1ba', '#fff1e0')
    c.fill(petalPath)
    c.lineWidth = .58
    c.strokeStyle = '#cc4360c4'
    c.stroke(petalPath)
    c.beginPath()
    c.moveTo(-1, -2)
    c.lineTo(-4, -15)
    c.moveTo(1, -3)
    c.lineTo(4, -12)
    stroke(c, '#fff5cebd', .65)
  })
}

export function flower(c: Pen, x: number, y: number, a: number, r: number, open = 1) {
  place(c, x, y, a, r, () => {
    for (let i = 0; i < 5; i++) {
      petal(c, 0, 0, i * tau / 5, .3 + .7 * open, .7 + open * .58)
    }
    glow(c, 0, 0, .45, gold)
    for (let j = 0; j < 10; j++) {
      c.rotate(tau / 10)
      dot(c, 0, j % 2 ? .17 : .29, .037, j % 2 ? bronze : silk)
    }
    dot(c, 0, 0, .08, gold)
  })
}

export function scatter(c: Pen, t: number, count: number, radius: number, spin = 1) {
  for (let i = 0; i < count; i++) {
    const u = clamp((t - noise(i) * .25) / .75)
    const a = i * 2.4 + spin * u * (1.4 + noise(3 * i) * 2.4)
    const d = radius * (.32 + noise(i + 7) * .8) * ease(u)
    const x = d * Math.cos(a)
    const y = d * .87 * Math.sin(a) + u * u * 24
    const s = (3 + noise(i + 3) * 13) * (1 - u ** 4)
    if (s <= 0 || u <= 0) continue
    tint(c, u * 11, () => {
      if (i % 5 === 1) leaf(c, x, y, a + u, s * .72)
      else if (i % 5 === 2) star(c, x, y, s * .49)
      else petal(c, x, y, a + u * 4, s, Math.cos(i + u * 9))
    })
  }
}

// Each edge follows the same spiral, with the inner one advancing on the beat.
export function ribbon(c: Pen, r: number, a: number, sweep: number, width: number, color: string, wave = .15) {
  const steps = Math.ceil(Math.abs(sweep) * 12) + 5
  const edge = (i: number, side: number) => {
    const u = i / steps
    const angle = a - sweep * u
    const curl = .42 + .58 * Math.sin(u * Math.PI)
    const d = r * (1 - .52 * u + wave * Math.sin(5 * angle + 3 * a) * curl)
      + side * width * Math.sin(Math.PI * u) * (.76 + .24 * Math.cos(u * 16))
    c.lineTo(Math.cos(angle) * d, Math.sin(angle) * d)
  }
  c.beginPath()
  for (let i = 0; i <= steps; i++) edge(i, 0)
  for (let i = steps; i >= 0; i--) edge(i, 1)
  fill(c, gradient(c, -r, 0, r * 2, 0, color + '22', color + 'cf', silk, color + 'e4', color + '42'))
  stroke(c, color + 'd3', .54)
  c.beginPath()
  for (let i = 0; i <= steps; i++) edge(i, .87)
  stroke(c, silk, .81)
  c.beginPath()
  for (let i = 0; i <= steps; i++) edge(i, 1.24)
  stroke(c, bronze, .38)
}

// The blade points along +x. The guard at the origin doubles as the pivot during a cast.
const guard = new Path2D('M-6 0L-10-12Q-1-9 1-5L8-3L12 0L8 3L1 5Q-1 9-10 12Z')
export function sword(c: Pen, x: number, y: number, angle: number, scale: number, crimson = false, beat = 0) {
  place(c, x, y, angle, scale, () => {
    const dark = crimson ? '#832142' : pine
    const bright = crimson ? '#fa825b' : mint
    c.beginPath()
    c.moveTo(-25, 0)
    c.quadraticCurveTo(-33, 12, -49, 4 + 8 * Math.sin(beat))
    c.quadraticCurveTo(-31, 18, -25, 0)
    fill(c, rose)
    stroke(c, bronze, .38)
    c.beginPath()
    c.moveTo(0, -4.15)
    c.lineTo(70, -2.8)
    c.lineTo(91, 0)
    c.lineTo(70, 2.8)
    c.lineTo(0, 4.15)
    c.closePath()
    fill(c, gradient(c, 0, -4, 0, 8, dark, bright, silk, dark, bright))
    stroke(c, dark, .65)
    c.beginPath()
    c.moveTo(2, 0)
    c.lineTo(89, 0)
    stroke(c, '#ffffff', 1.1)
    c.fillStyle = dark
    c.fillRect(-24, -2.1, 25, 4.2)
    c.beginPath()
    for (let i = -23; i < -6; i += 3.8) {
      c.moveTo(i, 2)
      c.lineTo(i + 2, -2)
    }
    stroke(c, gold, .86)
    dot(c, -25, 0, 3.5, bronze)
    dot(c, -25, 0, 2, bright)
    c.fillStyle = gradient(c, -6, -5, 9, 18, bronze, silk, gold, bronze)
    c.fill(guard)
    c.lineWidth = .78
    c.strokeStyle = dark
    c.stroke(guard)
    dot(c, .6, 0, 3.8, dark)
    dot(c, .6, 0, 2.25, bright)
    dot(c, 0, -.65, 1.2, silk)
    star(c, 88, 0, 5.1, bright)
  })
}
