import {
  arc, butterfly, clamp, ease, face, fade, glint, glow, gold, ice, line, mix, pulse, rose,
  seed, sheet, tag, tau, violet, white, type Pen
} from './paper'

function wing(c: Pen, side: number, r: number, t: number) {
  c.save()
  c.scale(side, 1)
  const sweep = ease((t - 0.09) / 0.38)
  c.rotate((1 - sweep) * 1.14 - 0.09 * Math.sin(t * tau - 2.7))
  c.scale(0.54 + 0.46 * sweep, 1)
  // Stagger the courses from the shoulder out. Loose sheets keep flying past the wingtips.
  for (let row = 6; row >= 0; row--) {
    const k = row / 6
    const count = 16 - row
    for (let j = count - 1; j >= 0; j--) {
      const i = j + row * 19
      const u = (j + 0.45 + (row % 2) * 0.4) / count
      const start = 0.05 + u * 0.21 + seed(i) * 0.09
      const join = ease((t - start) / 0.19)
      if (join <= 0) continue
      const breakaway = clamp((t - 0.68 - seed(i + 90) * 0.17) / 0.23)
      const x = 0.054 + u * (0.91 - 0.41 * k) + 0.014 * seed(i)
      const top = -0.49 * Math.sin(2.54 * u) - 0.19 * u ** 2 - 0.13 * u ** 9
      const bottom = 0.42 * Math.sin(3.33 * u) + 0.11 - 0.34 * u
      const y = mix(top, bottom, k) + 0.038 * Math.sin(t * 11 - u * 4) - 0.018
      const length = 0.14 + 0.09 * u + 0.03 * seed(i)
      const width = 0.066 + 0.046 * Math.sin(u * Math.PI)
      const bend = (0.23 - u * 0.15) * length
      c.save()
      c.globalAlpha *= join * (1 - breakaway)
      c.translate(
        r * (x * join + breakaway * (0.33 + seed(i)) - 0.08 * (1 - join)),
        r * (y * join - (1 - join) * seed(i) * 0.53 + breakaway * (seed(i + 4) - 0.82))
      )
      c.rotate(-0.77 + u * 0.85 + 1.03 * k + (1 - join) * 3.6 + breakaway * 3)
      c.scale(r * (0.45 + 0.55 * join), r * (1 - breakaway * 0.7))
      const a = length / 2
      const b = width / 2
      const tint = ['#f7fcff', '#dae6ff', '#b6c8fb', '#cfdfff', '#97c3ef', '#a8afed', '#907dd8'][row]
      face(c, '#756abb', -a, b, -a, -b, a, -b - bend, a, b - bend + 0.009)
      face(c, tint, -a, b - 0.007, -a, -b, a, -b - bend, a, b - bend)
      face(c, '#ffffff88', -a, -b, a, -b - bend, a * 0.4, -bend)
      face(c, '#5e71ce7a', -a, -b, a * 0.4, -bend, -a, b)
      face(c, white, a * 0.4, -bend, a, b - bend, a, -b - bend)
      c.restore()
    }
  }
  c.restore()
}

export function angel(c: Pen, r: number, t: number, origin: number) {
  c.save()
  c.globalAlpha *= fade(t, 0.86)
  const spread = ease(t * 3.5)
  glow(c, 0, 0, r * 1.23 * spread, '#5146cf', 0.64)
  glow(c, 0, -r * 0.06, r * 0.65 * spread, ice, 0.54)
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4 + t * 0.5
    const length = spread * r * (0.57 + 0.49 * seed(i)) * Math.max(0.64, Math.abs(Math.cos(a)))
    const beam = 0.003 + 0.014 * seed(i + 11)
    face(c, '#b0f3ff44', 0, 0, Math.cos(a - beam) * length, Math.sin(a - beam) * length,
      Math.cos(a + beam) * length, Math.sin(a + beam) * length)
  }
  c.save()
  c.rotate(origin + t * 4)
  for (let i = 0; i < 3; i++) {
    arc(c, r * spread * (0.41 + i * 0.018), i === 1 ? '#b38aff8a' : '#e2faffac', i + 0.6, i * 2, spread * 4.6)
  }
  for (let i = 0; i < 80; i++) {
    c.rotate(tau / 80)
    const a = r * 0.49 * spread
    line(c, i % 5 === 0 ? gold : violet, 1.2, 0, a, 0, a * (i % 5 === 0 ? 1.13 : 1.03))
  }
  c.restore()
  for (let i = 0; i < 68; i++) {
    const p = (t * 1.25 + seed(i + 15)) % 1
    const a = origin + i * 2.4 + p * 3.6
    const radius = r * spread * (0.15 + p * 0.92)
    const x = radius * Math.cos(a)
    const y = radius * Math.sin(a) * 0.72
    const size = r * (0.011 + 0.038 * seed(i)) * pulse(p) * spread
    if (i % 4 === 0) butterfly(c, x, y, size, a + 2.5, t * 46 + i)
    else sheet(c, x, y, size, a + 1.51, i + p * 7)
    if (i % 3 === 0) glint(c, x + 9, y + 13, size * 0.76, white)
  }
  wing(c, -1, r, t)
  wing(c, 1, r, t)
  for (let i = 0; i < 14; i++) {
    const p = clamp((t - 0.31 - 0.25 * seed(i)) * 2.2)
    const x = (i % 2 ? -1 : 1) * r * (0.22 + p * 0.91)
    const y = r * (0.29 + 0.18 * seed(i + 5) - p * (0.43 + seed(i))) + r * 0.047 * Math.sin(p * 8 + i)
    const size = pulse(p) * r * (0.021 + 0.033 * seed(i + 13))
    glow(c, x, y, size * 2.4, '#78ddff', 0.66)
    butterfly(c, x, y, size, Math.sign(x) * 0.72, 23 * p + i)
  }
  const opening = ease((t - 0.06) * 3.5)
  glow(c, 0, 0, r * 0.29 * opening, '#6460ff')
  arc(c, r * 0.19 * opening, gold, 1.6, t * 6, opening * tau)
  c.save()
  c.rotate(0.73 * t + 2 * opening)
  rose(c, r * 0.152 * opening, opening)
  c.restore()
  const flash = pulse((t - 0.31) * 4)
  glow(c, 0, 0, r * 0.33 * flash, white, 0.75 * flash)
  glint(c, 0, -r * 0.18, r * 0.088 * opening, gold)
  rippleBelow(c, r, t)
  c.restore()
}

function rippleBelow(c: Pen, r: number, t: number) {
  c.save()
  c.translate(0, r * 0.5)
  for (let i = 0; i < 4; i++) {
    const p = clamp(t * 1.54 - i * 0.14)
    c.save()
    c.globalAlpha *= pulse(p)
    arc(c, r * p * 0.95, ice, 1.3, 0, tau, 0.116)
    c.restore()
  }
  c.restore()
}

function blast(c: Pen, x: number, y: number, size: number, t: number) {
  if (t <= 0 || t >= 1) return
  const wave = size * ease(t)
  c.save()
  c.translate(x, y)
  c.globalAlpha *= fade(t, 0.46)
  glow(c, 0, 0, wave * 1.27, '#ff3a14', 0.94)
  for (let i = 0; i < 19; i++) {
    c.rotate(2.4)
    const length = wave * (0.34 + seed(i + 9) * 0.86)
    const base = wave * (0.09 + seed(i + 4) * 0.13) * (1 - t)
    face(c, i % 3 ? '#ff9732' : '#fff4b9', -base, 0, 0, -length, base, -wave * 0.16)
    face(c, gold, 0, -length * 1.42, base * 0.14, -length * 1.24, 0, -length * 1.11)
  }
  glow(c, 0, 0, wave * 0.58, '#ffffcf')
  arc(c, wave * 1.31, '#ffe6a4b0', 2.1 * (1 - t), 0, tau, 0.52)
  c.restore()
}

export function detonate(c: Pen, r: number, t: number) {
  for (let i = 0; i < 6; i++) {
    const p = t * 1.8 - 0.16 * i
    if (p < 0) continue
    const angle = i * tau / 6 - t * 3
    const x = r * Math.cos(angle) * 0.56
    const y = r * Math.sin(angle) * 0.56
    if (p < 0.35) tag(c, x, y, r * 0.31 * ease(p * 7), angle + 1.6, true)
    blast(c, x, y, r * 0.61, (p - 0.23) * 1.34)
  }
}

// The two walls recede to the same vanishing point. The ignition front travels toward the reader.
export function abyss(c: Pen, w: number, h: number, t: number, origin: number) {
  const open = ease((t - 0.08) / 0.32)
  const heat = ease((t - 0.26) / 0.33)
  const extent = Math.min(w * 0.46, h * 0.94)
  c.save()
  c.globalAlpha *= fade(t, 0.8)
  const width = extent * open
  const height = h * 0.86 * open
  const top = -height * 0.42
  const bottom = height * 0.58
  glow(c, 0, 0, extent * open * 1.2, '#0c1331', 0.94)
  const fire = c.createLinearGradient(0, top, 0, bottom)
  fire.addColorStop(0, '#ffefa6')
  fire.addColorStop(0.33, '#e23e19')
  fire.addColorStop(0.75, '#420d21')
  fire.addColorStop(1, '#250e2100')
  c.save()
  c.globalAlpha *= heat
  c.fillStyle = fire
  c.beginPath()
  c.moveTo(0, top)
  c.lineTo(width * 0.64, bottom)
  c.lineTo(-width * 0.64, bottom)
  c.fill()
  c.restore()
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    face(c, '#121f42', 0, top, width, top * 0.57, width, bottom, width * 0.53, bottom)
    for (let row = 0; row < 20; row++) {
      const depth = ((row + 1) / 20) ** 1.48
      const x = depth * width
      const edge = top + height * depth * 0.19
      const y = top + height * depth * 1.85
      const hot = heat > depth * 0.92
      for (let j = 0; j < 17; j++) {
        const i = j + 17 * row
        const v = (j + seed(i) * 0.5) / 17
        const py = mix(edge, y, v)
        if (py > bottom) break
        const curl = seed(i) * 0.044 * x
        const a = (0.012 + 0.04 * Math.sqrt(depth)) * width
        const b = 0.074 * height * depth
        c.save()
        c.globalAlpha *= 0.74 + seed(i + 7) * 0.26
        c.translate(x + curl, py)
        c.transform(1, v * 1.1 + 0.15, -0.14, 1, 0, 0)
        const paper = hot && v > 0.42 ? ['#ffb27b', '#ffdbc0', '#e06756'] : ['#4a70a0', '#8ea2d1', '#29365c']
        face(c, paper[i % 3], -a, -b, a, -b * 0.83, a, b, -a, b * 0.83)
        face(c, '#39224550', -a, b * 0.83, a, b, a, -b * 0.7)
        if (row > 4 && i % 3 === 0) {
          line(c, '#591f3d', 1.5, -a * 0.43, -b * 0.64, -a * 0.43, b * 0.36, a * 0.21, b * 0.36, a * 0.21, -b * 0.4)
        }
        c.restore()
      }
    }
    for (let j = 0; j < 64; j++) {
      const p = j / 64
      const x = width * p
      const y = top + p * height * 0.19 + p * Math.sin(t * 19 + p * 24) * 13
      const d = width * 0.026
      face(c, '#1b4167bd', x, y, x + d, y - p * 8, x + d, y + p * 88, x, y + p * 74)
      line(c, '#9adffd', 1.1, x, y, x + d, y - p * 8)
      glint(c, x, y - seed(j) * 21, p * 4, ice)
    }
    line(c, heat > 0.1 ? '#ffebac' : ice, 2.2, 0, top, width * 0.54, bottom)
    for (let i = 0; i < 36; i++) {
      const p = (seed(i) + t * 1.78) % 1
      const x = width * (0.06 + 0.92 * p)
      const y = top + p * height * (0.71 + 0.12 * Math.sin(i)) - height * seed(i + 2) * pulse(p)
      sheet(c, x, y, extent * 0.041 * pulse(p) * open, -t * 9 + i, p * 7, i % 3 ? '#ffa499' : violet)
    }
    c.restore()
  }
  for (let i = 0; i < 14; i++) {
    const depth = (i + 1) / 14
    const p = (t - 0.25 - depth * 0.36) / 0.38
    blast(c, width * depth * (seed(i) - 0.5) * 0.89, top + depth * height, extent * (0.08 + depth * 0.21), p)
  }
  glow(c, 0, top, width * 0.37, gold, heat)
  for (let i = 0; i < 110; i++) {
    const p = (seed(i + 5) + t * 1.64) % 1
    const x = (seed(i + 9) - 0.5) * width * (0.65 + p * 0.74)
    const y = top + height * (1 - p) * (0.47 + seed(i) * 0.53)
    const size = heat * pulse(p) * (0.6 + seed(i + 35) * 1.5)
    face(c, i % 3 ? gold : white, x - size, y, x - size * 6, y + size * 8, x + size, y)
  }
  for (let i = 0; i < 19; i++) {
    const p = (t * 1.38 + i / 19) % 1
    const angle = origin - t * 5.5 - i * 2.4
    const x = extent * Math.cos(angle) * (0.31 + 0.68 * p)
    const y = extent * Math.sin(angle) * (0.26 + 0.34 * p)
    tag(c, x, y, extent * pulse(p) * (0.037 + 0.077 * p) * ease(t * 7), angle - t * 3, t > 0.24 + seed(i) * 0.25)
  }
  c.restore()
}
