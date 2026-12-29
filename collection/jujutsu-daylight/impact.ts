import { clamp, ease, noise, type Pen, tau } from './api'
import { blue, cyan, debris, disc, fill, flare, flash, glow, gold, ink, line, red, star } from './light'

function fracture(seed: number, length: number, jitter: number) {
  const branch = new Path2D()
  const joints = Array.from({ length: 11 }, (_, j) => ({
    x: j * length / 10, y: j ? (noise(seed + j) - .5) * jitter : 0,
    w: (11 - j) * .12 * (j % 3 ? 1 : 1.64)
  }))
  branch.moveTo(0, 0)
  for (const p of joints) branch.lineTo(p.x, p.y - p.w * 6)
  for (const p of joints.reverse()) branch.lineTo(p.x - p.w * 6, p.y + p.w * 5)
  branch.closePath()
  return branch
}

const bolts = Array.from({ length: 16 }, (_, i) => fracture(i * 15, 126 + 117 * noise(i + 17), 65))
const burst = new Path2D('M0 -119L15 -25 63 -64 31 -11 159 -12 44 9 95 62 24 27 0 103 -18 30 -56 63 -30 13 -137 16 -41 -8 -102 -54 -19 -18Z')

export function lightning(c: Pen, t: number, electric = false) {
  const color = electric ? '#8b56ff' : red
  const size = ease(t * 4.5)
  const power = flash(t ** .61)
  c.save()
  c.scale(size, size)
  glow(c, 0, 0, 168 * power, color)
  for (let i = 0; i < 8; i++) {
    c.save()
    c.rotate(tau * i / 8 + noise(i + 3) * .48 - .5)
    c.translate(95 * t ** 2, 0)
    c.scale(1, .29 + power * .8)
    const branch = bolts[(i + Math.floor(t * 6)) % bolts.length]
    c.lineJoin = 'bevel'
    line(c, color + '55', 18, branch)
    line(c, color, 7, branch)
    line(c, electric ? '#57e8ff' : '#ff9989', 2, branch)
    fill(c, electric ? '#fff' : '#0b0711', branch)
    c.translate(69, 0)
    c.rotate(i % 2 ? -.64 : .82)
    c.scale(.58, .41)
    fill(c, electric ? cyan : ink, bolts[i + 8])
    c.restore()
  }
  c.rotate(-.09 + .14 * t)
  c.scale(power, power)
  fill(c, electric ? blue : ink, burst)
  c.scale(.65, .65)
  fill(c, color, burst)
  c.scale(.48, .48)
  fill(c, '#fff', burst)
  c.restore()
  debris(c, t, color, 63, 226)
}

export function combo(c: Pen, t: number) {
  for (let i = 0; i < 4; i++) {
    const u = clamp((t - i * .187) * 2.33)
    if (!u || u >= 1) continue
    c.save()
    c.translate([-90, 80, -62, 0][i], [-90, -28, 64, 0][i])
    c.rotate(i * 1.64)
    const scale = i === 3 ? 1.12 : .55
    c.scale(scale, scale)
    lightning(c, u)
    c.restore()
  }
}

const nailBody = new Path2D('M-5 -106H5L4 -18 0 0 -4 -18Z')
const nailHead = new Path2D('M-13 -108Q0 -112 13 -108V-101Q0 -96 -13 -101Z')

export function nail(c: Pen, x: number, y: number, a: number, scale: number) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(scale, scale)
  fill(c, ink, nailBody)
  line(c, cyan, 2, nailBody)
  fill(c, ink, nailHead)
  line(c, '#9deaff', 1.8, nailHead)
  c.fillStyle = '#dbedff'
  c.fillRect(-3, -98, 2.6, 77)
  c.fillRect(-10, -107, 18, 2.6)
  c.restore()
}

const petalShape = new Path2D('M0 0Q-13 -8 -7 -21L0 -17 5 -22Q14 -9 0 0Z')
export function petals(c: Pen, t: number) {
  for (let i = 0; i < 35; i++) {
    const r = ease(t) * (78 + 161 * noise(i + 1))
    const a = i * 2.4 + t * .98
    c.save()
    c.translate(r * Math.cos(a), r * Math.sin(a) + t ** 2 * 58)
    c.rotate(a * 2 + t * 4)
    c.scale(Math.sin(7 * t + i), .48 + noise(i))
    fill(c, i % 3 ? red : '#ff8698', petalShape)
    line(c, '#a0113e', .6, petalShape)
    c.restore()
  }
}

function straw(c: Pen) {
  c.save()
  c.rotate(-.36)
  for (let i = 0; i < 56; i++) {
    const offset = (noise(i + 4) - .5) * 41
    const length = 118 + noise(i) * 38
    c.beginPath()
    c.moveTo(offset, -length)
    c.bezierCurveTo(offset * .21, -95, offset * 2, -81, offset * .71, -28)
    c.lineTo(offset, 30)
    c.lineTo(Math.sign(offset) * 54 + offset * 1.35, length)
    line(c, [ink,'#8f3f20','#e9a54f','#ffdb87'][i % 4], 3.6)
    c.beginPath()
    c.moveTo(-115, -79 + offset)
    c.quadraticCurveTo(0, 13 - offset, 115, -79 + offset)
    line(c, i % 3 ? '#b4662b' : gold, 2.4)
  }
  for (const y of [-118, -43, 25]) {
    for (let j = 0; j < 4; j++) {
      c.beginPath()
      c.moveTo(-20, y + 4 * j)
      c.quadraticCurveTo(0, y + 4 * j + 9, 20, y + j * 3)
      line(c, j % 2 ? '#ad1227' : '#ff4551', 4)
    }
  }
  c.restore()
}

export function resonance(c: Pen, t: number, hairpin = false) {
  const impact = clamp((t - .15) / .85)
  const hit = ease(t * 5.8)
  if (!hairpin) {
    c.save()
    c.scale(ease(t * 9), ease(t * 9))
    straw(c)
    c.restore()
  }
  for (let i = 0; i < (hairpin ? 7 : 3); i++) {
    const angle = hairpin ? tau * i / 7 + .2 : (i - 1) * .75 - .64
    const distance = (hairpin ? 72 : 4) + (1 - hit) * 112
    const x = Math.sin(angle) * distance
    const y = -Math.cos(angle) * distance
    c.save()
    c.translate(x, y)
    for (let j = 0; j < 3; j++) {
      const u = (impact * 1.6 + j / 3) % 1
      const radius = (hairpin ? 68 : 170) * u
      c.beginPath()
      c.ellipse(0, 0, radius, radius * .68, -.36, 0, tau)
      line(c, j === 2 ? '#fff' : blue, 3.5 * (1 - u))
    }
    nail(c, 0, 0, angle, hairpin ? 1.13 : 1.57)
    flare(c, 0, 0, 28 * flash(impact ** .71), cyan, angle)
    c.restore()
  }
  if (hairpin) {
    glow(c, 0, 0, 95 * flash(impact), blue)
    star(c, 0, 0, 108 * flash(impact), '#fff')
  }
  debris(c, impact, cyan, 34)
  petals(c, impact)
}

export function furnace(c: Pen, t: number) {
  const loose = ease((t - .37) * 2.3)
  const draw = ease(t * 3)
  const x = -64 * draw + loose * 320
  c.rotate(-.37)
  for (let i = 0; i < 2; i++) {
    c.save()
    c.scale(1, i ? 1 : -1)
    c.beginPath()
    c.moveTo(-32, 0)
    c.quadraticCurveTo(-10, 96, -126, 189)
    c.lineTo(-131 - draw * 53 + 128 * loose, 0)
    line(c, red, 10)
    line(c, gold, 5)
    line(c, '#fff', 2)
    c.restore()
  }
  for (let i = 0; i < 140; i++) {
    const q = (noise(i) + t * 1.5) % 1
    const px = x + 144 - q * (243 + loose * 246)
    const py = (noise(i + 33) - .5) * 98 * q - 35 * q ** 2
    const r = flash(q) * 12
    star(c, px, py, r, i % 3 ? '#ff6417' : red, .14, 5.4)
    disc(c, px, py, r * .42, gold)
  }
  star(c, x + 15, 0, 23, '#fff9ab', 0, 8)
  flare(c, x + 133, 0, 27 + loose * 40, gold)
  debris(c, t, '#f75c20')
}
