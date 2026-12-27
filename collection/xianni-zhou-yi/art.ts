export type Pen = CanvasRenderingContext2D
export const tau = Math.PI * 2
export const ice = '#63edff'
export const gold = '#ffcf79'
export const ember = '#ff5637'
export const white = '#fffce7'
export const jade = '#55e8bd'
export const clamp = (x: number) => Math.max(0, Math.min(1, x))
export const ease = (t: number) => 1 - (1 - clamp(t)) ** 3
export const phase = (t: number, begin: number, end: number) => clamp((t - begin) / (end - begin))
export const noise = (i: number) => (Math.sin(i * 127.1 + 311.7) * 43758.5453 % 1 + 1) % 1

export function tint(hex: string, alpha: number) {
  return hex + Math.round(clamp(alpha) * 255).toString(16).padStart(2, '0')
}

export function glow(c: Pen, x: number, y: number, r: number, color: string, intensity = 1, aspect = 1) {
  if (r <= 0 || intensity <= 0) return
  c.save()
  c.translate(x, y)
  c.scale(1, aspect)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r)
  g.addColorStop(0, tint(white, intensity))
  g.addColorStop(.08, tint(color, intensity * .92))
  g.addColorStop(.34, tint(color, intensity * .36))
  g.addColorStop(1, tint(color, 0))
  c.fillStyle = g
  c.fillRect(-r, -r, 2 * r, 2 * r)
  c.restore()
}

export function star(c: Pen, x: number, y: number, size: number, color: string) {
  glow(c, x, y, size * 1.7, color, .8)
  c.fillStyle = white
  c.beginPath()
  c.moveTo(x - size, y)
  for (const [dx, dy] of [[0, -.7], [1, 0], [0, .7], [-1, 0]]) {
    c.quadraticCurveTo(x, y, x + dx * size, y + dy * size)
  }
  c.fill()
}

export function line(c: Pen, color: string, width: number, ...points: number[]) {
  c.strokeStyle = color
  c.lineWidth = width
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.stroke()
}

export function ring(c: Pen, radius: number, angle: number, color: string, width = 1, span = tau, aspect = 1) {
  c.strokeStyle = color
  c.lineWidth = width
  c.beginPath()
  c.ellipse(0, 0, Math.max(0, radius), Math.max(0, radius * aspect), 0, angle, angle + span)
  c.stroke()
}

// A single open edge of each ribbon catches the light. Its other edge fans out into the wake.
export function wake(c: Pen, color: string, width: number, arc: (t: number) => number[]) {
  const ridge: number[] = []
  const edge: number[] = []
  for (let i = 0; i <= 32; i++) {
    const t = i / 32
    const [x, y] = arc(t)
    const [nx, ny] = arc(t + .001)
    const w = width * Math.sin(Math.PI * t) * (.3 + t) / (Math.hypot(nx - x, ny - y) || 1)
    ridge.push(x, y)
    edge.push(x + (ny - y) * w, y - (nx - x) * w)
  }
  const g = c.createLinearGradient(ridge[0], ridge[1], ridge[64], ridge[65])
  g.addColorStop(0, tint(color, 0))
  g.addColorStop(.7, tint(color, .42))
  g.addColorStop(1, tint(white, .92))
  c.fillStyle = g
  c.beginPath()
  for (let i = 0; i < ridge.length; i += 2) c.lineTo(ridge[i], ridge[i + 1])
  for (let i = edge.length - 2; i >= 0; i -= 2) c.lineTo(edge[i], edge[i + 1])
  c.fill()
  line(c, tint(color, .18), 5, ...ridge)
  line(c, tint(white, .83), 1.15, ...ridge)
  line(c, tint(color, .52), .65, ...edge)
}

const blade = new Path2D('M-26 -4 L33 -2.7 54 0 33 2.7 -26 4Z')
const fuller = new Path2D('M-25 0 L31 0 49 0 27 1.8 -22 3Z')
const guard = new Path2D('M-24 -3 Q-23 -10 -13 -14 Q-25 -13 -28 -5 L-31 -3 -31 3 -28 5 Q-25 13 -13 14 Q-23 10 -24 3 L-19 0 Z')
const knot = new Path2D('M-26 -5 L-19 0 -26 5 -32 0Z M-49 0 L-46 -3 -43 0 -46 3Z')
export function sword(c: Pen, x: number, y: number, direction: number, length: number, color: string, wind = 0) {
  if (length < 2) return
  c.save()
  c.translate(x, y)
  c.rotate(direction)
  c.scale(length / 100, length / 100)
  glow(c, 0, 0, 66, color, .6, .23)
  const metal = c.createLinearGradient(0, -4, 0, 4)
  metal.addColorStop(0, white)
  metal.addColorStop(.35, color)
  metal.addColorStop(.52, '#f5ffff')
  metal.addColorStop(.68, '#18465c')
  metal.addColorStop(1, color)
  c.fillStyle = metal
  c.fill(blade)
  c.fillStyle = tint(color, .58)
  c.fill(fuller)
  c.lineWidth = .5
  c.strokeStyle = white
  c.stroke(blade)
  line(c, '#155060', 4, -46, 0, -28, 0)
  for (let i = -44; i < -29; i += 3) line(c, gold, .8, i, -1.9, i + 1.5, 1.9)
  const bronze = c.createLinearGradient(0, -11, 0, 13)
  bronze.addColorStop(0, '#fff9d2')
  bronze.addColorStop(.36, '#c57e31')
  bronze.addColorStop(.57, '#fff4b6')
  bronze.addColorStop(1, '#b96725')
  c.fillStyle = bronze
  c.fill(guard)
  c.stroke(guard)
  c.fillStyle = '#154763'
  c.fill(knot)
  c.strokeStyle = gold
  c.stroke(knot)
  glow(c, -26, 0, 7, color)
  if (length > 50) {
    c.strokeStyle = '#f66e4f'
    c.lineWidth = 1.4
    c.beginPath()
    c.moveTo(-46, 0)
    c.bezierCurveTo(-53, 6, -58, -wind, -68, wind * .63)
    c.stroke()
    line(c, '#ffcc8d', .55, -45, 0, -56, wind * .3, -62, wind * .54)
  }
  c.restore()
}

const shard = new Path2D('M0 -1 L.46 -.1 0 1 -.46 -.1Z')
const facet = new Path2D('M0 -1 L0 .38 -.46 -.1Z M0 .38 L.46 -.1 0 1Z')
export function crystal(c: Pen, x: number, y: number, angle: number, size: number, color: string) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  c.fillStyle = tint(color, .47)
  c.fill(shard)
  c.fillStyle = tint(white, .73)
  c.fill(facet)
  c.strokeStyle = color
  c.lineWidth = .045
  c.stroke(shard)
  c.restore()
}

export function spray(c: Pen, t: number, color: string, count: number, force = 210, gravity = 80) {
  if (t <= 0 || t >= 1) return
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996
    const d = force * (.28 + noise(i) * .72)
    const u = phase(t, .12 * noise(i + 16), 1)
    const vx = d * Math.cos(a)
    const vy = d * Math.sin(a)
    const x = vx * u
    const y = vy * u + gravity * u ** 2
    const p = (1 - u) * (.2 + .8 * noise(i + 4))
    if (i % 5 === 0) crystal(c, x, y, a + u * 5, p * 11, i % 2 ? color : gold)
    else line(c, tint(i % 3 ? color : white, p), .5 + p * 1.5,
      x, y, x - vx * p * .13, y - (vy + 2 * gravity * u) * p * .13)
  }
}

const eaves = new Path2D('M-48 -6 Q-38 3 -22 -6 L-5 -16 5 -16 22 -6 Q38 3 48 -6 Q40 6 22 7 L-22 7 Q-40 6 -48 -6Z')
export function pagoda(c: Pen, progress: number, time: number) {
  glow(c, 0, 0, 104, ice, .51, 1.3)
  c.save()
  for (let i = 0; i < 5; i++) {
    const step = ease(phase(progress, i * .13, .45 + i * .13))
    if (!step) continue
    c.save()
    c.globalAlpha *= step
    c.translate(0, 44 - i * 23 + 28 * (1 - step))
    c.scale(1.22 - i * .15, 1)
    const silk = c.createLinearGradient(-30, 0, 30, 0)
    silk.addColorStop(0, '#146077')
    silk.addColorStop(.5, '#c3faff')
    silk.addColorStop(1, '#1d6176')
    c.fillStyle = silk
    c.fillRect(-22, 4, 44, 17)
    for (let k = -2; k <= 2; k++) line(c, '#154659', 2.6, k * 9, 6, k * 9, 20)
    c.fill(eaves)
    c.strokeStyle = white
    c.lineWidth = 1.1
    c.stroke(eaves)
    for (const side of [-1, 1]) {
      for (let k = 1; k < 5; k++) line(c, tint(white, .75), .7, side * k * 3, -14 + k, side * k * 7, 4)
      line(c, gold, .85, side * 42, 0, side * 42, 8)
      glow(c, side * 42, 9, 6, gold)
    }
    line(c, gold, 1.2, -28, 19, 28, 19)
    c.restore()
  }
  if (progress > .72) {
    c.globalAlpha *= phase(progress, .72, 1)
    line(c, gold, 2, 0, -63, 0, -92)
    crystal(c, 0, -82, 0, 10, gold)
    star(c, 0, -94, 12 + 5 * Math.sin(time * 11), gold)
  }
  c.restore()
  glow(c, 0, 49, 29, gold, .92)
  glow(c, 0, 65, 87, ice, .95, .12)
}
