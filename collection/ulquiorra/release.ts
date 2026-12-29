import { clamp, ease, noise, tau, type Pen } from './api'
import { at, bolt, burst, disk, flare, glint, glow, ice, ink, jade, line, mint, path, rain, ring, ripple, shard } from './ink'

const membrane = new Path2D('M4 9 Q31 1 50 -40 L61 -75 64 -62 Q117 -99 149 -95 Q121 -89 113 -68 Q142 -41 153 10 Q131 -9 122 25 Q104 2 94 33 Q71 10 61 50 Q48 23 18 44 L26 30 6 26Z')
const web = new Path2D('M19 16 Q48 -8 63 -52 Q105 -80 134 -91 Q100 -80 81 -53 L95 -58 Q115 -45 121 19 Q107 -46 79 -46 Q94 -24 94 27 Q83 -31 72 -39 Q76 -5 61 44 Q68 -9 64 -31 Q52 2 19 16')
const tip = new Path2D('M9 11 Q49 -13 61 -66 L62 -55 Q103 -87 144 -94 Q101 -84 66 -46 Q52 -6 9 11')

// The leading edge unfolds before the membrane. The wing tips settle after the first beat.
export function wings(c: Pen, t: number, scale: number) {
  const open = ease((t - .11) / .37)
  const beat = Math.sin((t - .18) * 11) * (1 - clamp(t)) * .22
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side * scale * (.12 + open * .88), scale * (.1 + ease(t * 4) * .9))
    c.rotate(.94 * (1 - open) + beat)
    const gradient = c.createLinearGradient(0, -75, 15, 40)
    gradient.addColorStop(0, '#122530')
    gradient.addColorStop(.55, '#040a13')
    gradient.addColorStop(1, '#133a40')
    path(c, membrane, gradient, ink, 1.6)
    path(c, web, '#25505b')
    path(c, tip, '#48f1bb')
    for (let i = 0; i < 18; i++) {
      const x = 10 + noise(i + 47) * 94
      const u = (noise(i + 28) + t * 1.5) % 1
      shard(c, x + u * 35, 25 + u * 58, (1 - u) * 6, 1.25 - u * 2, i % 3 ? ink : mint)
    }
    c.restore()
  }
}

export function eclipse(c: Pen, t: number, start: number) {
  const p = ease(t * 3.4)
  const r = p * 77
  glow(c, 0, 0, r * 1.85, '#006a66')
  ring(c, 85, ink, 3, start, p * tau)
  ring(c, 89, mint, 1.5, start + .07, p * tau)
  disk(c, 0, 0, r, '#c6fff1')
  disk(c, 7 * p, -6 * p, r * .965, ink)
  for (let i = 0; i < 36; i++) {
    const a = start + i * tau / 36 + t * 2
    const d = 93 + 4 * Math.sin(i + t * 14)
    shard(c, d * Math.cos(a), d * Math.sin(a), i % 9 ? 2.6 : 7, a + 1, i % 3 ? jade : ink)
  }
  rain(c, t * 1.4, 92, 126)
  wings(c, t, .98)
  const open = ease((t - .17) * 4)
  at(c, 0, 0, 0, open, () => {
    glow(c, 0, 0, 61)
    path(c, 'M0 96Q-6 31-17 20L-13 48-28 1-39-48-15-21 0-53 15-21 39-48 28 1 13 48 17 20Q6 31 0 96Z', '#ddfff7', jade)
    path(c, 'M0 91-5 25-21 0 0-35 21 0 5 25Z', ink)
    flare(c, t * 1.6, 20, true)
    glint(c, 14, -16, 26, ice, -.3)
  })
  if (t > .27) {
    const v = (t - .27) / .73
    ripple(c, v, 147, .39, '#35ecb3')
    burst(c, v, 67, 148)
    for (const s of [-1, 1]) bolt(c, s * 17, 10, s * (92 + v * 39), 62 * Math.sin(8 * v), .85, Math.floor(t * 16) + s)
  }
}

const spearBody = new Path2D('M-130 0 -84-7 -87-4 -39-6 -57-10 -18-5 0-9 22-5 58-13 42-6 88-8 81-4 136 0 84 6 88 3 50 8 56 4 17 6 0 11 -22 5 -62 11 -48 5 -91 6 -85 4Z')
const spearLight = new Path2D('M-126 0 -68-3 -83-1 -20-3 0-6 31-2 94-4 80-2 133 0 61 3 68 1 14 4 0 7 -19 2 -67 4 -56 2Z')
export function lance(c: Pen, t: number, angle: number, length: number) {
  at(c, 0, 0, angle, length, () => {
    c.save()
    c.scale(1, .29)
    glow(c, 0, 0, 146, '#26da92')
    c.restore()
    path(c, spearBody, '#09ffa4', '#007a5f', 1.5)
    path(c, spearLight, ice)
    for (const s of [-1, 1]) {
      const seed = Math.floor(t * 14) + s * 18
      bolt(c, s * 17, -2, s * 116, 20 * Math.sin(t * 14 + s), 1.15, seed)
      bolt(c, s * 82, -2, s * 26, 19 * s, .7, seed + 4)
      glint(c, s * 92, 0, 16, ice, t * 3)
    }
    glint(c, 0, 0, 46, ice, Math.PI / 2)
  })
}

export function forge(c: Pen, seconds: number) {
  const p = ease(seconds / 1.6)
  const r = 55 + p * 42
  const a = seconds * 3
  for (let i = 0; i < 3; i++) {
    at(c, 0, 0, a + i * tau / 3, 1, () => {
      ring(c, r, ink, 2, 0, 4.9, .46)
      ring(c, r - 4, '#04c687', 1.6, 1, 4, .46)
      glint(c, r, 0, 9, mint, a)
    })
    burst(c, (seconds + i / 3) % 1, 15, r * 1.22, true, i * 14)
  }
  flare(c, seconds, 10 + p * 19)
  lance(c, seconds, -.54 + .06 * Math.sin(a), p)
}

function impact(c: Pen, v: number) {
  if (v < 0 || v >= 1) return
  const h = ease(v * 4.8)
  const seed = Math.floor(v * 17)
  glow(c, 0, 0, 144 * h, '#0ac880')
  for (let i = 0; i < 23; i++) {
    const a = i * 2.4
    const distance = h * (66 + 69 * noise(i + 35))
    const x = Math.cos(a) * distance
    const y = Math.sin(a) * distance
    if (i % 2) bolt(c, 0, 0, x, y, 1.02 * (1 - v) + .45, seed + i)
    else shard(c, x * .45, y * .45, distance * .5, a, i % 4 ? ink : jade)
  }
  at(c, 0, 0, 0, h, () => {
    path(c, 'M-138 4-43-2 -61-32 -19-8 -37-99 -14-63 3-153 8-97 33-115 13-24 45-49 33-6 137 4 44 7 11 17-34 9Z', '#00dda5b8', jade, 1.2)
    path(c, 'M-132 4-21-1 -25-55 -10-25 3-142 2-49 20-78 9-6 128 4 14 4 2 16 -19 5Z', '#f4fff9')
  })
  for (let i = 0; i < 3; i++) {
    at(c, 0, -i * 25 * h + 5, -.06 + i * .04, 1, () => ripple(c, v - .1 * i, 142 - i * 23, .24, ink))
  }
  burst(c, v, 73, 146)
  for (let i = 0; i < 32; i++) {
    const s = i % 2 ? 1 : -1
    const x = s * (12 + noise(i + 27) * 115) * h
    const y = 6 - 94 * Math.sin(v * 2.72) * noise(i + 8)
    shard(c, x, y, 1 + 7 * noise(i + 20), i + v * 7, i % 4 ? ink : jade)
  }
  glint(c, 0, 0, 35, ice, v)
}

export function detonate(c: Pen, t: number, start: number) {
  const turn = ease(t / .43)
  const angle = start - turn * tau * 1.35
  if (t < .56) {
    const collapse = 1 - ease((t - .35) / .21)
    const radius = 95 * collapse
    ring(c, radius, ink, 4, start, -turn * tau)
    ring(c, radius + 4, mint, 2, start, -turn * tau)
    for (let i = 0; i < 6; i++) {
      const a = angle + i * tau / 6
      at(c, Math.cos(a) * radius, Math.sin(a) * radius, a - 1.15, collapse, () => {
        shard(c, 0, 0, 22, 0, ink)
        shard(c, 2, 0, 18, 0, mint)
        bolt(c, -20, 0, -64, 4, 1, i + Math.floor(28 * t))
      })
    }
    burst(c, t * 2, 55, 128, true)
    const drop = clamp((t - .29) / .215) ** 2
    at(c, 0, -32 * (1 - drop), 0, 1, () => lance(c, t, -Math.PI * (.5 + 1.6 * (1 - turn)), (.36 + turn * .52) * (1 - .65 * drop)))
  }
  impact(c, (t - .41) / .59)
}

export function throwLance(c: Pen, t: number) {
  const progress = ease(t / .64)
  at(c, 0, 0, -.63, 1, () => {
    for (let i = 0; i < 13; i++) {
      const x = progress * 150 - 69
      const y = (noise(i) - .5) * 65
      line(c, x - 5, y, x - 60 - noise(i + 4) * 38, y, i % 3 ? '#0a987e91' : ink, .55 + noise(i + 9) * 2.1)
    }
    at(c, progress * 111 - 71, 0, 0, 1, () => lance(c, t, 0, .7))
    at(c, 67, 0, .63, .57, () => impact(c, (t - .38) / .62))
  })
}
