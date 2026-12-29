import type { Pen } from './api'
import { blue, bolt, burst, clamp, disk, flare, glint, gold, ice, ink, line, mist, noise, out, pearl, pulse, ramp, ring, script, shape, tau, tint } from './ink'

function peak(c: Pen, x: number, y: number, h: number, seed: number, light: boolean) {
  const side = (sign: number) => {
    const points: number[] = []
    for (let i = 0; i <= 22; i++) {
      const t = i / 22
      const ledge = Math.floor(i / 4)
      const breadth = .028 + t * .265 + noise(ledge * sign + seed) * (.022 + .14 * t) + noise(i + seed) * .024
      points.push(x + h * (breadth * sign + .033 * Math.sin(t * 6)), y - h * (1 - t))
    }
    return points
  }
  const left = side(-1)
  const right = side(1)
  const tone = c.createLinearGradient(0, y - h, 0, y)
  tone.addColorStop(0, light ? '#2a6a8f' : '#10263e')
  tone.addColorStop(.59, light ? '#6ea8bb' : '#275374')
  tone.addColorStop(1, '#bfe0ed00')
  shape(c, tone, ...left, x + .08 * h, y, x, y - h)
  shape(c, tone, ...right, x - .08 * h, y, x, y - h)
  line(c, light ? '#b1eaff' : '#eab45e', 1.8, ...left.slice(0, 32))
  for (let i = 0; i < 19; i++) {
    const j = (i % 14) * 2
    const rim = i % 3 ? left : right
    const dx = rim[j] + (x - rim[j]) * noise(i + seed)
    const length = h * (.09 + .32 * noise(i))
    const color = i % 3 === 0 ? '#051d3e90' : '#c1e6ed77'
    shape(c, color, dx, rim[j + 1], dx - 3, rim[j + 1] + 6, dx - length * .22, rim[j + 1] + length)
  }
}

export function range(c: Pen, grow: number, split = 0, far = false) {
  for (let i = 0; i < 9; i++) {
    const layer = i < 5
    const side = i % 2 ? 1 : -1
    const x = i === 8 ? 0 : side * (i < 5 ? 167 - i * 25 : 105 - (i - 5) * 31)
    const h = i === 8 ? 232 : 74 + noise(i + 22) * 123
    const rise = clamp(grow * 1.36 - .28 * noise(i))
    c.save()
    c.globalAlpha *= (layer ? .62 : 1) * rise * (1 - split)
    c.translate(x + side * split * 122, 106 + split ** 2 * 112)
    c.rotate(side * split * .65)
    peak(c, 0, 0, h * rise, 35 + i, far || layer)
    c.restore()
  }
  c.save()
  c.scale(1, .19)
  mist(c, 0, 416, 197, pearl, .94 * grow)
  c.restore()
}

function stone(c: Pen, x: number, y: number, size: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  shape(c, ink, -1, -.8, .55, -1, .92, .5, .18, 1.3, -.9, .49)
  shape(c, '#446887', -.98, -.8, .55, -1, .12, -.28, -.9, .49)
  shape(c, '#eda53c', .55, -1, .92, .5, .43, .68, .12, -.28)
  c.restore()
}

export function mountains(c: Pen, t: number, mode: 'charge' | 'release' | 'crags', power: number) {
  const hold = mode === 'charge'
  const cleave = mode === 'crags'
  const level = hold ? clamp(t) : cleave ? out(t * 4) : .64 + power * .36
  const fracture = hold ? 0 : ramp(t, cleave ? .47 : .13, .96)
  const split = out(fracture * 1.62)
  const yaw = .33 * Math.sin(t * 3.2)
  const r = 180 * (.5 + level * .5)
  const sun = cleave ? ice : gold
  mist(c, 0, 0, 228, hold ? blue : '#f89837', .38 + split * .3)
  mist(c, 0, -52, 148, sun, .55)
  disk(c, 0, -52, 90 * level, cleave ? '#e0ffff' : '#ffe6b5')
  c.save()
  c.globalAlpha *= .65 * level * (1 - split)
  for (let i = 0; i < 42; i++) {
    const a = i * 2.4
    const r = 103 + 48 * noise(i) + 17 * Math.sin(t * 3 + i)
    const x = Math.cos(a)
    const y = Math.sin(a)
    line(c, i % 3 === 0 ? sun : pearl, .7, x * 90, y * 90 - 52, x * r, y * r - 52)
  }
  c.restore()
  c.save()
  c.translate(0, 67)
  c.rotate(yaw * .23)
  ring(c, r, blue, 2, .31)
  ring(c, r - 8, sun, 3, .31, t * 4, 4)
  ring(c, r * (.6 + split * .68), ink, 1.4, .29)
  c.restore()
  range(c, level, split)
  if (hold) {
    for (let i = 0; i < 44; i++) {
      const u = (noise(i) + t * (.55 + noise(i + 4) * .46)) % 1
      const theta = i * 2.4 + t * 2
      const d = r * (1 - .76 * u)
      const x = Math.cos(theta) * d
      const y = Math.sin(theta) * d * .34 + 64 - u * 191
      stone(c, x, y, pulse(u) * (2 + noise(i) * 6), theta)
      if (i % 3 === 2) glint(c, x, y - 6, pulse(u) * 4, gold)
    }
    c.save()
    c.translate(0, -132 * level)
    mist(c, 0, 0, 26, gold, .86)
    flare(c, 0, 0, 125 * level, gold)
    glint(c, 0, 0, 7 + 4 * Math.sin(t * 11))
    ring(c, 21, ink, 2, 1, -Math.PI / 2, tau * level)
    c.restore()
    if (level >= .94) {
      bolt(c, 0, -118, -17, 51, 7, gold, 2.3)
      bolt(c, 0, -76, 59, 72, 21, gold, 1.7)
    }
    return
  }
  c.save()
  c.globalAlpha *= clamp(1 - fracture * 1.5) * level
  bolt(c, 12, -179, 0, 112, 58, cleave ? blue : '#eb7117', 6 + 8 * split)
  for (const sign of [-1, 1]) bolt(c, 3, -47, 144 * sign, 62, 3, sun, 3.2)
  c.restore()
  if (fracture <= 0) return
  const blast = out(fracture)
  mist(c, 0, 0, 96, pearl, .95)
  ring(c, 214 * blast, tint(ink, 1 - fracture), 2.9)
  ring(c, 211 * blast, sun, 3)
  for (let i = 0; i < 92; i++) {
    const a = i * 2.4
    const d = (65 + noise(i) * 209) * blast
    const px = Math.cos(a) * d
    const py = Math.sin(a) * d + 225 * fracture ** 2 - 127 * fracture
    stone(c, px, py, (1 + noise(i + 31) ** 4 * 17) * (1 - fracture), a + fracture * 8)
  }
  burst(c, fracture, cleave ? blue : '#dd631f', 104, 246)
  flare(c, 0, 0, 236 * pulse(blast), gold)
  script(c, cleave ? '裂' : '山崩', (cleave ? 119 : 74) * out(blast * 1.8), ink, '#fff3cd')
}

export function scroll(c: Pen, t: number) {
  const width = 171 * (1 - ramp(t, .38, .88) ** 2)
  c.save()
  c.beginPath()
  c.rect(-width, -99, width * 2, 198)
  c.clip()
  c.fillStyle = '#fffaeae6'
  c.fillRect(-width, -99, width * 2, 198)
  c.scale(.94, .72)
  disk(c, 104, -78, 29, '#c73246')
  range(c, 1, 0, true)
  c.restore()
  for (const sign of [-1, 1]) {
    const x = width * sign
    line(c, ink, 9, x, -118, x, 118)
    line(c, gold, 2, x - 1, -116, x - 1, 116)
    for (const end of [-108, 108]) line(c, gold, 4, x - 6, end, x + 6, end)
  }
  for (let i = 0; i < 37; i++) {
    const p = (t + noise(i)) % 1
    const x = 382 * p - 191
    const y = 135 * Math.sin(i * 36) + 23 * Math.sin(p * 6)
    glint(c, x, y, 4 * pulse(p), i % 2 ? gold : blue)
  }
}
