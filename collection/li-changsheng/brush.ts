import { clamp, noise, tau, type Pen } from './api'

export const jade = '#08766f'
export const pine = '#124753'
export const frost = '#147bbb'
export const flame = '#e45536'
export const rose = '#c33858'
export const gold = '#db9634'
export const sun = '#ffdc83'
export const ivory = '#fffade'

export function stroke(c: Pen, ink: string | CanvasGradient, width: number) {
  c.strokeStyle = ink
  c.lineWidth = Math.max(.01, width)
  c.stroke()
}

export function dot(c: Pen, x: number, y: number, r: number, ink: string) {
  c.beginPath()
  c.arc(x, y, Math.max(0, r), 0, tau)
  c.fillStyle = ink
  c.fill()
}

export function glow(c: Pen, x: number, y: number, r: number, ink: string) {
  if (r < .05) return
  const light = c.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, ivory)
  light.addColorStop(.21, ink + 'aa')
  light.addColorStop(1, ink + '00')
  c.fillStyle = light
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

const flare = new Path2D('M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10')
const leafShape = new Path2D('M-10 0Q-4-9 10-3Q3 7-10 0')
const petalShape = new Path2D('M0 0C-6-5-7-12-2-11L0-10L1-11C7-10 5-4 0 0')
const sigil = new Path2D('M0-30C-32-5 31-5 0 31C14-1 -21 13 -20-8Q-19-21 0-30M7-24C-5-9 24-12 17 8C18-5-17-8 7-24')

export function star(c: Pen, x: number, y: number, r: number, ink = gold) {
  c.save()
  c.translate(x, y)
  c.scale(r / 10, r / 10)
  c.fillStyle = ink
  c.fill(flare)
  c.scale(.5, .65)
  c.fillStyle = ivory
  c.fill(flare)
  c.restore()
}

export function mark(c: Pen, y: number, scale: number) {
  c.save()
  c.translate(0, y)
  c.scale(scale, scale)
  c.fillStyle = jade
  c.strokeStyle = ivory
  c.lineWidth = 2.2
  c.stroke(sigil)
  c.fill(sigil)
  star(c, 12, -21, 8)
  c.restore()
}

export function leaf(c: Pen, x: number, y: number, size: number, angle: number, ink = jade) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size / 10, size / 10)
  c.fillStyle = ink
  c.fill(leafShape)
  c.beginPath()
  c.moveTo(-11, 1)
  c.quadraticCurveTo(-7, -1, 7, -2)
  stroke(c, sun, .8)
  c.restore()
}

export function blossom(c: Pen, x: number, y: number, size: number, angle: number, single = false) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size / 11, size / 11)
  c.lineWidth = .7
  c.strokeStyle = rose
  for (let i = 0; i < (single ? 1 : 5); i++) {
    c.fillStyle = i % 2 ? '#ffded6' : '#ffa6b0'
    c.fill(petalShape)
    c.stroke(petalShape)
    c.beginPath()
    c.moveTo(0, -.8)
    c.lineTo(-.7, -8)
    stroke(c, '#fff7d9', .61)
    c.strokeStyle = rose
    c.rotate(tau / 5)
  }
  if (!single) {
    dot(c, 0, 0, 4, rose)
    for (let i = 0; i < 6; i++) {
      dot(c, 0, -3.1, 1.25, sun)
      c.rotate(tau / 6)
    }
  }
  c.restore()
}

export function arc(c: Pen, radius: number, start: number, sweep: number, ink: string, width = .7) {
  c.beginPath()
  c.arc(0, 0, Math.max(.01, radius), start, start + sweep, sweep < 0)
  stroke(c, ink, width)
}

// The two edges meet at both ends so a growing slash keeps a sharp point.
export function slash(c: Pen, x: number, y: number, length: number, angle: number, bow: number, ink: string, width = 6) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  const color = c.createLinearGradient(0, -width, 0, width)
  color.addColorStop(0, ink)
  color.addColorStop(.57, ivory)
  color.addColorStop(1, ink)
  c.beginPath()
  c.moveTo(-length, bow)
  c.quadraticCurveTo(0, -bow - width, length, bow)
  c.quadraticCurveTo(0, -bow + width, -length, bow)
  c.fillStyle = color
  c.fill()
  stroke(c, ink, .75)
  c.beginPath()
  c.moveTo(-length * .9, bow * .81 - 2)
  c.quadraticCurveTo(0, -bow * .81 - width * 1.8, length * .84, bow * .71)
  stroke(c, gold, .48)
  c.restore()
}

export function spray(c: Pen, t: number, count: number, spread: number, ink: string, flowers = false) {
  for (let i = 0; i < count; i++) {
    const p = clamp((t - noise(i + 32) * .29) * 1.42)
    if (p === 0 || p === 1) continue
    const a = i * 2.39996 + p * .28
    const r = (1 - (1 - p) ** 2) * spread * (.35 + .65 * noise(i))
    const x = r * Math.cos(a)
    const y = r * Math.sin(a) + 24 * p ** 2
    const size = (2 + noise(i + 200) * 6) * Math.sin(p * Math.PI)
    if (flowers && i % 3 === 0) blossom(c, x, y, size * 1.45, a + 6 * p, true)
    else if (i % 4 === 1) star(c, x, y, size, ink)
    else {
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x - Math.cos(a) * size, y - Math.sin(a) * size)
      stroke(c, i % 2 ? ink : gold, .32 * size)
    }
  }
}

export function ripples(c: Pen, x: number, y: number, t: number, radius: number, count = 4) {
  c.save()
  c.translate(x, y)
  c.scale(1, .27)
  const opacity = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const p = (t + i / count) % 1
    c.globalAlpha = opacity * Math.sin(p * Math.PI)
    arc(c, radius * p, 0, tau, jade, 1.75)
    arc(c, radius * p + 3, p * 9, 3, gold, 1.5)
    arc(c, radius * p + 5, p * 9 + 3.3, 2.4, '#65d8cb', 2.8)
  }
  c.restore()
}
