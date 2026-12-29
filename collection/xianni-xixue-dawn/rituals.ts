import type { Pen } from './api'
import {
  arc,
  azure,
  blue,
  bronze,
  butterfly,
  clamp,
  coral,
  crystal,
  flare,
  glint,
  glow,
  gold,
  line,
  metal,
  noise,
  out,
  pearl,
  phase,
  pill,
  ruby,
  shatter,
  shock,
  stream,
  stroke,
  tablet,
  tau,
  wash
} from './jade'

const spear = new Path2D('M0-144L15-49L8-39L19-34L0 0L-19-34L-8-39L-15-49Z')
const bevel = new Path2D('M0-144L15-49L8-39L19-34L0 0Z')
const lotus = new Path2D('M0-66Q28-40 0-18Q-28-40 0-66ZM0-55L7-42L0-29L-7-42Z')
const arch = new Path2D(
  'M-66 0V-92H-79L-75-100H-64L-57-112H-48L-41-135H-34L-24-143L0-165L24-143L34-135H41L48-112H57L64-100H75L79-92H66V0H49V-88Q42-118 0-132Q-42-118-49-88V0Z'
)

function rays(c: Pen, t: number, end: number, cold = false) {
  c.save()
  c.rotate(t * (cold ? -1 : 1))
  for (let i = 0; i < 68; i++) {
    c.rotate(2.4)
    const phase = (noise(i) + t * 0.97) % 1
    const r = end * (0.47 + phase * 0.52)
    const width = 1 + 7 * noise(i + 32)
    const light = cold && i % 2 ? azure : i % 3 ? gold : coral
    c.save()
    c.globalAlpha *= Math.sin(phase * Math.PI)
    c.beginPath()
    c.moveTo(-width, -38)
    c.lineTo(0, -r)
    c.lineTo(width, -38)
    c.fillStyle = light + '69'
    c.fill()
    line(c, 0, -r * 0.53, 0, -r, light, 0.93)
    glint(c, 0, -r, width, light)
    c.restore()
  }
  c.restore()
}

function dial(c: Pen, a: number) {
  const brass = metal(c, 170)
  const fill = c.createRadialGradient(0, 0, 6, 0, 0, 180)
  fill.addColorStop(0, '#fcaa64')
  fill.addColorStop(0.44, '#731027')
  fill.addColorStop(0.68, '#530e26')
  fill.addColorStop(0.84, '#ac0e2c')
  fill.addColorStop(1, '#510a24')
  c.save()
  c.rotate(a)
  for (let i = 0; i < 24; i++) {
    c.rotate(tau / 24)
    crystal(c, 0, -139, 0.38, i % 3 ? 53 : 73, 2)
  }
  c.beginPath()
  c.arc(0, 0, 169, 0, tau)
  c.fillStyle = fill
  c.fill()
  for (const r of [29, 67, 72, 115, 120, 143, 149, 164, 169, 185]) {
    c.beginPath()
    c.arc(0, 0, r, 0, tau)
    stroke(c, brass, r % 2 ? 3 : 1.2)
  }
  for (let i = 0; i < 120; i++) {
    c.rotate(tau / 120)
    const strong = i % 5 === 0
    line(c, 0, -163, 0, strong ? -149 : -155, strong ? pearl : gold, strong ? 2.3 : 1.15)
    if (strong) {
      line(c, 0, -143, 0, -120, gold)
      glint(c, 0, -185, i % 3 ? 5 : 12, pearl)
    }
  }
  c.fillStyle = pearl
  c.font = 'bold 16px STKaiti, KaiTi, serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.rotate(tau / 48)
  for (const mark of '壬子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥') {
    c.fillText(mark, 0, -131)
    c.rotate(tau / 24)
  }
  c.rotate(-a * 1.8 - tau / 48)
  for (let i = 0; i < 8; i++) {
    c.rotate(tau / 8)
    c.fillStyle = '#b51937'
    c.fill(lotus, 'evenodd')
    c.strokeStyle = '#ffc576'
    c.lineWidth = 1.3
    c.stroke(lotus)
    for (let j = 0; j < 3; j++) {
      const y = -83 - 11 * j
      const gap = [0, 4, 5, 1, 7, 3, 2, 6][i] & (1 << j) ? 0 : 5
      line(c, -20, y, -gap, y, gold, 5)
      line(c, gap, y, 20, y, gold, 5)
    }
    pill(c, 0, -69, 5)
  }
  c.restore()
}

function needle(c: Pen, a: number) {
  c.save()
  c.rotate(a)
  for (const tone of [coral, pearl]) {
    c.fillStyle = tone
    c.fill(spear)
    c.fillStyle = '#68102d96'
    c.fill(bevel)
    c.strokeStyle = gold
    c.lineWidth = 2
    c.stroke(spear)
    flare(c, 0, -144, 31)
    c.rotate(Math.PI)
  }
  pill(c, 0, 0, 20)
  c.restore()
}

function palace(c: Pen, t: number) {
  if (t <= 0) return
  const lift = out(t * 2.05)
  c.save()
  c.translate(0, 32)
  c.scale(0.92 * lift, lift * 1.2)
  const g = c.createLinearGradient(0, -140, 0, 0)
  g.addColorStop(0, '#cb622d')
  g.addColorStop(0.4, '#ffcf70')
  g.addColorStop(1, '#fffdf1')
  c.fillStyle = g
  c.fillRect(-53, -103, 106, 106)
  c.fillStyle = pearl
  c.fill(arch)
  c.strokeStyle = ruby
  c.lineWidth = 4
  c.stroke(arch)
  c.fillStyle = metal(c, 84)
  c.fill(arch)
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    line(c, 57, -90, 57, 0, ruby, 5)
    line(c, 65, -91, 65, 0, pearl, 2)
    tablet(c, 78, -49, 59, 0)
    c.fillStyle = '#9d1133'
    c.fillRect(46 - (1 - lift) * 45, -101, (1 - lift) * 45, 103)
    c.restore()
  }
  for (let i = 0; i < 12; i++) {
    const x = 51 + i * 6
    const y = i * (4 + i * 0.42)
    line(c, -x, y, x, y, ruby, 3)
    line(c, -x, y - 2, x, y - 2, gold, 2)
  }
  glint(c, 0, -165, 28, bronze)
  flare(c, 0, -165, 86)
  flare(c, 0, -22, 178, pearl)
  c.restore()
}

export function compass(c: Pen, t: number, angle: number) {
  const rise = out(t * 4)
  const turn = out(t / 0.62)
  const unlock = phase(t, 0.54, 1)
  const tip = out(unlock * 2)
  const size = (0.18 + 0.82 * rise) * (1 - 0.45 * tip)
  wash(c, 278 * rise, '#a30e34', 0.55)
  c.save()
  rays(c, t, (260 - 38 * tip) * rise)
  c.translate(0, 48 * tip)
  c.scale(size, size * (0.42 + 0.54 * turn - 0.68 * tip))
  c.rotate(0.16 * (1 - turn))
  stream(c, angle + tau * turn, 186, 64, -4.2)
  stream(c, angle + tau * turn + Math.PI, 186, 64, -4.2)
  dial(c, tau * turn + 0.12)
  needle(c, angle + Math.PI / 2 + tau * turn * 2)
  c.restore()
  const strike = phase(t, 0.43, 0.67)
  flare(c, 0, 0, 28 + 192 * Math.sin(Math.PI * strike))
  palace(c, unlock)
  shock(c, unlock, 285, 0.47)
  shatter(c, unlock, 284, 90)
}

const waxHalf = new Path2D('M0-42A42 42 0 0 0 0 42L-5 23L4 10L-7-6L4-22Z')

export function pearlShell(c: Pen, split: number) {
  const g = c.createRadialGradient(-9, -21, 4, 0, 0, 44)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(0.5, '#fff1d3')
  g.addColorStop(0.89, '#c78954')
  g.addColorStop(1, gold)
  for (const side of [-1, 1]) {
    c.save()
    c.globalAlpha *= 1 - split
    c.scale(side, 1)
    c.translate(-59 * split, split * split * 67)
    c.rotate(-1.28 * split)
    c.fillStyle = g
    c.fill(waxHalf)
    c.lineWidth = 1.4
    c.strokeStyle = bronze
    c.stroke(waxHalf)
    for (let i = -3; i <= 3; i++) {
      glint(c, -31 + i * i * 1.9, i * 9, 3.7, bronze)
    }
    c.restore()
  }
}

function soulWings(c: Pen, birth: number) {
  const span = out(birth * 1.6)
  if (span <= 0) return
  rays(c, birth, span * 253, true)
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4 - birth * 2.3
    const d = span * (180 + 82 * noise(i + 33))
    const x = d * Math.cos(a)
    butterfly(c, x, d * Math.sin(a) * 0.77, (8 + noise(i) * 16) * span, i + birth * 21, a, x > 0)
  }
  const beat = (1 - span) * 2.5 + 0.78 * Math.sin(birth * 12) + tau * phase(birth, 0.7, 1)
  c.save()
  c.translate(0, -22 * span - 37 * birth ** 2)
  for (const side of [-1, 1]) {
    const cool = side === 1
    c.save()
    c.scale(side, 1)
    for (let j = 0; j < 15; j++) {
      const x = span * (163 + noise(j) * 102)
      const y = (noise(j + 96) - 0.6) * span * 314
      c.beginPath()
      c.moveTo(0, 0)
      c.bezierCurveTo(58, y * 0.83, x * 0.65, y * 0.17 + Math.sin(birth * 6 + j) * 39, x, y)
      stroke(c, j % 4 === 0 ? gold : cool ? '#106abbbf' : '#dd1d4cae', 1.3)
      glint(c, x, y, 5 + 5 * Math.sin(j + birth * 7), cool ? blue : ruby)
    }
    c.beginPath()
    c.rect(0, -220, 265, 440)
    c.clip()
    butterfly(c, 0, 0, span * 218, beat, 0, cool)
    c.restore()
  }
  pill(c, 0, 0, span * 12)
  flare(c, 0, 0, 185 - span * 134)
  c.restore()
}

export function rebirth(c: Pen, t: number) {
  const fuse = phase(t, 0.08, 0.54)
  const birth = phase(t, 0.47, 1)
  const split = out(phase(t, 0.04, 0.29))
  const spiral = 3.1 - 1.58 * tau * fuse
  wash(c, 246, '#774885', 0.41)
  shock(c, phase(t, 0, 0.53), 258, 0.69, blue)
  if (fuse < 1) {
    for (let i = 0; i < 2; i++) {
      const a = spiral + Math.PI * i
      const r = 174 * (1 - fuse ** 1.3)
      stream(c, a, r, 51 + fuse * 91, 4.45, i === 1)
      pill(c, Math.cos(a) * r, Math.sin(a) * r, 13 + 9 * fuse, i === 1)
    }
    for (let i = 0; i < 36; i++) {
      const a = i * 2.4 + spiral
      const r = (92 + noise(i) * 158) * (1 - fuse)
      const x = Math.cos(a) * r
      const y = Math.sin(a) * r
      if (i % 5) glint(c, x, y, 3 + noise(i) * 7, i % 2 ? coral : azure)
      else butterfly(c, x, y, 17, a, a - 1.57, i % 2 === 0)
    }
  }
  pill(c, 0, 0, (24 + fuse * 24) * (1 - out(birth * 2)), fuse < 0.86)
  if (split < 1) pearlShell(c, split)
  if (birth <= 0) return
  glow(c, 0, 0, 174, gold, 1 - birth)
  shatter(c, birth, 275, 102, true)
  shock(c, birth, 259, 0.45, azure)
  shock(c, phase(birth, 0.17, 1), 235, 0.45)
  soulWings(c, birth)
}

export function throne(c: Pen, t: number) {
  const rise = out(t * 4.3)
  const fracture = phase(t, 0.48, 1)
  const collapse = out(fracture * 2.4)
  wash(c, 265, ruby, 0.44 * rise)
  shock(c, phase(t, 0, 0.55), 247, 0.36)
  c.save()
  rays(c, t, 249 * rise)
  c.translate(0, 42)
  for (let ring = 0; ring < 2; ring++) {
    const count = ring ? 8 : 13
    for (let i = 0; i < count; i++) {
      const v = (i / (count - 1)) * 2 - 1
      const p = out(phase(t, 0.15 * Math.abs(v), 0.26 + 0.15 * Math.abs(v)))
      const h = (ring ? 141 : 242) * (1 - 0.33 * Math.abs(v))
      const a = v * (ring ? 1.86 : 1.38)
      crystal(c, 32 * v, ring * 14 + 35 * fracture, a + v * collapse, h * p * (1 - collapse), ring ? 1.04 : 0.92)
    }
  }
  c.restore()
  const radius = rise * (1 - collapse)
  pill(c, 0, 0, 40 * radius)
  if (radius > 0) {
    c.save()
    c.scale(radius, radius)
    for (let i = 0; i < 13; i++) {
      const v = i / 6 - 1
      const a = v * 1.38
      const d = (242 - Math.abs(v) * 80) * out(phase(t, 0.15 * Math.abs(v), 0.26 + 0.15 * Math.abs(v)))
      const x = 32 * v + Math.sin(a) * d
      const y = 42 - Math.cos(a) * d
      const brightness = 0.5 + 0.5 * Math.cos(i * 1.57 + 21 * t)
      glint(c, x, y, 19 * brightness, pearl)
      flare(c, x, y, 46 * brightness, gold)
    }
    for (let i = 0; i < 3; i++) {
      c.rotate(tau / 3)
      arc(c, 71, gold, 1.6, t * 5, 1.91)
      arc(c, 74, pearl, 1, t * 5 + 0.1, 1.5)
    }
    c.restore()
  }
  flare(c, 0, 0, 47 + 186 * (1 - clamp(Math.abs(t - 0.5) * 11)))
  shock(c, fracture, 274)
  shatter(c, fracture, 277, 153, true)
}
