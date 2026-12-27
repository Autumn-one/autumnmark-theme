import { arc, clamp, curve, glow, gold, ice, jade, line, mark, out, polar, scales, seal, shape, snake, turn, violet, type Pen } from './ink'

function floor(c: Pen, t: number, color: string, direction: number, y: number) {
  c.save()
  c.translate(0, y)
  c.scale(1, 0.31)
  const r = 230 * out(t * 4)
  glow(c, 0, 0, r * 1.25, color, 0.55)
  seal(c, r, direction * t * 1.8, color, direction, clamp(t * 5))
  seal(c, r * 0.62, -direction * t * 2.3, '#fff1da', -direction, clamp(t * 4))
  c.restore()
}

export function eightBranches(c: Pen, t: number, origin: number) {
  const rise = out(t * 5)
  const sink = out((t - 0.78) * 4.5)
  glow(c, 0, -16, 272, '#160a31', 0.98 * rise)
  glow(c, 0, -45, 229, '#9143f3', 0.68 * rise)
  seal(c, 178 * rise, origin + 2.35 * t, violet, 1, clamp(t * 4))
  floor(c, t, violet, 1, 122)
  for (let j = 0; j < 4; j++) {
    const t0 = origin + j * turn / 4 + t * 4
    arc(c, 192 * rise, '#f8d3ff', 1.6, t0, 0.7)
    const p = polar(t0 + 0.7, 192 * rise)
    glow(c, p.x, p.y, 19, '#ffa8f4', 0.9)
  }
  c.translate(0, 120)
  for (const i of [3, 4, 1, 6, 2, 5, 0, 7]) {
    const side = i < 4 ? -1 : 1
    const tier = Math.floor(Math.abs(i - 3.5))
    const local = clamp((t - tier * 0.043 - (i % 2) * 0.026) * 3.6)
    if (local === 0) continue
    const strike = Math.sin(clamp((t - 0.46 - tier * 0.03) * 4) * Math.PI)
    const length = (1 - 0.68 * sink) * out(local)
    const reach = 38 + 51 * tier + 12 * Math.sin(t * 11 + i)
    const height = [303, 258, 195, 112][tier] + 9 * Math.cos(i * 4 + t * 9)
    const points = curve(length, u => ({
      x: side * (reach * u + Math.sin(u * 8 + t * 5 + tier) * (12 + 18 * (1 - u)) + u ** 5 * (19 + strike * 21)),
      y: -height * u + u ** 8 * (27 + strike * 23) + Math.sin(u * 7 + i) * (tier + 1) * 4
    }))
    snake(c, points, (11 + tier * 0.65 + strike * 3) * rise, false, 0.43 + strike)
    const tip = points[points.length - 1]
    glow(c, tip.x, tip.y, 26, '#ffe3a1', strike * 0.74)
  }
  glow(c, 0, -2, 113, '#ad66ff', 0.85)
  mark(c, 40 * rise, '#fff6e6', t * turn)
  scales(c, 56, t, 255, '#e6b6ff', 127)
}

const slab = new Path2D('M-42 -104 L-32 -119 H32 L42 -104 L36 119 H-36Z')
const plank = new Path2D('M-34 -99 L-26 -108 H26 L34 -99 L28 111 H-28Z')

function coffin(c: Pen, glyph: string, t: number, side: number) {
  const flame = side === 1 ? ice : jade
  const open = out((t - 0.39) * 4)
  c.save()
  c.translate(side * 64, 107)
  c.rotate(side * 0.066)
  c.scale(1, 1 + Math.sin(t * 27) * 0.013)
  c.beginPath()
  c.rect(-188, -380, 376, 396)
  c.clip()
  c.translate(0, 130 - 244 * out(t * 3.6))
  glow(c, 0, 0, 155, '#ed6935', 0.36)
  shape(c, slab, '#351c27', '#db8754', 3)
  shape(c, plank, '#171325', flame, 1.6)
  c.save()
  c.globalAlpha *= open
  for (let i = 0; i < 8; i++) {
    const age = (t * 1.8 + i / 8) % 1
    const x = Math.sin(i * 7.3 + t * 6) * 24
    const y = 91 - 255 * age
    c.save()
    c.globalAlpha *= Math.sin(age * Math.PI)
    glow(c, x, y, 42, flame, 0.92)
    const bend = Math.cos(i + t * 17) * 23
    c.beginPath()
    c.moveTo(x, y)
    c.bezierCurveTo(x - 25, y - 13, x + bend, y - 32, x - bend, y - 75)
    c.bezierCurveTo(x + bend, y - 45, x + 18, y - 16, x, y)
    c.fillStyle = flame + 'b5'
    c.fill()
    glow(c, x, y - 12, 15, '#fffbdc', 0.96)
    c.restore()
  }
  c.restore()
  c.translate(side * open * 72, open * 34)
  c.rotate(side * open * 0.41)
  const wood = c.createLinearGradient(-42, 0, 42, 0)
  wood.addColorStop(0, '#391c1a')
  wood.addColorStop(0.26, '#8c4734')
  wood.addColorStop(0.8, '#562935')
  wood.addColorStop(1, '#351529')
  shape(c, slab, wood, '#f49c58', 2.4)
  shape(c, plank, '#863e2840', '#241220', 2)
  for (let i = -3; i <= 3; i++) {
    c.beginPath()
    c.moveTo(i * 9, -98)
    c.bezierCurveTo(i * 14, -50, i * 5, 3, i * 9, 102)
    line(c, '#1c102a73', i % 2 ? 1.6 : 0.8)
  }
  for (const y of [-82, 79]) {
    c.fillStyle = '#302234'
    c.fillRect(-40, y, 80, 9)
    for (const x of [-31, 27]) {
      c.fillStyle = '#dc9b53'
      c.fillRect(x, y + 3, 4, 4)
    }
  }
  glow(c, 0, -23, 42, '#fa762f', 0.42)
  c.fillStyle = '#ffdd9b'
  c.textAlign = 'center'
  c.font = 'bold 45px KaiTi, serif'
  c.fillText(glyph, 0, -12)
  c.restore()
}

export function reanimation(c: Pen, t: number, origin: number) {
  const rise = out(t * 4)
  glow(c, 0, 0, 282, '#260c19', rise)
  glow(c, 0, -25, 223, '#c72f26', 0.54 * rise)
  seal(c, 178 * rise, origin - t * 2, '#ff8850', -1, clamp(t * 5))
  floor(c, t, '#ff9a54', -1, 113)
  coffin(c, '初', t, -1)
  if (t > 0.07) coffin(c, '二', t - 0.07, 1)
  for (let i = 0; i < 9; i++) {
    const angle = origin + i * turn / 9 - 3.8 * t
    const x = Math.cos(angle) * 205 * rise
    const y = Math.sin(angle) * 162 * rise
    c.save()
    c.translate(x, y)
    c.rotate(0.58 * Math.cos(angle * 3))
    c.scale(rise, rise)
    c.fillStyle = '#ffdaa3'
    c.fillRect(-7, -17, 14, 34)
    c.strokeStyle = '#923828'
    c.lineWidth = 1
    c.strokeRect(-5.5, -15.5, 11, 31)
    mark(c, 5.5, '#7f2027', 0)
    c.fillStyle = '#241227'
    c.fillRect(-0.75, -14, 1.5, 8)
    c.fillRect(-0.75, 6, 1.5, 8)
    c.restore()
  }
  scales(c, 52, t, 250, '#ffb25a', 83)
}

const roof = new Path2D('M-127 -104 Q-74 -78 0 -128 Q74 -78 127 -104 L111 -77 Q61 -77 0 -82 Q-61 -77 -111 -77Z')
const mask = new Path2D('M-70 -56 L-46 -41 Q0 -68 46 -41 L70 -56 L54 5 Q45 68 0 70 Q-45 68 -54 5Z')
const mouth = new Path2D('M-39 16 Q0 1 39 16 L32 50 Q0 65 -32 50Z')
const horn = new Path2D('M22 -42 Q54 -60 54 -85 Q73 -62 51 -30Z')
const brow = new Path2D('M6 -16 Q25 -41 49 -28 Q33 3 6 -16Z')
const cheek = new Path2D('M55 -16 Q51 -3 29 -2 L46 5 L38 31 L53 15 L61 -8Z')
const ridge = new Path2D('M0 -26 L13 -49 L38 -52 L59 -44 Q25 -43 7 -14Z')

function gate(c: Pen, color: string, t: number, scale: number, offset: number) {
  c.save()
  c.translate(0, offset + 134 * scale)
  c.scale(scale, scale)
  c.beginPath()
  c.rect(-190, -340, 380, 1 + 340)
  c.clip()
  c.translate(0, 150 - 277 * out(t * 6))
  c.fillStyle = '#221729'
  c.fillRect(-103, -85, 206, 216)
  for (let x = -95; x < 100; x += 19) {
    c.fillStyle = color
    c.fillRect(x - 7, -85, 15, 216)
    c.fillStyle = '#1c0d27a8'
    c.fillRect(x - 7, -85, 13, 216)
  }
  shape(c, roof, '#181724', gold, 2.6)
  for (let i = -9; i <= 9; i++) {
    const x = i * 11
    c.beginPath()
    c.moveTo(x * 0.93, -119 + Math.abs(x) * 0.44 - x * x * 0.002)
    c.lineTo(x, -91)
    line(c, '#a48465', 1.25)
  }
  for (let i = -8; i <= 8; i++) {
    c.fillStyle = color
    c.fillRect(i * 12.5 - 4, -89, 8, 10)
  }
  for (const y of [-70, 81, 115]) {
    c.fillStyle = '#23162e'
    c.fillRect(-112, y, 224, 12)
    c.fillStyle = gold
    c.fillRect(-111, y, 222, 2)
    for (let x = -100; x < 110; x += 20) c.fillRect(x, y + 5, 3, 3)
  }
  glow(c, 0, 7, 105, color, 0.72)
  shape(c, mask, color, '#150f21', 5)
  shape(c, mouth, '#200f26', '#47112b', 4)
  for (let i = -3; i <= 3; i++) {
    c.fillStyle = '#fff1c9'
    c.fillRect(i * 9 - 3.8, 11 + i * i * 0.72, 7.6, Math.abs(i) === 3 ? 23 : 10)
    c.fillRect(i * 8 - 3, 41 - i * i * 0.55, 6, 9)
  }
  for (let side = 0; side < 2; side++) {
    c.scale(-1, 1)
    shape(c, cheek, '#4e153d94', '#32122c', 1.4)
    shape(c, ridge, '#481c35ad', '#31142b', 1.8)
    shape(c, horn, gold, '#46263d', 2.3)
    shape(c, brow, '#fff9b9', '#200d22', 4)
    c.fillStyle = '#160d25'
    c.fillRect(24, -27, 6, 14)
    glow(c, 26, -20, 20, gold, 0.9)
    c.fillStyle = gold
    c.fillRect(108, -81, 1.6, 32)
    c.fillRect(102, -51, 14, 13)
    for (let j = 0; j < 10; j++) {
      c.beginPath()
      c.ellipse(77, 10 + 16 * j, j % 2 ? 3.4 : 6.5, 10.2, 0, 0, turn)
      line(c, '#1a1226', 5.4)
      line(c, '#e3ac65', 2)
    }
  }
  c.fillStyle = '#180d2366'
  c.fillRect(-1, -53, 2, 184)
  c.beginPath()
  c.moveTo(0, -17)
  c.lineTo(-11, 2)
  c.lineTo(0, 5)
  c.lineTo(11, 2)
  c.lineTo(0, -17)
  c.fillStyle = '#521931'
  c.fill()
  c.restore()
}

export function rashomon(c: Pen, t: number) {
  const rise = out(t * 5)
  glow(c, 0, -10, 277, '#260b20', rise)
  for (let i = 0; i < 28; i++) {
    const p = polar(i * 2.4, 255 * rise)
    c.beginPath()
    c.moveTo(p.x, p.y)
    c.lineTo(0.53 * p.x, 0.55 * p.y)
    line(c, '#feb96783', i % 4 === 0 ? 2.6 : 0.8)
  }
  gate(c, '#7fa1f6', t, 0.65, -112)
  if (t > 0.115) gate(c, '#61d8aa', t - 0.115, 0.86, -42)
  if (t > 0.23) gate(c, '#ee583d', t - 0.23, 1.15, 50)
  c.save()
  c.translate(0, 191)
  c.scale(1, 0.115)
  glow(c, 0, 0, 230, gold, rise * 0.88)
  arc(c, 210 * rise, gold, 3)
  c.restore()
  scales(c, 49, t, 233, '#ff8a52', 37)
}
