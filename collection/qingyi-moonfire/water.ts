import type { Pen, Point } from './api'
import { clamp, crescent, flash, glow, lotus, out, place, ring, ripples, seed, sparks, star, tau, tint } from './jade'
import { clock, flame } from './moonfire'
import { sword } from './spirit'

const petal = new Path2D('M0 0C-9 -5 -8 -24 0 -16C10 -22 11 -6 0 0Z')
export function blossom(c: Pen, x: number, y: number, scale: number, angle: number) {
  place(c, x, y, angle, scale)
  c.fillStyle = tint(c.createLinearGradient(0, 0, 0, -18), '#fffde7', '#fabbd6', '#e66d91')
  c.fill(petal)
  c.strokeStyle = '#fff4de'
  c.lineWidth = 1
  c.stroke(petal)
  c.restore()
}

export function spring(c: Pen, t: number) {
  for (let i = 0; i < 38; i++) {
    const spin = tau * (seed(i + 18) + t * .68)
    const r = 204 * seed(i + 7) * out(4 * t)
    blossom(c, r * Math.cos(spin), r * Math.sin(spin) + 74 * (t - .5), .45 + seed(i), spin + 5 * t)
  }
  glow(c, 0, 0, 121, '#ff9b77b0')
  for (let i = 0; i < 10; i++) {
    place(c, 0, 0, tau * (i / 10 - t * .2), (i % 2 ? 4 : 6) * out(3 * t))
    blossom(c, 0, 0, 1, 0)
    c.restore()
  }
  flash(c, 56, '#ffae35')
}

export function pool(c: Pen, t: number) {
  const height = 77 * out(t * 4)
  for (const d of [-1, 1]) {
    place(c, 0, d * height, 0, 1, -d)
    glow(c, 0, 0, 128, '#b895ff8f')
    crescent(c, 80, -1.14 + .4 * t, true)
    c.restore()
  }
  ripples(c, t, 213, '#7956af')
  lotus(c, 80, out(t * 2))
  sparks(c, t, 46, 211, '#8964cb')
}

export function restore(c: Pen, t: number) {
  clock(c, -.86 * tau * t, 156)
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8 - 2.5 * t
    place(c, 122 * Math.cos(a), 122 * Math.sin(a), a - Math.PI / 2, 1, 1 - .46 * t)
    c.fillStyle = tint(c.createLinearGradient(0, 0, 3, -124), '#007d78', '#54e5c4', '#fce4a5')
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(76, -41, -31, -92, 36, -129)
    c.bezierCurveTo(-58, -73, 9, -42, 0, 0)
    c.fill()
    c.restore()
  }
  lotus(c, 100 + 42 * t, out(t * 2))
  sparks(c, 1 - t, 72, 233, '#1ba590', .78)
  flash(c, 63, '#ffba4b')
}

export function unfurl(c: Pen, t: number) {
  const phase = out(t * 2)
  const r = 30 + 106 * phase
  glow(c, 0, 0, 217, '#83b6ec9a')
  for (const sign of [-1, 1]) {
    place(c, sign * (38 * phase), 0, 0, -sign, 1)
    crescent(c, r, -1.72 + 1.55 * phase)
    c.restore()
  }
  place(c, 0, 41 - 53 * phase)
  lotus(c, 138 * phase, phase)
  c.restore()
  place(c, 0, 46)
  ripples(c, t, 227)
  c.restore()
  sparks(c, t, 52, 216)
}

export function farewell(c: Pen, t: number) {
  const depth = 1 - t * t
  place(c, 0, 86 * (1 - depth), -.36 * t, depth)
  glow(c, 0, 0, 164, '#7e6ace76')
  crescent(c, 112, -1.3, true)
  for (let i = 0; i < 14; i++) {
    const a = i * tau / 14 - t * 1.8
    blossom(c, 174 * Math.cos(a), 174 * Math.sin(a), 1, a)
  }
  lotus(c, 107, 1 - t)
  c.restore()
  place(c, 0, 84)
  ripples(c, 1 - t, 207, '#8362c7')
  c.restore()
}

export function descend(c: Pen, t: number, angle: number) {
  place(c, 0, 0, angle)
  for (let i = 0; i < 3; i++) {
    const x = 65 * i - 65
    const y = ((t + i * .21) % 1 - .5) * 220
    place(c, x, y)
    crescent(c, 45, -Math.PI / 2, i === 1)
    c.restore()
  }
  ripples(c, t, 177)
  c.restore()
}

export function halo(c: Pen, t: number) {
  crescent(c, 121, t * 2.3 - 2.7)
  lotus(c, 119, out(t * 3))
  sparks(c, t, 23, 197)
}

export function crossing(c: Pen, t: number) {
  for (const d of [-1, 1]) {
    place(c, 0, 0, d * .84)
    sword(c, 1.25 * out(4 * t), Math.PI)
    sword(c, 1.25 * out(4 * t), 0)
    c.restore()
  }
  ring(c, 177 * out(t * 3), '#209aaa', 2)
  sparks(c, t, 44, 219)
  flash(c, 66)
}

export function bead(c: Pen, t: number) {
  const y = -100 * Math.sin(t * 2)
  place(c, 0, y + 64, Math.sin(5 * t) * .4)
  flame(c, 2.3 * t, 118)
  c.restore()
  ripples(c, t, 161)
}

export function mark(c: Pen, t: number) {
  place(c, 0, 0, -tau * (1 - out(t * 2)))
  clock(c, 0, 144)
  lotus(c, 132, out(t * 3))
  c.restore()
  flash(c, 35)
}

export function ribbon(c: Pen, points: Point[], strength: number, drag: boolean) {
  const last = points.at(-1)
  if (!last) return
  c.save()
  c.globalAlpha *= strength
  for (const side of [-1, 1]) {
    for (let i = 1; i < points.length; i++) {
      const u = i / points.length
      const prev = points[i - 1]
      const next = points[i]
      const delta = side * Math.sin(Math.PI * u * 3) * (drag ? 7 : 4)
      c.beginPath()
      c.moveTo(prev.x, prev.y + delta)
      c.lineTo(next.x, next.y + delta)
      c.lineWidth = u * (drag ? 4 : 2.2) + .25
      c.strokeStyle = side < 0 ? '#d6a540' : '#0b9dbb'
      c.stroke()
      if (i % 4 === 0) star(c, prev.x, prev.y + delta * 2, 2 + 5 * u, '#00d4e6')
    }
  }
  place(c, last.x, last.y)
  glow(c, 0, 0, 14, '#4fecf59a')
  if (drag) crescent(c, 10, -.85)
  else flame(c, strength, 14)
  c.restore()
  c.restore()
}

export function trailDemo(drag: boolean) {
  return (c: Pen, t: number) => {
    const points = Array.from({ length: 47 }, (_, i) => {
      const x = clamp(t * 1.8 - .8 + i / 58) * 400 - 200
      return { x, y: 56 * Math.sin(x / 57) }
    })
    ribbon(c, points, 1, drag)
  }
}
