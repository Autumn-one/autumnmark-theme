export type Pen = CanvasRenderingContext2D
export const tau = Math.PI * 2
export const gold = '#ffcc7e'
export const ivory = '#fff9df'
export const jade = '#99f5e4'
export const ice = '#91dbff'
export const rose = '#ff9cbb'
export const fire = '#ff632e'
export const clamp = (p: number) => Math.max(0, Math.min(1, p))
export const ease = (p: number) => 1 - (1 - clamp(p)) ** 3
export const pulse = (p: number) => Math.sin(clamp(p) * Math.PI)
export const seed = (i: number) => {
  const s = Math.sin(i * 171.73 + 9.1) * 43758.5453
  return s - Math.floor(s)
}

export function beam(c: Pen, x: number, y: number, endX: number, endY: number, ink: string | CanvasGradient, width = 1) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(endX, endY)
  c.strokeStyle = ink
  c.lineWidth = width
  c.stroke()
}

export function arc(c: Pen, r: number, ink: string | CanvasGradient, width = 1, from = 0, sweep = tau, ratio = 1) {
  if (r < 0.1) return
  c.beginPath()
  c.ellipse(0, 0, r, r * ratio, 0, from, from + sweep)
  c.strokeStyle = ink
  c.lineWidth = width
  c.stroke()
}

export function glow(c: Pen, x: number, y: number, r: number, ink: string, strength = 1) {
  if (r < 0.25 || strength <= 0) return
  const light = c.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, ink)
  light.addColorStop(0.3, ink + '83')
  light.addColorStop(1, ink + '00')
  const alpha = c.globalAlpha
  c.globalAlpha *= clamp(strength)
  c.fillStyle = light
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
  c.globalAlpha = alpha
}

export function spark(c: Pen, x: number, y: number, r: number, ink = gold) {
  if (r < 0.25) return
  if (r <= 2.4) {
    c.fillStyle = ink
    c.fillRect(x - r * 0.5, y - r * 0.5, r, r)
    return
  }
  glow(c, x, y, r * 2.3, ink, 0.4)
  c.beginPath()
  c.moveTo(x - r, y)
  c.bezierCurveTo(x - r * 0.08, y, x, y, x, y - r * 1.3)
  c.bezierCurveTo(x, y - r * 0.08, x, y, x + r, y)
  c.bezierCurveTo(x + r * 0.08, y, x, y, x, y + r * 1.3)
  c.bezierCurveTo(x, y + r * 0.08, x, y, x - r, y)
  c.fillStyle = ivory
  c.fill()
}

export function flash(c: Pen, x: number, y: number, r: number, ink = gold) {
  glow(c, x, y, r * 0.35, ink, 0.68)
  c.save()
  c.translate(x, y)
  c.scale(1, 0.057)
  glow(c, 0, 0, r, ink, 0.71)
  glow(c, 0, 0, r * 0.6, ivory)
  c.restore()
  spark(c, x, y, r * 0.085, ink)
}

// Normalized coordinates keep the folds and rim light attached to a turning petal.
export function petal(c: Pen, x: number, y: number, length: number, angle: number, width: number, ink = rose) {
  if (length < 0.4) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(length, length * width)
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(0.25, -0.08, 0.47, -0.55, 0.92, -0.21)
  c.quadraticCurveTo(1.03, -0.1, 0.94, -0.01)
  c.bezierCurveTo(1.2, 0.16, 0.68, 0.46, 0.38, 0.23)
  c.quadraticCurveTo(0.21, 0.07, 0, 0)
  const g = c.createLinearGradient(0.16, 0.22, 0.93, -0.15)
  g.addColorStop(0, ink + '22')
  g.addColorStop(0.48, ink + 'ce')
  g.addColorStop(0.69, '#ffe7ecca')
  g.addColorStop(0.78, ink + 'd8')
  g.addColorStop(1, ivory)
  c.fillStyle = g
  c.fill()
  c.strokeStyle = '#fff5e3e0'
  c.lineWidth = 0.014
  c.stroke()
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(0.42, -0.1, 0.52, 0.19, 0.95, 0)
  c.quadraticCurveTo(0.57, 0.3, 0, 0)
  c.fillStyle = '#fff9f557'
  c.fill()
  c.restore()
}

export function blossom(c: Pen, r: number, t: number, angle: number, layers = 3) {
  if (r < 1) return
  glow(c, 0, 0, r * 1.5, rose, 0.45)
  for (let j = 0; j < layers; j++) {
    const count = 7 + layers * 2 - j * 2
    for (let i = 0; i < count; i++) {
      const a = i * tau / count + angle + j * 0.36
      const open = ease(t * 1.8 - j * 0.16 - i / count * 0.26)
      const length = r * open * (1 - 0.21 * j) * (0.89 + 0.12 * seed(i + j))
      petal(c, 0, 0, length, a - (1 - open) * 0.58, 0.6 + j * 0.18 + open * 0.25, j ? rose : '#e2baff')
    }
  }
  const center = r * ease(t * 2)
  glow(c, 0, 0, center * 0.42, '#d27238', 0.88)
  for (let i = 0; i < layers * 9; i++) {
    const a = i * 2.4 + angle
    const d = center * (0.11 + seed(i) * 0.16)
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d
    beam(c, 0, 0, x, y, '#ffdf82ee', 1)
    spark(c, x, y, 0.035 * center, ivory)
  }
  glow(c, 0, 0, center * 0.19, ivory)
}

export function blade(c: Pen, x: number, y: number, len: number, angle: number, color: string) {
  if (len < 1) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(len / 100, len / 100)
  const g = c.createLinearGradient(0, -5, 0, 5)
  g.addColorStop(0, color)
  g.addColorStop(0.43, ivory)
  g.addColorStop(0.52, color)
  g.addColorStop(1, '#76502d')
  c.fillStyle = g
  c.strokeStyle = ivory
  c.lineWidth = 0.75
  c.beginPath()
  c.moveTo(0, 0)
  for (const [a, b] of [[12, -7], [17, -3], [28, -4], [100, 0], [28, 4], [17, 3], [12, 7]]) c.lineTo(a, b)
  c.closePath()
  c.fill()
  c.stroke()
  c.fillStyle = '#553b2a'
  c.fillRect(9, -2.2, 5, 4.4)
  beam(c, 16, 0, 86, 0, '#fff9dece', 1.4)
  c.restore()
}

export function pollen(c: Pen, distance: number, t: number, count: number, ink: string, spin = 0) {
  for (let i = 0; i < count; i++) {
    const p = clamp(t * 1.28 - 0.28 * seed(i + 71))
    const a = i * 2.4 + p * spin
    const d = (0.19 + seed(i + 3) * 0.87) * distance * ease(p)
    spark(c, Math.cos(a) * d, Math.sin(a) * d, (1.3 + 5.6 * seed(i + 18) ** 2) * pulse(p), ink)
  }
}
