import { arc, beam, blade, clamp, ease, flash, glow, gold, ice, ivory, jade, pollen, pulse, seed, spark, tau, type Pen } from './ink'

export function aureole(c: Pen, r: number, t: number) {
  const open = ease(t * 2.7)
  const d = r * (0.41 + open * 0.53 + 0.5 * t * t)
  c.save()
  c.globalAlpha *= pulse(t) ** 0.7
  glow(c, 0, 0, d * 2.2, '#9d612d', 0.33)
  c.rotate(-0.9 * (1 - open) + t * 0.31)
  arc(c, d, '#aa612479', d * 0.1)
  arc(c, d * 1.057, ivory, 1.4)
  arc(c, d * 1.04, gold)
  arc(c, d * 0.95, gold, 2)
  arc(c, d * 0.91, '#ffeba6a6')
  for (let i = 0; i < 32; i++) {
    c.rotate(tau / 32)
    c.save()
    c.scale(d / 100, d / 100)
    c.beginPath()
    c.moveTo(98, -8)
    c.lineTo(103, -8)
    c.lineTo(103, 4)
    c.lineTo(99, 4)
    c.lineTo(99, -2)
    c.strokeStyle = '#ffda96d9'
    c.lineWidth = 1
    c.stroke()
    c.restore()
    const reach = d * (1.08 + t ** 3 * (0.34 + seed(i)))
    const long = i % 4 === 0
    blade(c, reach, 0, r * open * (long ? 0.81 : 0.44), 0, long ? ivory : gold)
    if (long) spark(c, reach, 0, 8 * pulse(t))
  }
  c.restore()
  flash(c, 0, 0, r * 2.7 * pulse(t * 1.52))
  pollen(c, r * 2.3, t, 80, gold, 0.4)
}

export function gather(c: Pen, r: number, t: number, time: number) {
  const size = r * (0.48 + 0.46 * t)
  glow(c, 0, 0, r * 1.85, '#0b1738', 0.79)
  glow(c, 0, 0, r * 1.15, ice, 0.38 * t)
  const count = 5 + Math.floor(13 * t)
  for (let i = 0; i < count; i++) {
    const a = time * 1.6 + tau * i / 18
    const d = size * (1.24 + 0.15 * Math.sin(time * 3 + i * 2.4))
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d
    const color = i % 3 ? ice : gold
    blade(c, x, y, d * 0.7, a + Math.PI - 0.23, color)
    spark(c, x, y, 3.3 + 3 * t, color)
  }
  for (let i = 0; i < 46; i++) {
    const p = (time * 0.93 + seed(i)) % 1
    const a = i * 2.4 - p * 2.8
    const d = size * (2.34 * (1 - p) ** 2 + 0.18)
    arc(c, d, i % 3 === 0 ? '#fff7c9ac' : '#a3e6ffc6', 0.9, a, 0.17)
    spark(c, Math.cos(a) * d, Math.sin(a) * d, 4 * pulse(p), ice)
  }
  arc(c, r * 1.49, '#89ddd972')
  arc(c, r * 1.49, t < 1 ? jade : gold, 2, -Math.PI / 2, tau * t)
  const a = tau * t - Math.PI / 2
  spark(c, Math.cos(a) * r * 1.49, Math.sin(a) * r * 1.49, t === 1 ? 12 : 7)
  flash(c, 0, 0, size * (0.62 + t * 0.74 + Math.sin(time * 9) * 0.09), t === 1 ? gold : ice)
}

export function volley(c: Pen, r: number, t: number, power: number) {
  const reach = r * (1.5 + 1.89 * power)
  const count = 12 + Math.round(power * 32)
  const burst = ease(t * 2.17)
  glow(c, 0, 0, reach * 0.86, '#396bcd', 0.55 * pulse(t))
  for (let i = 0; i < count; i++) {
    const p = clamp((t - seed(i + 6) * 0.32) * 1.53)
    const a = i * 2.4 + 0.44 * (1 - p) ** 2
    const d = reach * (0.07 + ease(p * 0.8) * (0.39 + seed(i) * 0.58))
    const length = r * (0.49 + power * 0.74) * (0.37 + seed(i + 23)) * pulse(p) ** 0.52
    const ink = i % 3 ? ice : gold
    c.save()
    c.rotate(a)
    c.globalAlpha *= pulse(p) ** 0.48
    const ray = c.createLinearGradient(0, 0, d, 0)
    ray.addColorStop(0, ink + '00')
    ray.addColorStop(0.78, ink + '86')
    ray.addColorStop(1, ivory)
    beam(c, 2, 0, d, 0, ray, length * 0.036 + 0.2)
    beam(c, d * 0.38, -6, d, -1, ray, 1.15)
    blade(c, d, 0, length, 0, ink)
    spark(c, d + length, 0, 2 + length * 0.054, ink)
    c.restore()
  }
  c.save()
  c.globalAlpha *= 1 - t
  arc(c, reach * burst, '#ceeaffb0', 1.5, 0, tau, 0.34)
  arc(c, r * burst, '#92e4fc75', 4)
  c.restore()
  flash(c, 0, 0, reach * 1.14 * pulse(t * 1.68), ice)
  pollen(c, reach, t, 76, gold)
}

export function sever(c: Pen, r: number, t: number, angle: number) {
  c.save()
  c.rotate(angle)
  c.globalAlpha *= pulse(t) ** 0.5
  const x = (2 * ease(t * 1.6) - 1) * r
  const g = c.createLinearGradient(-r, 0, r, 0)
  g.addColorStop(0, '#7eeeff00')
  g.addColorStop(0.42, ice)
  g.addColorStop(0.6, ivory)
  g.addColorStop(1, '#ffd57000')
  beam(c, -r, 0, x, 0, g, 2.4)
  blade(c, x - r * 0.64, 0, r * 0.62, 0, ice)
  spark(c, x, 0, 16, ice)
  for (const side of [1, -1]) {
    c.beginPath()
    c.moveTo(-r, 0)
    for (let i = 0; i < 42; i++) {
      const p = i / 42
      const y = r * 0.036 * side * seed(i) * pulse(p) * ease(t * 2)
      const left = (2 * p - 1) * r
      if (left > x) break
      c.lineTo(left, y)
      if (i % 3 === 0) c.lineTo(left + 7, y * 2.4)
    }
    c.lineTo(x, 0)
    c.fillStyle = '#07152fc7'
    c.strokeStyle = g
    c.lineWidth = 1.6
    c.fill()
    c.stroke()
  }
  flash(c, 0, 0, r * pulse(t), ice)
  for (let i = 0; i < 48; i++) {
    const left = (seed(i) - 0.5) * r * 1.66
    if (left < x) spark(c, left, r * (seed(i + 89) - 0.5) * t * 0.42, 1 + 5 * seed(i + 19), ice)
  }
  c.restore()
}

export function dissolve(c: Pen, r: number, t: number) {
  const open = ease(t * 3.6)
  const d = r * open
  glow(c, 0, 0, d * 1.63, '#34415c', 0.74)
  c.save()
  c.rotate(-0.4 + 0.64 * t)
  for (let i = 0; i < 18; i++) {
    const p = clamp((t - 0.16 - seed(i) * 0.27) * 1.92)
    c.rotate(tau / 18)
    c.save()
    c.globalAlpha *= 1 - p
    const a = -Math.PI / 18
    arc(c, d, jade, 1.9, a, 0.32)
    arc(c, d * 0.91, ivory, 0.8, a, 0.32)
    arc(c, d * 0.45, ice, 1, a, 0.32)
    c.beginPath()
    c.moveTo(d * 0.86, 0)
    c.lineTo(d * 0.51, -d * 0.13)
    c.lineTo(0, 0)
    c.lineTo(d * 0.51, d * 0.13)
    c.closePath()
    c.fillStyle = i % 2 ? '#a0f8de42' : '#79a9ff57'
    c.fill()
    c.strokeStyle = i % 2 ? gold : ice
    c.stroke()
    c.restore()
    for (let j = 0; j < 12; j++) {
      const k = i * 12 + j
      const x = d * (0.26 + seed(k) * 0.57 + p * (0.1 + 0.51 * seed(k + 45)))
      const y = d * (seed(k + 30) - 0.5) * (0.24 + p)
      const side = pulse(p) * (1 + seed(k + 57) * 5)
      c.fillStyle = p > 0.42 ? '#b7c4cba1' : ivory
      c.fillRect(x, y, side, side)
    }
  }
  c.restore()
  flash(c, 0, 0, d * 1.48 * pulse(t * 1.4), jade)
}
