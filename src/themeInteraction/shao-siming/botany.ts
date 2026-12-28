export type Pen = CanvasRenderingContext2D
export const tau = 2 * Math.PI
export const gold = '#edb955'
export const pearl = '#fffadb'
export const jade = '#15745c'
export const violet = '#72488d'
export const pale = '#bdffd6'
export const clamp = (n: number) => Math.min(1, Math.max(0, n))
export const phase = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
export const open = (t: number) => 1 - (1 - clamp(t)) ** 3
export const pulse = (t: number) => Math.sin(Math.PI * clamp(t))
// A scrubbed frame must have the same leaf positions as the corresponding live frame.
export const seed = (i: number) => (Math.sin(179.12 * i + 87.63) * 3874.1 % 1 + 1) % 1

export function stroke(c: Pen, color: string | CanvasGradient, width: number) {
  c.strokeStyle = color
  c.lineWidth = Math.max(0.42, width)
  c.stroke()
}

export function line(c: Pen, color: string, width: number, x: number, y: number, u: number, v: number) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  stroke(c, color, width)
}

export function glow(c: Pen, x: number, y: number, r: number, color: string, opacity = 1) {
  if (r <= 0 || opacity <= 0) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(0.4, color + '91')
  g.addColorStop(1, color + '00')
  const alpha = c.globalAlpha
  c.globalAlpha *= opacity
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
  c.globalAlpha = alpha
}

export function ring(c: Pen, r: number, color: string, width = 1, start = 0, length = tau) {
  if (r < 0.01) return
  c.beginPath()
  c.arc(0, 0, r, start, start + length)
  stroke(c, color, width)
}

export function star(c: Pen, x: number, y: number, size: number, color = gold) {
  if (size < 0.2) return
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  c.beginPath()
  c.moveTo(0, -1.2)
  c.quadraticCurveTo(0.07, -0.08, 0.78, 0)
  c.quadraticCurveTo(0.07, 0.08, 0, 1.2)
  c.quadraticCurveTo(-0.07, 0.08, -0.78, 0)
  c.quadraticCurveTo(-0.07, -0.08, 0, -1.2)
  c.fillStyle = color
  c.fill()
  c.restore()
}

export const jadeLeaf = ['#053e42', '#119471', '#b9eb6a']
export const limeLeaf = ['#355e21', '#79b634', '#fcfa95']
export const silk = ['#452657', '#9855af', '#f4b9f3']
export const amber = ['#914e21', '#e89830', '#fff2a5']
const cache = new Map<string[], HTMLCanvasElement>()

// A single curved blade with two uneven faces. Cache the veins for dense, foreshortened showers.
function blade(colors: string[]) {
  const cached = cache.get(colors)
  if (cached) return cached
  const sprite = document.createElement('canvas')
  sprite.width = 256
  sprite.height = 118
  const c = sprite.getContext('2d')
  if (!c) return sprite
  c.translate(128, 66)
  const [dark, mid, light] = colors
  const g = c.createLinearGradient(-102, 45, 53, -42)
  g.addColorStop(0, dark)
  g.addColorStop(0.62, mid)
  g.addColorStop(1, light)
  c.beginPath()
  c.moveTo(-110, 16)
  c.bezierCurveTo(-58, -62, 13, -44, 122, -32)
  c.bezierCurveTo(48, -13, 0, 75, -110, 16)
  c.closePath()
  c.fillStyle = g
  c.fill()
  stroke(c, dark, 2.2)
  c.clip()
  c.beginPath()
  c.moveTo(-110, 16)
  c.quadraticCurveTo(-45, -16, 122, -32)
  c.lineTo(100, 52)
  c.lineTo(-108, 52)
  c.fillStyle = dark + '77'
  c.fill()
  for (let i = 0; i < 9; i++) {
    const u = 0.08 + i * 0.093
    const x = -110 + 130 * u + 102 * u * u
    const y = 16 - 64 * u + 16 * u * u
    c.beginPath()
    c.moveTo(x + 37, y - 52)
    c.quadraticCurveTo(x + 22, y - 10, x, y)
    c.quadraticCurveTo(x + 15, y + 9, x + 55, y + 25)
    stroke(c, '#fff1a2a6', 1.5)
  }
  c.beginPath()
  c.moveTo(-111, 16)
  c.quadraticCurveTo(-45, -16, 122, -32)
  stroke(c, '#fffbc5', 3.1)
  cache.set(colors, sprite)
  return sprite
}

export function leaf(c: Pen, x: number, y: number, length: number, angle: number, colors = jadeLeaf, roll = 1) {
  if (length < 0.7) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(1, roll)
  c.imageSmoothingQuality = 'medium'
  c.drawImage(blade(colors), -0.54 * length, -0.28 * length, 1.08 * length, 0.5 * length)
  c.restore()
}

export function blossom(c: Pen, x: number, y: number, size: number, turn: number, petals = 8) {
  if (size < 1) return
  c.save()
  c.translate(x, y)
  c.rotate(turn)
  c.scale(size, size)
  const g = c.createLinearGradient(0, 0, 0.1, -1)
  g.addColorStop(0, '#824988')
  g.addColorStop(0.48, '#e3a2d6')
  g.addColorStop(1, '#fffcec')
  for (let i = 0; i < petals; i++) {
    c.rotate(tau / petals)
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(-0.99, -0.85, -0.08, -1.32, 0.24, -0.78)
    c.quadraticCurveTo(0.42, -0.4, 0, 0)
    c.fillStyle = g
    c.fill()
    c.lineWidth = 0.024
    c.strokeStyle = '#874583'
    c.stroke()
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(-0.16, -0.37, -0.1, -0.69)
    c.strokeStyle = '#fff6dc9e'
    c.stroke()
  }
  c.beginPath()
  c.arc(0, 0, 0.185, 0, tau)
  c.fillStyle = '#772568'
  c.fill()
  c.lineWidth = 0.055
  c.strokeStyle = gold
  c.stroke()
  star(c, -0.055, -0.055, 0.23, pearl)
  c.restore()
}

export function butterfly(c: Pen, x: number, y: number, r: number, angle: number, beat: number, colors = jadeLeaf) {
  if (r < 1) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  const [dark, mid, light] = colors
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign * (0.72 + 0.28 * Math.sin(beat)), 1)
    c.scale(r / 100, r / 100)
    const g = c.createLinearGradient(0, 0, 91, -26)
    g.addColorStop(0, dark)
    g.addColorStop(0.53, mid)
    g.addColorStop(0.83, light)
    g.addColorStop(1, gold)
    c.beginPath()
    c.moveTo(0, 5)
    c.bezierCurveTo(9, -54, 61, -63, 99, -85)
    c.bezierCurveTo(94, -54, 105, -10, 48, -2)
    c.bezierCurveTo(83, 9, 58, 38, 44, 43)
    c.lineTo(56, 75)
    c.quadraticCurveTo(42, 65, 35, 43)
    c.quadraticCurveTo(15, 48, 0, 5)
    c.fillStyle = g
    c.fill()
    stroke(c, dark, 1.7)
    c.save()
    c.clip()
    for (let k = 0; k < 8; k++) {
      c.beginPath()
      c.moveTo(0, 4)
      if (k < 5) c.quadraticCurveTo(19 + k * 5, -37 + 9 * k, 106 - k * 5, -92 + k * 26)
      else c.quadraticCurveTo(12, 20, 71 - (k - 5) * 22, 15 + (k - 5) * 25)
      stroke(c, pearl, 1.4)
    }
    ring(c, 58, '#ffeababa', 2)
    c.restore()
    c.beginPath()
    c.moveTo(0, -17)
    c.quadraticCurveTo(0, -37, 22, -48)
    stroke(c, dark, 1.45)
    star(c, 50, -32, 12, pearl)
    star(c, 35, 18, 7, gold)
    c.restore()
  }
  leaf(c, 0, 0, r * 0.55, Math.PI * 0.5, amber, 0.45)
  c.restore()
}

export function motes(c: Pen, r: number, t: number, count: number, color = gold) {
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + t * 0.8
    const p = (seed(i) + t) % 1
    const d = r * (0.22 + 0.8 * p)
    const size = (0.009 + 0.025 * seed(i + 85)) * r * pulse(p)
    star(c, d * Math.cos(a), d * Math.sin(a), size, i % 3 ? color : pearl)
  }
}

export function flare(c: Pen, x: number, y: number, r: number, color = gold) {
  if (r < 1) return
  c.save()
  c.translate(x, y)
  glow(c, 0, 0, r, color, 0.7)
  glow(c, 0, 0, r * 0.32, pearl)
  c.scale(1.8, 0.055)
  glow(c, 0, 0, r, pearl)
  c.restore()
  star(c, x, y, r * 0.45, '#ffffff')
}

export function rays(c: Pen, r: number, t: number, color: string) {
  if (r < 1) return
  c.save()
  c.rotate(t)
  const g = c.createLinearGradient(0, 0, r, 0)
  g.addColorStop(0, color + '00')
  g.addColorStop(0.47, color + 'a3')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  for (let i = 0; i < 56; i++) {
    c.rotate(2.4)
    const width = r * (0.004 + 0.024 * seed(i))
    const length = r * (0.62 + 0.38 * seed(i + 7))
    c.beginPath()
    c.moveTo(r * 0.06, 0)
    c.lineTo(length * 0.76, width)
    c.lineTo(length, 0)
    c.lineTo(length * 0.76, -width)
    c.fill()
  }
  c.restore()
}
