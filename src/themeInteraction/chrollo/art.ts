export type Pen = CanvasRenderingContext2D
export const tau = Math.PI * 2
export const gold = '#ffce82'
export const jade = '#66ffed'
export const ivory = '#fff5d9'
export const red = '#ff385e'
export const violet = '#bd87ff'
export const clamp = (n: number) => Math.max(0, Math.min(1, n))
export const out = (n: number) => 1 - (1 - clamp(n)) ** 3
export const phase = (t: number, start: number, end: number) => clamp((t - start) / (end - start))
export function noise(i: number) {
  const v = Math.sin(i * 27.17 + 33) * 39323.77
  return v - Math.floor(v)
}

export function glow(p: Pen, x: number, y: number, r: number, color: string, alpha = 1) {
  if (r < 0.01) return
  const g = p.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(0.32, color + '80')
  g.addColorStop(1, color + '00')
  p.save()
  p.globalAlpha *= clamp(alpha)
  p.fillStyle = g
  p.fillRect(x - r, y - r, 2 * r, 2 * r)
  p.restore()
}

export function line(p: Pen, x: number, y: number, u: number, v: number, color: string, width = 1) {
  p.beginPath()
  p.moveTo(x, y)
  p.lineTo(u, v)
  p.strokeStyle = color
  p.lineWidth = width
  p.stroke()
}

export function ring(p: Pen, r: number, color: string, width = 1, start = 0, sweep = tau) {
  p.beginPath()
  p.arc(0, 0, r, start, start + sweep, sweep < 0)
  p.strokeStyle = color
  p.lineWidth = width
  p.stroke()
}

const cross = new Path2D(
  'M0 -12L3 -7 1 -1 6 -3 11 0 6 3 1 1 3 7 0 12 -3 7 -1 1 -6 3 -11 0 -6 -3 -1 -1 -3 -7Z'
)
export function glint(p: Pen, x: number, y: number, size: number, color = gold) {
  glow(p, x, y, size * 1.6, color, 0.65)
  p.save()
  p.translate(x, y)
  p.scale(size / 12, size / 12)
  p.fillStyle = ivory
  p.fill(cross)
  p.restore()
}

const print = new Path2D(
  'M-12 24 Q-23 9 -29 1 C-34 -9 -26 -9 -21 -4 L-16 2 Q-13 3 -15 -6 L-21 -26 Q-22 -34 -16 -31 L-8 -10 L-10 -37 Q-8 -44 -4 -39 L0 -12 L3 -42 Q7 -47 10 -41 L8 -11 L14 -35 Q20 -40 21 -33 L16 -6 L23 -21 Q29 -25 29 -18 L21 8 Q19 22 12 29 L11 34 L-6 33Z'
)
export function palm(p: Pen, r: number, color = red) {
  p.save()
  p.scale(r / 40, r / 40)
  p.fillStyle = color
  p.fill(print)
  p.clip(print)
  p.globalAlpha *= 0.43
  p.strokeStyle = '#3a0c27'
  p.lineWidth = 1.4
  for (const path of creases) p.stroke(path)
  for (let i = 0; i < 65; i++) {
    p.fillStyle = i % 4 ? '#340a24' : ivory
    p.fillRect(noise(i) * 60 - 30, noise(i + 80) * 79 - 43, 0.5 + noise(i) * 1.7, 1.8)
  }
  p.restore()
}
const creases = [
  new Path2D('M-17 4Q3 7 -4 27 M-14 0Q-5 10 20 13 M-12 -3Q0 2 21 -1'),
  new Path2D('M-20 -15l6 -2 M-4 -19l-6 1 M3 -21l7 1 M15 -17l6 1 M-6 31l22 -1')
]

export function page(p: Pen, x: number, y: number, r: number, turn: number, color = ivory) {
  p.save()
  p.translate(x, y)
  p.rotate(turn)
  p.scale(r / 20, r / 20)
  const g = p.createLinearGradient(-14, -20, 16, 16)
  g.addColorStop(0, color)
  g.addColorStop(0.55, '#efcf9d')
  g.addColorStop(1, '#946384')
  p.fillStyle = g
  p.fill(leaf)
  p.strokeStyle = gold
  p.lineWidth = 0.75
  p.stroke(leaf)
  p.fillStyle = '#92334a'
  p.fillRect(-9, -12, 5, 5)
  p.fillStyle = '#42202e99'
  for (let j = 0; j < 6; j++) p.fillRect(-9, j * 3 - 4, 10 + noise(j) * 9, 1.15)
  p.restore()
}
const leaf = new Path2D('M-14 -17Q2 -23 14 -17L14 19Q1 14 -14 19Z')
const binding = new Path2D('M-34 -47L31 -47Q35 -47 35 -43L35 42Q35 46 31 46H-34Z')
export function closed(p: Pen, scale: number, ink = red) {
  p.save()
  p.scale(scale, scale)
  const g = p.createLinearGradient(-34, -46, 35, 44)
  g.addColorStop(0, '#b75648')
  g.addColorStop(0.27, '#59122c')
  g.addColorStop(0.85, '#260d22')
  g.addColorStop(1, '#742432')
  p.fillStyle = '#c09969'
  p.fillRect(-32, -43, 69, 91)
  p.fillStyle = g
  p.fill(binding)
  p.strokeStyle = gold
  p.lineWidth = 1.1
  p.stroke(binding)
  p.strokeRect(-26, -42, 57, 83)
  p.strokeStyle = '#b28558'
  p.strokeRect(-24, -40, 53, 79)
  for (let k = 0; k < 4; k++) {
    const x = k % 2 ? 26 : -21
    const y = k < 2 ? -37 : 36
    line(p, -34, y, -27, y, gold, 2)
    glint(p, x, y, 5)
  }
  p.translate(2, 1)
  glow(p, 0, 0, 35, ink, 0.38)
  palm(p, 26, ink)
  p.restore()
}

const sheet = new Path2D('M0 -28 Q26 -41 53 -35 L58 31 Q23 26 0 39Z')
function spread(p: Pen, shade: number, accent: string) {
  const g = p.createLinearGradient(0, 0, 54, 0)
  g.addColorStop(0, '#77515c')
  g.addColorStop(0.23, '#e9c894')
  g.addColorStop(0.68, ivory)
  g.addColorStop(1, shade > 0.5 ? '#946e68' : '#dbb17b')
  p.fillStyle = g
  p.fill(sheet)
  p.strokeStyle = '#a77762'
  p.lineWidth = 0.7
  p.stroke(sheet)
  p.save()
  p.translate(26, -16)
  p.scale(0.62, 0.62)
  p.fillStyle = accent
  p.fill(cross)
  p.restore()
  for (let i = 0; i < 9; i++) {
    const y = -2 + 3.6 * i
    line(p, 8, y, 27 + noise(i) * 21, y - 4, '#65404b9c', 1.3)
  }
}

export function book(p: Pen, scale: number, time: number) {
  p.save()
  p.scale(scale, scale)
  for (const sign of [-1, 1]) {
    p.save()
    p.scale(sign, 1)
    p.save()
    p.translate(0, 6)
    p.scale(1.08, 1.04)
    p.fillStyle = '#761934'
    p.fill(sheet)
    p.strokeStyle = gold
    p.lineWidth = 1.5
    p.stroke(sheet)
    p.restore()
    for (let i = 3; i > 0; i--) {
      p.save()
      p.translate(i, i * 1.7)
      p.fillStyle = i % 2 ? '#a67764' : '#f6dba1'
      p.fill(sheet)
      p.restore()
    }
    spread(p, 0, sign > 0 ? '#88213e' : '#1c5e64')
    p.restore()
  }
  // The turning leaf pivots on the gutter and rises toward the viewer at mid-turn.
  const a = Math.PI * (time % 1)
  p.transform(Math.cos(a), -Math.sin(a) * 0.54, 0, 1, 0, 0)
  spread(p, Math.sin(a), '#6a335c')
  p.restore()
}

export function ribbon(p: Pen, length: number, wave: number) {
  p.save()
  const g = p.createLinearGradient(-7, 0, 7, 0)
  g.addColorStop(0, '#550727')
  g.addColorStop(0.45, '#fc3855')
  g.addColorStop(1, '#8e1639')
  p.fillStyle = g
  p.strokeStyle = gold
  p.lineWidth = 0.9
  p.beginPath()
  p.moveTo(-7, 0)
  p.bezierCurveTo(10, length * 0.38, -24, length * 0.68, wave - 7, length)
  p.lineTo(wave, length - 7)
  p.lineTo(wave + 7, length)
  p.bezierCurveTo(-10, length * 0.68, 24, length * 0.38, 7, 0)
  p.closePath()
  p.fill()
  p.stroke()
  glint(p, 3, 12, 6)
  p.restore()
}

export function spider(p: Pen, scale: number, time: number) {
  p.save()
  p.scale(scale, scale)
  p.fillStyle = '#150e23'
  p.strokeStyle = gold
  p.lineWidth = 0.8
  for (let i = 0; i < 6; i++) {
    const a = (i - 2.5) * 0.48
    const x = Math.cos(a) * 38
    const y = Math.sin(a) * 43
    for (const d of [-1, 1]) {
      p.beginPath()
      p.moveTo(0, -8)
      p.lineTo(d * x, y)
      p.lineTo(d * (x + 12 + 4 * Math.sin(time + i)), y + (i < 3 ? -17 : 22))
      p.lineTo(d * (x - 4), y + 5)
      p.lineTo(0, 7)
      p.fill()
      p.stroke()
    }
  }
  for (const [y, r] of [
    [-13, 12],
    [9, 20]
  ]) {
    p.beginPath()
    p.ellipse(0, y, r * 0.81, r, 0, 0, tau)
    p.fill()
    p.stroke()
  }
  p.fillStyle = ivory
  p.font = 'bold 23px Georgia, serif'
  p.textAlign = 'center'
  p.fillText('0', 0, 17)
  p.restore()
}
