export type Pen = CanvasRenderingContext2D

export const turn = Math.PI * 2
export const gold = '#ffd390'
export const ice = '#a5efff'
export const lilac = '#ca9aff'
export const pearl = '#fff9ef'
export const clamp = (value: number) => Math.min(1, Math.max(0, value))
export const out = (value: number) => 1 - (1 - clamp(value)) ** 3
export const wave = (value: number) => Math.sin(Math.PI * clamp(value))

// Repeatable particle positions keep the replay and live gestures in sync.
export function seed(index: number) {
  const v = Math.sin(index * 135.37 + 83.1) * 8126.19
  return v - Math.floor(v)
}

export function glow(c: Pen, x: number, y: number, radius: number, color: string, strength = 1) {
  if (radius <= 0 || strength <= 0) return
  const light = c.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, color)
  light.addColorStop(0.24, color + '75')
  light.addColorStop(1, color + '00')
  const alpha = c.globalAlpha
  c.globalAlpha *= clamp(strength)
  c.fillStyle = light
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  c.globalAlpha = alpha
}

const ray = new Path2D('M0 -1 C.045 -.13 .06 -.05 .72 0 C.06 .05 .045 .13 0 1 C-.045 .13 -.06 .05 -.72 0 C-.06 -.05 -.045 -.13 0 -1')

export function star(c: Pen, x: number, y: number, size: number, color: string, angle = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  c.fillStyle = color
  c.fill(ray)
  c.restore()
}

export function ring(c: Pen, radius: number, color: string, width = 1, from = 0, to = turn) {
  c.strokeStyle = color
  c.lineWidth = width
  c.beginPath()
  c.arc(0, 0, radius, from, to)
  c.stroke()
}

const scroll = new Path2D('M-22 0Q-12 -10 -5 0Q0 7 5 0Q12 -10 22 0Q12 11 2 3M-15 2Q-3 12 0 1Q7 -9 12 -2')
const sigils = [
  'M-4 -5L3 0L-3 6M4 -6V5M-5 5L-1 2',
  'M-5 -5L0 -1L5 -5M-4 3L0 0L4 3M0 -6V6',
  'M-5 0L0 -5L5 0L0 6ZM0 -7V7M-6 0H6',
  'M-4 -6V1L1 5L5 0L0 -3L-4 1M2 -7L0 -3'
].map(v => new Path2D(v))

export function halo(c: Pen, radius: number, angle: number, ink: string, engraved = false) {
  c.save()
  c.rotate(angle)
  c.scale(radius / 100, radius / 100)
  ring(c, 100, ink + '28', 5)
  ring(c, 100, ink, 0.85)
  ring(c, 96, ink + 'ac', 0.5)
  ring(c, 86, ink + '8c', 0.7)
  c.strokeStyle = ink
  c.lineWidth = 0.85
  for (let i = 0; i < 24; i++) {
    c.rotate(turn / 24)
    c.save()
    c.translate(0, -91)
    if (engraved) {
      c.scale(0.72, 0.69)
      c.stroke(sigils[i % 4])
    } else if (i % 2 === 0) {
      c.stroke(scroll)
    }
    c.restore()
    if (i % 3 === 0) {
      star(c, 0, -100, i % 6 ? 8 : 14, pearl)
      glow(c, 0, -100, 11, ink, 0.65)
    }
  }
  c.restore()
}

const faces = ['#6c42c0', '#de9bff', '#5938a8', '#b272ff', '#a3dfff', '#fff2cf', '#dbbafa', '#8856dc']

// Project two mirrored pyramids, drawing only the facets that face the viewer.
export function crystal(c: Pen, radius: number, angle: number) {
  c.save()
  c.scale(radius, radius)
  glow(c, 0, 0, 1.9, '#aa64ff', 0.75)
  c.lineWidth = 0.012
  c.strokeStyle = '#fff3edc9'
  for (let i = 0; i < 8; i++) {
    const a = i * turn / 8 + angle
    const b = a + turn / 8
    if (Math.cos(a + turn / 16) < 0) continue
    const x1 = Math.sin(a) * 0.69
    const x2 = Math.sin(b) * 0.69
    const y1 = Math.cos(a) * 0.17
    const y2 = Math.cos(b) * 0.17
    for (const side of [-1, 1]) {
      const enamel = c.createLinearGradient(0, side, 0, 0)
      enamel.addColorStop(0, pearl)
      enamel.addColorStop(0.22, faces[(i + 3) % 8])
      enamel.addColorStop(0.72, faces[(i + (side > 0 ? 4 : 0)) % 8])
      enamel.addColorStop(1, '#7341bb')
      c.fillStyle = enamel
      c.beginPath()
      c.moveTo(0, side)
      c.lineTo(x1, y1)
      c.lineTo(x2, y2)
      c.closePath()
      c.fill()
      c.stroke()
    }
  }
  glow(c, 0, 0, 0.58, '#fff3fe')
  if (radius > 25) {
    c.save()
    c.rotate(-0.56)
    c.scale(1, 0.58)
    for (let i = 0; i < 72; i++) {
      const d = 0.06 + 0.43 * seed(i)
      const theta = i * Math.PI + angle + d * 13 + seed(i + 7)
      star(c, d * Math.cos(theta), d * Math.sin(theta), 0.012 + seed(i + 1) * 0.039, i % 2 ? gold : pearl)
    }
    c.restore()
  }
  star(c, 0, 0, 0.52, pearl, angle * 0.45)
  star(c, 0, -1, 0.31, pearl)
  c.restore()
}

const wing = new Path2D('M0 0C.1 -.68 .58 -.72 1 -.93C.94 -.62 1.02 -.27 .72 -.16Q.46 -.05 0 0C.48 -.13 .88 -.04 .71 .17Q.52 .42 .61 .77Q.08 .56 0 0Z')
const veins = new Path2D('M0 0Q.35 -.05 .96 -.89M.3 -.19L.53 -.6M0 0Q.31 .12 .58 .66M.22 .17L.58 .18')

export function butterfly(c: Pen, x: number, y: number, size: number, phase: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  glow(c, 0, 0, 1.6, lilac, 0.55)
  const silk = c.createLinearGradient(0, -0.9, 0, 0.6)
  silk.addColorStop(0, '#fff4dd')
  silk.addColorStop(0.32, '#a2dcffed')
  silk.addColorStop(0.62, '#9462efaa')
  silk.addColorStop(1, '#ffd3ff')
  c.fillStyle = silk
  c.strokeStyle = '#fff6d4'
  c.lineWidth = 0.035
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side * (0.64 + 0.36 * Math.sin(phase)), 1)
    c.stroke(wing)
    c.fill(wing)
    c.stroke(veins)
    c.restore()
  }
  star(c, 0, 0, 0.5, gold)
  c.restore()
}

export function pendant(c: Pen, size: number, time: number) {
  c.save()
  c.scale(size, size)
  c.translate(0, -0.7)
  c.rotate(0.32 * Math.sin(time * 10) * Math.exp(-time * 3))
  c.lineWidth = 0.024
  c.strokeStyle = gold
  c.stroke(new Path2D('M0 0V.9M0 .5Q-.57 .34 -.56 .05Q-.3 .07 0 .41Q.3 .07 .56 .05Q.57 .34 0 .5M-.41 .95Q-.32 .61 0 .48Q.32 .61 .41 .95'))
  star(c, 0, 0, 0.23, pearl)
  glow(c, 0, 0.46, 0.4, gold)
  star(c, 0, 0.46, 0.35, pearl)
  c.translate(0, 1.21)
  c.scale(0.62, 1)
  crystal(c, 0.61, time * 2)
  c.restore()
}

export function sparks(c: Pen, time: number, spread: number, count: number, color: string, inward = false) {
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const t = clamp((time - 0.19 * seed(i)) / (0.5 + seed(i + 50) * 0.31))
    if (t === 0 || t === 1) continue
    const a = i * 2.4 + t * (inward ? 1.65 : 0.16)
    const d = (inward ? (1 - t * t) : out(t)) * spread * (0.34 + seed(i + 15) * 0.66)
    const x = d * Math.cos(a)
    const y = d * Math.sin(a)
    c.globalAlpha = alpha * wave(t)
    if (i % 4 === 0) star(c, x, y, 3 + 10 * seed(i), pearl, t * 1.4)
    else {
      c.strokeStyle = i % 2 ? color : pearl
      c.lineWidth = 0.8 + seed(i + 12) * 1.4
      c.beginPath()
      c.moveTo(x, y)
      const length = (inward ? t : 1 - t) * 0.15
      c.lineTo(x * (1 - length), y * (1 - length))
      c.stroke()
    }
  }
  c.restore()
}
