import { arc, clamp, feather, flare, glow, noise, rise, seal, sparks, tau, type Pen } from './ornaments'

const neck = new Path2D(
  'M-4 24 Q-32 4 -13 -27 Q0 -50 17 -36 L31 -30 L18 -29 Q-3 -35 2 -17 Q6 -2 19 -3 Q17 16 -4 24Z'
)
const crest = new Path2D('M10 -38 Q-10 -64 -46 -49 Q-23 -49 -14 -38 Q-37 -45 -51 -26 Q-29 -37 -11 -27')
const throat = new Path2D('M-4 19 Q-24 -12 -7 -27 M-1 13 Q13 1 20 -2 M-15 -27 Q-1 -43 17 -36 L30 -30')

function wing(c: Pen, side: number, opening: number, beat: number, cold: boolean) {
  c.save()
  c.scale(side, 1)
  c.rotate(-0.56 * (1 - opening) + 0.18 * Math.sin(beat))
  const reach = 38 + 45 * opening
  const elbow = -22 - 9 * Math.cos(beat)
  const wrist = -0.35 - 0.26 * Math.cos(beat - 0.72)
  glow(c, reach, elbow, 110, cold ? '#00aeab' : '#ff410e', 0.7, 0.65)
  for (let row = 0; row < 3; row++) {
    for (let i = 11 - row; i >= 0; i--) {
      const u = i / (11 - row)
      const lag = (1 - opening) * u
      const length = (151 - row * 37 - 48 * u) * (1 - lag * 0.6)
      const angle = wrist - 0.24 + 1.97 * u + lag + 0.09 * Math.sin(beat - u * 2)
      feather(c, reach * (1 - u * 0.78) - 8 * row, elbow * (1 - u) - row * 4, angle, length, cold, 1.36)
    }
  }
  for (let i = 0; i < 6; i++) {
    feather(c, 0, 6, -0.54 + i * 0.14, (125 - i * 13) * opening, cold)
  }
  c.restore()
}

export function wings(c: Pen, open: number, beat: number, cold = false) {
  c.save()
  c.scale(0.12 + open * 0.88, 0.25 + open * 0.75)
  wing(c, -1, open, beat, cold)
  wing(c, 1, open, beat, cold)
  c.restore()
}

function bird(c: Pen, t: number) {
  const beat = t * tau * 1.42
  const open = rise((t - 0.09) * 3.6)
  c.save()
  c.globalAlpha *= open
  c.translate(0, 48 - 64 * open - 80 * t ** 4)
  for (let i = -3; i <= 3; i++) {
    const angle = i * 0.28 + Math.sin(beat - i * 0.36) * 0.24
    const end = 190 - Math.abs(i) * 30
    const x = end * Math.sin(angle)
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(i * 6, 70, x + 25, 70, x, end)
    c.bezierCurveTo(x + 32, 48, i * 12 + 4, 70, 0, 0)
    c.fillStyle = i % 2 ? '#ffaf37' : '#fa4115'
    c.fill()
    c.strokeStyle = '#ffe180'
    c.lineWidth = 1.2
    c.stroke()
    feather(c, x, end, 1.78 + angle * 0.24, 53 - Math.abs(i) * 7)
  }
  wings(c, open, beat)
  glow(c, 0, 3, 63, '#ff6c1e')
  c.fillStyle = '#741520'
  c.strokeStyle = '#ffc85f'
  c.lineWidth = 1.3
  c.fill(crest)
  c.stroke(crest)
  c.fill(neck)
  c.stroke(neck)
  c.strokeStyle = '#fff0ae'
  c.stroke(throat)
  flare(c, 9, -34, 5)
  flare(c, 0, 9, 19)
  c.restore()
}

function eddies(c: Pen, t: number, r: number, inward: boolean) {
  const sign = inward ? -1 : 1
  const hot = inward ? '#52e4db' : '#ffb325'
  for (let i = 0; i < 18; i++) {
    c.save()
    c.rotate(sign * ((i * tau) / 18 + t * (i % 2 ? 6 : 4)))
    c.scale(1, sign)
    const d = r * (0.8 + 0.6 * noise(i + 160))
    const bend = d * (0.35 + noise(i) * 0.55)
    c.beginPath()
    c.moveTo(0, -d)
    c.bezierCurveTo(bend, -d, d, -bend, d * 0.86, 0)
    c.bezierCurveTo(d, -bend * 0.7, bend, -d * 0.89, 0, -d)
    c.fillStyle = i % 3 ? hot + '83' : '#ff501a91'
    c.fill()
    c.strokeStyle = i % 3 ? hot : '#fff0a0'
    c.lineWidth = 0.75
    c.stroke()
    c.restore()
  }
}

export function phoenix(c: Pen, t: number) {
  const bloom = rise(t * 4.4)
  const lift = rise((t - 0.27) * 2.2)
  glow(c, 0, 0, 216 * bloom, '#a71f0a', 0.88)
  c.save()
  c.translate(0, lift * 61)
  c.scale(1, 1 - 0.72 * lift)
  eddies(c, t, 109 * bloom, false)
  seal(c, 138 * bloom, 3.9 * t, bloom)
  c.restore()
  sparks(c, t, 124, 285)
  bird(c, t)
  flare(c, 0, 0, 106 * Math.max(0, 1 - Math.abs(t - 0.23) * 7))
}

const link = new Path2D()
link.roundRect(-10, -5, 20, 10, 5)

function chain(c: Pen, angle: number, reach: number, sag: number, cold: boolean) {
  c.save()
  c.rotate(angle)
  const count = Math.ceil(reach / 15)
  const metal = c.createLinearGradient(0, -7, 0, 7)
  metal.addColorStop(0, '#ffefb6')
  metal.addColorStop(0.21, cold ? '#66c8c5' : '#eb612b')
  metal.addColorStop(0.48, '#27151e')
  metal.addColorStop(0.77, cold ? '#5fbdc3' : '#ffb246')
  metal.addColorStop(1, '#481a22')
  for (let i = 0; i < count; i++) {
    const u = i / count
    c.save()
    c.translate(i * 15, sag * Math.sin(Math.PI * u))
    c.rotate(Math.atan2(sag * Math.PI * Math.cos(Math.PI * u), reach))
    c.scale(1, i % 2 ? 0.39 : 1)
    c.strokeStyle = '#170e1c'
    c.lineWidth = 6
    c.stroke(link)
    c.strokeStyle = metal
    c.lineWidth = 3.8
    c.stroke(link)
    c.restore()
  }
  c.restore()
}

export function gate(c: Pen, t: number) {
  const r = 132 * rise(t * 5) * (1 - rise((t - 0.74) * 4))
  const snap = rise((t - 0.28) * 5)
  if (r > 0) {
    glow(c, 0, 0, r * 1.6, '#178890')
    c.beginPath()
    c.arc(0, 0, r * 0.92, 0, tau)
    c.fillStyle = '#090914ee'
    c.fill()
    eddies(c, t, r * 0.79, true)
    seal(c, r, -t * 4.9, rise(t * 4), true)
    seal(c, r * 0.56, t * 3.8, rise(t * 4))
    glow(c, 0, 0, r * 0.99, '#ec3819', 1, 0.4 - snap * 0.27)
    glow(c, 0, 0, r * 0.92, '#fff4cc', 1, 0.088 - snap * 0.065)
  }
  c.save()
  c.globalAlpha *= snap * clamp((0.92 - t) * 6)
  for (let i = 0; i < 4; i++) {
    const angle = ((i + 0.5) * tau) / 4 - 0.14
    const d = (1 - snap) * 220
    c.save()
    c.translate(d * Math.cos(angle), d * Math.sin(angle))
    chain(c, angle, 288, (1 - snap) * 75 + 7 * Math.sin(t * 50 + i) * (1 - t), i % 2 === 0)
    c.restore()
  }
  c.restore()
  sparks(c, t, 106, 268, true, true)
  flare(c, 0, 0, 80 * Math.max(0, 1 - Math.abs(t - 0.49) * 12))
  flare(c, 0, 0, 107 * rise((t - 0.77) * 7), '#66ffef')
}

export function twins(c: Pen, t: number) {
  const p = rise(t * 3.6)
  c.rotate(-0.4 + p * 0.13)
  const d = 54 * p
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, side)
    chain(c, 0, d + 8, (1 - p) * 48, side < 0)
    c.translate(d, 0)
    const cold = side < 0
    glow(c, 0, 0, 55, cold ? '#009499' : '#cc170b')
    seal(c, 38 * p, t * side * 4, p, cold)
    c.rotate(-t * side * 5)
    for (let i = 0; i < 3; i++) {
      feather(c, 0, 0, (i * tau) / 3, 27 * p, cold, 1.8)
    }
    flare(c, 0, 0, 12, cold ? '#63ece5' : '#ff7b2b')
    c.restore()
  }
  sparks(c, t, 36, 105, true)
}

export function nova(c: Pen, t: number, power: number) {
  const front = rise(t * 2.9)
  const energy = 0.5 + 0.5 * power
  glow(c, 0, 0, 213 * energy, '#ff3706', 1 - t)
  for (let i = 0; i < 9; i++) {
    const span = (i - 4) * 24
    c.save()
    c.translate(span * front, 0)
    c.rotate(span * 0.002 + 0.04)
    glow(c, 0, 0, (350 - Math.abs(span) * 2.1) * energy * front, i % 2 ? '#ff5410' : '#ffca61', 1 - t, 0.035)
    c.restore()
  }
  c.save()
  c.scale(1, 0.31)
  eddies(c, t, 168 * front, false)
  seal(c, 221 * front, 2 * t, 1)
  c.restore()
  wings(c, front, 0.7 + 3.7 * t)
  sparks(c, t, 103, 289)
  flare(c, 0, 0, 105 * (1 - t))
}

export function core(c: Pen, seconds: number, power: number) {
  const r = (26 + power * 37) * (1 + 0.052 * Math.sin(seconds * 11))
  const sweep = seconds * (2 + power)
  glow(c, 0, 0, r * 1.71, '#fc4015')
  seal(c, r * 1.25, -sweep, 1, true)
  eddies(c, sweep * 0.32, r, false)
  for (let i = 0; i < 9; i++) {
    const a = sweep + (i * tau) / 9
    feather(c, r * Math.cos(a), r * Math.sin(a), a + 1.79, 34 + 38 * power)
  }
  arc(c, r * 0.64, -Math.PI / 2, tau * power, '#fff5b3', 3)
  sparks(c, (seconds * 1.3) % 1, 42, 137, true)
  flare(c, 0, 0, r * (0.6 + 0.45 * power))
}
