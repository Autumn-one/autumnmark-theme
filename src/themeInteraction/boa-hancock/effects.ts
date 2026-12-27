import { arrow, clamp, coils, ease, fade, gem, glint, gold, line, pearl, petal, pulse, ring, rose, seed, turn, wash, type Pen } from './jewels'

export const durations = {
  kiss: 610, kick: 960, charge: Infinity, mellow: 1520, haki: 1300, volley: 1960, fracture: 1820,
  arrival: 1260, departure: 940, wheel: 670, flick: 500, dwell: 1400, bloom: 950, sparkle: 440
}
export type Move = keyof typeof durations

function sparks(c: Pen, p: number, radius: number, count = 32) {
  for (let i = 0; i < count; i++) {
    const t = clamp((p - seed(i) * 0.22) / 0.78)
    const a = i * 2.4 + 0.24 * t
    const d = radius * (0.3 + seed(i + 7) * 0.8) * ease(t)
    glint(c, d * Math.cos(a), d * Math.sin(a) + t * t * 14,
      (3 + 11 * seed(2 * i)) * Math.sin(Math.PI * t), i % 3 ? gold : pearl)
  }
}

function kiss(c: Pen, p: number) {
  const hit = ease(p * 4)
  c.save()
  c.translate(65 * (1 - hit), -31 * (1 - hit))
  c.rotate(0.9 - 1.15 * hit)
  wash(c, 51, '#ff2579ba')
  gem(c, 9 + 13 * hit * fade(p, 0.32))
  c.restore()
  if (p < 0.2) return
  const burst = (p - 0.2) / 0.8
  pulse(c, 17 + 35 * ease(burst), 1 - burst)
  sparks(c, burst, 62, 15)
}

function collect(c: Pen, ms: number) {
  const power = clamp(ms / 1000)
  const radius = 37 + 47 * ease(power)
  wash(c, radius * 1.55, '#ff2172ac')
  ring(c, radius * 1.18, '#ffc5815e', 1)
  ring(c, radius * 1.18, pearl, 2, turn * power)
  coils(c, radius, ms * 0.0036)
  gem(c, radius * (0.46 + 0.04 * Math.sin(ms * 0.012)))
  pulse(c, radius * 0.76, 0.8)
  for (let i = 0; i < 24; i++) {
    const t = (ms / 760 + seed(i)) % 1
    const a = i * 2.4 - 1.8 * t
    const d = (1.72 - 1.28 * t) * radius
    glint(c, d * Math.cos(a), d * Math.sin(a), Math.sin(Math.PI * t) * 8)
  }
}

function mellow(c: Pen, p: number, power: number) {
  c.scale(0.76 + 0.5 * power, 0.76 + 0.5 * power)
  const radius = 290 * ease(p * 1.3)
  wash(c, radius + 60, '#ee0e7785')
  for (let i = 0; i < 5; i++) {
    const t = clamp((p - 0.087 * i) * 1.54)
    if (t > 0 && t < 1) pulse(c, 40 + 254 * ease(t), fade(t, 0.36), i % 2 ? '#ff98be' : rose)
  }
  for (let i = 0; i < 32; i++) {
    const angle = i * 2.4
    const d = (0.45 + 0.6 * seed(i)) * radius
    petal(c, Math.cos(angle) * d, Math.sin(angle) * d + 80 * p * p, 4 + 10 * seed(i + 1), angle + 6 * p)
  }
  gem(c, 53 * fade(p, 0.22))
  sparks(c, p, 250)
}

function volley(c: Pen, p: number) {
  const draw = ease(p / 0.31)
  const release = clamp((p - 0.39) / 0.61)
  const radius = 127 * draw
  wash(c, 260 * draw + 1, '#f830888c')
  c.save()
  c.globalAlpha *= fade(release, 0.03)
  coils(c, radius, 4.8 * draw + p)
  ring(c, radius * 1.12, gold, 1.5)
  ring(c, radius * 0.88, '#ffd9d6', 1)
  for (let i = 0; i < 36; i++) {
    c.rotate(turn / 36)
    glint(c, radius * 1.12, 0, i % 3 ? 4 : 11)
  }
  c.restore()
  const scale = draw * (1 - ease(release * 4))
  gem(c, 65 * scale)
  if (release > 0) {
    pulse(c, 56 + 194 * ease(release), 1 - release)
    sparks(c, release, 323, 54)
  }
  for (let i = 0; i < 24; i++) {
    const ready = ease((p - 0.12 * i / 24) * 4)
    const flight = clamp((release - (i % 3) * 0.115) * 1.31)
    const angle = i * turn / 24 + 3.9 * ready + 0.34 * p
    const d = 105 * ready + (255 + 150 * seed(i)) * flight ** 1.65
    c.save()
    c.globalAlpha *= fade(flight, 0.5)
    arrow(c, Math.cos(angle) * d, Math.sin(angle) * d, angle + 1.16 * (1 - draw),
      ready * ((i % 2 ? 0.58 : 0.82) + flight * 0.7))
    c.restore()
  }
}

function shards(c: Pen, p: number, radius: number, count: number) {
  for (let i = 0; i < count; i++) {
    const t = clamp((p - seed(i + 13) * 0.15) / 0.85)
    const a = i * 2.4
    const d = (0.34 + 0.78 * seed(i)) * radius * ease(t * 0.8)
    const size = (3 + 15 * seed(i + 4)) * (1 - t * t)
    c.save()
    c.translate(d * Math.cos(a), d * Math.sin(a) + 127 * t * t)
    c.rotate(i + (i % 2 ? 1 : -1) * 5 * t)
    c.scale(size * (0.62 + 0.42 * Math.sin(i + t * 6)), size)
    c.fillStyle = i % 2 ? '#66748d' : '#919bab'
    c.fill(chip)
    c.fillStyle = '#e5e7ea'
    c.fill(facet)
    c.restore()
  }
}

const chip = new Path2D('M-1 -.6L-.16 -1L.93 -.32L.33 .98L-.84 .42Z')
const facet = new Path2D('M-1 -.6L-.16 -1L.93 -.32L.04 -.15L.33 .98Z')

function fracture(c: Pen, p: number) {
  const seal = ease(p * 3.2)
  const crush = clamp((p - 0.51) * 2.05)
  wash(c, 260 * seal + 1, '#6ca5d48f')
  c.save()
  c.globalAlpha *= 1 - ease(crush * 2.3)
  coils(c, 131 * seal, -5.2 * seal - p)
  ring(c, 156 * seal, '#bcefff', 2)
  ring(c, 161 * seal, '#bcefff74', 1)
  gem(c, 112 * seal)
  c.save()
  c.beginPath()
  c.rect(-120, -120, 240 * clamp((p - 0.16) * 5.2), 240)
  c.clip()
  gem(c, 112 * seal, 1)
  c.restore()
  c.restore()
  const split = clamp((p - 0.3) * 5)
  if (split > 0) {
    c.save()
    c.globalAlpha *= 1 - ease(crush * 1.8)
    c.scale(split, split)
    for (let i = 0; i < 9; i++) {
      c.rotate(-turn / 9)
      const crack = [0, 0, 35, 7, 43, -7, 78, 1, 95, -13, 120, -7, 155 + seed(i) * 36, -41]
      line(c, crack, '#251c34', 7)
      line(c, crack, '#c7faff', 2)
      line(c, [78, 1, 84, 14, 106, 29], '#e2faff', 1.6)
    }
    c.restore()
  }
  if (crush > 0) {
    const d = ease(crush)
    ring(c, 142 + 150 * d, '#d9f9ff', 6 * (1 - crush))
    shards(c, crush, 355, 74)
    sparks(c, crush, 302)
    glint(c, 0, 0, 118 * (1 - d))
  }
}

function kick(c: Pen, p: number) {
  const hit = clamp((p - 0.18) / 0.82)
  c.save()
  c.rotate(-0.56)
  c.scale(ease(p * 5.6), 1)
  c.fillStyle = '#fc366eab'
  c.fill(slash)
  c.scale(0.94, 0.58)
  c.fillStyle = pearl
  c.fill(slash)
  c.restore()
  if (!hit) return
  wash(c, 125 * fade(hit, 0.15), '#ff971d9c')
  glint(c, 0, 0, 108 * (1 - ease(hit)))
  shards(c, hit, 175, 29)
  sparks(c, hit, 174)
}

const slash = new Path2D('M-205 -53 Q-26 19 190 -93 Q-15 60 -205 -53')

function haki(c: Pen, p: number) {
  const r = ease(p / 0.44)
  const front = 48 + 194 * r
  wash(c, front * 1.5, '#cf073ab5')
  ring(c, front, '#ff2347b8', 9 * (1 - p))
  ring(c, front - 5, pearl, 1.5)
  c.save()
  c.rotate(-p * 0.65)
  for (let i = 0; i < 13; i++) {
    c.rotate(turn / 13)
    c.save()
    const length = (0.6 + 0.72 * seed(i)) * r
    c.scale(length, (i % 2 ? -1 : 1) * r)
    const kink = Math.sin(14 * p + i) * 13
    const bolt = [23, 0, 91, -15, 78, 5, 155, 22 + kink, 144, -2, 205, 8, 244, kink - 20, 312, -5]
    line(c, bolt, '#ff2145a8', 13)
    line(c, bolt, '#180919', 8)
    line(c, [144, -2, 161, -32, 195, -38, 222, -67], '#ff8f89', 2)
    line(c, [230, 42, 415, 47], '#ffcaae9a', 1.4)
    c.restore()
  }
  c.restore()
  glint(c, 0, 0, 78 * (1 - p))
  sparks(c, p, 288)
}

function blossom(c: Pen, p: number, large: boolean) {
  const r = ease(3.6 * p)
  const radius = large ? 220 : 90
  wash(c, radius, '#fa37684c')
  if (large) {
    coils(c, 95 * r, 3.8 * r + p)
    ring(c, 111 * r, '#ffcb89a3', 1)
    pulse(c, 74 * r, 0.85)
  }
  for (let i = 0; i < (large ? 47 : 16); i++) {
    const a = 2.4 * i + p * 1.2
    const d = radius * (0.25 + seed(i) * 0.9) * ease(p * 0.85)
    petal(c, Math.cos(a) * d, Math.sin(a) * d * 0.72 + p * p * 52, 4 + 9 * seed(i + 7), a + p * 3)
  }
  gem(c, r * (large ? 35 : 16))
  sparks(c, p, radius)
}

export function paint(c: Pen, move: Move, ms: number, power = 1, angle = 0) {
  const p = clamp(ms / durations[move])
  c.save()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.globalAlpha *= fade(p, 0.66)
  switch (move) {
    case 'kiss':
      kiss(c, p)
      break
    case 'kick':
      kick(c, p)
      break
    case 'charge':
      collect(c, ms)
      break
    case 'mellow':
      mellow(c, p, power)
      break
    case 'haki':
      haki(c, p)
      break
    case 'volley':
      volley(c, p)
      break
    case 'fracture':
      fracture(c, p)
      break
    case 'arrival':
      blossom(c, p, true)
      break
    case 'departure':
      if (p < 0.46) {
        coils(c, 74 * (1 - p), -3 * p)
        gem(c, 55, 1)
      } else {
        const t = (p - 0.46) / 0.54
        shards(c, t, 150, 30)
        sparks(c, t, 135)
      }
      break
    case 'wheel':
      c.rotate(angle)
      for (let i = 0; i < 18; i++) {
        const d = 65 * Math.sin(i * 2.4 + p * 2)
        const x = (p - 0.32) * (120 + seed(i) * 162)
        petal(c, x, d, 5 + seed(i + 1) * 6, i + 4 * p)
        glint(c, x - 12, d * 1.3, 5)
      }
      break
    case 'flick':
      arrow(c, 115 * Math.cos(angle) * ease(p), 115 * Math.sin(angle) * ease(p), angle, 1)
      break
    case 'dwell':
      coils(c, 26 * ease(p * 4), p * turn)
      gem(c, 11)
      break
    case 'bloom':
      blossom(c, p, false)
      break
    case 'sparkle':
      glint(c, 0, -18 * p, 14 * Math.sin(p * Math.PI))
      petal(c, 6 * p, -27 * p, 7, p * 4)
      break
  }
  c.restore()
}
