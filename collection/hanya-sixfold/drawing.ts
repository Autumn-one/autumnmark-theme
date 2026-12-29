export type Pen = CanvasRenderingContext2D
export const tau = Math.PI * 2
export const ruby = '#c9194d'
export const gold = '#ebae55'
export const pearl = '#fff7d4'
export const blue = '#00bfe7'
export const plum = '#351832'
export const clamp = (n: number) => Math.max(0, Math.min(n, 1))
export const rise = (n: number) => 1 - (1 - clamp(n)) ** 3
export const noise = (i: number) => {
  const a = Math.sin(121.7 * i + 39) * 43758.5453
  return a - Math.floor(a)
}

export function glow(c: Pen, x: number, y: number, radius: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius)
  g.addColorStop(0, color + 'fc')
  g.addColorStop(.24, color + '7a')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
}

export function path(c: Pen, d: Path2D, fill: string | CanvasGradient, stroke?: string, width = 1) {
  c.fillStyle = fill
  c.fill(d)
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke(d)
  }
}

export function arc(c: Pen, r: number, ink: string | CanvasGradient, width: number, a = 0, sweep = tau) {
  c.strokeStyle = ink
  c.lineWidth = width
  c.beginPath()
  c.arc(0, 0, r, a, a + sweep, sweep < 0)
  c.stroke()
}

const flare = new Path2D('M0 -10 Q.8 -.8 8 0 Q.8 .8 0 10 Q-.8 .8 -8 0 Q-.8 -.8 0 -10')
export function star(c: Pen, x: number, y: number, r: number, ink = pearl) {
  c.save()
  c.translate(x, y)
  c.scale(r / 10, r / 10)
  path(c, flare, ink)
  c.restore()
}

const drop = new Path2D('M0 -14 C-2 -9 -8 -3 -8 2 C-8 13 8 13 8 2 C8 -3 2 -9 0 -14Z')
const facets = new Path2D('M0 -13 L-4 2L0 8L5 2Z M-7 1L-4 2L-2 -7Z M0 -10L3 -1L7 1Z')
const cut = new Path2D('M-7 2L0 0L7 2M-4 2L0 8L4 2L0 -12Z')
export function gem(c: Pen, x: number, y: number, size: number, aqua = false) {
  c.save()
  c.translate(x, y)
  c.scale(size / 10, size / 10)
  glow(c, 0, 0, 22, aqua ? blue : '#ff2959')
  const grad = c.createLinearGradient(-5, -10, 5, 10)
  const colors = aqua ? ['#ffffff', '#42eafa', '#07528b', '#00ceed', '#fafffd'] :
    ['#fff4da', '#f24d75', '#66032b', '#e90045', '#ffdc78']
  colors.forEach((color, i) => grad.addColorStop(i / 4, color))
  path(c, drop, grad, '#91532c', 2.4)
  path(c, drop, grad, '#ffda8d', 1.25)
  path(c, facets, aqua ? '#66ffd780' : '#ff316d94')
  c.strokeStyle = '#fffbd684'
  c.lineWidth = .46
  c.stroke(cut)
  star(c, -4, -3, 3.6, '#ffffff')
  c.restore()
}

const vane = new Path2D('M0 0C10 -26 2 -55 17 -79L14 -65Q17 -91 34 -103Q34 -83 27 -70L34 -77Q32 -62 21 -54L29 -58C24 -41 6 -36 0 0Z')
const barbs = new Path2D('M7 -33L18 -47M9 -42L24 -56M10 -46L21 -58M12 -51L27 -66M15 -59L25 -71M17 -63L29 -78M21 -73L31 -87M23 -79L30 -92M9 -39L7 -56M13 -54L11 -66M17 -65L17 -78M22 -77L22 -87')
const quill = new Path2D('M-1 4C9 -24 10 -58 32 -99')
export function feather(c: Pen, x: number, y: number, angle: number, size: number, aqua = false) {
  c.save()
  c.translate(x, y)
  c.rotate(angle - .31)
  c.scale(size / 104, size / 104)
  const grad = c.createLinearGradient(0, 0, 31, -97)
  grad.addColorStop(0, '#37162e')
  grad.addColorStop(.41, aqua ? '#124471' : '#201228')
  grad.addColorStop(.63, aqua ? '#297ca7' : '#543551')
  grad.addColorStop(.79, aqua ? '#103a6c' : '#38132c')
  grad.addColorStop(1, aqua ? '#5cfcff' : '#ff2345')
  path(c, vane, grad, aqua ? '#74f4ff' : '#cb815b', 1.25)
  if (size > 24) {
    c.lineWidth = .84
    c.strokeStyle = aqua ? '#9df5ff90' : '#ffae8d83'
    c.stroke(barbs)
  }
  c.strokeStyle = aqua ? '#bfffff' : '#fed280'
  c.lineWidth = size > 34 ? 1.15 : 2.9
  c.stroke(quill)
  c.restore()
}

const rib = new Path2D('M0 2 Q-3 -33 -1 -69 Q1 -55 3 -42Q1 -28 0 2')
const inlay = new Path2D('M0 -18C-11 -46 4 -39 0 -51C10 -36 -7 -39 0 -18')
export function fan(c: Pen, x: number, y: number, angle: number, r: number, open: number, aqua = false) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r / 100, r / 100)
  const spread = .065 + 1.24 * clamp(open)
  const edge = aqua ? '#aeffff' : '#ffdb87'
  const ink = aqua ? '#143864' : plum
  c.beginPath()
  c.moveTo(0, 0)
  c.arc(0, 0, 80, -Math.PI / 2 - spread, -Math.PI / 2 + spread)
  c.closePath()
  c.fillStyle = ink
  c.fill()
  for (let i = 0; i <= 16; i++) {
    c.save()
    c.rotate(spread * (i / 8 - 1))
    const len = (58 + 7 * Math.sin(i * 1.96) ** 2) * (.62 + open * .38)
    feather(c, 0, -42, .06, len, aqua)
    path(c, rib, i % 2 ? '#ba713e' : '#e2b355', edge, .75)
    if (i % 2 === 0) path(c, inlay, ink, edge, .83)
    c.restore()
  }
  for (const rad of [46, 49, 80]) arc(c, rad, edge, rad === 46 ? 1.25 : .62, -Math.PI / 2 - spread, 2 * spread)
  for (let i = -3; i <= 3; i++) {
    const a = spread * i / 4
    star(c, Math.sin(a) * 48, -Math.cos(a) * 48, i % 2 ? 3 : 5, pearl)
  }
  gem(c, 0, 0, 10, aqua)
  c.restore()
}

export function scatter(c: Pen, t: number, radius: number, count: number, aqua = false, inward = false) {
  for (let i = 0; i < count; i++) {
    const u = clamp(t * 1.2 - noise(i + 54) * .2)
    const travel = inward ? (1 - u ** 2) : rise(u)
    const a = tau * noise(i) + (inward ? 1 : -1) * u * 1.1
    const r = radius * travel * (.48 + noise(i + 8) * .71)
    const x = r * Math.cos(a)
    const y = r * Math.sin(a) + (inward ? 0 : u ** 2 * 29)
    const k = Math.sin(Math.PI * u)
    if (k <= 0) continue
    if (i % 6 === 0) feather(c, x, y, a + u * 4, (16 + 19 * noise(i + count)) * k, aqua)
    else star(c, x, y, k * (2 + noise(i + 11) * 6), i % 3 === 1 ? gold : aqua ? blue : ruby)
  }
}
