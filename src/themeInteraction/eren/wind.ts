import { dot, ease, fill, stroke, trace, unit, type Pen } from '../arcs/ink'
import type { Point } from '../canvas'
import { flare, gold, haze, ice, noise, water, white } from './ink'
import { steam } from './impact'

const { sin, cos, PI } = Math

export function pathTrail(c: Pen, points: Point[], now: number) {
  const tip = points.at(-1)
  if (!tip) return
  const opacity = c.globalAlpha
  for (let i = 1; i < points.length; i++) {
    const p = points[i - 1]
    const q = points[i]
    const r = points[i + 1] ?? q
    const u = i / points.length
    const x = (p.x + q.x) / 2
    const y = (p.y + q.y) / 2
    c.globalAlpha = opacity * u ** 1.5
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(q.x, q.y, (q.x + r.x) / 2, (q.y + r.y) / 2)
    trace(c, '#59bffa39', 5 * u)
    trace(c, '#c7f5ff', 0.45 + u)
    const drift = (1 - u) * 8
    dot(c, x + drift * cos(x * 0.11 + now / 310), y + drift * sin(y * 0.05 + now / 225),
      0.42 + u * 0.62, i % 4 ? ice : gold)
  }
  c.globalAlpha = opacity
  flare(c, tip.x, tip.y, 5.4, ice)
}

// Both hems share a continuous normal field, including at the joins of short pointer samples.
export function scarf(c: Pen, points: readonly Point[], time: number, fade: number, scale: number) {
  if (points.length < 2) return
  let distance = 0
  const folds = points.map((p, i) => {
    const a = points[i - 1] ?? p
    const b = points[i + 1] ?? p
    distance += Math.hypot(p.x - a.x, p.y - a.y)
    const angle = Math.atan2(b.y - a.y, b.x - a.x)
    const wave = sin(distance * 0.055 - time * 2)
    const u = i / (points.length - 1)
    const flutter = (1 - u) * (3 + fade * 7) * wave
    const w = (4 + wave + 1.4 * sin(distance * 0.079 + time)) * scale * (0.34 + 0.76 * ease(u))
    return {
      x: p.x - sin(angle) * flutter, y: p.y + cos(angle) * flutter - fade ** 2 * 9,
      dx: -sin(angle) * w, dy: cos(angle) * w
    }
  })
  const hem = (side: number, reverse: boolean) => {
    for (let i = 0; i < folds.length; i++) {
      const p = folds[reverse ? folds.length - i - 1 : i]
      c.lineTo(p.x + side * p.dx, p.y + side * p.dy)
    }
  }
  c.beginPath()
  hem(-1, false)
  hem(1, true)
  c.closePath()
  const first = points[0]
  const last = points[points.length - 1]
  const silk = c.createLinearGradient(first.x, first.y, last.x, last.y)
  silk.addColorStop(0, '#82253155')
  silk.addColorStop(0.36, '#d64738db')
  silk.addColorStop(0.67, '#9c2227e0')
  silk.addColorStop(1, '#ec523bff')
  c.fillStyle = silk
  c.fill()
  c.beginPath()
  hem(-0.79, false)
  trace(c, '#ffb07da8', scale * 0.93)
  c.beginPath()
  hem(0.88, false)
  trace(c, '#581628a6', 1.1 * scale)
}

function feather(c: Pen, fold: number) {
  c.save()
  c.scale(1, fold)
  const vane = new Path2D('M-14 8Q-19 1 -9 -5L-11 -2Q-4 -12 20 -13Q15 -7 10 -5L14 -6L5 1 0 2 2 3Q-10 8 -14 8Z')
  const silk = c.createLinearGradient(-7, -8, 3, 6)
  silk.addColorStop(0, '#769aab')
  silk.addColorStop(0.56, '#ecf7f1')
  silk.addColorStop(1, '#8db3c4')
  c.fillStyle = silk
  c.fill(vane)
  c.save()
  c.clip(vane)
  for (let i = 0; i < 23; i++) {
    const x = i * 1.46 - 15
    const y = 0.012 * (x - 11) ** 2 - 0.36 * x - 5
    c.beginPath()
    c.moveTo(x + 2.8, y - 8)
    c.quadraticCurveTo(x, y - 4, x, y)
    c.quadraticCurveTo(x + 3, y + 1, x + 9, y)
    trace(c, i % 4 ? '#fffbe898' : '#58768e8c', 0.22)
  }
  c.restore()
  stroke(c, white, 0.47, 'M-21 16Q-10 1 19 -12.5')
  c.restore()
}

export function tide(c: Pen, t: number) {
  const touch = unit((t - 0.58) / 0.42)
  const opacity = c.globalAlpha
  const x = 9 * sin(8 * t) - 2 + touch * 8
  const y = -28 + 37 * Math.min(1, t / 0.58) + 2 * sin(t * PI * 6)
  const tilt = 0.38 * cos(t * 8) + 0.17
  const fold = 0.79 + 0.2 * cos(t * 11)
  c.globalAlpha = opacity * 0.67
  water(c, t, 16, ice, ease(t * 2.7))
  c.save()
  c.beginPath()
  c.rect(-48, 16, 96, 25)
  c.clip()
  c.translate(x + sin(t * 13), 16 + (16 - y) * 0.46)
  c.scale(1, -0.46)
  c.rotate(tilt)
  c.globalAlpha *= 0.36
  feather(c, fold)
  c.restore()
  for (let i = 0; i < 3; i++) {
    const u = unit(touch * 1.5 - i * 0.26)
    if (u <= 0 || u >= 1) continue
    c.globalAlpha = opacity * (1 - u)
    c.beginPath()
    c.ellipse(-13, 18, 36 * ease(u), 7 * ease(u), 0, 0.08, PI * 0.89)
    trace(c, ice, 0.49)
  }
  c.globalAlpha = opacity
  c.translate(x, y)
  c.rotate(tilt)
  feather(c, fold)
}

export function anchors(c: Pen, t: number) {
  const opacity = c.globalAlpha
  c.save()
  c.translate(0, 10)
  steam(c, t * 1.4, 15, 19, 21, '#cee1e88d')
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    c.rotate(side > 0 ? -0.65 : -0.45)
    const u = unit(t * 1.11 - (side > 0 ? 0.08 : 0))
    const contact = unit((u - 0.27) * 4.6)
    const reel = unit((u - 0.64) / 0.36)
    const length = 48 * ease(u / 0.27) * (1 - reel ** 2)
    const sag = sin(reel * PI) * 14 + 11 * (1 - contact) + sin(u * 38) * (1 - u) * 2
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(length * 0.65, sag, length, 0)
    trace(c, '#172e37', 1.22)
    trace(c, '#bfdae2', 0.44)
    c.translate(length, 0)
    c.rotate(-Math.atan2(sag * 0.39, length + 1))
    fill(c, '#728d9c', 'M-13 -0.85L-7 -1 -2 -2 1 0 -2 2 -7 1 -13 0.85Z')
    fill(c, '#e9f5f6', 'M-11 -0.85L-3 -1.7 1 0 -11 0Z')
    for (const face of [-1, 1]) {
      c.save()
      c.scale(1, face)
      c.rotate(-(contact - reel) * 0.68)
      fill(c, '#b5c2c4', 'M0 0L-6 3 -4 0Z')
      stroke(c, white, 0.34, 'M0 0L-6 3')
      c.restore()
    }
    c.globalAlpha = opacity * sin(PI * contact)
    flare(c, 0, 0, 6)
    for (let i = 0; i < 13; i++) {
      const a = 1.26 + noise(i) * 3.62
      const r = contact * (6 + noise(i + 8) * 14)
      c.beginPath()
      c.moveTo(r * cos(a), r * sin(a))
      c.lineTo(0.68 * r * cos(a), 0.68 * r * sin(a))
      trace(c, i % 3 ? gold : white, 0.31)
    }
    c.restore()
  }
  haze(c, 0, 0, 9, 5, '#c7edff98')
  c.restore()
}
