import { type Pen, tau, gold, rose, ice, wave, clamp, out, seed, line, halo, flare, bloom, butterfly, petal, seal, shard } from './art'

export const duration = {
  click: 930, double: 1120, context: 1420, middle: 2500, charge: Infinity, release: 1960,
  clockwise: 3250, counterclockwise: 3100, combo: 2100, flick: 1020, wheel: 1140,
  dwell: 1840, arrival: 2180, departure: 1700, selection: 950, writing: 1250
}

export type Spell = keyof typeof duration
export interface Cast {
  power?: number
  angle?: number
  radius?: number
  rows?: number[][]
}

function debris(c: Pen, t: number, radius: number, count: number, cold: boolean) {
  c.save()
  for (let i = 0; i < count; i++) {
    const u = clamp((t - seed(i + 14) * 0.14) * 1.18)
    if (!u || u >= 1) continue
    const a = i * 2.4 + (cold ? 0 : u)
    const r = radius * (0.2 + 0.84 * seed(i)) * out(u)
    const x = r * Math.cos(a)
    const y = r * Math.sin(a) * 0.81 + u * u * radius * 0.28
    const size = (3 + seed(4 + i) * 8) * wave(u) ** 0.5
    if (i % 3 === 1) flare(c, x, y, size * 0.54, cold ? ice : gold)
    else if (cold) shard(c, x, y, size * 2.9, size * 0.48, a + u * 4)
    else petal(c, x, y, size, a + u * 6)
  }
  c.restore()
}

function ring(c: Pen, radius: number, angle: number, color: string, tilt: number, length = tau) {
  if (radius <= 0) return
  c.save()
  c.scale(1, tilt)
  c.beginPath()
  c.arc(0, 0, radius, angle, angle + length)
  line(c, color + '27', 12)
  line(c, color + '82', 4)
  line(c, '#fff5dd', 1.2)
  c.restore()
  flare(c, radius * Math.cos(angle), radius * Math.sin(angle) * tilt, 7, color)
}

function split(c: Pen, t: number, r: number) {
  const open = out(t * 4)
  const merge = out((t - 0.59) * 3.4)
  const angle = t * tau * 1.3
  halo(c, 0, 0, r * 1.6 * open, '#ac003b', 0.42)
  seal(c, r * open, angle * 0.36, false)
  c.save()
  c.rotate(-angle * 0.48)
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    ring(c, r * (0.72 + i % 2 * 0.46) * open, -angle, i % 2 ? rose : gold, 0.64, 2.72)
  }
  c.restore()
  for (const side of [-1, 1]) {
    const a = angle + (side === -1 ? Math.PI : 0)
    const orbit = r * open * 0.68 * (1 - merge)
    const x = orbit * Math.cos(a)
    const y = orbit * Math.sin(a) * 0.76
    bloom(c, x, y, r * open * (0.34 + 0.18 * merge), open, a * 0.31)
    for (let i = 0; i < 55; i++) {
      const u = i / 55
      const d = orbit + u * (0.2 + seed(i)) * r * 0.9
      const theta = a - 2.8 * u
      const px = Math.cos(theta) * d
      const py = Math.sin(theta) * d * 0.76
      if (i % 9 === 0) butterfly(c, px, py, 16 * wave(u), theta + Math.PI, t * 44 + i)
      else petal(c, px, py, (4 + seed(i) * 9) * wave(u), theta + t * 8 + i)
    }
  }
  flare(c, 0, 0, r * (0.12 * open + 0.47 * wave(merge)), gold)
  if (merge > 0) debris(c, (t - 0.59) / 0.41, r * 1.7, 84, false)
}

function fracture(c: Pen, r: number, t: number) {
  c.beginPath()
  for (let i = 0; i < 13; i++) {
    c.moveTo(0, 0)
    for (let j = 1; j <= 11; j++) {
      const a = i * tau / 13 + (seed(i * 14 + j) - 0.5) * 0.19
      const d = r * j / 11 * (0.58 + 0.62 * seed(i)) * out(t * 4)
      const x = d * Math.cos(a)
      const y = d * Math.sin(a)
      c.lineTo(x, y)
      if (j % 3 === 2) {
        c.lineTo(x + r * 0.13 * Math.cos(a + 0.94), y + r * 0.13 * Math.sin(a + 0.94))
        c.moveTo(x, y)
      }
    }
  }
  line(c, '#30abff4d', 4)
  line(c, '#befaffcf', 0.85)
}

function glacier(c: Pen, t: number, r: number) {
  const wind = out(t * 3.5)
  const impact = clamp((t - 0.32) / 0.68)
  const a = -tau * (t + wind * 0.6)
  const ground = r * 0.37
  halo(c, 0, 0, r * 1.6 * wind, '#246dbe', 0.58)
  seal(c, r * 0.97 * wind, a * 0.34, true)
  for (let i = 0; i < 12; i++) {
    const angle = a + i * tau / 12
    const distance = r * (1.36 - 0.26 * wind - 1.1 * out(impact * 5))
    if (distance > 0) {
      shard(c, Math.cos(angle) * distance, Math.sin(angle) * distance,
        r * 0.32 * wind, 9 * wind, angle - Math.PI / 2)
    }
  }
  if (impact === 0) return
  const strike = out(impact * 4.7)
  c.save()
  c.translate(0, ground)
  c.scale(1, 0.38)
  fracture(c, r * 1.85, impact)
  ring(c, r * 1.68 * strike, a, ice, 1)
  c.restore()
  for (let i = -9; i <= 9; i++) {
    const s = 1 - Math.abs(i) / 12
    const h = i === 0 ? 1.54 : (0.5 + seed(i) * 0.86) * s
    const rise = out(impact * 4.5 - Math.abs(i) * 0.052)
    const x = i * r / 12
    const angle = i * 0.117
    const length = r * h * rise
    shard(c, x, ground, length, r * 0.144 * s, angle)
    flare(c, x + length * Math.sin(angle), ground - length * Math.cos(angle), 9 * rise, ice)
  }
  flare(c, 0, ground, r * (0.15 + 0.45 * wave(strike)), ice)
  debris(c, impact, r * 1.78, 100, true)
}

function sever(c: Pen, t: number, r: number) {
  const cut = clamp((t - 0.17) * 1.8)
  const gap = out(cut) * r * 0.92
  c.save()
  c.rotate(-0.21)
  for (let i = 0; i < 15; i++) {
    const phase = seed(i) * tau
    for (const side of [-1, 1]) {
      const y = Math.sin(phase + t * 8) * (i + 5) * 0.2 * gap / 10
      c.beginPath()
      c.moveTo(side * gap, y)
      c.bezierCurveTo(side * (gap + 42), y + 90 * Math.sin(phase + cut * 9),
        side * r * 1.2, -r * Math.sin(phase) * 0.55, side * r * 2.1, r * Math.cos(phase) * 0.32)
      line(c, '#f3003732', 7)
      line(c, i % 5 === 0 ? '#ffda8d' : '#ff315abf', 1.2)
      flare(c, side * gap, y, 5, gold)
    }
  }
  c.restore()
  c.save()
  c.rotate(0.77)
  c.scale(0.17, 1)
  halo(c, 0, 0, r * 2, ice, wave(t * 1.46))
  c.restore()
  seal(c, r * (0.5 + out(cut)), -t, true)
  if (cut) fracture(c, r * 1.5, cut)
  flare(c, 0, 0, r * (0.18 + 0.49 * wave(cut)), rose)
  debris(c, t, r * 1.9, 78, false)
}

function whip(c: Pen, t: number, r: number) {
  const sweep = out(t * 2)
  c.save()
  c.rotate(-0.58)
  for (let strand = 0; strand < 5; strand++) {
    c.beginPath()
    for (let j = 0; j <= 84; j++) {
      const u = j / 84
      const x = (u * 2 - 1) * r * 1.8
      const y = Math.sin(u * 9 - sweep * 7 + strand * 0.23) * (1 - sweep * 0.72) * r * 0.75 +
        (1 - sweep) * r * 0.54 + (strand - 2) * 5
      c.lineTo(x, y)
      if (strand === 2 && j % 3 === 0) {
        c.save()
        c.translate(x, y)
        c.rotate(Math.PI / 4)
        c.fillStyle = '#49182a'
        c.strokeStyle = gold
        c.fillRect(-4, -4, 8, 8)
        c.strokeRect(-4, -4, 8, 8)
        c.restore()
      }
    }
    line(c, '#e6204630', 13)
    line(c, strand % 2 ? gold : '#ff3459', strand === 2 ? 3 : 1.1)
  }
  c.restore()
  flare(c, 0, 0, r * 0.4 * wave(t), gold)
  debris(c, t, r, 39, false)
}

function gate(c: Pen, t: number, r: number) {
  const k = out(t * 4) * (1 - out((t - 0.77) * 4.35))
  const angle = t * tau
  halo(c, 0, 0, r * 1.3 * k, '#6cd2ff', 0.58)
  c.save()
  c.rotate(-0.42)
  c.scale(0.8, 1)
  c.fillStyle = '#060720f2'
  c.beginPath()
  c.arc(0, 0, r * 0.68 * k, 0, tau)
  c.fill()
  seal(c, r * 0.92 * k, -angle * 0.48, false)
  ring(c, r * 0.68 * k, angle, gold, 1)
  ring(c, r * 0.72 * k, angle + Math.PI, ice, 1)
  for (let i = 0; i < 84; i++) {
    const u = (seed(i) + 1.6 * t) % 1
    const a = i * 2.4 + t * 3 + 5 * u
    const distance = r * k * (1 - u) ** 2 * 1.6
    const x = Math.cos(a) * distance
    const y = Math.sin(a) * distance
    if (i % 4 === 0) petal(c, x, y, wave(u) * 10, a)
    else {
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(Math.cos(a - 0.2) * distance * 1.16, Math.sin(a - 0.2) * distance * 1.16)
      line(c, i % 2 ? '#fff2aeac' : '#a6efff91', 1.6 * wave(u) + 0.1)
    }
  }
  c.restore()
  flare(c, 0, 0, 20 + r * 0.4 * wave((t - 0.76) / 0.24), gold)
}

function passage(c: Pen, t: number, w: number, h: number, enter: boolean) {
  const u = 1 - (1 - t) ** 2
  const x = (enter ? u : 1 - u) * w
  const y = h * (enter ? 0.22 : 0.72)
  c.save()
  c.translate(x, y)
  c.scale(1, 0.18)
  halo(c, 0, 0, w * 0.45, enter ? ice : rose, 0.44)
  c.restore()
  for (let i = 0; i < 64; i++) {
    const k = seed(i)
    const px = (enter ? 1 : -1) * (u - k * 0.66) * w + (enter ? 0 : w)
    const py = y + h * (Math.sin(k * 8 + u * 6) * 0.15 + (seed(i + 3) - 0.5) * 0.38)
    if (enter && i % 4 === 0) {
      c.save()
      c.translate(px, py)
      seal(c, 9 + k * 28, k * tau + u, true)
      c.restore()
    } else if (!enter && i % 6 === 0) butterfly(c, px, py, 9 + k * 21, -1 + k * 0.3, t * 34 + i)
    else if (i % 2 === 0) petal(c, px, py, 5 + k * 9, t * 7 + i)
    else flare(c, px, py, 3 + 5 * k, enter ? ice : gold)
  }
}

export function paint(c: Pen, name: Spell, age: number, w: number, h: number, cast: Cast = {}) {
  const t = clamp(age / duration[name])
  const r = Math.min(320, Math.min(w, h) * 0.34)
  const angle = cast.angle ?? 0
  const power = cast.power ?? 1
  c.save()
  c.globalAlpha *= (1 - clamp((t - 0.68) / 0.32)) * clamp(age / 54)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  switch (name) {
    case 'clockwise':
    case 'counterclockwise': {
      const size = Math.min(r * 1.2, Math.max(r * 0.84, (cast.radius ?? r / 2) * 1.7))
      if (name === 'clockwise') split(c, t, size)
      else glacier(c, t, size)
      break
    }
    case 'context':
      whip(c, t, r)
      break
    case 'middle':
      gate(c, t, r * 0.86)
      break
    case 'release':
      sever(c, t, r * (0.7 + 0.42 * power))
      break
    case 'charge': {
      const charge = clamp(age / 1100)
      const size = (0.28 + 0.46 * charge) * r
      const a = age / 420
      seal(c, size, a, false)
      ring(c, size * 1.05, -Math.PI / 2, gold, 1, tau * charge)
      bloom(c, 0, 0, size * 0.52, charge, a * 0.45)
      for (let i = 0; i < 26; i++) {
        const rad = i * 2.4 + a
        const d = size * (1.6 - (seed(i) + age / 930) % 1)
        petal(c, Math.cos(rad) * d, Math.sin(rad) * d, 8, rad + a)
      }
      break
    }
    case 'combo':
      seal(c, r * out(4 * t), t * 2, true)
      for (let i = 0; i < 6; i++) {
        const a = i * tau / 6 + t * 2
        const d = r * 0.78 * out(t * 3)
        bloom(c, d * Math.cos(a), d * Math.sin(a), r * 0.17, t * 3, a)
      }
      debris(c, t, r * 1.44, 60, true)
      break
    case 'flick':
      c.rotate(angle)
      for (let i = -3; i <= 3; i++) {
        const x = r * (1.6 * out(t * 2.15 - 0.04 * Math.abs(i)) - 1.12)
        const y = i * (32 - t * 26)
        shard(c, x - r, y, r, 5, Math.PI / 2)
        flare(c, x, y, 11, ice)
      }
      break
    case 'wheel':
      for (let i = 0; i < 36; i++) {
        const a = seed(i) * tau + 2.6 * t
        const x = Math.sin(a) * r * seed(i + 1)
        const y = ((seed(i + 6) - 0.5) * 1.2 - t * (power || 1)) * r
        if (i % 2) petal(c, x, y, 12 * wave(t), a)
        else shard(c, x, y, wave(t) * 26, 4, a)
      }
      break
    case 'arrival':
    case 'departure':
      passage(c, t, w, h, name === 'arrival')
      break
    case 'selection':
      for (const [x, y, width, height] of cast.rows ?? []) {
        c.beginPath()
        c.moveTo(x, y + height)
        c.lineTo(x + width * out(t * 2), y + height)
        line(c, '#ffb697d9', 1.3)
        flare(c, x + width * out(t * 2), y + height, 5, gold)
      }
      break
    case 'dwell':
      seal(c, 54 * out(t * 3), t * 1.6, true)
      butterfly(c, 0, -14 - wave(t) * 20, 29, -0.25, t * 21)
      break
    case 'double':
      seal(c, 106 * out(t * 3), -t, true)
      debris(c, t, 151, 42, true)
      break
    case 'writing':
    case 'click': {
      const scale = name === 'writing' ? 0.6 : 1
      c.scale(scale, scale)
      ring(c, 74 * out(t * 1.7), t * tau, rose, 0.56)
      bloom(c, 0, 0, 40 * out(t * 3.5), t * 3.5, t)
      debris(c, t, 119, 23, false)
      break
    }
  }
  c.restore()
}
