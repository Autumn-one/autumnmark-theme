import type { Pen } from './api'

export const tau = Math.PI * 2
export const clamp = (n: number) => Math.max(0, Math.min(1, n))
export const out = (n: number) => 1 - (1 - clamp(n)) ** 3
export const noise = (i: number) => {
  const n = Math.sin(i * 71.187 + .742) * 9853.847
  return n - Math.floor(n)
}

export function fill(c: Pen, d: Path2D, color: string | CanvasGradient) {
  c.fillStyle = color
  c.fill(d)
}

export function stroke(c: Pen, d: Path2D, width: number, color: string) {
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke(d)
}

export function oval(x: number, y: number, rx: number, ry = rx) {
  const d = new Path2D()
  d.ellipse(x, y, rx, ry, 0, 0, tau)
  return d
}

export function light(c: Pen, x: number, y: number, r: number, color: string, hot = '#ffffff') {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, hot)
  g.addColorStop(.18, color + 'ce')
  g.addColorStop(.54, color + '58')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

const flash = new Path2D('M-100 0Q-5 -1 0 -35Q5 -1 100 0Q5 2 0 35Q-5 2 -100 0Z')
export function star(c: Pen, x: number, y: number, r: number, color = '#ffffff') {
  c.save()
  c.translate(x, y)
  c.scale(r / 100, r / 100)
  fill(c, flash, color)
  c.restore()
}

export function plasma(c: Pen, d: Path2D, w: number, color: string) {
  stroke(c, d, w * 6, color + '28')
  stroke(c, d, w * 2.8, color + '9b')
  stroke(c, d, w, '#f5ffff')
}

// Fixed branching per time slice keeps lightning readable even on high refresh rate displays.
export function bolt(c: Pen, x: number, y: number, dx: number, dy: number, seed: number, w = 1.8, color = '#0879ff') {
  const d = new Path2D()
  const n = Math.max(5, Math.min(30, Math.round(Math.hypot(dx, dy) / 11)))
  d.moveTo(x, y)
  for (let i = 1; i < n; i++) {
    const p = (i + noise(i + seed) * 1.24 - .62) / n
    const j = (noise(seed + i * 4) - .5) * 1.8 / n
    const u = x + dx * p - dy * j
    const v = y + dy * p + dx * j
    d.lineTo(u, v)
    if (i % 6 === 2 && n > 8) {
      const s = noise(i * 5 + seed) < .5 ? -.12 : .12
      d.lineTo(u + dx * .05 - dy * s, v + dy * .05 + dx * s)
      d.lineTo(u + dx * .11 - dy * s * .8, v + dy * .11 + dx * s * .8)
      d.lineTo(u + dx * .17 - dy * s * 1.55, v + dy * .17 + dx * s * 1.55)
      d.moveTo(u, v)
    }
  }
  d.lineTo(x + dx, y + dy)
  plasma(c, d, w, color)
}

export function burst(c: Pen, t: number, r: number, color: string, count = 36) {
  for (let i = 0; i < count; i++) {
    const p = clamp(t * 1.34 - noise(i * 3) * .33)
    if (p <= 0 || p >= 1) continue
    const s = r * (.25 + noise(i * 4) * .8)
    c.save()
    c.rotate(i * 2.4)
    c.translate(s * out(p), 0)
    c.scale(.2 + (1 - p) * s / 90, .28 + 1.2 * noise(i))
    c.globalAlpha *= Math.sin(Math.PI * p) ** .5
    const d = new Path2D('M-19 0L-4 -2L7 0L0 1Z')
    fill(c, d, i % 4 ? color : '#ffb346')
    stroke(c, d, .65, '#ffffffef')
    c.restore()
  }
}

const tomoe = new Path2D('M0-6C10-6 9 7-5 11Q0 7 0 6A6 6 0 0 1 0-6')
export function iris(c: Pen, type: 'sharingan' | 'mangekyo' | 'rinnegan', r: number, turn: number) {
  c.save()
  c.rotate(turn)
  c.scale(r / 50, r / 50)
  const purple = type === 'rinnegan'
  const dark = purple ? '#271346' : '#180f20'
  const g = c.createRadialGradient(0, 0, 5, 0, 0, 50)
  g.addColorStop(0, purple ? '#fff4ff' : '#ff8161')
  g.addColorStop(.66, purple ? '#b68aff' : '#e61f3b')
  g.addColorStop(1, purple ? '#60449e' : '#630822')
  fill(c, oval(0, 0, 50), g)
  stroke(c, oval(0, 0, 50), 2.7, dark)
  stroke(c, oval(0, 0, 52), 1, '#ffefd9')
  if (type === 'mangekyo') {
    for (let i = 0; i < 3; i++) {
      stroke(c, oval(0, 0, 46, 16), 6.5, dark)
      c.rotate(tau / 6)
    }
  } else {
    for (const orbit of purple ? [17, 29, 40] : [30]) {
      stroke(c, oval(0, 0, orbit), 1.35, dark)
      if (orbit === 40) break
      for (let j = 0; j < 3; j++) {
        c.rotate(tau / 3)
        c.save()
        c.translate(0, -orbit)
        c.scale(purple ? .55 : 1.17, purple ? .55 : 1.17)
        fill(c, tomoe, dark)
        c.restore()
      }
      c.rotate(tau / 6)
    }
  }
  fill(c, oval(0, 0, purple ? 6 : 10), dark)
  fill(c, oval(-6, -7, 2.5), '#fff')
  c.restore()
}

const maple = new Path2D('M0 7L-9 10L-6 6L-15 1L-7 2L-11-8L-3-3L0-16L3-3L11-9L7 2L15 1L6 7L10 10L1 7L2 14L1 14Z')
export function leaf(c: Pen, x: number, y: number, size: number, a: number, color: string) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(size / 15, size / 15)
  fill(c, maple, color)
  stroke(c, new Path2D('M0 8V-10M0 6L-8-4M0 6L8-4'), .65, '#ffdd9a')
  c.restore()
}
