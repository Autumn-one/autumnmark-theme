import { clamp, noise, tau, type Pen } from './api'

export const ink = '#173f62'
export const blue = '#137ab4'
export const mist = '#83eaff'
export const white = '#fffef6'
export const jade = '#278888'
export const rose = '#c92762'
export const pink = '#ff84a9'
export const gold = '#cf8331'
type Paint = string | CanvasGradient

export function at(c: Pen, x: number, y: number, a: number, scale: number, paint: () => void) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(scale, scale)
  paint()
  c.restore()
}

export function stroke(c: Pen, color: Paint, width: number) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

const shapes = new Map<string, Path2D>()

export function path(c: Pen, shape: string, fill: Paint, edge?: Paint, weight = .55) {
  let p = shapes.get(shape)
  if (!p) {
    p = new Path2D(shape)
    shapes.set(shape, p)
  }
  c.fillStyle = fill
  c.fill(p)
  if (edge) {
    c.lineWidth = weight
    c.strokeStyle = edge
    c.stroke(p)
  }
}

export function tint(c: Pen, x: number, y: number, x2: number, y2: number, ...colors: string[]) {
  const wash = c.createLinearGradient(x, y, x2, y2)
  colors.forEach((color, i) => wash.addColorStop(i / (colors.length - 1), color))
  return wash
}

export function disc(c: Pen, x: number, y: number, r: number, paint: Paint) {
  if (r <= 0) return
  c.fillStyle = paint
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fill()
}

export function glow(c: Pen, x: number, y: number, r: number, color: string) {
  if (r <= 0) return
  const light = c.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, color + 'cc')
  light.addColorStop(.38, color + '66')
  light.addColorStop(1, color + '00')
  disc(c, x, y, r, light)
}

const spark = new Path2D('M0 -1Q.06 -.07 .84 0Q.06 .07 0 1Q-.06 .07 -.84 0Q-.06 -.07 0 -1')
export function star(c: Pen, x: number, y: number, r: number, color = white, rotation = 0) {
  at(c, x, y, rotation, r, () => {
    c.fillStyle = color
    c.fill(spark)
    c.rotate(.79)
    c.scale(.44, .44)
    c.fillStyle = white
    c.fill(spark)
  })
}

export function arc(c: Pen, x: number, y: number, r: number, from: number, span: number, pen: Paint, w: number, flat = 1) {
  if (r < .1) return
  c.beginPath()
  c.ellipse(x, y, r, r * flat, 0, from, from + span, span < 0)
  stroke(c, pen, w)
}

const petalShape = new Path2D('M0 .91C-1.09 .18 -.53 -1.12 -.08 -.78L0 -.63Q.19 -1.04 .49 -.68Q.9 -.04 0 .91')
const fold = new Path2D('M0 .86Q.2 .28 0 -.63Q.24 -1.09 .49 -.68Q.87 -.08 0 .86')
export function petal(c: Pen, x: number, y: number, r: number, a: number, turn = 1, leaf = false) {
  at(c, x, y, a, r, () => {
    c.scale(turn, 1)
    c.fillStyle = leaf ? '#267f72' : rose
    c.fill(petalShape)
    c.fillStyle = leaf ? '#91d9aa' : pink
    c.fill(fold)
    c.lineWidth = .066
    c.strokeStyle = '#fff9eebf'
    c.stroke(petalShape)
  })
}

export function blossom(c: Pen, x: number, y: number, r: number, a: number) {
  at(c, x, y, a, r / 10, () => {
    for (let i = 0; i < 5; i++) {
      c.rotate(tau / 5)
      petal(c, 0, -5.25, 5.9, 0, 1.19)
      for (let j = -1; j <= 1; j++) {
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(j * 1.5, -4 + Math.abs(j))
        stroke(c, '#ffdda5', .22)
        disc(c, j * 1.5, -4 + Math.abs(j), .38, white)
      }
    }
    disc(c, 0, 0, 1.4, '#ffd172')
  })
}

export function moon(c: Pen, x: number, y: number, r: number) {
  glow(c, x, y, r * 1.42, '#ffbf93')
  const light = c.createRadialGradient(x - r * .26, y - r * .35, 0, x, y, r)
  light.addColorStop(0, '#ffffff')
  light.addColorStop(.8, '#fff3dedc')
  light.addColorStop(1, '#ffbd9ece')
  disc(c, x, y, r, light)
  arc(c, x, y, r, 0, tau, white, 1.56)
  arc(c, x, y, r + 2, 0, tau, gold, .54)
}

export function crystal(c: Pen, x: number, y: number, length: number, a: number, width = 1) {
  at(c, x, y, a, length / 24, () => {
    c.scale(width, 1)
    path(c, 'M0 0L-4 -6L0 -24L4 -8Z', '#62cce8c9', white, .62)
    path(c, 'M0 0L-4 -6L0 -24L-.7 -8Z', '#135493bc')
    path(c, 'M0 -24L4 -8L-.7 -8Z', '#e7ffff')
    path(c, 'M0 0L-.7 -8L4 -8Z', '#2596d9')
  })
}

const twig = new Path2D('M0 0V-9.7M-2.8 -8L0 -5L2.8 -8M-2.2 -5L0 -3L2.2 -5')
export function flake(c: Pen, x: number, y: number, r: number, a: number) {
  at(c, x, y, a, r / 10, () => {
    for (let i = 0; i < 6; i++) {
      c.rotate(tau / 6)
      c.lineWidth = 1.4
      c.strokeStyle = '#287faacc'
      c.stroke(twig)
      c.lineWidth = .66
      c.strokeStyle = '#ddffff'
      c.stroke(twig)
    }
  })
}

export function sword(c: Pen, x: number, y: number, angle: number, size: number, rain = false) {
  at(c, x, y, angle, size / 100, () => {
    const steel = rain ? jade : ink
    const core = rain ? '#82e7ce' : '#489fdb'
    const bevel = tint(c, -5, 0, 5, 0, '#d0faff', steel, core, white, steel, '#efffff')
    const bronze = tint(c, -14, 0, 14, 0, gold, '#fff0a2', '#b87333', '#fff5b4', gold)
    c.scale(rain ? .68 : 1, 1)
    path(c, 'M-5 0L-4 -65L0 -83L4 -65L5 0Z', bevel, '#e9ffff', .85)
    path(c, 'M-2 -6L0 -74L2 -6L0 -2Z', steel)
    path(c, 'M0 -72L.5 -9L0 -8L-.5 -9Z', '#e4fcff')
    path(c, 'M-2 1H2L1.7 19H-1.7Z', steel, bronze, .7)
    for (let k = 0; k < 4; k++) {
      const h = 5 + 3 * k
      c.beginPath()
      c.moveTo(-1.6, h - 1)
      c.lineTo(1.6, h + 1)
      stroke(c, gold, .8)
    }
    path(c, 'M-14 -5Q-10 0 -4 -2L0 -7L4 -2Q10 0 14 -5Q13 3 5 2L0 5L-5 2Q-13 3 -14 -5', steel, bronze, 1.24)
    path(c, 'M0 -4L3 0L0 3L-3 0Z', core, '#ffeba9', .86)
    path(c, 'M0 16L3.2 19L0 24L-3.2 19Z', bronze, ink)
    star(c, 0, -1, 4)
  })
}

export function cut(c: Pen, a: number, r: number, t: number, color = blue) {
  const swept = clamp(t * 4)
  if (!swept) return
  at(c, 0, 0, a, r / 100, () => {
    const end = -105 + 215 * swept
    const h = 6 * (1 - clamp(t))
    c.beginPath()
    c.moveTo(-110, 6)
    c.quadraticCurveTo(end * .2 - 42, -4 - h, end, -2)
    c.quadraticCurveTo(end * .2 - 42, h + 6, -110, 6)
    c.fillStyle = tint(c, -110, 0, 110, 0, color + '00', color + 'de', '#f2ffff', color, color + '00')
    c.fill()
    c.beginPath()
    c.moveTo(-99, 5)
    c.quadraticCurveTo(-12, -4, end, -2)
    stroke(c, white, 1.34)
    glow(c, end, -2, h * 4, mist)
    star(c, end, -2, h * 2.4)
    for (let i = 0; i < 19; i++) {
      const d = (noise(i) - .5) * t * 68
      const x = -95 + noise(i + 70) * swept * 187
      star(c, x, d, 1 + noise(44 + i) * 2.5, i % 2 ? color : gold)
    }
  })
}
