import type { Pen } from './api'
import {
  arc,
  clamp,
  flare,
  gold,
  line,
  noise,
  out,
  pearl,
  phase,
  shard
} from '../../src/themeInteraction/xianni-yao-xixue/art'

export {
  arc,
  butterfly,
  clamp,
  flare,
  glow,
  gold,
  line,
  noise,
  out,
  pearl,
  phase,
  pill,
  shard,
  tablet,
  tau
} from '../../src/themeInteraction/xianni-yao-xixue/art'
export const ruby = '#b8173d'
export const coral = '#ff4251'
export const bronze = '#b57338'
export const blue = '#175caa'
export const azure = '#59ceff'

export function stroke(c: Pen, color: string | CanvasGradient, width = 1) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function wash(c: Pen, radius: number, color: string, alpha: number) {
  if (radius <= 0 || alpha <= 0) return
  const g = c.createRadialGradient(0, 0, 0, 0, 0, radius)
  g.addColorStop(0, color)
  g.addColorStop(0.48, color + 'a0')
  g.addColorStop(1, color + '00')
  c.save()
  c.globalAlpha *= clamp(alpha)
  c.fillStyle = g
  c.fillRect(-radius, -radius, radius * 2, radius * 2)
  c.restore()
}

export function glint(c: Pen, x: number, y: number, size: number, color = bronze) {
  if (size < 0.4) return
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  c.beginPath()
  c.moveTo(0, -1.3)
  c.quadraticCurveTo(0.08, -0.08, 1, 0)
  c.quadraticCurveTo(0.08, 0.08, 0, 1.3)
  c.quadraticCurveTo(-0.08, 0.08, -1, 0)
  c.quadraticCurveTo(-0.08, -0.08, 0, -1.3)
  c.fillStyle = color
  c.fill()
  c.restore()
}

export function metal(c: Pen, r: number) {
  const ink = c.createLinearGradient(-r, -r * 0.44, r, r * 0.44)
  for (const [i, color] of ['#a65b18', '#fff5c0', '#df903f', '#ffecae', '#bc672f', '#ffe7a2'].entries()) {
    ink.addColorStop(i / 5, color)
  }
  return ink
}

export function shock(c: Pen, time: number, r: number, aspect = 1, color = coral) {
  if (time <= 0 || time >= 1) return
  const radius = r * out(time)
  c.save()
  c.globalAlpha *= 1 - time
  c.scale(1, aspect)
  arc(c, radius * 0.92, color + '48', 13 * (1 - time))
  arc(c, radius * 0.93, color, 3)
  arc(c, radius * 0.95, pearl, 2)
  arc(c, radius, bronze, 1)
  c.restore()
}

export function shatter(c: Pen, t: number, r: number, count = 60, crystal = false) {
  if (t <= 0 || t >= 1) return
  c.save()
  c.globalAlpha *= 1 - t * t
  for (let i = 0; i < count; i++) {
    const p = phase(t, 0.1 * noise(i), 0.68 + noise(i + 17) * 0.32)
    if (p === 1) continue
    const range = r * (0.21 + 0.79 * noise(i + 39))
    const a = 2.4 * i + 0.12 * p
    const d = out(p) * range
    const x = Math.cos(a)
    const y = Math.sin(a)
    const drop = (crystal ? 0.52 : -0.19) * r * p * p
    if (crystal && i % 4 === 0) {
      shard(c, x * d, y * d + drop, range * 0.31 * (1 - p), a + p * i)
    } else {
      const end = d - range * 0.23 * (1 - p) ** 4
      line(c, x * d, y * d + drop, x * end, y * end + drop, i % 3 ? ruby : bronze, 1.2)
      glint(c, x * d, y * d + drop, (2 + 6 * noise(i)) * (1 - p), i % 3 ? gold : coral)
    }
  }
  c.restore()
}

// The head follows an Archimedean spiral. The trailing edge fans out as the two liquids meet.
export function stream(c: Pen, angle: number, radius: number, spread: number, span: number, cold = false) {
  const color = cold ? blue : ruby
  const light = cold ? azure : coral
  c.save()
  c.rotate(angle)
  const g = c.createLinearGradient(0, -radius, radius, radius)
  g.addColorStop(0, light + '60')
  g.addColorStop(0.45, color)
  g.addColorStop(0.68, light)
  g.addColorStop(1, color + '00')
  for (let k = 0; k < 6; k++) {
    c.beginPath()
    for (let i = 0; i <= 46; i++) {
      const u = i / 46
      const a = u * span
      const r = radius + u * spread + u * (k - 2.5) * (6 + 4 * Math.cos(u * 9 + angle))
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    if (k === 2) {
      for (let i = 46; i >= 0; i--) {
        const u = i / 46
        const a = u * span
        const r = radius + u * spread - u * (3 + 2 * Math.cos(u * 9 + angle)) + 13 * Math.sin(u * Math.PI)
        c.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      }
      c.fillStyle = g
      c.fill()
    } else {
      stroke(c, k === 3 ? pearl : k % 2 ? light + 'c9' : color + 'a8', k === 3 ? 2.2 : 1.1)
    }
  }
  flare(c, radius, 0, 38, cold ? azure : gold)
  c.restore()
}

const leaf = new Path2D('M0 6Q-30-12-24-62L0-105L23-56Q27-19 0 6Z')
const facets = [
  'M-24-62L0-105L-9-44L-18-28Z',
  'M0-105L7-38L23-56Z',
  'M0-105L7-38L-9-44Z',
  'M-9-44L7-38L0 6Z',
  'M-24-62L-9-44L0 6L-18-28Z'
].map((d) => new Path2D(d))

export function crystal(c: Pen, x: number, y: number, angle: number, length: number, width = 1) {
  if (length < 1) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale((length * width) / 100, length / 100)
  const g = c.createLinearGradient(-23, -32, 23, -73)
  g.addColorStop(0, '#67062dd8')
  g.addColorStop(0.42, '#d6163c')
  g.addColorStop(0.65, '#870d29')
  g.addColorStop(1, '#ff966c')
  c.fillStyle = g
  c.fill(leaf)
  c.lineWidth = 1
  c.strokeStyle = '#ffcd83'
  c.stroke(leaf)
  const colors = ['#ffbab0ad', '#a40c34d0', '#ff534ac9', '#f9464e80', '#82093599']
  facets.forEach((face, i) => {
    c.fillStyle = colors[i]
    c.fill(face)
    c.strokeStyle = '#ffa5689c'
    c.stroke(face)
  })
  line(c, -24, -62, 0, -105, pearl, 2.1)
  glint(c, -9, -44, 6, gold)
  c.restore()
}
