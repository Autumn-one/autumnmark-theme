import type { Point } from '../canvas'

export type Pen = CanvasRenderingContext2D
export const turn = Math.PI * 2
export const clamp = (v: number) => Math.max(0, Math.min(v, 1))
export const out = (v: number) => 1 - (1 - clamp(v)) ** 3
export const polar = (a: number, r: number) => ({ x: Math.cos(a) * r, y: Math.sin(a) * r })
export const gold = '#ffd681'
export const violet = '#bd86ff'
export const jade = '#8fffd5'
export const ice = '#baeaff'

export function glow(c: Pen, x: number, y: number, radius: number, color: string, opacity: number) {
  if (radius < 1 || opacity <= 0) return
  const light = c.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, color)
  light.addColorStop(0.38, color + '6b')
  light.addColorStop(1, color + '00')
  const alpha = c.globalAlpha
  c.globalAlpha *= clamp(opacity)
  c.fillStyle = light
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  c.globalAlpha = alpha
}

export function line(c: Pen, color: string, width: number) {
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

export function arc(c: Pen, radius: number, color: string, width = 1, start = 0, span = turn) {
  c.beginPath()
  c.arc(0, 0, radius, start, start + span, span < 0)
  line(c, color, width)
}

export function shape(c: Pen, path: Path2D, fill: string | CanvasGradient, edge?: string, width = 1) {
  c.fillStyle = fill
  c.fill(path)
  if (edge) {
    c.lineWidth = width
    c.strokeStyle = edge
    c.stroke(path)
  }
}

const comma = new Path2D('M0 -6 C9 -6 11 4 3 12 Q6 6 3 5 C-7 8 -10 -5 0 -6Z')
const shard = new Path2D('M0 -6 Q6 -2 0 7 Q-6 -2 0 -6Z')

export function mark(c: Pen, size: number, color: string, rotation: number) {
  c.save()
  c.rotate(rotation)
  c.scale(size / 20, size / 20)
  for (let i = 0; i < 3; i++) {
    c.rotate(turn / 3)
    c.save()
    c.translate(0, -10)
    c.rotate(0.48)
    shape(c, comma, color)
    c.restore()
  }
  c.restore()
}

export function scales(c: Pen, amount: number, t: number, radius: number, color: string, lift = 0) {
  for (let i = 0; i < amount; i++) {
    const age = clamp(t * 1.32 - (i % 7) * 0.046)
    if (age === 0 || age === 1) continue
    const distance = radius * (0.16 + (i * 17 % 23) / 28) * out(age)
    const p = polar(i * 2.4 + age * 0.46, distance)
    c.save()
    c.translate(p.x, p.y - lift * age + 18 * age * age)
    c.rotate(i * 1.3 + t * 5)
    c.scale(Math.cos(i + age * 6), 0.35 + (i % 5) * 0.19)
    c.globalAlpha *= Math.sin(age * Math.PI)
    shape(c, shard, i % 3 ? color : '#fff9ee', '#ffffff99', 0.75)
    c.restore()
  }
}

export function seal(c: Pen, radius: number, rotation: number, color: string, spin = 1, portion = 1) {
  c.save()
  c.rotate(rotation)
  c.scale(radius / 100, radius / 100)
  const sweep = spin * turn * clamp(portion)
  arc(c, 100, color + '85', 0.65, 0, sweep)
  arc(c, 96, color, 2.2, 0, sweep)
  arc(c, 80, color, 0.9, 0, sweep)
  for (let i = 0; i < 48 * portion; i++) {
    c.save()
    c.rotate(spin * turn * i / 48)
    if (i % 6 === 0) {
      c.translate(87, 0)
      c.rotate(-1.2 * spin)
      c.scale(0.66, 0.66)
      shape(c, comma, color)
    } else {
      c.beginPath()
      c.moveTo(84, -3)
      c.lineTo(92, 0)
      c.lineTo(87, 1)
      c.lineTo(i % 2 ? 87 : 83, 4)
      line(c, color, 1.2)
    }
    c.restore()
  }
  for (let i = 0; i < 8 * portion; i++) {
    arc(c, 74, color + 'ad', i % 2 ? 1.8 : 0.7, spin * i * turn / 8, spin * 0.56)
  }
  c.restore()
}

const snout = new Path2D('M-14 -8 Q-4 -16 5 -10 L17 -6 Q23 -5 21 1 Q18 5 5 2 L-8 5 L-14 9 Q-19 1 -14 -8Z')
const jaw = new Path2D('M-15 1 Q-3 4 19 6 Q19 12 10 12 L-11 9Z')
const fang = new Path2D('M9 1 L15 2 Q15 8 10 11 Q12 6 9 1Z')
const slit = new Path2D('M-4 -7 Q0 -10 5 -6 Q2 0 -4 -7Z')

function head(c: Pen, p: Point, angle: number, radius: number, dark: boolean, bite: number) {
  c.save()
  c.translate(p.x, p.y)
  c.rotate(angle)
  const s = radius / 10
  c.scale(s, Math.cos(angle) < 0 ? -s : s)
  const rim = dark ? '#d093ff' : '#563c71'
  const skin = c.createLinearGradient(0, -12, 0, 7)
  skin.addColorStop(0, '#fffef6')
  skin.addColorStop(0.16, dark ? '#b491e4' : '#fffefb')
  skin.addColorStop(0.55, dark ? '#562782' : '#e8ddf8')
  skin.addColorStop(1, dark ? '#251139' : '#aa87c8')
  c.save()
  c.rotate(bite * 0.31)
  shape(c, jaw, dark ? '#894d9c' : '#e7c9df', rim, 1.2)
  c.restore()
  c.beginPath()
  c.moveTo(-11, 3)
  c.lineTo(17, -2)
  c.lineTo(15, 7 + bite * 4)
  c.closePath()
  c.fillStyle = '#570d39'
  c.fill()
  c.beginPath()
  c.moveTo(8, 4)
  c.quadraticCurveTo(20, 4, 28, 9 - bite * 5)
  c.lineTo(36, 13 - bite * 6)
  c.moveTo(28, 9 - bite * 5)
  c.lineTo(36, 7 - bite * 7)
  line(c, '#ff5776', 1.2)
  c.rotate(-0.25 * bite)
  shape(c, fang, '#fffde5', '#65416f', 0.55)
  shape(c, snout, skin, rim, 1.1)
  c.beginPath()
  c.moveTo(-13, -9)
  c.lineTo(-3, -11)
  c.lineTo(5, -8)
  c.moveTo(16, -4)
  c.lineTo(18, -3)
  line(c, rim, 1.2)
  shape(c, slit, '#ffbc32', '#210b2e', 1.2)
  c.fillStyle = '#290a20'
  c.fillRect(0, -8, 1.4, 4)
  glow(c, 2, -6, 6, gold, 0.45)
  c.restore()
}

// From tail to head. The two edges and the belly plates share the same local normals.
export function snake(c: Pen, points: Point[], radius: number, dark = false, bite = 0.4, shed = false) {
  if (points.length < 3 || radius <= 0.25) return
  const last = points.length - 1
  const sides = points.map((p, i) => {
    const a = points[Math.max(0, i - 1)]
    const b = points[Math.min(last, i + 1)]
    const w = radius * (0.08 + 0.92 * Math.sin(Math.min(1, i / last * 1.6) * 1.57))
    const scale = w / Math.max(0.01, Math.hypot(a.x - b.x, a.y - b.y))
    return { x: (a.y - b.y) * scale, y: (b.x - a.x) * scale }
  })
  function at(i: number, k: number) {
    c.lineTo(points[i].x + sides[i].x * k, points[i].y + sides[i].y * k)
  }
  function band(a: number, b: number, color: string) {
    c.beginPath()
    for (let i = 0; i <= last; i++) at(i, a)
    for (let i = last; i >= 0; i--) at(i, b)
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  band(-1.06, 1.06, shed ? '#d0c4ff20' : dark ? '#d3acff' : '#61427f')
  if (!shed) {
    band(-0.97, 0.96, dark ? '#381951' : '#b198cf')
    band(-0.95, 0.54, dark ? '#7f49a7' : '#e6d8f0')
    band(-0.8, -0.22, dark ? '#a36ad3' : '#fffaf2')
    band(0.56, 0.86, dark ? '#a472ba' : '#eed7eb')
  }
  band(-1, -0.88, '#fff7f5cb')
  c.beginPath()
  for (let i = 1; i < last; i += 2) {
    const p = points[i]
    c.moveTo(p.x - sides[i].x * 0.86, p.y - sides[i].y * 0.86)
    at(i + 1, -0.08)
    at(i, 0.52)
    at(i, 0.93)
  }
  line(c, shed ? '#f4e8ffce' : dark ? '#3a165b8f' : '#80609883', Math.min(1.3, radius * 0.09))
  if (shed) return
  const neck = points[last - 2]
  const tip = points[last]
  head(c, tip, Math.atan2(tip.y - neck.y, tip.x - neck.x), radius, dark, bite)
}

export function curve(length: number, point: (u: number) => Point, count = 40) {
  return Array.from({ length: count + 1 }, (_, i) => point(length * i / count))
}
