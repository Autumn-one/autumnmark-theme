import { clamp, noise, tau, type Pen } from './api'

export const jade = '#078b87'
export const deep = '#0b3c51'
export const sea = '#66ffed'
export const gold = '#ffbf56'
export const ivory = '#fff9d7'
export const red = '#c21e38'
export const night = '#210e31'
export const flame = '#ff6350'
const { sin, cos } = Math

export function pose(c: Pen, x: number, y: number, size: number, angle: number, paint: () => void) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  paint()
  c.restore()
}

export function stroke(c: Pen, color: string, width = 1) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function line(c: Pen, x: number, y: number, u: number, v: number, color: string, width = 1) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  stroke(c, color, width)
}

export function dot(c: Pen, x: number, y: number, radius: number, color: string | CanvasGradient) {
  c.beginPath()
  c.arc(x, y, radius, 0, tau)
  c.fillStyle = color
  c.fill()
}

export function halo(c: Pen, x: number, y: number, r: number, color: string, core = color) {
  const wash = c.createRadialGradient(x, y, 0, x, y, r)
  wash.addColorStop(0, core)
  wash.addColorStop(.5, color + '85')
  wash.addColorStop(1, color + '00')
  dot(c, x, y, r, wash)
}

export function arc(c: Pen, r: number, color: string, width = 1, start = 0, span = tau) {
  c.beginPath()
  c.arc(0, 0, r, start, start + span)
  stroke(c, color, width)
}

const forms = new Map<string, Path2D>()
export function ink(c: Pen, path: string, fill: string, edge?: string, width = .8) {
  let shape = forms.get(path)
  if (!shape) {
    shape = new Path2D(path)
    forms.set(path, shape)
  }
  c.fillStyle = fill
  c.fill(shape)
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = width
    c.stroke(shape)
  }
}

export function star(c: Pen, x: number, y: number, r: number, tint = gold) {
  pose(c, x, y, r, 0, () => {
    ink(c, 'M0 -1.6 Q.07 -.06 1 0 Q.07 .06 0 1.6 Q-.07 .06 -1 0 Q-.07 -.06 0 -1.6', tint)
    dot(c, 0, 0, .17, ivory)
  })
}

export function leaf(c: Pen, x: number, y: number, size: number, a: number, tint = jade) {
  pose(c, x, y, size / 10, a, () => {
    ink(c, 'M-10 2Q-3 -7 11 -2C4 -1 4 8 -10 2', tint, '#f6d487', .55)
    ink(c, 'M-12 3Q-5 1 5 -1L-6 2Z', ivory)
  })
}

export function crane(c: Pen, x: number, y: number, size: number, t: number) {
  pose(c, x, y, size / 41, -.09, () => {
    line(c, -9, 0, -38, 4, deep, 1.3)
    line(c, -8, 0, -35, 6, deep, .9)
    const beat = .9 * sin(12 * t)
    pose(c, 1, 1, .89, .6 + beat * .35, () => {
      c.scale(1, .76 + beat * .52)
      ink(c, 'M-6 0Q-1 -30 -20 -33Q-6 -33 2 -25L7 -28L5 0Z', '#cedfdc', deep)
    })
    ink(c, 'M-22 0Q-14 -5 -1 -4C17 -1 12 -10 24 -7L31 -4Q23 -6 17 -1Q8 9 -22 0', ivory, deep, 1.15)
    ink(c, 'M8 0Q15 -10 24 -7L38 -4L24 -5Q19 -6 8 0', deep)
    dot(c, 21, -7, 1.9, red)
    pose(c, 0, 1, 1, -.34 + beat * .28, () => {
      c.scale(1, beat + .23)
      ink(c, 'M-9 0Q-9 -16 -17 -23L-32 -36Q-6 -31 2 -21Q8 -16 4 -1', '#f9fff4', deep, 1.1)
      ink(c, 'M-8 -3L-25 -10L-13 -10L-31 -18L-19 -16L-37 -27L-24 -22L-39 -37L-17 -25Q-7 -19 -8 -3', deep)
      ink(c, 'M-8 -3Q-5 -20 -31 -34Q-4 -23 -8 -3', gold)
    })
  })
}

export function rock(c: Pen, x: number, y: number, size: number, angle: number, dark = false) {
  pose(c, x, y, size / 10, angle, () => {
    ink(c, 'M-10 -6L-2 -11L8 -6L10 4L2 10L-7 7Z', dark ? night : deep, dark ? flame : gold)
    ink(c, 'M-10 -6L-2 -11L8 -6L1 -2Z', dark ? '#ac3046' : '#68c6b9')
    ink(c, 'M-10 -6L1 -2L-3 6L-7 7Z', dark ? '#682039' : '#2b807c')
    ink(c, 'M-9 -6L2 -3L-2 4L0 -2Z', ivory)
  })
}

export function motes(c: Pen, t: number, n: number, color: string, range = 100, inward = false) {
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < n; i++) {
    const u = (noise(i * 7) + t) % 1
    const a = i * 2.4 + t * (inward ? -2 : 1.6)
    const r = (inward ? 1 - u : u) * range * (.44 + noise(i + 38) * .74)
    c.globalAlpha = alpha * sin(u * Math.PI)
    const x = cos(a) * r
    const y = sin(a) * r
    if (i % 6 === 0) star(c, x, y, 2 + 4 * noise(i), color)
    else line(c, x, y, x * 1.08, y * 1.08, i % 3 ? color : ivory, .45 + noise(i) * 1.3)
  }
  c.restore()
}

export function silk(c: Pen, t: number, color: string, span = 92, depth = 18) {
  const x = -span + 2 * span * clamp(t)
  for (let i = 0; i < 5; i++) {
    c.beginPath()
    c.moveTo(-span, 0)
    c.bezierCurveTo(-span * .4, depth * (2 - i * .36), span * .25, -depth * (2.7 - i * .45), span, -5)
    stroke(c, i === 0 ? color : i === 1 ? ivory : gold, i === 0 ? 4.2 : .76)
  }
  star(c, x, -depth * .55 * sin(x / span * Math.PI), 8, ivory)
}
