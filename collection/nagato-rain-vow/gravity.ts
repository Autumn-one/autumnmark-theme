import { clamp, disk, facet, flower, glint, glow, iris, out, ring, seed, stone, stroke, tau, type Pen } from './ink'

const { sin, cos } = Math

function orbit(c: Pen, t: number, radius: number, tilt: number, front: boolean) {
  const start = front ? 0 : Math.PI
  const y = radius * .27
  ring(c, 0, 0, radius, '#7543c652', 6, y, tilt, start, start + Math.PI)
  ring(c, 0, 0, radius, '#6439af', 2.4, y, tilt, start, start + Math.PI)
  ring(c, 0, 0, radius, '#f6eaff', 1.3, y, tilt, start, start + Math.PI)
  c.save()
  c.rotate(tilt)
  for (let i = 0; i < 16; ++i) {
    const a = (t * 12 + i * 2.39996) % tau
    if ((a < Math.PI) !== front) continue
    const x = radius * cos(a)
    const z = y * sin(a)
    if (i % 5) stone(c, x, z, 3 + seed(i) * 6, i + t * 6, front)
    else glint(c, x, z, 8 + 5 * cos(i + t * 14), '#b873ff')
  }
  c.restore()
}

function faultLines(c: Pen, radius: number, time: number, rays: number) {
  for (let i = 0; i < rays; i++) {
    const u = (time * 1.8 + i / rays) % 1
    const points = []
    const a = i * 2.4 + time * 1.7
    for (let n = 0; n <= 12; n++) {
      const r = radius + (n / 12) * (64 + 130 * seed(i + 80)) * Math.sin(u * Math.PI)
      const kink = .31 * (seed(n + i * 12) - .5) * Math.sin(n * Math.PI / 12)
      points.push(r * cos(a + kink), r * sin(a + kink))
    }
    c.save()
    c.globalAlpha *= Math.sin(u * Math.PI) ** 2
    stroke(c, '#9e6ce46a', 8, ...points)
    stroke(c, '#7444ce', 3.2, ...points)
    stroke(c, '#fffaff', 1.7, ...points)
    glint(c, points[0], points[1], 12, '#e293ff')
    c.restore()
  }
}

// The back arcs pass behind a growing shell. Project fragments onto its lit hemisphere as they land.
export function planet(c: Pen, t: number, compact: boolean) {
  const pull = out(t * 2)
  const shell = out((t - .26) * 1.55)
  const core = 32 * out(t * 6) + 65 * shell
  const finish = out((t - .78) * 4.55)
  c.save()
  c.translate(0, -62 * pull + 30 * finish)
  c.scale(1 - finish * .33, 1 - finish * .33)
  glow(c, 0, 0, 320 * pull + 1, '#835add')
  for (let i = 0; i < (compact ? 55 : 104); ++i) {
    const u = (t * 1.45 + seed(i)) % 1
    const a = i * 2.4 + 3.7 * u
    const r = 485 - u * u * (490 - core)
    const x = cos(a) * r
    const y = sin(a) * r * .82 + 140 * (1 - u)
    const scale = (2 + 18 * seed(i + 20) ** 3) * out(u * 4)
    c.save()
    c.globalAlpha *= clamp(u * 7) * clamp((1 - t) * 4) * pull
    stroke(c, i % 3 ? '#6739be8c' : '#c085ff', scale * .21, x * 1.26 + y * .09, y * 1.26 - x * .09, x, y)
    stone(c, x, y, scale, a + 7 * t, i % 3 === 0)
    c.restore()
  }
  faultLines(c, core, t, compact ? 4 : 8)
  const tilt = -.36 + sin(t * 5) * .21
  for (const front of [false, true]) {
    orbit(c, t, 1 + 191 * pull, tilt, front)
    orbit(c, t + 1.4, 1 + 148 * pull, tilt + .48, front)
    if (front) break
    glow(c, 0, 0, core * 1.9 + 1, '#cf86ff')
    disk(c, 0, 0, core + 3, '#fff')
    disk(c, 0, 0, core, '#17132d')
    c.save()
    c.clip()
    c.rotate(t * .88)
    c.globalAlpha *= shell
    for (let i = 0; i < 115; ++i) {
      const a = i * 2.39996
      const d = Math.sqrt(i / 114)
      const x = cos(a) * d
      const y = sin(a) * d
      stone(c, x * core, y * core, core * (.2 - .08 * d), a + .62, x + y < -.3)
    }
    const shadow = c.createRadialGradient(-core * .34, -core * .45, 0, 0, 0, core + 1)
    shadow.addColorStop(0, '#fff4dd4a')
    shadow.addColorStop(.55, '#5736821a')
    shadow.addColorStop(.93, '#130e36d9')
    shadow.addColorStop(1, '#d094ff')
    disk(c, 0, 0, core, shadow)
    c.restore()
    ring(c, 0, 0, core + 4, '#6131a2', 1.5)
  }
  const impact = clamp((t - .53) * 3.1)
  c.globalAlpha *= sin(impact * Math.PI)
  glint(c, -core * .71, -core * .71, 57, '#dc9cff')
  ring(c, 0, 0, core + impact * 275, '#ab83f8', 4 * (1 - impact) + .3)
  if (impact > 0) ring(c, 0, 0, core + impact * 275 - 6, '#fff', 2)
  c.restore()
}

function spirit(c: Pen, i: number, t: number, spread: number) {
  const u = (t * 1.31 + seed(i + 31)) % 1
  const wave = (i % 2 ? 1 : -1) * (.28 + seed(i) * .85)
  const hue = i % 3 === 0 ? '#faab43' : i % 3 === 1 ? '#08aa89' : '#248587'
  const w = (1.9 + seed(i * 5) * 6) * sin(u * Math.PI)
  const points = []
  for (let n = 0; n <= 15; n++) {
    const f = Math.max(0, u - (15 - n) * .016)
    const x = spread * wave * sin(f * 1.74) + 36 * sin(i + f * 10) * f
    const y = 77 - f * (383 + 132 * seed(i)) + 28 * cos(i + f * 5)
    points.push(x, y)
  }
  const x = points[30]
  const y = points[31]
  c.save()
  c.globalAlpha *= clamp((1 - u) * 5) * clamp(u * 8)
  const gradient = c.createLinearGradient(0, points[1], 0, y)
  gradient.addColorStop(0, hue + '00')
  gradient.addColorStop(1, hue)
  stroke(c, gradient, w + 1, ...points)
  stroke(c, '#fffeecb0', w * .28 + .1, ...points.slice(-18))
  glow(c, x, y, w * 4 + 1, hue)
  disk(c, x, y, w + 1, '#fffff6')
  if (i % 4 === 0) {
    const flame = w * 2.8
    c.beginPath()
    c.moveTo(x, y - flame * 1.7)
    c.bezierCurveTo(x - flame * .18, y, x - flame * 1.8, y, x, y + flame * .77)
    c.bezierCurveTo(x + flame * 1.25, y + flame * .2, x, y - flame, x, y - flame * 1.7)
    c.fillStyle = hue + 'aa'
    c.fill()
    glint(c, x, y, 14 * (1 + u), '#ffda71')
  }
  c.restore()
}

export function returnLights(c: Pen, t: number, small: boolean) {
  const opening = out(t * 2.8)
  const lift = out((t - .2) * 1.35)
  c.save()
  c.translate(0, 90 * opening - 105 * lift)
  c.scale(opening, opening)
  const beam = c.createLinearGradient(0, -350, 0, 85)
  beam.addColorStop(0, '#47f7b400')
  beam.addColorStop(.8, '#35d9b85e')
  beam.addColorStop(1, '#ffd88b88')
  facet(c, beam, -72, 85, -219, -350, 219, -350, 72, 85)
  glow(c, 0, 46, 217, '#37c8a4')
  for (let j = 0; j < 6; j++) {
    const u = (t * 1.52 + j / 6) % 1
    const r = 15 + u * 216
    ring(c, 0, 79 - u * 16, r, j % 2 ? '#168f8b' : '#dfa148', 3 - u * 2, r * .21, 0, -t * 6 + j, -t * 6 + j + 4.4)
    ring(c, 0, 76 - u * 16, r, '#fffef1', 1.7, r * .21)
  }
  for (let i = 0; i < (small ? 21 : 42); ++i) spirit(c, i, t, 240)
  for (let i = 0; i < 6; i++) {
    const a = i * tau / 6 - t * 4.4
    const r = 95 + lift * 105
    const x = cos(a) * r
    const y = sin(a) * r * .6 - lift * 62
    const s = 11 + 7 * (1 + sin(a))
    ring(c, 0, -lift * 62, r, '#e9aa49', 1.8, r * .6, 0, a, a + .8)
    flower(c, x, y, s, -t * 2 + i)
  }
  flower(c, 0, 42 - lift * 52, 16 + 66 * lift, -t * 2)
  glint(c, 0, 42 - lift * 52, 46 * sin(t * Math.PI))
  c.restore()
}

export function pressure(c: Pen, t: number, large: boolean, water: boolean, small: boolean) {
  const force = out(t * 1.24)
  const radius = (large ? 335 : 117) * force
  glow(c, 0, 0, radius + 2, water ? '#3cc9ea' : '#9d89fb')
  const count = small ? 38 : 74
  for (let i = 0; i < count; ++i) {
    c.save()
    const a = i * tau / count + .07 * seed(i)
    const r = radius * (.6 + .6 * seed(i))
    const width = (.6 + seed(i + 6) * 3.2) * (large ? 1.5 : 1)
    c.rotate(a)
    const color = water || i % 2 ? '#4989c8' : '#694ebc'
    facet(c, color + '9d', r * .46, 0, r, -width, r * 1.23, 0, r, width)
    facet(c, '#fff', r * .65, 0, r, -width * .5, r * 1.28, .6)
    if (water || i % 4) {
      const y = 2 + sin(a + t * 6) * r * .08
      disk(c, r, y, width, color)
      disk(c, r - width * .28, y - width * .2, width * .61, '#eafbff')
    } else stone(c, r, 0, width * 1.95, a * 5 + t * 4)
    c.restore()
  }
  for (let j = 0; j < (large ? 6 : 3); ++j) {
    const f = clamp(t * 1.3 - j * .09)
    const r = 1 + (large ? 340 : 116) * out(f) * (1 - j * .067)
    c.save()
    c.globalAlpha *= (1 - f) * out(f * 18)
    const tilt = sin(j * 4) * .2
    const h = j % 2 ? r * .43 : r
    ring(c, 0, 0, r, water ? '#037798' : '#7158b3', 7, h, tilt)
    ring(c, 0, 0, r, '#fff', 4, h, tilt)
    ring(c, 0, 0, r + 7, '#61b6eb', 1.3, h + 7, tilt)
    c.restore()
  }
  if (large) {
    c.save()
    c.globalAlpha *= clamp(1 - t * 1.27)
    for (let i = 0; i < 29; i++) {
      const a = i * 2.4 + t * .15
      const r = radius * (.6 + .39 * seed(i))
      const x = cos(a) * r
      const y = sin(a) * r
      if (water || i % 4 === 0) glint(c, x, y, 8 + 19 * seed(i + 12), '#7fe1f4')
      else stone(c, x, y, (3 + seed(i + 31) * 17) * force, a + t * 9, i % 3 === 0)
    }
    c.restore()
  }
  if (!water) iris(c, (large ? 38 : 17) * (1 - t) * out(t * 22))
}

export function vortex(c: Pen, t: number, hold: boolean, dwell: boolean) {
  const power = out(t * 2)
  const radius = hold ? 118 - t * 46 : 135 - t * 75
  const hue = dwell ? '#3da2ae' : '#8359c8'
  glow(c, 0, 0, radius * 1.38, hue)
  for (let i = 0; i < 6; i++) {
    c.save()
    c.rotate(i * tau / 6 + t * 3)
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(radius, 0, radius, -radius, 0, -radius)
    c.bezierCurveTo(radius * .78, -radius, radius * .6, 0, 0, 0)
    c.fillStyle = i % 2 ? hue + 'a6' : '#3c2950b0'
    c.fill()
    ring(c, 0, 0, radius, hold && t * 6 > i ? '#e69542' : '#7964ad', 1.6, radius, 0, .02, .98)
    ring(c, 0, 0, radius + 6, '#9b6ee3', 1, radius + 6, 0, .06, .93)
    if (hold && t * 6 > i) {
      glint(c, radius, 0, 16, '#fa8a4f')
      ring(c, 0, 0, 10 + i * 7, '#382751', 1.4)
    }
    c.restore()
  }
  for (let i = 0; i < 31; i++) {
    const f = (seed(i) + t * 1.56) % 1
    const a = i * 2.4 + f * 3.4
    const r = (1 - f) ** 2 * 211
    const size = 9 * sin(f * Math.PI)
    if (hold || dwell) disk(c, r * cos(a), r * sin(a), size * .42, i % 2 ? hue : '#f9b971')
    else {
      stroke(c, '#7c4dcc94', 1.4, r * cos(a), r * sin(a), (r + 21) * cos(a - .24), (r + 21) * sin(a - .24))
      stone(c, r * cos(a), r * sin(a), size, a)
    }
  }
  if (hold) faultLines(c, radius, t, Math.ceil(t * 6))
  if (hold || dwell) iris(c, 6 + power * 28)
  else {
    disk(c, 0, 0, 30 * power * (1 - t ** 5), '#211830')
    ring(c, 0, 0, 30 * power * (1 - t ** 5), '#fff', 2)
  }
}
