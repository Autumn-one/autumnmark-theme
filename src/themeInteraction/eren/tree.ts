import { dot, ease, trace, unit, wash, type Pen } from '../arcs/ink'
import type { Point } from '../canvas'
import { flare, gold, haze, ice, noise, water, white } from './ink'

const { sin, cos, PI } = Math
const ground = 24

interface Branch {
  points: Point[]
  width: number
  start: number
  end: number
  complete?: Path2D
}

// Keep every fork attached to the same sample of its parent throughout the light pulse.
function growTree(reverse: boolean) {
  const limbs: Branch[] = []
  function limb(from: Point, start: number, width: number, x1: number, y1: number,
    x2: number, y2: number, x3: number, y3: number) {
    const length = Math.hypot(x3 - from.x, y3 - from.y)
    const n = Math.ceil(length * 0.84) + 5
    const seed = limbs.length * 7
    const points = [from]
    for (let i = 1; i <= n; i++) {
      const t = i / n
      const s = 1 - t
      const wobble = sin(PI * t) * Math.min(2.15, length * 0.09)
      points.push({
        x: s ** 3 * from.x + 3 * s * s * t * x1 + 3 * s * t * t * x2 + t ** 3 * x3 +
          wobble * (sin(t * 12 + seed) * 0.6 + 0.34 * sin(t * 22 + seed) + 0.3 * noise(i + seed)),
        y: s ** 3 * from.y + 3 * s * s * t * y1 + 3 * s * t * t * y2 + t ** 3 * y3 +
          wobble * sin(t * 19 + seed) * 0.38
      })
    }
    const branch = { points, start, width, end: start + length / 92 }
    limbs.push(branch)
    return branch
  }

  const trunk = reverse
    ? limb({ x: 0, y: ground }, 0, 2.9, -6, 1, 11, -11, -6, -44)
    : limb({ x: 0, y: ground }, 0, 2.55, 3, 3, -6, -27, 4, -45)
  function fork(parent: Branch, at: number) {
    const index = Math.round((parent.points.length - 1) * at)
    return { p: parent.points[index], start: parent.start + (parent.end - parent.start) * at }
  }
  const crown = reverse ? [
    [0.16, 1.12, -4, 4, -32, 12, -48, -8],
    [0.22, 1.36, 5, 0, 30, 8, 47, -16],
    [0.26, 1.1, -2, -10, -22, -1, -28, -32],
    [0.32, 1.2, 5, -12, 39, -4, 40, -26],
    [0.37, 1.3, -7, -15, -4, -24, -19, -40],
    [0.35, 0.88, -9, -13, -29, -5, -40, -28],
    [0.44, 1.15, 19, -17, 9, -28, 27, -37],
    [0.52, 0.77, 11, -20, 26, -14, 34, -34],
    [0.62, 0.7, 3, -31, 14, -33, 10, -45]
  ] : [
    [0.28, 1.16, -4, -16, -27, -2, -51, -19],
    [0.31, 1.48, 9, -18, 29, -2, 50, -24],
    [0.36, 1.08, -7, -20, -36, -12, -43, -32],
    [0.42, 1.31, -5, -28, -20, -15, -27, -41],
    [0.45, 1.1, 7, -33, 34, -15, 42, -34],
    [0.48, 0.85, 9, -20, 26, -27, 29, -40],
    [0.51, 0.89, -13, -24, -28, -29, -35, -35],
    [0.55, 0.8, -1, -28, 13, -35, 18, -44],
    [0.63, 0.72, -12, -35, -10, -37, -14, -46]
  ]
  for (const [at, width, x1, y1, x2, y2, x3, y3] of crown) {
    const { p, start } = fork(trunk, at)
    limb(p, start, width, x1, y1, x2, y2, x3, y3)
  }
  const main = limbs.length
  for (let i = 0; i < main; i++) {
    const branch = limbs[i]
    for (let j = 0; j < 6; j++) {
      const seed = i * 27 + j
      const { p, start } = fork(branch, 0.28 + j * 0.116 + 0.06 * noise(seed))
      const side = Math.sign(p.x) || 1
      const dx = side * (noise(seed + 13) * 18 - 5)
      const x = Math.max(-48, Math.min(48, p.x + dx))
      const y = Math.max(-47, p.y - 4 - 14 * noise(seed + 7))
      const twig = limb(p, start, 0.25 + 0.23 * noise(seed + 4),
        p.x + dx * 0.43, p.y - 2, x - dx * 0.45, y + 2, x, y)
      for (let k = 0; k < 3; k++) {
        const { p: q, start: birth } = fork(twig, 0.27 + k * 0.24)
        const offset = (noise(seed * 3 + k) - 0.5) * 14
        const tip = q.y - 1 - noise(seed * 4 + k) * 7
        limb(q, birth, 0.145, q.x, q.y - 1, q.x + offset, q.y - 2, q.x + offset, tip)
      }
    }
  }
  return limbs
}

const trees = new Map<boolean, Branch[]>()

function gather(c: Pen, t: number, path: readonly Point[], color: string) {
  if (t > 0.3) return
  const opacity = c.globalAlpha
  for (let i = 0; i < path.length; i++) {
    const { x, y } = path[i]
    const u = unit(t * 5.2 - 0.42 * i / path.length)
    const bend = sin(PI * u)
    c.globalAlpha = opacity * (1 - u)
    const px = x * (1 - u) + y * bend * 0.24
    const py = y + (ground - y) * u * u - x * bend * 0.24
    if (i % 3 === 0) wash(c, px, py, 2.4, color + '7e')
    dot(c, px, py, 0.13 + 0.26 * noise(i), color)
  }
  c.globalAlpha = opacity
}

function illuminate(c: Pen, branch: Branch, start: number, end: number, color: string, pulse: number) {
  const { points, width } = branch
  const n = points.length - 1
  const first = n * unit((start - branch.start) / (branch.end - branch.start))
  const last = n * unit((end - branch.start) / (branch.end - branch.start))
  if (last <= first) return
  const interpolate = (position: number) => {
    const index = Math.min(Math.floor(position), n - 1)
    const p = points[index]
    const q = points[index + 1]
    const u = position - index
    return { x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u }
  }
  const whole = first === 0 && last === n
  let segment = whole ? branch.complete : undefined
  if (!segment) {
    const a = interpolate(first)
    const b = interpolate(last)
    segment = new Path2D()
    segment.moveTo(a.x, a.y)
    for (let i = Math.floor(first) + 1; i < last; i++) segment.lineTo(points[i].x, points[i].y)
    segment.lineTo(b.x, b.y)
    if (width > 0.6) {
      // Widen the light at the forks without rounding off the tips of the boughs.
      for (const side of [-1, 1]) {
        segment.moveTo(a.x, a.y)
        for (let i = Math.ceil(first); i < last; i++) {
          const p = points[i]
          const spread = width * (1 - i / n) * (0.93 + 0.27 * sin(i * 0.56 + side))
          segment.lineTo(p.x + side * spread, p.y + spread * cos(i * 0.33))
        }
        segment.lineTo(b.x, b.y)
      }
    }
    if (whole) branch.complete = segment
  }
  if (width > 0.6) {
    c.strokeStyle = color + '10'
    c.lineWidth = 1.44
    c.stroke(segment)
    c.strokeStyle = color + '09'
    c.lineWidth = 3.3
    c.stroke(segment)
    for (let i = Math.ceil(first); i < last; i += 2) {
      const p = points[i]
      wash(c, p.x, p.y, 1 + 4.4 * width * (1 - i / n), color + '09')
    }
  }
  c.strokeStyle = color + '63'
  c.lineWidth = Math.min(0.67, width * 1.25)
  c.stroke(segment)
  c.strokeStyle = width > 0.6 ? '#fffde7' : color
  c.lineWidth = Math.min(0.23, width * 0.66)
  c.stroke(segment)
  if (pulse >= branch.start && pulse < branch.end && width > 0.18) {
    const p = interpolate(n * (pulse - branch.start) / (branch.end - branch.start))
    wash(c, p.x, p.y, 1.1 + width * 0.84, color + 'b6')
    dot(c, p.x, p.y, 0.12 + width * 0.12, white)
  }
}

export function coordinate(c: Pen, t: number, reverse = false, path?: readonly Point[]) {
  let branches = trees.get(reverse)
  if (!branches) {
    branches = growTree(reverse)
    trees.set(reverse, branches)
  }
  const color = reverse ? gold : ice
  const light = reverse ? '#ff8048' : '#408fee'
  const pulse = reverse ? 1.22 - t * 2.15 : (t - 0.06) * 1.92
  const start = reverse ? pulse - 0.22 : 0
  const end = reverse ? 1.4 : pulse + 0.035
  const open = ease(t * 3.6)
  const late = unit((t - 0.61) / 0.39)
  const opacity = c.globalAlpha
  if (path) gather(c, t, path, color)
  c.globalAlpha = opacity * open * (1 - late ** 2)
  haze(c, 0, -7, 55, 57, reverse ? '#67383594' : '#0a3468ad')
  haze(c, 0, 12, 50, 19, light + '55')
  haze(c, 0, ground, 54, 2.1, color + '96')
  water(c, t * 2.4, ground + 1, color, open)
  if (!reverse) {
    const mist = c.createLinearGradient(-54, 0, 54, 0)
    mist.addColorStop(0, '#82bbff00')
    mist.addColorStop(0.35, '#a2d8ff83')
    mist.addColorStop(0.74, '#82bbff63')
    mist.addColorStop(1, '#82bbff00')
    c.save()
    c.strokeStyle = mist
    c.globalAlpha *= 0.38
    for (let i = 0; i < 25; i++) {
      const y = ground + (noise(i) - 0.19) * 11
      const drift = 5 * sin(i * 0.3 + t * 4)
      c.beginPath()
      c.moveTo(-55, y + drift)
      c.bezierCurveTo(-22, y - drift * 2, 6, y + drift, 21, y - 2)
      c.quadraticCurveTo(34, y - 6, 54, y - drift)
      c.lineWidth = i % 5 ? 0.42 : 0.21
      c.stroke()
    }
    c.restore()
  }
  c.save()
  c.globalCompositeOperation = 'lighter'
  const reach = reverse ? ease(t * 2 - 0.56) : ease(t * 4.8)
  c.globalAlpha *= reach
  for (let i = 0; i < 19; i++) {
    const x = (i % 2 ? -1 : 1) * reach * (9 + 37 * noise(i))
    const y = ground + (noise(i + 8) ** 2 * 16 + 0.8) * reach
    c.beginPath()
    c.moveTo(0, ground - 11)
    c.bezierCurveTo(x * 0.04, ground + 4, x * 0.55, ground - 5, x, y)
    trace(c, color + '46', 0.13 + 0.14 * noise(i + 3))
  }
  if (reverse && start > 0) {
    c.globalAlpha = opacity * open * 0.19
    for (const branch of branches.slice(0, 10)) illuminate(c, branch, 0, start, color, -1)
  }
  for (const branch of branches) {
    if (branch.start >= end || branch.end <= start) continue
    const falloff = unit((late - 0.82 + 0.68 * branch.end) * 2.85)
    c.globalAlpha = opacity * open * (1 - falloff) * (branch.width < 0.2 ? 0.68 : 0.9)
    illuminate(c, branch, start, end, color, pulse)
  }
  c.globalAlpha = opacity * reach * (1 - late)
  haze(c, 0, ground - 10, 4.4, 18, color + '64')
  flare(c, 0, ground, 7 + 8 * Math.exp(-(((t - (reverse ? 0.56 : 0.16)) * 11) ** 2)), color)
  c.restore()
  for (let i = 0; i < 230; i++) {
    const branch = branches[(i * 37) % branches.length]
    const p = branch.points[branch.points.length - 1]
    const u = unit((t - (reverse ? 0.08 : 0.16) - noise(i) * 0.34) * 1.45)
    const x = p.x + sin(i + 5 * u) * (2 + 6 * u) + (reverse ? -14 : 16) * u ** 2
    const y = p.y + (reverse ? 32 : -17) * u * noise(i + 21) + 6 * sin(i)
    c.globalAlpha = opacity * sin(PI * u) * (0.65 + 0.35 * sin(i + t * 18))
    if (i % 6 === 0) wash(c, x, y, 2, color + '84')
    if (reverse && i % 4 === 0) {
      c.beginPath()
      c.ellipse(x, y, 0.88, 0.34, i + u * 8, 0, PI * 2)
      c.fillStyle = gold
      c.fill()
    } else dot(c, x, y, 0.13 + noise(i + 9) ** 3 * 0.39, i % 3 ? color : white)
  }
  c.globalAlpha = opacity
}
