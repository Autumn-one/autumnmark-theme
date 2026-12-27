import { arc, basalt, clamp, crimson, disk, ease, gold, halo, iris, line, pearl, prism, pulse, rain, rings, seed, spark, tau, type Pen } from './ink'

export function push(c: Pen, t: number, r: number, full = false) {
  const wave = ease(t * 1.16)
  const edge = wave * r
  const flash = 1 - ease(t * 2.3)
  halo(c, 0, 0, r * 1.22, '#a688ff', flash * 0.82)
  halo(c, 0, 0, edge, pearl, flash)
  c.save()
  c.scale(1, 0.83)
  if (edge > 1) {
    const air = c.createRadialGradient(0, 0, 0, 0, 0, edge)
    air.addColorStop(0, '#120c2800')
    air.addColorStop(0.7, '#c4a7ff12')
    air.addColorStop(0.91, '#b19afd45')
    air.addColorStop(0.985, '#e0edffc0')
    air.addColorStop(1, '#fffefdec')
    disk(c, 0, 0, edge, air)
  }
  for (let i = 0; i < (full ? 6 : 3); i++) {
    const v = ease(t - i * 0.043)
    arc(c, r * v * (1 - 0.081 * i), i % 2 ? iris : pearl, (1 - t) * (i ? 1.6 : 3.2))
  }
  for (let i = 0; i < (full ? 51 : 21); i++) {
    const a = i * 2.4 + t * 0.16
    const span = 0.13 + seed(i + 15) * 0.38
    const d = edge * (0.82 + seed(i) * 0.27)
    arc(c, d, i % 3 ? '#f5ecffbd' : '#ada6ffa8', (full ? 5 : 2) * (1 - t) + 0.4, a, span)
    if (full) {
      const s = r * (0.03 + seed(i + 53) * 0.08) * pulse(t)
      halo(c, d * Math.cos(a), d * Math.sin(a), s * 1.8, '#e6d5ff', 0.5)
      c.save()
      c.rotate(a)
      prism(c, '#e8d9ff93', d - s, 0, d, -s * 0.21, d + s * 1.4, -s * 0.54, d, s * 0.2)
      c.restore()
    }
  }
  c.restore()
  for (let i = 0; i < (full ? 119 : 28); i++) {
    const a = i * 2.4
    const d = r * (1 - (1 - t) ** (1.18 + seed(i) * 2)) * (0.78 + seed(i + 20) * 0.68)
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d * 0.76 + r * t ** 2 * 0.25
    const k = 0.55 + 0.39 * seed(i + 100)
    line(c, x * k, y * k, x, y, i % 2 ? '#f0d9ffe6' : '#c5daffb8', seed(i) * 2 + 0.25)
    if (i % 3) basalt(c, x, y, r * (0.008 + seed(i + 23) ** 3 * 0.043) * pulse(t) ** 0.4, a + t * 8, i)
    else spark(c, x, y, 2.8 + seed(i) * 5, rain)
  }
  if (full) {
    c.save()
    c.scale(1, 0.095)
    halo(c, 0, 0, r * 1.5, pearl, (1 - t) ** 2)
    c.restore()
  }
  rings(c, (1 - wave) * r * 0.21, t)
}

export function pull(c: Pen, t: number, r: number) {
  const size = r * (0.04 + 0.16 * pulse(t))
  halo(c, 0, 0, r * 1.2, '#46043b', 0.48)
  for (let i = 0; i < 46; i++) {
    const a = i * 2.4 + t * 0.26
    const p = clamp((t - seed(i) * 0.31) / 0.64)
    const d = (1 - p * p) * (0.38 + seed(i + 5) * 0.81) * r
    const x = d * Math.cos(a)
    const y = d * Math.sin(a)
    const start = 1.55 - p * 0.4
    c.save()
    c.globalAlpha *= pulse(p) ** 0.4
    c.beginPath()
    c.moveTo(x * start, y * start)
    c.quadraticCurveTo(x - y * 0.1, y + x * 0.1, x * 0.11, y * 0.11)
    c.lineWidth = i % 5 ? 0.9 : 2
    c.strokeStyle = i % 4 ? '#ff8b9fb5' : '#fff3e9d6'
    c.stroke()
    basalt(c, x, y, r * 0.083 * seed(i + 14), a + t * 4, i)
    c.restore()
  }
  for (let i = 0; i < 4; i++) {
    const p = (t * 1.43 + i / 4) % 1
    arc(c, size + (1 - p) ** 2 * r * 0.76, '#ff97bead', 1.25)
  }
  halo(c, 0, 0, size * 3.5, crimson, 0.93)
  disk(c, 0, 0, size, '#160c1f')
  arc(c, size, pearl, 1.9)
  spark(c, size * 0.71, -size * 0.71, size * 0.42, crimson)
}

export function charge(c: Pen, t: number, clock: number, r: number) {
  const power = ease(t)
  const size = r * (0.11 + power * 0.25)
  halo(c, 0, 0, r * 1.3, iris, 0.21 + power * 0.36)
  for (let i = 0; i < 6; i++) {
    const p = ease(t * 1.65 - i * 0.13)
    const a = i * tau / 6 + clock * 1.36
    const d = r * (1.13 - 0.074 * i) * (1 - p) + size * p * (1.16 + i * 0.08)
    arc(c, d, '#dcb7ff78', 1)
    arc(c, d, i % 2 ? pearl : iris, 2.1, a - 0.93, 0.93)
    spark(c, d * Math.cos(a), d * Math.sin(a), 4 + power * 6, t === 1 ? gold : iris)
  }
  for (let i = 0; i < 25; i++) {
    const p = (clock * 0.77 + seed(i)) % 1
    const a = i * 2.4 + p * 0.75
    const d = r * (1 - p ** 2) + size
    basalt(c, d * Math.cos(a), d * Math.sin(a), 6 * pulse(p), a + p * 7, i)
  }
  rings(c, size, clock)
  if (t === 1) {
    arc(c, size * 1.69, gold, 2)
    halo(c, 0, 0, size * 1.6, pearl, 0.4 + 0.24 * Math.cos(clock * 6))
  }
}

export function rod(c: Pen, x: number, y: number, size: number, a: number) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(size / 100, size / 100)
  prism(c, '#090817', -4, -100, 4, -100, 4, -18, 0, 0, -4, -18)
  prism(c, '#767392', -3.4, -100, -1.8, -100, -1.8, -18, 0, 0, -3.4, -16)
  line(c, 3.5, -100, 3.5, -17, '#fa869f', 1.5)
  for (const q of [-98, -94, -29]) line(c, -3.7, q, 3.7, q, '#d5c3de', 1.3)
  c.restore()
}

export function receivers(c: Pen, t: number, r: number) {
  const cast = ease(t / 0.4)
  const step = tau / 6
  const offsetAngle = 0.24
  c.save()
  c.translate(0, r * 0.32)
  c.save()
  c.scale(1, 0.49)
  halo(c, 0, 0, r * 1.62, '#d72a6d', 0.57)
  rings(c, r * cast * 0.77, t * 3)
  arc(c, r * cast, crimson, 2)
  arc(c, r * cast * 1.03, pearl, 1)
  for (let i = 0; i < 6; i++) {
    const a = i * step + offsetAngle
    for (const reach of [1, 2]) {
      const b = a + reach * step
      line(c, Math.cos(a) * r * cast, Math.sin(a) * r * cast, Math.cos(b) * r * cast,
        Math.sin(b) * r * cast, '#ff6a8fa6', reach === 1 ? 2 : 1)
    }
  }
  c.restore()
  for (const i of [4, 5, 3, 0, 2, 1]) {
    const a = i * step + offsetAngle
    const delay = [0.15, 0.25, 0.2, 0.1, 0, 0.05][i]
    const p = clamp((t - delay) / 0.155)
    if (!p) continue
    const dx = Math.cos(a)
    const x = dx * r
    const y = Math.sin(a) * r * 0.49
    const offset = r * 2.55 * (1 - p ** 2)
    c.save()
    c.translate(x + dx * offset * 0.45, y - offset)
    const impact = clamp((t - delay - 0.155) * 2.3)
    if (p === 1) {
      for (let j = 0; j < 8; j++) {
        const l = r * (0.21 + 0.4 * seed(i * 7 + j)) * cast
        const angle = j * tau / 8 + a
        const ex = Math.cos(angle) * l
        const ey = Math.sin(angle) * l * 0.47
        line(c, 0, 0, ex * 0.45, ey * 0.73, '#ff7c8ccc', 2.1)
        line(c, ex * 0.45, ey * 0.73, ex, ey, '#ffa7b2ab')
        basalt(c, ex, ey - r * pulse(impact) * seed(j) * 0.39, 5 * pulse(impact), i * j + t, j)
      }
      arc(c, r * ease(impact) * 0.32, '#ff98aba0', 1, 0, tau, 0.31)
      halo(c, 0, 0, r * 0.48, '#ff3659', 0.78 * (1 - impact))
    }
    rod(c, 0, 0, r * (1.16 + seed(i) * 0.28), dx * 0.43)
    spark(c, 0, 0, r * (0.046 + 0.094 * pulse(impact)), crimson)
    c.restore()
  }
  c.restore()
}
