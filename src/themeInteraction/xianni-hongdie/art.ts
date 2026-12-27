export type Pen = CanvasRenderingContext2D
export const tau = 2 * Math.PI
export const gold = '#ffce83'
export const rose = '#ff315d'
export const ice = '#81e8ff'
export const clamp = (n: number) => Math.max(0, Math.min(1, n))
export const out = (t: number) => 1 - (1 - clamp(t)) ** 3
export const wave = (t: number) => Math.sin(Math.PI * clamp(t))

// Particle identity is stable across dropped frames and gallery replays.
export function seed(n: number) {
  const x = Math.sin((n + 0.7) * 72.137) * 6354.731
  return x - Math.floor(x)
}

export function line(c: Pen, color: string, width: number) {
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

export function halo(c: Pen, x: number, y: number, r: number, color: string, strength = 1) {
  if (r <= 0 || strength <= 0) return
  c.save()
  c.globalAlpha *= clamp(strength)
  const light = c.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, '#fffbe9')
  light.addColorStop(0.1, color + 'ee')
  light.addColorStop(0.36, color + '68')
  light.addColorStop(1, color + '00')
  c.fillStyle = light
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
  c.restore()
}

export function flare(c: Pen, x: number, y: number, scale: number, color: string) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  halo(c, 0, 0, 1.2, color)
  c.scale(1, 0.07)
  halo(c, 0, 0, 3.4, color)
  c.fillStyle = '#fff7e1'
  c.fillRect(-1, -0.45, 2, 0.9)
  c.fillRect(-0.022, -9, 0.044, 18)
  c.restore()
}

const floating = new Path2D('M-10 1Q-7-10 0-5C9-8 6 3 12 5Q-4 10-10 1Z')
const petalCurl = new Path2D('M-10 1Q-7-10 0-5C9-8 6 3 12 5Q6-2 0-3Q-7-6-10 1Z')
export function petal(c: Pen, x: number, y: number, size: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size / 10, size / 10 * (0.28 + 0.72 * Math.abs(Math.cos(angle * 1.6))))
  const red = c.createLinearGradient(0, -6, 0, 7)
  red.addColorStop(0, '#ff9980')
  red.addColorStop(0.35, '#ff244b')
  red.addColorStop(1, '#7b052b')
  c.fillStyle = red
  c.fill(floating)
  c.fillStyle = '#ffb1a3'
  c.fill(petalCurl)
  c.restore()
}

const wing = new Path2D('M1 1Q4-22 35-26Q33-14 28-13Q31-9 24-6Q28-1 14 1Q24 1 21 9Q16 12 21 26Q14 17 12 16Q3 18 1 1Z')
const veins = new Path2D('M1 1Q27-13 35-26M2 0Q24-6 31-18M3-2Q8-14 24-21M2 2Q15 4 19 19M4 4Q6 13 13 15M2 2Q12 0 20 6')
const feeler = new Path2D('M0-3Q4-13 10-13')
export function butterfly(c: Pen, x: number, y: number, size: number, angle: number, beat: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size / 35, size / 35)
  const red = c.createLinearGradient(1, 2, 32, -12)
  red.addColorStop(0, '#650c29')
  red.addColorStop(0.35, '#fc3146')
  red.addColorStop(0.7, '#aa052e')
  red.addColorStop(1, '#ff9266')
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign * (0.65 + 0.35 * Math.cos(beat + sign * 0.23)), 1)
    c.fillStyle = red
    c.fill(wing)
    c.strokeStyle = '#ffda93'
    c.lineWidth = 1
    c.stroke(wing)
    c.stroke(feeler)
    c.lineWidth = 0.6
    c.stroke(veins)
    c.fillStyle = '#ffdbac'
    for (let i = 0; i < 5; i++) {
      c.beginPath()
      c.arc(12 + i * 3, -3 - i * 2.2, 0.5 + 0.13 * i, 0, tau)
      c.fill()
    }
    c.restore()
  }
  c.fillStyle = '#ffe9c0'
  c.beginPath()
  c.ellipse(0, 1, 1.35, 8, 0, 0, tau)
  c.fill()
  c.restore()
}

const corolla = new Path2D('M0 8C-44 2-57-36-46-65Q-33-103-12-94C8-91 26-116 48-77Q52-36 11 3Z')
const fold = new Path2D('M-46-65Q-33-103-12-94C8-91 26-116 48-77Q27-96 5-88Q-18-79-27-83Q-39-82-46-65Z')
export function bloom(c: Pen, x: number, y: number, radius: number, opening: number, rotation: number) {
  if (radius <= 0) return
  c.save()
  c.translate(x, y)
  c.rotate(rotation)
  c.scale(radius / 100, radius / 100)
  halo(c, 0, 0, 160, rose, 0.8)
  const velvet = c.createRadialGradient(0, 0, 8, 0, 0, 106)
  velvet.addColorStop(0, '#450123')
  velvet.addColorStop(0.6, '#99052b')
  velvet.addColorStop(0.84, '#f61943')
  velvet.addColorStop(1, '#ffb184')
  for (let k = 0; k < 4; k++) {
    const spread = 0.45 + 0.55 * out(opening * 1.5 - k * 0.16)
    const count = 7 - k
    c.rotate(0.57 + 0.42 * spread)
    c.save()
    c.scale(spread, spread)
    for (let i = 0; i < count; i++) {
      c.rotate(tau / count)
      c.save()
      c.scale(1 + k * 0.12, 0.9 + seed(i + k) * 0.15)
      c.transform(1, 0.22, 0.19, 1, 0, 0)
      c.fillStyle = velvet
      c.fill(corolla)
      c.fillStyle = '#ff967b'
      c.fill(fold)
      c.strokeStyle = '#ffb998ac'
      c.lineWidth = 0.95
      c.stroke(corolla)
      c.restore()
    }
    c.restore()
    c.scale(0.69, 0.69)
  }
  flare(c, 0, 0, 72, gold)
  c.restore()
}

export function shard(c: Pen, x: number, y: number, length: number, width: number, angle: number) {
  if (length < 0.1) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(width, length)
  const glass = c.createLinearGradient(-1, 0, 1, 0)
  glass.addColorStop(0, '#d8faff')
  glass.addColorStop(0.38, '#47bfff95')
  glass.addColorStop(0.51, '#2056a6ca')
  glass.addColorStop(0.53, '#ffffffed')
  glass.addColorStop(0.75, '#70dbffa0')
  glass.addColorStop(1, '#d9feff')
  c.beginPath()
  c.moveTo(0, -1)
  c.lineTo(0.9, -0.65)
  c.lineTo(0.24, 0)
  c.lineTo(-0.8, -0.18)
  c.lineTo(-1, -0.57)
  c.closePath()
  c.fillStyle = glass
  c.fill()
  c.beginPath()
  c.moveTo(0, -1)
  c.lineTo(0.9, -0.65)
  c.lineTo(0.06, -0.48)
  c.lineTo(-1, -0.57)
  c.closePath()
  c.fillStyle = '#d5fdff9e'
  c.fill()
  c.restore()
}

export function seal(c: Pen, radius: number, angle: number, cold: boolean) {
  if (radius < 1) return
  c.save()
  c.rotate(angle)
  c.scale(radius / 100, radius / 100)
  const tint = cold ? ice : gold
  c.beginPath()
  for (const r of [64, 87, 92, 99]) {
    c.moveTo(r, 0)
    c.arc(0, 0, r, 0, tau)
  }
  line(c, tint + 'a0', 0.56)
  for (let i = 0; i < 12; i++) {
    c.rotate(tau / 12)
    c.beginPath()
    c.moveTo(-23, -84)
    c.quadraticCurveTo(0, -81, 0, -104)
    c.quadraticCurveTo(0, -81, 23, -84)
    c.quadraticCurveTo(0, -69, 0, -46)
    c.quadraticCurveTo(0, -69, -23, -84)
    c.fillStyle = cold ? '#6ce4ff20' : '#fc1d472f'
    c.fill()
    line(c, tint, 0.59)
    if (cold && i % 2 === 0) {
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(0, -87)
      for (const sign of [-1, 1]) {
        for (const y of [21, 36, 48, 62]) {
          c.moveTo(0, -y)
          c.lineTo(sign * (20 - y / 6), -y - 13)
        }
      }
      line(c, '#d2fbff', 1.17)
    }
    c.fillStyle = '#fff3d7'
    c.fillRect(-0.9, -93, 1.8, 4.5)
    c.beginPath()
    for (let j = 1; j < 8; j++) {
      const a = tau * j / 96
      c.moveTo(92 * Math.sin(a), -92 * Math.cos(a))
      const r = j === 4 ? 97 : 94
      c.lineTo(r * Math.sin(a), -r * Math.cos(a))
    }
    line(c, tint, 0.56)
  }
  c.restore()
}
