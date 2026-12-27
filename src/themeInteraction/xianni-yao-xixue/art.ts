export type Pen = CanvasRenderingContext2D
export const tau = Math.PI * 2
export const gold = '#ffd28c'
export const red = '#ff244f'
export const ice = '#9edfff'
export const pearl = '#fff5d7'

export const clamp = (x: number) => Math.max(0, Math.min(1, x))
export const out = (x: number) => 1 - (1 - clamp(x)) ** 3
export const phase = (x: number, start: number, end: number) => clamp((x - start) / (end - start))
export const noise = (i: number) => (((Math.sin(i * 73.294 + 8.37) * 43758.5453) % 1) + 1) % 1

export function glow(p: Pen, x: number, y: number, radius: number, color: string, alpha = 1) {
  if (radius < 0.4 || alpha <= 0) return
  const g = p.createRadialGradient(x, y, 0, x, y, radius)
  g.addColorStop(0, color)
  g.addColorStop(0.23, color + '96')
  g.addColorStop(0.62, color + '2b')
  g.addColorStop(1, color + '00')
  p.save()
  p.globalAlpha *= clamp(alpha)
  p.globalCompositeOperation = 'lighter'
  p.fillStyle = g
  p.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  p.restore()
}

export function flare(p: Pen, x: number, y: number, r: number, color = gold) {
  glow(p, x, y, r * 0.36, color)
  p.save()
  p.translate(x, y)
  p.scale(1, 0.045)
  glow(p, 0, 0, r, color)
  p.scale(0.017, 8)
  glow(p, 0, 0, r, pearl)
  p.restore()
}

export function arc(p: Pen, r: number, color: string, width = 1, start = 0, span = tau) {
  if (r <= 0) return
  p.beginPath()
  p.arc(0, 0, r, start, start + span)
  p.strokeStyle = color
  p.lineWidth = width
  p.stroke()
}

export function line(p: Pen, x: number, y: number, u: number, v: number, color: string, width = 1) {
  p.beginPath()
  p.moveTo(x, y)
  p.lineTo(u, v)
  p.lineWidth = width
  p.strokeStyle = color
  p.stroke()
}

const wing = new Path2D(
  'M1 4C6 -30 43 -34 62 -46C53 -32 65 -28 48 -18Q55 -7 40 -5Q39 5 1 4M1 4Q24 -1 38 6C47 10 36 24 54 35Q42 32 34 25Q31 40 23 30L13 44Q20 25 1 4Z'
)
const veins = new Path2D(
  'M1 4Q18 -8 51 -35M7 0Q33 -2 48 -18Q31 -18 18 -8M8 -13Q26 -22 32 -20L36 -32M40 -5Q31 -7 26 -5M3 5Q26 4 34 25M8 7Q22 17 23 30M26 15L38 8M0 0Q5 -12 18 -17'
)
const inlay = new Path2D('M9 0Q29 -12 39 -12Q38 -5 9 0M13 8Q29 11 29 24Z')
const gem = new Path2D('M0 -10L4 0L0 20L-4 0Z')
const lace = new Path2D(
  'M6 0C17 -22 39 -20 49 -36Q37 -24 28 -21Q13 -14 6 0M13 -8Q23 -12 33 -23M17 -4Q40 -7 49 -28M12 7Q29 10 38 23M13 9Q32 28 24 16M18 14Q27 25 22 30M13 -6Q42 -31 21 -14M30 -2Q42 -5 46 -15'
)

export function butterfly(p: Pen, x: number, y: number, size: number, t: number, angle = 0, cool = false) {
  if (size < 1) return
  p.save()
  p.translate(x, y)
  p.rotate(angle)
  p.scale(size / 62, size / 62)
  const fill = p.createLinearGradient(0, 0, 54, -21)
  fill.addColorStop(0, cool ? '#226ba0' : '#7d0329')
  fill.addColorStop(0.35, cool ? '#55d5ff' : '#ff2855')
  fill.addColorStop(0.75, cool ? '#e6fbff' : '#ff9670')
  fill.addColorStop(1, cool ? '#73ddff' : '#ef193d')
  const fold = 0.62 + 0.37 * Math.cos(t)
  for (const side of [-1, 1]) {
    p.save()
    p.transform(side * fold, 0.24 * (fold - 1), 0, 1, 0, 0)
    p.fillStyle = fill
    p.fill(wing)
    p.strokeStyle = cool ? '#eeffff' : '#ffe3a2'
    p.lineWidth = size < 20 ? 2 : 0.9
    p.stroke(wing)
    if (size >= 11) {
      p.stroke(veins)
      p.fillStyle = '#fff0ad93'
      p.fill(inlay)
    }
    if (size > 72) {
      p.save()
      p.clip(wing)
      p.globalCompositeOperation = 'lighter'
      p.lineWidth = 0.35
      p.strokeStyle = '#ffd083'
      p.stroke(lace)
      for (let i = 0; i < 125; i++) {
        const u = 7 + noise(i) * 53
        const v = 30 - noise(i + 31) * 69
        const d = 0.15 + 0.41 * noise(i + 5)
        p.fillRect(u, v, d, d)
      }
      p.restore()
      glow(p, 31, -20, 22, red, 0.51)
      flare(p, 50, -33, 15)
      flare(p, 32, 22, 9)
    }
    p.restore()
  }
  p.fillStyle = pearl
  p.fill(gem)
  if (size > 28) flare(p, 0, 1, 29, cool ? ice : gold)
  p.restore()
}

const slab = new Path2D('M0 -47L17 -36V30L0 47L-17 30V-36Z')
const script = new Path2D(
  'M0 -46V45M-17 -34L0 -24L17 -34M-17 30L0 19L17 30M0 -22L13 0L0 22L-13 0ZM-14 0H14M-7 25L0 34L7 25'
)
export function tablet(p: Pen, x: number, y: number, h: number, angle: number) {
  if (h < 1) return
  p.save()
  p.translate(x, y)
  p.rotate(angle)
  p.scale(h / 94, h / 94)
  const g = p.createLinearGradient(-18, -38, 16, 26)
  g.addColorStop(0, '#ffba81')
  g.addColorStop(0.24, '#9d062bc9')
  g.addColorStop(0.58, '#ff3254ee')
  g.addColorStop(0.65, '#c60b32')
  g.addColorStop(1, '#66022ad9')
  p.fillStyle = g
  p.fill(slab)
  p.lineJoin = 'round'
  p.strokeStyle = gold
  p.lineWidth = 1.9
  p.stroke(slab)
  p.strokeStyle = pearl
  p.lineWidth = 1.25
  p.stroke(script)
  arc(p, 10, gold, 1.6)
  arc(p, 5, pearl)
  flare(p, 0, 0, 18)
  p.restore()
}

export function pill(p: Pen, x: number, y: number, r: number, cool = false) {
  if (r < 0.4) return
  p.save()
  p.translate(x, y)
  glow(p, 0, 0, r * 3.2, cool ? ice : red, 0.74)
  const g = p.createRadialGradient(-r * 0.23, -r * 0.34, 0, 0, 0, r)
  g.addColorStop(0, cool ? '#d2fcff' : '#ff7852')
  g.addColorStop(0.51, cool ? '#0e4686' : '#9e052b')
  g.addColorStop(0.78, cool ? '#0e123c' : '#46021b')
  g.addColorStop(1, cool ? ice : red)
  p.fillStyle = g
  p.beginPath()
  p.arc(0, 0, r, 0, tau)
  p.fill()
  arc(p, r, cool ? ice : gold, 1.25)
  arc(p, r * 0.87, pearl, r * 0.065, 3.72, 0.72)
  p.rotate(-0.55)
  p.scale(1, 0.24)
  arc(p, r * 1.08, pearl, r * 0.11, 0.1, 3)
  p.restore()
}

const splinter = new Path2D('M0 -36L9 5L1 30L-8 12Z')
const face = new Path2D('M0 -36L9 5L1 30L3 5Z')
export function shard(p: Pen, x: number, y: number, size: number, angle: number) {
  if (size < 1) return
  p.save()
  p.translate(x, y)
  p.rotate(angle)
  p.scale(size / 66, size / 66)
  p.fillStyle = '#b60438ec'
  p.fill(splinter)
  p.fillStyle = '#ff644f'
  p.fill(face)
  p.strokeStyle = '#ffc096'
  p.lineWidth = 0.85
  p.stroke(splinter)
  line(p, -8, 12, 9, 5, '#ff9b9a')
  line(p, 0, -36, -3, 10, '#ff315c', 2.7)
  p.restore()
}
