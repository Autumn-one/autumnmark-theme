import { clamp, noise, tau, type Pen } from './api'

export const ink = '#202b42'
export const blue = '#476384'
export const steel = '#a6c4dd'
export const wine = '#992447'
export const rose = '#f7668a'
export const gold = '#ffad43'
export const white = '#fffbed'
export const palette = [ink, '#68728a', '#343147', '#7894a8', '#ffab55', '#e96184', '#394961']
export type Paint = string | CanvasGradient

export function at(c: Pen, x: number, y: number, size: number, angle: number, paint: () => void) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  paint()
  c.restore()
}

export function line(c: Pen, color: Paint, width: number) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function fill(c: Pen, color: Paint) {
  c.fillStyle = color
  c.fill()
}

export function disc(c: Pen, x: number, y: number, r: number, color: Paint) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  fill(c, color)
}

export function halo(c: Pen, x: number, y: number, r: number, tint: string) {
  if (r <= .02) return
  const light = c.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, '#fffef1')
  light.addColorStop(.16, tint + 'd0')
  light.addColorStop(.45, tint + '58')
  light.addColorStop(1, tint + '00')
  c.fillStyle = light
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

export function flash(c: Pen, x: number, y: number, size: number, color = gold) {
  if (size < .1) return
  halo(c, x, y, size, color)
  c.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4
    const r = size * (i % 2 ? .095 : i % 4 ? 1 : 1.6)
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
  }
  fill(c, white)
  line(c, color + '98', .52)
}

export function shard(c: Pen, x: number, y: number, size: number, a: number, color: string) {
  const dx = Math.cos(a) * size
  const dy = Math.sin(a) * size
  c.beginPath()
  c.moveTo(x - dx, y - dy)
  c.lineTo(x - dy * .3, y + dx * .3)
  c.lineTo(x + dx, y + dy)
  c.lineTo(x + dx * .35 + dy * .41, y + dy * .35 - dx * .41)
  fill(c, color)
}

export function burst(c: Pen, t: number, reach: number, count: number, colors = palette) {
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const u = clamp((t - noise(i) * .28) * 1.45)
    if (u <= 0 || u >= 1) continue
    c.globalAlpha = alpha * (1 - u ** 2)
    const a = tau * noise(i + 7)
    const d = reach * (.2 + .8 * noise(i + 37)) * (1 - (1 - u) ** 3)
    const x = d * Math.cos(a)
    const y = d * Math.sin(a) + u * u * 15
    if (i % 15 === 5) flash(c, x, y, 7 * Math.sin(u * Math.PI))
    else shard(c, x, y, (.6 + 5 * noise(i + 17) ** 3) * (1.45 - u), a + u * u * 2, colors[i % colors.length])
  }
  c.globalAlpha = alpha
}

// A crescent needs two fine points even under a nonuniform perspective transform.
export function crescent(c: Pen, r: number, a: number, span: number, width: number, color: Paint) {
  c.beginPath()
  c.arc(0, 0, r, a, a + span)
  for (let i = 1; i < 26; i++) {
    const u = i / 25
    const theta = a + (1 - u) * span
    const d = r - width * Math.sin(Math.PI * u)
    c.lineTo(d * Math.cos(theta), d * Math.sin(theta))
  }
  fill(c, color)
}

export function steelArc(c: Pen, r: number, a: number, span: number, width: number) {
  crescent(c, r + 2, a - .21, span + .24, width + 3, ink)
  crescent(c, r, a, span, width, steel)
  crescent(c, r, a, span, width * .43, white)
  crescent(c, r + 5, a + .32, span * .85, 1.5, rose)
  flash(c, Math.cos(a + span * .76) * r, Math.sin(a + span * .76) * r, 8)
}

export function silk(c: Pen, t: number, size = 1) {
  c.save()
  c.scale(size, size)
  const wave = (u: number) => Math.sin(6.4 * u + t * 5) * 23 - (u - .5) * 42
  const ribbon = (offset: number, width: number, color: Paint) => {
    c.beginPath()
    for (let i = 0; i < 102; i++) {
      const u = (i < 51 ? i : 101 - i) / 50
      const thickness = (offset + (i < 51 ? width : 0)) * Math.sin(Math.PI * u) * (.68 + .32 * Math.cos(u * 11 + 6 * t))
      c.lineTo(240 * u - 120, wave(u) + thickness)
    }
    fill(c, color)
  }
  const fabric = c.createLinearGradient(-100, 0, 100, 0)
  for (const [i, tone] of [wine, '#ff91ad', '#ffe4dc', rose, wine, '#ffbaa7'].entries()) fabric.addColorStop(i / 5, tone)
  ribbon(-15, 32, fabric)
  ribbon(-10, 3, '#fff4d5')
  ribbon(8, 5, '#a3215380')
  ribbon(23, 2, gold)
  c.restore()
}

const silhouette = new Path2D('M-34-32Q-23-31-11-20Q0-23 11-20Q23-31 34-32L30-5Q30 13 0 33Q-30 13-30-5Z')
const inlay = new Path2D('M-28-24L-15-14-26-11ZM28-24L15-14 26-11ZM-25-4L-9 1-12 7ZM25-4L9 1 12 7ZM-17 12L0 24 17 12 0 28Z')
export function guard(c: Pen) {
  c.fillStyle = ink
  c.fill(silhouette)
  c.strokeStyle = '#d58848'
  c.lineWidth = 3
  c.stroke(silhouette)
  c.fillStyle = '#ffda8d'
  c.fill(inlay)
  c.fill(new Path2D('M-1-14H1L4 10H-4Z'))
}

export function seal(c: Pen) {
  c.save()
  c.rotate(Math.PI / 4)
  c.fillStyle = ink
  c.fillRect(-32, -32, 64, 64)
  c.strokeStyle = '#e2a054'
  c.lineWidth = 2
  c.strokeRect(-29, -29, 58, 58)
  c.strokeRect(-35, -35, 70, 70)
  c.restore()
  c.fillStyle = white
  c.fill(new Path2D('M-5-24L5-22 4-4 20-7 26 1 4 2 2 24-4 26-5 3-23 6-27-2-5-4Z'))
}
