import { clamp, noise, tau, type Pen } from './api'

export const red = '#ba1238'
export const coral = '#ff5166'
export const plum = '#680e37'
export const gold = '#ea9a32'
export const ivory = '#fff5bd'
export const teal = '#057678'
export const jade = '#3edccb'
export const ink = '#153753'
export type Paint = string | CanvasGradient

export function fill(c: Pen, color: Paint) {
  c.fillStyle = color
  c.fill()
}

export function stroke(c: Pen, color: Paint, width: number) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function gradient(g: CanvasGradient, ...colors: string[]) {
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}

export function disc(c: Pen, x: number, y: number, r: number, color: Paint) {
  if (r <= 0) return
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  fill(c, color)
}

export function ring(c: Pen, r: number, color: Paint, width = 1, start = 0, span = tau) {
  if (r <= 0) return
  c.beginPath()
  c.arc(0, 0, r, start, start + span, span < 0)
  stroke(c, color, width)
}

export function halo(c: Pen, x: number, y: number, r: number, color = gold) {
  if (r <= 0) return
  const light = gradient(c.createRadialGradient(x, y, 0, x, y, r), color + 'ab', color + '45', color + '00')
  disc(c, x, y, r, light)
}

export function glint(c: Pen, x: number, y: number, r: number, color = gold) {
  if (r < .1) return
  halo(c, x, y, r * 1.15, color)
  c.beginPath()
  c.moveTo(x, y - r)
  c.quadraticCurveTo(x + .06 * r, y - r * .12, x + r * .77, y)
  c.quadraticCurveTo(x + .06 * r, y + r * .12, x, y + r)
  c.quadraticCurveTo(x - .06 * r, y + r * .12, x - r * .77, y)
  c.quadraticCurveTo(x - .06 * r, y - r * .12, x, y - r)
  fill(c, '#ffffee')
  stroke(c, color + 'aa', .38)
}

export function pearl(c: Pen, x: number, y: number, r: number, green = false) {
  if (r <= 0) return
  const g = c.createRadialGradient(x - .27 * r, y - .35 * r, 0, x, y, r)
  disc(c, x, y, r, green ? gradient(g, '#ffffff', jade, teal, '#064450') :
    gradient(g, '#fff', '#fffef3', '#e6ece7', '#a8bac6', '#ffecaf'))
  stroke(c, green ? '#fbd678' : '#925328b0', r * .078 + .26)
  if (r > 2) disc(c, x - r * .29, y - r * .38, r * .18, '#ffffffee')
}

export function petal(c: Pen, x: number, y: number, length: number, angle: number, green = false) {
  if (length < .1) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(length, length)
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(-.03, -.24, -.53, -.4, 0, -1)
  c.bezierCurveTo(.07, -.74, .59, -.5, 0, 0)
  fill(c, gradient(c.createLinearGradient(0, 0, .1, -1), green ? ink : plum,
    green ? teal : red, green ? jade : coral, '#fff4d6'))
  stroke(c, '#b8693996', .018)
  c.beginPath()
  c.moveTo(0, -.04)
  c.quadraticCurveTo(-.11, -.42, .01, -.91)
  stroke(c, '#ffefa2aa', .022)
  c.restore()
}

export function lotus(c: Pen, x: number, y: number, r: number, t: number, green = false, count = 8) {
  if (r < .1) return
  c.save()
  c.translate(x, y)
  halo(c, 0, 0, r * 1.33, green ? jade : coral)
  for (let n = 0; n < 2; n++) {
    const size = r * (1 - n * .32)
    const turn = (n ? t : -t) + n * Math.PI / count
    for (let i = 0; i < count; i++) {
      const a = turn + i * tau / count
      petal(c, 0, 0, size, a, green && n === 0)
      const b = a + Math.PI / count
      const span = size * (n ? .75 : .9)
      disc(c, Math.sin(b) * span, -Math.cos(b) * span, .031 * r, ivory)
    }
  }
  disc(c, 0, 0, r * .25, gold)
  ring(c, r * .22, ivory, .038 * r)
  pearl(c, 0, 0, r * .166, !green)
  c.restore()
}

export function shower(c: Pen, u: number, radius: number, count: number, green = false, petals = false) {
  for (let i = 0; i < count; i++) {
    const t = clamp(u * 1.28 - .28 * noise(i + 42))
    const a = tau * noise(i + 67) + .43 * t
    const k = radius * (.14 + t * (1.85 - t) * (.47 + noise(i) * .62))
    const x = Math.cos(a) * k
    const y = Math.sin(a) * k + t * t * 27
    const size = Math.sin(Math.PI * t) * (2 + 8 * noise(i + 9))
    if (petals && i % 3 === 0) petal(c, x, y, size * 1.68, a + t * 5, green)
    else if (i % 4 === 1) glint(c, x, y, size, green ? jade : gold)
    else if (size > .1) {
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x - Math.cos(a) * size, y - Math.sin(a) * size)
      stroke(c, i % 2 ? gold : green ? teal : red, size * .18)
    }
  }
}

// The trailing edge follows the same curve as the leading edge in reverse, with an offset along its normal.
export function ribbon(c: Pen, point: (t: number) => [number, number], width: number, green = false) {
  const left: [number, number][] = []
  const right: [number, number][] = []
  const steps = 42
  let last = point(0)
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const [x, y] = point(t)
    const next = point(Math.min(1, t + .02))
    const a = Math.atan2(next[1] - last[1], next[0] - last[0])
    const k = width * Math.sin(Math.PI * t) * (.2 + .58 * t)
    const dx = Math.sin(a) * k
    const dy = Math.cos(a) * k
    left.push([x - dx, y + dy])
    right.push([x + dx, y - dy])
    last = [x, y]
  }
  const g = c.createLinearGradient(...left[0], ...left[steps])
  c.beginPath()
  c.moveTo(...left[0])
  for (const p of left) c.lineTo(...p)
  for (const p of right.reverse()) c.lineTo(...p)
  c.closePath()
  fill(c, green ? gradient(g, '#05476930', '#0e9487dd', '#74fff1e8', teal) :
    gradient(g, '#b60d3b21', '#b0093cf0', '#ff4254e6', '#ffd481'))
  stroke(c, '#d8974599', .44)
  c.beginPath()
  c.moveTo(...left[0])
  for (const p of left) c.lineTo(...p)
  stroke(c, '#fff2b7ce', .72)
}

export function sweep(c: Pen, r: number, head: number, span: number, width: number, green = false) {
  ribbon(c, t => {
    const a = head - span * (1 - t)
    const d = r * (.78 + .22 * t)
    return [Math.cos(a) * d, Math.sin(a) * d]
  }, width, green)
  ring(c, r * 1.018, green ? jade : gold, .68, head - span * .72, span * .71)
}
