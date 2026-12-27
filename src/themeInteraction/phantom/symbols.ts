import { dot, fill, glint, oval, stroke, trace, turn, unit, wash, type Pen } from '../arcs/ink'

export const ruby = '#ff2455'
export const amethyst = '#b45aff'
export const gold = '#ffc676'
export const ice = '#7feeff'
export const jade = '#4dfdbb'

export const { sin, cos, PI } = Math
export const noise = (n: number) => (sin(n * 73.72 + 13.67) * 14271) % 1
export const phase = (t: number, start: number, end: number) => unit((t - start) / (end - start))

export function both(c: Pen, draw: () => void) {
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    draw()
    c.restore()
  }
}

export function burst(c: Pen, t: number, reach: number, color: string, count = 38) {
  if (t <= 0 || t >= 1) return
  c.save()
  c.globalAlpha *= (1 - t ** 2)
  for (let i = 0; i < count; i++) {
    const a = i * 2.4
    const r = reach * (0.56 + noise(i) * 0.38) * (1 - (1 - t) ** 3)
    const x = cos(a) * r
    const y = sin(a) * r + t * t * 23
    if (i % 4 === 0) glint(c, x, y, 2 + 7 * sin(t * PI), '#fff4cf')
    else {
      const s = 1 - 0.24 * (1 - t)
      c.beginPath()
      c.moveTo(x * s, y * s)
      c.lineTo(x, y)
      trace(c, i % 3 === 1 ? gold : color, (i % 3) + 0.7)
    }
  }
  c.restore()
}

export function flare(c: Pen, x: number, y: number, r: number, color: string) {
  wash(c, x, y, r, color + '97')
  c.save()
  c.translate(x, y)
  c.scale(1, 0.065)
  wash(c, 0, 0, r * 1.8, '#fff1df')
  c.restore()
  glint(c, x, y, r * 0.45, '#fff9e6')
}

const wing = new Path2D('M1 3C9 -37 51 -69 99 -67Q91 -54 89 -38Q81 -4 46 2Q79 6 64 34Q48 48 51 68Q43 56 31 54Q9 51 1 9Z')
const veins = new Path2D('M2 5Q41 -9 99 -67M2 5Q34 -44 92 -64M48 -28Q61 -26 77 -33M64 -45Q74 -44 87 -49M2 5Q26 10 57 36M2 5Q33 25 46 52M25 14Q49 14 63 8M4 9Q17 35 38 48')

export function butterfly(c: Pen, x: number, y: number, size: number, time: number, tilt = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  const scale = size / 100
  c.scale(scale, scale)
  wash(c, 0, 0, 125, '#f808418a')
  const ink = c.createLinearGradient(0, 0, 90, -34)
  ink.addColorStop(0, '#fff1b9')
  ink.addColorStop(0.26, '#ff3e54')
  ink.addColorStop(0.66, '#cf002ec5')
  ink.addColorStop(1, '#ff335b')
  both(c, () => {
    c.scale(0.72 + 0.28 * sin(time), 1)
    c.fillStyle = ink
    c.fill(wing)
    c.strokeStyle = '#ffb0ad'
    c.lineWidth = 2.6
    c.stroke(wing)
    c.strokeStyle = '#ffd7acb0'
    c.lineWidth = 1.35
    c.stroke(veins)
    for (let i = 0; i < 4; i++) dot(c, 40 + i * 10, -7 - i * 5, 1.9, '#ffebc7')
    stroke(c, '#fff0bf', 1.6, 'M0 -3Q5 -33 19 -35')
  })
  fill(c, '#fff1c9', 'M0 -16Q10 3 0 33Q-10 3 0 -16')
  c.restore()
}

export function shard(c: Pen, x: number, y: number, size: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  fill(c, '#3c9ed98a', 'M-7 -23 13 -4 -7 24 -11 2Z')
  fill(c, '#a9fcffcc', 'M-7 -23 1 0 -11 2Z')
  fill(c, '#7876feae', 'M-7 24 1 0 13 -4Z')
  stroke(c, '#d5ffff', 1.1, 'M-7 24 -11 2 -7 -23 13 -4Z')
  c.restore()
}

export function plate(c: Pen, x: number, y: number, scale: number) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  const outline = 'M0 -22 19 -11 19 11 0 22 -19 11 -19 -11Z'
  fill(c, '#085a56e0', outline)
  fill(c, '#37db9bb5', 'M-19 -11L0 -22 19 -11 11 3 -6 10Z')
  fill(c, '#afffe8', 'M-19 -11 0 -22 19 -11 0 -16 -14 -9 -19 11Z')
  stroke(c, jade, 1.5, outline)
  stroke(c, '#3dffb78c', 1.35, 'M-10 8 0 -10 10 8Z')
  c.restore()
}

export function petal(c: Pen, x: number, y: number, size: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  fill(c, '#dc1446', 'M-11 0Q-4 -13 12 -5Q8 9 -11 0')
  stroke(c, '#ff9d8c', 1.35, 'M-11 0Q-4 -13 12 -5')
  c.restore()
}

export function lock(c: Pen, t: number) {
  wash(c, 0, 0, 100, '#ff1e539d')
  oval(c, 0, 0, 48, 48, '#ff7899', 2.4)
  oval(c, 0, 0, 44, 44, gold, 1.5)
  for (let i = 0; i < 12; i++) {
    c.save()
    c.rotate(i * turn / 12 + t)
    fill(c, i % 3 ? '#861942' : ruby, 'M0 -51 6 -62 0 -77 -6 -62Z')
    stroke(c, gold, 1, 'M0 -51 6 -62 0 -77 -6 -62Z')
    c.restore()
  }
  const hole = 'M-8 1A17 17 0 1 1 8 1L16 30H-16Z'
  fill(c, '#110c22', hole)
  stroke(c, '#ffe6ac', 3, hole)
}

export function knight(c: Pen) {
  const body = 'M-44 60Q-47 36 -12 20Q20 4 3 -26L-23 -3 -41 -5 -54 -17 -22 -57 -24 -79 -4 -66Q47 -61 55 -1L43 -9 56 34 44 28 44 60Z'
  fill(c, '#0f0b22', body)
  fill(c, '#643059', 'M-48 -16 -22 -57 -22 -73 -7 -61 5 -57 -19 -47Z')
  fill(c, '#622a69', 'M-29 51Q38 19 9 -39Q40 -10 32 41Z')
  stroke(c, '#ffc68a', 3, body)
  stroke(c, '#eb7daf', 2, 'M-39 53Q45 9 4 -44M13 -57Q40 -31 41 13')
  fill(c, gold, 'M-44 60H44L55 72H-55Z')
  fill(c, ruby, 'M-26 -39 -9 -46 -16 -35Z')
  flare(c, -17, -40, 14, ruby)
}
