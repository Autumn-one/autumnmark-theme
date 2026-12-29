import { clamp, ease, noise, tau, type Pen } from './api'

export const ink = '#071820'
export const jade = '#007c68'
export const mint = '#43ffba'
export const ice = '#f4fffc'
export const amber = '#ffd991'
type Paint = string | CanvasGradient

export function at(c: Pen, x: number, y: number, angle: number, scale: number, paint: () => void) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(scale, scale)
  paint()
  c.restore()
}

export function path(c: Pen, shape: string | Path2D, fill: Paint, edge?: Paint, width = 1) {
  const p = typeof shape === 'string' ? new Path2D(shape) : shape
  c.fillStyle = fill
  c.fill(p)
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = width
    c.stroke(p)
  }
}

export function stroke(c: Pen, color: Paint, width: number) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function line(c: Pen, x: number, y: number, endX: number, endY: number, color: Paint, width: number) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(endX, endY)
  stroke(c, color, width)
}

export function ring(c: Pen, r: number, color: Paint, width: number, from = 0, arc = tau, flat = 1) {
  c.beginPath()
  c.ellipse(0, 0, r, r * flat, 0, from, from + arc, arc < 0)
  stroke(c, color, width)
}

export function disk(c: Pen, x: number, y: number, r: number, fill: Paint) {
  c.fillStyle = fill
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fill()
}

export function glow(c: Pen, x: number, y: number, r: number, color = mint) {
  if (r < .02) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(.36, color + '8c')
  g.addColorStop(1, color + '00')
  disk(c, x, y, r, g)
}

const ray = new Path2D('M-1 0 Q-.07-.032 0-.56 Q.04-.032 1 0 Q.065.04 0 .56 Q-.05.055-1 0')
const chip = new Path2D('M-1 0 L-.34-.34 1 0 .17 .2Z')
export function glint(c: Pen, x: number, y: number, size: number, color = ice, angle = 0) {
  at(c, x, y, angle, size, () => path(c, ray, color))
}

export function shard(c: Pen, x: number, y: number, size: number, a: number, color = ink) {
  at(c, x, y, a, size, () => path(c, chip, color))
}

export function burst(c: Pen, t: number, count: number, radius: number, inward = false, seed = 0) {
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const j = i + seed
    const u = clamp((t - noise(j + 17) * .25) / .75)
    if (!u || u >= 1) continue
    const a = j * 2.39996 + .2 * noise(j * 2)
    const p = inward ? 1 - u * u : ease(u)
    const d = radius * (.08 + .92 * p) * (.45 + .55 * noise(j + 42))
    c.globalAlpha = alpha * Math.sin(u * Math.PI) ** .55
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d + (inward ? 0 : u * u * 9)
    if (i % 6 === 1) glint(c, x, y, 1.2 + noise(j + 71) * 5, ice, a)
    else shard(c, x, y, 1 + (1 - u) * (4 + 17 * noise(j + 13)), a + u * (i % 2 ? .37 : -.5), [ink, jade, mint, ice][i % 4])
  }
  c.restore()
}

export function flare(c: Pen, t: number, r: number, dark = false) {
  const size = r * (.94 + .06 * Math.sin(t * 27))
  glow(c, 0, 0, size * 3.1, '#08cd8d')
  disk(c, 0, 0, size, dark ? ink : jade)
  ring(c, size * 1.09, mint, 1.8)
  if (!dark) {
    glow(c, 0, 0, size * 1.16)
    disk(c, 0, 0, size * .51, ice)
    glint(c, 0, 0, size * 3.6, '#ffffff', -.18 + t * .5)
  }
  for (let i = 0; i < 4; i++) {
    const a = i * tau / 4 + t * 4
    ring(c, size * (1.19 + .12 * i), i % 2 ? ink : ice, 1.3, a, .88)
  }
}

export function ripple(c: Pen, t: number, r: number, flat: number, color = jade) {
  if (t < 0 || t >= 1) return
  c.save()
  c.globalAlpha *= (1 - t) ** .7
  const size = r * (.1 + .9 * ease(t))
  ring(c, size, color, 2.7 * (1 - t) + .5, 0, tau, flat)
  ring(c, size + 2, ice, 1.1, 0, tau, flat)
  ring(c, size * .84, mint, 1.5, t * 8, 4.5, flat)
  c.restore()
}

export function bolt(c: Pen, x: number, y: number, tx: number, ty: number, width: number, seed: number) {
  const dx = tx - x
  const dy = ty - y
  const p = new Path2D()
  p.moveTo(x, y)
  for (let i = 1; i < 13; i++) {
    const d = (noise(i + seed) - .5) * .138
    const u = i / 13 + (noise(i + seed + 8) - .5) * .108
    const px = x + dx * u - dy * d
    const py = y + dy * u + dx * d
    p.lineTo(px, py)
    if (i === 4 || i === 8) {
      const k = i === 4 ? .12 : -.12
      p.lineTo(px + dx * .085 - dy * k, py + dy * .085 + dx * k)
      p.lineTo(px + dx * .155 - dy * k * .8, py + dy * .155 + dx * k * .8)
      p.moveTo(px, py)
    }
  }
  p.lineTo(tx, ty)
  for (const [factor, color] of [[6, '#00966740'], [2.8, '#00c688'], [1, ice]] as const) {
    c.strokeStyle = color
    c.lineWidth = width * factor
    c.stroke(p)
  }
}

export function rain(c: Pen, t: number, n: number, radius: number) {
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < n; i++) {
    const u = (noise(i + 1) + t * (1.04 + noise(i + 17))) % 1
    c.globalAlpha = alpha * Math.sin(u * Math.PI) * .8
    const x = radius * (noise(i + 3) * 2 - 1)
    const y = radius * (u - .5) * 1.6
    const len = 4 + noise(i + 40) * 24
    line(c, x, y, x - len * .08, y + len, i % 3 ? ink : mint, .46 + noise(i) * 1.3)
  }
  c.restore()
}
