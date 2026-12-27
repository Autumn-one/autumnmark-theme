import { arc, basalt, clamp, disk, ease, gold, halo, iris, line, mint, paper, pearl, prism, pulse, seed, spark, tau, type Pen } from './ink'

const columns = 19
const bands = 10
const stoneColors = ['#171122', '#261c33', '#352444', '#4d345b', '#604568', '#855b80', '#b77791', '#efa576']

// Neighboring plates share vertices. Depth sorting keeps the seams on the back of the moon hidden.
const crust = Array.from({ length: bands + 1 }, (_, row) =>
  Array.from({ length: columns }, (_, col) => {
    const i = row * columns + col
    const pole = row === 0 || row === bands
    const latitude = ((row + (pole ? 0 : seed(i) * 0.56 - 0.28)) / bands - 0.5) * Math.PI
    const radius = pole ? 1 : 0.94 + seed(i + 135) * 0.11
    return {
      a: (col + row % 2 * 0.5 + seed(i + 47) * 0.6) * tau / columns,
      y: Math.sin(latitude) * radius,
      r: Math.cos(latitude) * radius
    }
  })
)

function moon(c: Pen, r: number, t: number, heat: number) {
  const grid = crust.map(row => row.map(v => ({
    x: Math.sin(v.a - t * 1.1) * v.r, y: v.y, z: Math.cos(v.a - t * 1.1) * v.r
  })))
  const pieces = []
  for (let row = 0; row < bands; row++) {
    for (let col = 0; col < columns; col++) {
      const next = (col + 1) % columns
      const points = [grid[row][col], grid[row][next], grid[row + 1][next], grid[row + 1][col]]
      const z = points.reduce((sum, v) => sum + v.z, 0) / 4
      if (z < -0.22) continue
      pieces.push({ points, z, i: row * columns + col })
    }
  }
  pieces.sort((a, b) => a.z - b.z)
  c.save()
  c.rotate(-0.38)
  disk(c, 0, 0, r * 0.98, '#ff99ff')
  c.lineJoin = 'round'
  for (const { points, z, i } of pieces) {
    const x = points.reduce((sum, v) => sum + v.x, 0) / 4
    const y = points.reduce((sum, v) => sum + v.y, 0) / 4
    const shade = Math.floor(1.9 + x * 1.4 - y * 3 - z * 2 + seed(i) * 2.2)
    const tint = stoneColors[Math.min(7, Math.max(0, shade))]
    const fissure = seed(i + 29)
    const gap = 1 - (0.02 + heat * 0.135) * fissure
    const pts = points.flatMap(v => [(x + (v.x - x) * gap) * r, (y + (v.y - y) * gap) * r])
    prism(c, tint, ...pts)
    prism(c, '#100a2070', ...pts.slice(2))
    line(c, pts[0], pts[1], pts[2], pts[3], shade > 4 ? '#ffcf9b' : '#c594db80', 1.15)
    if (fissure > 0.8) line(c, pts[0], pts[1], pts[6], pts[7], '#f57bff', 1 + heat * 1.6)
  }
  c.restore()
}

export function planetary(c: Pen, t: number, radius: number) {
  const lift = ease(t / 0.26)
  const gather = ease((t - 0.23) / 0.59)
  const seal = clamp((t - 0.83) / 0.17)
  const r = radius * (0.105 * lift + 0.71 * gather) * (1 - ease(seal))
  if (r < 0.5) return
  c.save()
  c.translate(0, radius * (0.51 - lift * 0.87))
  halo(c, 0, 0, radius * 3.55, '#120d26', 0.82 * pulse(t))
  halo(c, 0, 0, r + radius * 1.5, '#9d42fa', 0.73)
  for (let i = 0; i < 6; i++) {
    c.save()
    c.rotate(-0.44 + i * 0.083)
    const rr = radius * (0.72 + i * 0.265) * lift
    const a = tau * t * 1.42 + i * 2.37
    arc(c, rr, '#c7a0fa85', 0.7, a, 3.71, 0.49)
    arc(c, rr, '#fff5ffec', 1.6, a + 3.33, 0.38, 0.49)
    spark(c, rr * Math.cos(a + 3.71), rr * Math.sin(a + 3.71) * 0.49, 4.2, iris)
    c.restore()
  }
  const corona = c.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 1.4)
  corona.addColorStop(0, '#ff81fd')
  corona.addColorStop(0.42, '#ffcefb')
  corona.addColorStop(1, '#b832ed00')
  disk(c, 0, 0, r * 1.4, corona)
  disk(c, 0, 0, r, '#0c0716')
  if (gather > 0) moon(c, r * gather, t, (1 - gather) * 2.9 + seal * 2)
  arc(c, r, '#ffe2ad', 2.2, -1.6, 1.46)
  spark(c, r * 0.53, -r * 0.86, 12 + gather * 8, gold)
  for (let i = 0; i < 137; i++) {
    const p = clamp((t - seed(i + 23) * 0.57) / (0.26 + seed(i) * 0.16))
    if (p <= 0 || p >= 1) continue
    const a = i * 2.4 + p * p * 2.75
    const orbit = radius * (1 - p ** 1.8) * (1.67 + seed(i + 18) * 1.75) + r * 0.8
    const x = orbit * Math.cos(a)
    const y = orbit * Math.sin(a) * 0.78 + radius * 0.58 * (1 - p)
    const size = radius * (0.018 + 0.118 * seed(i + 129) ** 3) * pulse(p) ** 0.47
    c.save()
    c.globalAlpha *= pulse(p) ** 0.42
    c.strokeStyle = i % 3 ? '#e9c8ff8c' : '#ffce99ba'
    c.lineWidth = i % 4 ? 0.95 : 1.7
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(x * 1.17 + y * 0.16, y * 1.17 - x * 0.14, x * 1.3 + y * 0.32, y * 1.35 - x * 0.4)
    c.stroke()
    basalt(c, x, y, size, i + p * 4, i)
    c.restore()
  }
  if (seal > 0) {
    halo(c, 0, 0, radius * 2.7, '#ffeaff', pulse(seal) * 0.68)
    arc(c, radius * ease(seal) * 2.4, '#ffdfed', 2.7, 0, tau, 0.21)
    spark(c, 0, 0, radius * 0.56 * pulse(seal), iris)
  }
  c.restore()
}

export function lotus(c: Pen, size: number, turn: number) {
  c.save()
  c.rotate(turn)
  for (let layer = 0; layer < 3; layer++) {
    const l = size * (1 - layer * 0.26)
    const w = l * 0.35
    c.rotate(0.47)
    for (let i = 0; i < 6; i++) {
      c.rotate(tau / 6)
      prism(c, '#407f86', 0, 0, -w, -l * 0.57, 0, -l, w, -l * 0.57)
      prism(c, layer === 1 ? '#b6eadb' : '#fdfce6', 0, -l, w, -l * 0.57, 0, -l * 0.1)
      prism(c, '#9bd0c9', 0, -l, -w, -l * 0.57, 0, -l * 0.32)
      prism(c, '#eff6ec', 0, -l, -w, -l * 0.57, -w * 0.42, -l * 0.51)
      line(c, 0, -l, 0, -l * 0.16, '#fffef5', 1)
    }
  }
  spark(c, 0, 0, size * 0.27, gold)
  c.restore()
}

export function rebirth(c: Pen, t: number, radius: number) {
  const bloom = ease((t - 0.12) / 0.46) * (1 - ease((t - 0.74) / 0.26))
  const open = ease(t / 0.52)
  halo(c, 0, 0, radius * 3.1, '#093638', 0.82 * pulse(t))
  halo(c, 0, 0, radius * 1.75, '#27ffa7', 0.78 * pulse(t))
  for (let i = 0; i < 16; i++) {
    const x = (seed(i) - 0.5) * radius * 3
    const y = (0.8 - t + seed(i + 92) * 0.64) * radius
    const h = radius * (1.2 + seed(i + 44) * 2)
    const light = c.createLinearGradient(x, y, x, y - h)
    light.addColorStop(0, '#94ffee00')
    light.addColorStop(0.42, i % 5 ? '#a3ffe629' : '#fff0aa52')
    light.addColorStop(1, '#a9ffdc00')
    c.fillStyle = light
    c.fillRect(x, y - h, radius * seed(i + 31) * 0.19, h)
  }
  c.save()
  c.translate(0, radius * 0.37)
  for (let i = 0; i < 5; i++) {
    const p = (t * 1.65 + i * 0.2) % 1
    const size = radius * open * (0.2 + p * 1.98)
    c.save()
    c.globalAlpha *= pulse(p)
    arc(c, size, mint, 1.4, 0, tau, 0.31)
    arc(c, size + 5, pearl, 1.9, -t * tau + i * 3.1, 1.62, 0.31)
    c.restore()
  }
  c.restore()
  for (let i = 0; i < 48; i++) {
    const p = clamp((t - seed(i) * 0.53) / (0.4 + seed(i + 66) * 0.24))
    if (p <= 0 || p >= 1) continue
    const angle = i * 2.4
    const spread = (0.65 + seed(i + 6) * 2.15) * radius
    const ink = i % 4 ? mint : gold
    let x = 0
    let y = 0
    c.save()
    c.globalAlpha *= pulse(p) ** 0.48
    for (let j = 0; j <= 15; j++) {
      const q = Math.max(0, p - 0.014 * (15 - j))
      const a = angle - q * 2.1 - ease(q) * 0.92
      const dx = Math.cos(a) * spread * q
      const dy = Math.sin(a) * spread * q * 0.7 - radius * (q * q * 1.48 - 0.19)
      if (j) line(c, x, y, dx, dy, j < 8 ? ink + '67' : ink, 0.4 + j * 0.16)
      x = dx
      y = dy
    }
    const s = 2.6 + seed(i + 51) * 4.6
    halo(c, x, y, s * 3.8, ink, 0.82)
    disk(c, x, y, s * 0.67, pearl)
    if (i % 4 === 0) spark(c, x, y, s * 1.6, gold)
    c.restore()
  }
  for (let i = 0; i < 21; i++) {
    const p = clamp((t - seed(i) * 0.68) / 0.48)
    const a = i * 2.4 - 2.8 * p
    const d = radius * (0.25 + 1.8 * p)
    paper(c, Math.cos(a) * d, Math.sin(a) * d * 0.65 - radius * p, pulse(p) * 12, a - p * 2.7)
  }
  c.save()
  c.translate(0, -radius * open * 0.24)
  halo(c, 0, 0, radius * bloom, pearl, 0.97)
  lotus(c, radius * bloom * 0.68, -t * 1.32)
  c.restore()
}
