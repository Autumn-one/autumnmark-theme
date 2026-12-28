import {
  blossom, butterfly, clamp, flare, glow, gold, jade, jadeLeaf, leaf, limeLeaf, line, motes, open,
  pale, pearl, phase, pulse, rays, ring, seed, silk, star, stroke, tau, violet, type Pen
} from './botany'

export function dial(c: Pen, r: number, turn: number, color = jade) {
  if (r < 2) return
  c.save()
  c.rotate(turn)
  ring(c, r, color, r * 0.012)
  ring(c, r * 1.018, gold, r * 0.006)
  ring(c, r * 0.86, color, r * 0.007)
  for (let i = 0; i < 72; i++) {
    c.rotate(tau / 72)
    if (i % 9 === 0) {
      c.beginPath()
      c.moveTo(r * 0.81, 0)
      c.lineTo(r * 0.94, -r * 0.048)
      c.lineTo(r * 1.094, 0)
      c.lineTo(r * 0.94, r * 0.048)
      c.closePath()
      c.fillStyle = color
      c.fill()
      stroke(c, gold, r * 0.008)
      star(c, r * 0.947, 0, r * 0.044, pearl)
    } else {
      const start = i % 3 ? 0.954 : 0.89
      line(c, i % 3 ? gold : color, r * 0.008, start * r, 0, 0.99 * r, 0)
    }
  }
  c.restore()
}

export function twin(c: Pen, r: number, turn: number) {
  if (r < 1) return
  c.save()
  c.rotate(turn)
  for (const [shade, eye] of [[jade, pearl], [pearl, violet]]) {
    c.rotate(Math.PI)
    c.beginPath()
    c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2)
    c.arc(0, r / 2, r / 2, Math.PI / 2, -Math.PI / 2)
    c.arc(0, -r / 2, r / 2, Math.PI / 2, -Math.PI / 2, true)
    c.fillStyle = shade
    c.fill()
    c.beginPath()
    c.arc(0, r / 2, r * 0.13, 0, tau)
    c.fillStyle = eye
    c.fill()
    ring(c, r, gold, r * 0.04)
  }
  c.restore()
}

// The leading edge is sharp and bright. The trailing leaves bank independently around the arc.
export function scythe(c: Pen, r: number, turn: number, sweep: number, colors = jadeLeaf, count = 22) {
  if (r < 1) return
  c.save()
  c.rotate(turn)
  c.beginPath()
  c.arc(0, 0, r, -sweep, 0)
  for (let i = 0; i <= 32; i++) {
    const p = i / 32
    const d = r * (1 - 0.19 * pulse(p) ** 1.6)
    c.lineTo(d * Math.cos(-p * sweep), d * Math.sin(-p * sweep))
  }
  const tint = c.createLinearGradient(-r, -r, r, 0)
  tint.addColorStop(0, colors[0] + '48')
  tint.addColorStop(0.65, colors[1] + 'dc')
  tint.addColorStop(1, colors[2])
  c.fillStyle = tint
  c.fill()
  ring(c, r, gold, 1.8, -sweep, sweep)
  ring(c, r * 1.029, colors[0], 0.8, -sweep * 0.81, sweep * 0.87)
  for (let i = 0; i < count; i++) {
    const p = i / count
    const a = -p * sweep
    const d = r * (0.94 + 0.21 * (seed(i) - 0.45))
    const len = r * (0.15 + 0.16 * seed(i + 3)) * (1 - p * 0.66)
    leaf(c, d * Math.cos(a), d * Math.sin(a), len, a + 1.76 - 0.3 * p, i % 3 ? colors : limeLeaf, 0.48 + 0.5 * seed(i + 5))
  }
  flare(c, r, 0, r * 0.26, colors[2])
  c.restore()
}

function wind(c: Pen, r: number, turn: number, color: string) {
  if (r < 1) return
  c.save()
  c.rotate(turn)
  for (let i = 0; i < 5; i++) {
    c.rotate(tau / 5)
    const sweep = 1.42 + 0.35 * Math.sin(turn + i)
    const tint = c.createLinearGradient(0, -r, r, 0)
    tint.addColorStop(0, color + '00')
    tint.addColorStop(0.73, color + '92')
    tint.addColorStop(1, pearl)
    for (let j = 0; j < 3; j++) {
      c.beginPath()
      for (let k = 0; k <= 28; k++) {
        const u = k / 28
        const a = (u - 1) * sweep
        const d = r * (0.34 + (0.72 + 0.064 * j) * u ** 1.7 + 0.046 * Math.sin(i + turn * 1.7 + u * 7))
        const x = d * Math.cos(a)
        const y = d * Math.sin(a)
        c.lineTo(x, y)
      }
      stroke(c, tint, r * (j === 1 ? 0.009 : 0.0038))
    }
    const x = r * (1.124 + 0.046 * Math.sin(i + turn * 1.7 + 7))
    glow(c, x, 0, r * 0.19, color, 0.5)
    leaf(c, x, 0, r * 0.25, 1.09, i % 2 ? limeLeaf : jadeLeaf, 0.8)
    flare(c, x + r * 0.07, r * 0.07, r * 0.093, color)
  }
  c.restore()
}

export function volley(c: Pen, r: number, t: number, strength: number, rays = 22) {
  const count = Math.round(rays * (0.44 + strength * 0.56))
  for (let i = 0; i < count; i++) {
    const p = phase(t, seed(i) * 0.24, 0.76 + seed(i) * 0.24)
    if (!p || p >= 1) continue
    const d = r * (0.12 + open(p) * (0.54 + 0.62 * seed(i + 14)))
    const len = (0.35 + seed(i + 2) * 0.32) * r * pulse(p)
    c.save()
    c.rotate(i * tau / count + 0.48 * p)
    c.globalAlpha *= pulse(p) ** 0.5
    const g = c.createLinearGradient(d - len, 0, d, 0)
    g.addColorStop(0, '#19775100')
    g.addColorStop(0.8, i % 4 ? jade : violet)
    g.addColorStop(1, pearl)
    c.beginPath()
    c.moveTo(d - len, -len * 0.15)
    c.quadraticCurveTo(d - len * 0.61, -len * 0.2, d, 0)
    stroke(c, g, r * 0.021)
    stroke(c, '#ffdf8888', 1)
    leaf(c, d, 0, len * 0.49, 0.49, i % 4 ? jadeLeaf : silk, 0.6)
    star(c, d + len * 0.2, len * 0.05, len * 0.085, pearl)
    c.restore()
  }
}

export function storm(c: Pen, r: number, t: number, angle: number) {
  const spin = angle + 4.2 * open(2 * t) + tau * (0.46 * t + 1.42 * t ** 2)
  const expand = open(t * 4)
  const burst = phase(t, 0.59, 1)
  const radius = r * expand * (1 - 0.21 * phase(t, 0.43, 0.62) + burst * 0.48)
  glow(c, 0, 0, r * 1.55, '#03433f', expand)
  glow(c, 0, 0, radius * 1.23, '#112849', 0.94)
  rays(c, radius * 1.33, spin * 0.56, '#6affbf')
  dial(c, radius, spin * 0.6)
  wind(c, radius, spin * 0.78, '#5effca')
  for (let i = 0; i < 3; i++) {
    scythe(c, radius * 0.82, spin + i * tau / 3, 2.01, i === 2 ? limeLeaf : jadeLeaf)
    scythe(c, radius * 0.48, spin * 1.5 + i * tau / 3, 1.86, jadeLeaf, 11)
  }
  for (let i = 0; i < 76; i++) {
    const p = (seed(i) + 1.6 * t) % 1
    const a = i * 2.4 + spin + p
    const d = radius * (0.79 + p * 0.56)
    leaf(c, d * Math.cos(a), d * Math.sin(a), r * (0.04 + 0.13 * seed(i + 6)) * pulse(p),
      a + 1.66 + p * 0.41, i % 3 ? jadeLeaf : limeLeaf, Math.sin(a * 2))
  }
  motes(c, r * 1.29, t * 1.7, 65)
  glow(c, 0, 0, radius * 0.48, pale)
  twin(c, radius * 0.255, spin * 1.22)
  flare(c, Math.cos(spin) * radius * 0.26, Math.sin(spin) * radius * 0.26, radius * 0.16)
  if (burst) {
    rays(c, r * 1.85 * open(burst * 2), spin, '#ffeb6d')
    glow(c, 0, 0, r * open(burst * 3), pearl, pulse(burst) * 0.68)
    volley(c, r * 1.54, burst, 1, 42)
  }
}

export function water(c: Pen, r: number, t: number) {
  c.save()
  c.scale(1, 0.15)
  for (let i = 0; i < 4; i++) {
    const p = (t + i / 4) % 1
    c.save()
    c.globalAlpha *= pulse(p)
    ring(c, r * p, jade, 2)
    ring(c, r * p * 0.94, gold, 1.3, i * 2, 4)
    c.restore()
  }
  c.restore()
}

function bough(c: Pen, length: number, t: number, id: number, level: number) {
  if (t <= 0) return
  const f = open(t * 1.84)
  const bow = (seed(id) - 0.5) * 0.78
  const width = length * (0.022 + level * 0.023)
  const x = (u: number) => length * bow * (Math.sin(u * 5.6) * 0.59 + u * 0.69)
  c.beginPath()
  for (let i = 0; i <= 14; i++) {
    const u = i / 14 * f
    c.lineTo(x(u) - width * (1 - 0.68 * u), -length * u)
  }
  for (let i = 14; i >= 0; i--) {
    const u = i / 14 * f
    c.lineTo(x(u) + width * (1 - 0.68 * u), -length * u)
  }
  c.fillStyle = level > 1 ? '#432245' : '#725186'
  c.fill()
  stroke(c, '#f4c26e', 0.68)
  if (level > 1) {
    for (const offset of [-0.55, 0.14, 0.44]) {
      c.beginPath()
      for (let i = 0; i < 17; i++) {
        const u = i * f / 17
        c.lineTo(x(u) + width * (offset + 0.12 * Math.sin(id + u * 8)) * (1 - u), -length * u)
      }
      stroke(c, '#fec0809e', 0.94)
    }
  }
  for (let i = 0; i < 3; i++) {
    const u = 0.46 + i * 0.265
    if (u > f) continue
    const key = id * 3 + i + 1
    c.save()
    c.translate(x(u), -length * u)
    const branchTime = phase(t, u * 0.39, 1)
    const sign = (id + i) % 2 ? 1 : -1
    if (level) {
      c.rotate(sign * (i === 2 ? 0.23 : 0.62 + seed(key) * 0.72))
      bough(c, length * (0.56 + 0.22 * seed(key + 5)), branchTime, key, level - 1)
    } else {
      const size = length * (0.16 + seed(key) * 0.23) * open(branchTime * 1.7)
      leaf(c, sign * size * 0.96, -size * 0.61, size * 2.22, sign > 0 ? -0.48 : -2.35, seed(id) > 0.4 ? jadeLeaf : limeLeaf)
      blossom(c, 0, 0, size, key, 5)
    }
    c.restore()
  }
}

export function spring(c: Pen, r: number, t: number) {
  const unfold = open(t * 3.8)
  glow(c, 0, -r * 0.08, r * 1.52, '#362259', unfold)
  glow(c, 0, -r * 0.28, r * 1.02, '#f6bade', 0.72 * unfold)
  rays(c, r * 1.13 * unfold, -t * 0.5, '#ffdaf4')
  c.save()
  c.translate(0, -r * 0.06)
  const moon = r * 0.85 * unfold
  ring(c, moon, gold, r * 0.011)
  ring(c, moon * 1.04, violet, r * 0.005)
  scythe(c, moon * 1.09, Math.PI * 0.84 - t * 5.4, 2.82, silk, 18)
  c.restore()
  c.save()
  c.translate(0, r * 0.69)
  water(c, 1.16 * r, t)
  for (let i = 0; i < 11; i++) {
    const side = i % 2 ? -1 : 1
    const reach = side * unfold * r * (0.2 + 0.43 * seed(i))
    const depth = (seed(i + 13) - 0.5) * r * 0.14
    c.beginPath()
    c.moveTo(0, -r * 0.19 * unfold)
    c.bezierCurveTo(reach * 0.14, r * 0.14, reach * 0.5, depth - r * 0.1, reach, depth)
    stroke(c, '#54345e', 2.7)
    stroke(c, '#ffdd8b', 0.93)
    star(c, reach, depth, r * 0.043 * pulse(t), pearl)
  }
  bough(c, r * 0.61, phase(t, 0.03, 0.79), 1, 3)
  flare(c, 0, 0, r * 0.17, '#fdd2f4')
  c.restore()
  for (let i = 0; i < 3; i++) {
    const spin = -t * 7 + i * tau / 3
    c.save()
    c.rotate(-0.18)
    c.scale(1, 0.28)
    const d = r * (1.06 + i * 0.06) * unfold
    ring(c, d, pearl, 2, spin, 1.72)
    ring(c, d + 4, gold, 1.4, spin, 1.84)
    c.translate(d * Math.cos(spin), d * Math.sin(spin))
    c.scale(1, 1 / 0.28)
    flare(c, 0, 0, r * 0.1, '#fdd2f4')
    butterfly(c, 0, 0, r * 0.125 * unfold, spin + 0.85, t * 34 + i, silk)
    c.restore()
  }
  for (let i = 0; i < 37; i++) {
    const p = (seed(i + 9) + t * 1.12) % 1
    const a = i * 2.4 - p * 5
    const x = Math.cos(a) * r * (0.98 - 0.48 * seed(i))
    const y = (0.8 - 1.92 * p) * r
    if (i % 8 === 0) butterfly(c, x, y, pulse(p) * r * 0.11, a * 0.2, i + t * 31, silk)
    else leaf(c, x, y, pulse(p) * r * 0.11, a, silk, 1.12)
  }
  motes(c, r * 1.21, t, 53, '#ffd492')
}

export function palaces(c: Pen, r: number, t: number) {
  const reveal = open(t * 3)
  glow(c, 0, 0, r * 1.46, '#301744', reveal)
  rays(c, r * 1.32 * reveal, -0.61 * t, '#b999fc')
  dial(c, r * reveal, -0.9 * t, violet)
  const order = [7, 2, 3, 0, 4, 8, 5, 6, 1]
  c.save()
  c.rotate((1 - reveal) * Math.PI + Math.PI / 4)
  const cell = r * 0.45 * reveal
  for (let i = -1.5; i < 2; i++) {
    line(c, '#ffdb94cb', 0.97, i * cell, -1.5 * cell, i * cell, 1.5 * cell)
    line(c, '#ffdb94cb', 0.97, -1.5 * cell, i * cell, 1.5 * cell, i * cell)
  }
  const path = phase(t, 0.14, 0.67) * 9
  for (let i = 0; i < order.length; i++) {
    const x = (order[i] % 3 - 1) * cell
    const y = (Math.floor(order[i] / 3) - 1) * cell
    if (i && path > i) {
      const a = (order[i - 1] % 3 - 1) * cell
      const b = (Math.floor(order[i - 1] / 3) - 1) * cell
      line(c, '#9bf4cd', r * 0.01, a, b, a + (x - a) * clamp(path - i), b + (y - b) * clamp(path - i))
    }
    const size = open(path - i) * cell * 0.37
    flare(c, x, y, size * 1.62, '#fbb1ff')
    blossom(c, x, y, size, t + i)
    if (t > 0.58) {
      const p = phase(t, 0.58 + 0.018 * i, 1)
      butterfly(c, x * (1 + p) - p * r, y * (1 + p) - p * r, r * 0.16 * pulse(p), -0.65, t * 29 + i)
    }
  }
  c.restore()
  motes(c, r * 1.28, t, 40)
}
