import { dot, ease, fill, trace, unit, wash, type Pen } from '../arcs/ink'

export const gold = '#ffc575'
export const fire = '#ff762f'
export const ice = '#87deff'
export const white = '#fff6da'
const { sin, cos, PI } = Math

// Particle identity must stay fixed as its age changes, including across dropped frames.
export function noise(index: number) {
  const n = sin(17.81 + index * 73.298) * 19431.77
  return n - Math.floor(n)
}

export function haze(c: Pen, x: number, y: number, w: number, h: number, color: string) {
  if (w <= 0 || h <= 0) return
  c.save()
  c.translate(x, y)
  c.scale(w, h)
  wash(c, 0, 0, 1, color)
  c.restore()
}

export function flare(c: Pen, x: number, y: number, r: number, color = gold) {
  wash(c, x, y, r, color + '8d')
  haze(c, x, y, r * 1.9, r * 0.084, color + 'b8')
  wash(c, x, y, r * 0.32, white)
  dot(c, x, y, r * 0.085, '#ffffff')
}

export function sparks(c: Pen, t: number, count: number, radius: number, color = gold) {
  const opacity = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const u = unit((t - 0.12 * noise(i + 41)) * (1 + 0.75 * noise(i + 7)))
    if (u === 0 || u === 1) continue
    const angle = 2 * PI * noise(i)
    const speed = radius * (0.23 + 0.72 * noise(i + 14))
    const dx = cos(angle) * speed
    const dy = (sin(angle) - 0.38) * speed * 0.72
    const x = dx * ease(u) + radius * 0.12 * u * u
    const y = dy * ease(u) + radius * 0.34 * u * u
    const size = 0.12 + 0.33 * noise(i + 27)
    c.globalAlpha = opacity * Math.min(1, u * 18, (1 - u) * 2.2)
    if (i % 5 === 0) wash(c, x, y, size * 7, color + '73')
    const tail = 0.11 * (1 - u) ** 3
    c.beginPath()
    c.moveTo(x - tail * dx, y - tail * dy)
    c.lineTo(x, y)
    trace(c, i % 3 ? color : white, size * 1.5)
  }
  c.globalAlpha = opacity
}

export function bird(c: Pen, x: number, y: number, scale: number, phase: number, color = white) {
  c.save()
  c.translate(x, y)
  c.rotate(0.1 * sin(phase * 0.54))
  c.scale(scale, scale)
  const wing = (far: boolean) => {
    const beat = cos(phase + (far ? 0.6 : 0))
    const lift = 3 + beat * 8
    const tip = lift + sin(phase - 0.7) * 4
    c.save()
    if (far) {
      c.scale(-0.78, 0.89)
      c.globalAlpha *= 0.74
    }
    c.beginPath()
    c.moveTo(-1, 1)
    c.quadraticCurveTo(6, -lift - 1.7, 11, -lift)
    c.quadraticCurveTo(16, -lift + 0.4, 22, -tip)
    c.lineTo(17, -tip + 1.7)
    c.lineTo(19, -tip + 1.5)
    c.quadraticCurveTo(15, 3 - lift, 10, 2.8 - lift)
    c.quadraticCurveTo(7, 2.5 - lift, 1, 2)
    c.fillStyle = color
    c.fill()
    c.restore()
  }
  wing(true)
  fill(c, color, 'M-6 6L-2 1Q-1 -3 3 -2L6 -1L3 0Q2 3 -1 4L-1 6Z')
  wing(false)
  c.restore()
}

// Broken horizontal reflections get wider in the foreground.
export function water(c: Pen, time: number, y: number, color: string, reach = 1) {
  const opacity = c.globalAlpha
  haze(c, 0, y, 49 * reach, 3.5, color + '57')
  for (let i = 0; i < 92; i++) {
    const z = noise(i + 16) ** 1.8
    const drift = sin(time * 4 + i)
    const x = (noise(i) - 0.5) * (i % 3 ? 20 + z * 33 : 86) + drift * (z + 0.5)
    const py = y + z * 15 + 0.35 * sin(time * 3 + i * 8)
    const size = (0.36 + 3.7 * z) * (0.2 + noise(i + 3))
    c.globalAlpha = opacity * unit(reach * 1.5 - Math.abs(x) / 33) *
      (1 - z * 0.7) * (0.46 + 0.42 * cos(i * 0.62 + time * 6))
    c.fillStyle = i % 4 ? color : white
    c.fillRect(x - size, py, 2 * size, 0.19 + z * 0.29)
  }
  c.globalAlpha = opacity
}
