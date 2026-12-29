import type { Pen } from './api'

export const tau = 2 * Math.PI
export const ink = '#10273f'
export const blue = '#087da4'
export const ice = '#74e4ff'
export const pearl = '#f4ffff'
export const gold = '#e9ab42'
export const red = '#cb1235'
export const purple = '#544294'
export const clamp = (x: number) => Math.max(0, Math.min(1, x))
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
export const out = (x: number) => 1 - (1 - clamp(x)) ** 3
export const pulse = (x: number) => Math.sin(Math.PI * clamp(x))

// A gallery seek and a live gesture must place every particle at the same point.
export function noise(seed: number) {
  const x = Math.sin(seed * 163.38 + 98.12) * 35945.874
  return x - Math.floor(x)
}

export function tint(color: string, opacity: number) {
  return color + Math.round(255 * clamp(opacity)).toString(16).padStart(2, '0')
}

type Paint = string | CanvasGradient

function trace(c: Pen, points: number[]) {
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
}

export function line(c: Pen, color: Paint, width: number, ...points: number[]) {
  trace(c, points)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function shape(c: Pen, color: Paint, ...points: number[]) {
  trace(c, points)
  c.closePath()
  c.fillStyle = color
  c.fill()
}

export function disk(c: Pen, x: number, y: number, r: number, color: Paint) {
  if (r <= 0) return
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fill()
}

export function mist(c: Pen, x: number, y: number, r: number, color: string, opacity: number) {
  if (r <= 0) return
  const fog = c.createRadialGradient(x, y, 0, x, y, r)
  fog.addColorStop(0, tint(color, opacity))
  fog.addColorStop(.46, tint(color, opacity * .52))
  fog.addColorStop(1, color + '00')
  disk(c, x, y, r, fog)
}

export function glint(c: Pen, x: number, y: number, r: number, color = pearl) {
  shape(c, color, x - r, y, x - .13 * r, y - .14 * r, x, y - r * 1.6, x + .13 * r, y - .14 * r,
    x + r, y, x + .13 * r, y + .14 * r, x, y + r * 1.6, x - .13 * r, y + .14 * r)
}

export function ring(c: Pen, r: number, color: Paint, width = 1, ratio = 1, start = 0, span = tau) {
  if (r <= 0) return
  c.beginPath()
  c.ellipse(0, 0, r, r * ratio, 0, start, start + span)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function seal(c: Pen, r: number, angle: number, color: string) {
  c.save()
  c.rotate(angle)
  ring(c, r, color, 1.5)
  ring(c, r * .94, color)
  for (let i = 0; i < 12; i++) {
    c.rotate(tau / 12)
    const d = r * .88
    shape(c, color, d - 7, 0, d, -2, d + 3, 0, d, 2)
    line(c, color, 1, d - 1, 4, d + 2, 8, d - 5, 11, d - 4, 16)
    ring(c, r * .86, color, 2, 1, .16, .24)
    if (i % 3 === 0) {
      shape(c, color, r - 4, 0, r + 5, -4, r + 19, 0, r + 5, 4)
      line(c, color, 1.2, r, -10, r + 13, 0, r, 10)
    }
  }
  c.restore()
}

export function burst(c: Pen, progress: number, color: string, count = 54, max = 207) {
  for (let i = 0; i < count; i++) {
    const phase = clamp(progress * 1.35 - noise(i + 1) * .35)
    if (!phase || phase === 1) continue
    const a = i * 2.4
    const distance = (.35 + noise(i) * .65) * max
    const r = distance * out(phase)
    const l = distance * (.04 + noise(i + 8) * .32) * (1 - phase)
    const x = Math.cos(a)
    const y = Math.sin(a)
    const hue = i % 4 === 0 ? gold : color
    line(c, tint(hue, pulse(phase) * .88), .6 + noise(i + 3) * 1.6, x * (r - l), y * (r - l), x * r, y * r)
    if (i % 3 === 1) glint(c, x * r, y * r, (1 + noise(i + 3) * 5) * pulse(phase), hue)
  }
}

export function bolt(c: Pen, x: number, y: number, u: number, v: number, seed: number, color = red, width = 3) {
  const run = u - x
  const rise = v - y
  const points = [x, y]
  for (let i = 1; i <= 20; i++) {
    const t = i / 20
    const bend = pulse(t) * ((noise(i + seed) - .5) * .153 + Math.sin(t * 10 + seed) * .054)
    const px = x + run * t - rise * bend
    const py = y + rise * t + run * bend
    points.push(px, py)
    if (i % 5 === 2) {
      const h = bend > 0 ? 1 : -1
      line(c, color, width * .42, px, py, px - h * rise * .109, py + h * run * .109,
        px + .05 * run - h * rise * .083, py + .05 * rise + h * run * .083,
        px + .08 * run - h * rise * .18, py + .08 * rise + h * run * .18)
    }
  }
  line(c, tint(color, .18), width * 3.2, ...points)
  line(c, color, width, ...points)
  line(c, '#fff9dc', width * .34, ...points)
}

export function script(c: Pen, word: string, size: number, color = ink, edge = pearl) {
  c.save()
  c.rotate(-.1)
  c.font = size + 'px Qingshui, KaiTi, STKaiti, serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.lineJoin = 'round'
  c.lineWidth = size * .065
  c.fillStyle = color
  c.strokeStyle = edge
  Array.from(word).forEach((ch, i) => {
    const y = size * ((i - (word.length - 1) / 2) * .91 + .04)
    c.strokeText(ch, 0, y)
    c.fillText(ch, 0, y)
  })
  c.restore()
}

export function vortex(c: Pen, t: number, angle: number, storm: boolean) {
  c.save()
  c.rotate(angle)
  const mistColor = storm ? '#12365a' : '#157daa'
  for (let i = 0; i < 37; i++) {
    const seed = noise(i + 19)
    const r = 110 + seed * 90 + 11 * Math.sin(9 * t + i)
    const theta = i * 2.4 + seed * t * 2
    const x = r * Math.cos(theta)
    const y = r * Math.sin(theta)
    mist(c, x, y, seed * 49 + 37, mistColor, .33)
    ring(c, r, i % 2 ? '#f5fafda6' : '#19679688', .5 + 1.1 * noise(i), 1, theta, seed * 1.8)
  }
  for (let i = 0; i < 162; i++) {
    const phase = (noise(i) + t * (1.5 + noise(i + 45))) % 1
    const theta = i * 2.4 - phase * .54
    const r = 228 - phase * (30 + noise(i + 53) * 83)
    const x = r * Math.cos(theta)
    const y = r * Math.sin(theta)
    const glow = pulse(phase)
    const size = glow * (1 + noise(i + 17) * 3.3)
    const color = i % 4 === 0 ? gold : i % 2 ? pearl : mistColor
    if (i % 7 === 0) {
      glint(c, x, y, size * 1.75, color)
      mist(c, x, y, size * 2.7, color, .66)
    } else disk(c, x, y, size * .65, color)
  }
  c.restore()
}

export function flare(c: Pen, x: number, y: number, spread: number, shade: string) {
  if (spread < 1) return
  c.save()
  c.translate(x, y)
  c.scale(1, .077)
  mist(c, 0, 0, spread, shade, .95)
  mist(c, 0, 0, spread * .84, pearl, .84)
  c.scale(1, .2)
  mist(c, 0, 0, spread * 1.2, pearl, 1)
  c.restore()
}
