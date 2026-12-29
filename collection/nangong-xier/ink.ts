import { clamp, noise, tau, type Pen } from './api'

export const iris = '#6932ab'
export const plum = '#40206b'
export const gold = '#dd963a'
export const jade = '#007e93'
export const pearl = '#fffce4'
export const aqua = '#7efff8'
export const mist = '#dec9ff'
export const pulse = (t: number) => Math.sin(Math.PI * clamp(t))

export function stroke(c: Pen, color: string | CanvasGradient, width: number) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function line(c: Pen, x: number, y: number, u: number, v: number, color: string, width: number) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  stroke(c, color, width)
}

export function loop(c: Pen, x: number, y: number, a: number, b: number, color: string, width = .7, rotation = 0) {
  c.beginPath()
  c.ellipse(x, y, Math.abs(a), Math.abs(b), rotation, 0, tau)
  stroke(c, color, width)
}

export function tint(c: Pen, x: number, y: number, r: number, color: string) {
  if (r < .1) return
  const light = c.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, color)
  light.addColorStop(.46, color + '89')
  light.addColorStop(1, color + '00')
  c.fillStyle = light
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

const glint = new Path2D('M0 -1Q.05 -.06 .72 0Q.05 .06 0 1Q-.05 .06 -.72 0Q-.05 -.06 0 -1')
export function star(c: Pen, x: number, y: number, r: number, color = gold, turn = 0) {
  if (r < .1) return
  c.save()
  c.translate(x, y)
  c.rotate(turn)
  c.scale(r, r)
  c.fillStyle = color
  c.fill(glint)
  c.scale(.55, .62)
  c.fillStyle = pearl
  c.fill(glint)
  c.restore()
}

export function spray(c: Pen, t: number, count: number, width = 100, height = 90, color = jade) {
  for (let i = 0; i < count; i++) {
    const k = clamp(t * 1.48 - noise(i + 3) * .48)
    const x = (i % 2 ? -1 : 1) * width * (.17 + noise(i) * .98) * (2 - k) * k
    const y = height * k * (1.58 * k - .55 - 1.81 * noise(i + 4))
    const s = (.38 + noise(i + 11) * 1.49) * pulse(k)
    if (s < .04) continue
    if (i % 6 === 0) star(c, x, y, 4.6 * s, gold, k)
    else {
      c.beginPath()
      c.ellipse(x, y, s * .68, s * 2.12, Math.atan2(y + k * k * height * 1.58, x) - Math.PI / 2, 0, tau)
      c.fillStyle = i % 3 ? color : iris
      c.fill()
      c.fillStyle = pearl
      c.beginPath()
      c.arc(x - s * .22, y - s * .42, s * .46, 0, tau)
      c.fill()
    }
  }
}

export function ripples(c: Pen, x: number, y: number, r: number, t: number, color = jade) {
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < 4; i++) {
    const k = clamp(1.48 * t - i * .16)
    c.globalAlpha = alpha * (1 - k) ** .7
    const w = r * Math.sqrt(k)
    loop(c, x, y, w, w * .211, i % 2 ? color : iris, 1.8 - k)
    loop(c, x, y, w, w * .211 - 1, pearl, .6)
    star(c, x + Math.cos(k * 4 + i * 2) * w, y + Math.sin(k * 4 + i * 2) * w * .211, 5 * pulse(k))
  }
  c.restore()
}

const steel = new Path2D('M-22 -3.6L56 -2.1L72 0L56 2.1L-22 3.6Z')
const vine = new Path2D('M-18 0Q-12 -4 -6 0T6 0T18 0T30 0T42 0L60 0M-18 0Q-12 4 -6 0T6 0T18 0T30 0T42 0')
const guard = new Path2D('M-27 0C-26 -7 -30 -9 -31 -13Q-24 -13 -22 -8Q-18 -7 -17 -12Q-12 -6 -19 0Q-12 6 -17 12Q-18 7 -22 8Q-24 13 -31 13C-30 9 -26 7 -27 0Z')
const petals = new Path2D('M-23 0Q-30 -4 -28 -9Q-21 -8 -23 0Q-22 -6 -17 -6Q-16 -2 -23 0Q-16 2 -17 6Q-22 6 -23 0Q-21 8 -28 9Q-30 4 -23 0')
const tassel = new Path2D('M-50 0Q-56 5 -62 1T-79 5C-70 -7 -62 3 -55 0Z')

export function sword(c: Pen, x: number, y: number, length: number, angle: number, tasselled = false) {
  if (length < 1) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(length / 122, length / 122)
  const metal = c.createLinearGradient(-22, -3.5, -22, 3.5)
  for (const [i, color] of [pearl, '#b797ff', '#fefaff', iris, plum, '#e2d0ff'].entries()) metal.addColorStop(i / 5, color)
  c.fillStyle = metal
  c.fill(steel)
  c.strokeStyle = '#593184'
  c.lineWidth = .6
  c.stroke(steel)
  c.lineWidth = .39
  c.strokeStyle = '#f6c873'
  c.stroke(vine)
  line(c, -21, -.4, 69, 0, '#ffffff', .62)
  line(c, -49, 0, -25, 0, plum, 4.6)
  line(c, -49, -.95, -25, -.95, '#ac7ec6', 1.05)
  for (let i = -46; i < -27; i += 4) line(c, i, -2, i + 2, 2, '#ffda8a', .82)
  c.fillStyle = plum
  c.fill(guard)
  c.strokeStyle = '#ffc86e'
  c.lineWidth = .93
  c.stroke(guard)
  c.fillStyle = '#ceb2ff'
  c.fill(petals)
  if (tasselled) {
    c.fillStyle = iris
    c.fill(tassel)
    c.strokeStyle = gold
    c.lineWidth = .45
    c.stroke(tassel)
  }
  loop(c, -49, 0, 3.1, 3.1, gold, 1.3)
  loop(c, -23, 0, 3.5, 3.5, gold, 1.1)
  star(c, -23, 0, 5, aqua)
  if (length > 98) {
    c.font = 'bold 4.8px KaiTi,serif'
    c.fillStyle = plum
    c.fillText('良人', -13, 1.53)
    c.fillStyle = pearl
    c.fillText('南', -51.4, 1.6)
  }
  c.restore()
}

const wing = new Path2D('M0 0C3 -10 14 -18 23 -17C21 -11 23 -4 12 0Q17 4 12 8Q10 9 12 15L6 10C1 10 0 4 0 0Z')
const veins = new Path2D('M0 0Q13 -6 22 -16M0 0Q12 -1 19 -9M0 0Q10 -2 13 2M2 0Q7 0 10 10M6 -7Q13 -4 16 -13M4 6L9 5')
export function butterfly(c: Pen, x: number, y: number, span: number, angle: number, phase: number) {
  if (span < 1) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(span / 46, span / 46)
  const open = .23 + .77 * Math.abs(Math.cos(phase))
  for (const side of [1, -1]) {
    c.save()
    c.scale(open * side, 1)
    const pigment = c.createLinearGradient(1, 4, 19, -10)
    pigment.addColorStop(0, '#3b236c')
    pigment.addColorStop(.5, '#a06ce7')
    pigment.addColorStop(.79, '#f4cfff')
    pigment.addColorStop(1, '#794dc6')
    c.fillStyle = pigment
    c.fill(wing)
    c.strokeStyle = '#c88139'
    c.lineWidth = .9
    c.stroke(wing)
    c.lineWidth = .58
    c.strokeStyle = '#ffefc0'
    c.stroke(veins)
    star(c, 14, -10, 2.6, pearl)
    line(c, 0, -3, 4, -9, plum, .66)
    c.restore()
  }
  line(c, 0, -4, 0, 7, plum, 2.2)
  line(c, 0, -3, 0, 4, gold, 1)
  c.restore()
}

const feather = new Path2D('M0 0Q-10 -8 -17 -19Q-4 -16 3 -2Z')
const swallowBody = new Path2D('M12 -1L8 -1Q5 -6 -2 -2L-18 -5L-8 0L-18 6L-2 2Q7 4 8 0Z')
export function swallow(c: Pen, x: number, y: number, size: number, angle: number, phase: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size / 30, size / 30)
  for (const side of [1, -1]) {
    c.save()
    c.scale(1, side * (.65 + .35 * Math.cos(phase)))
    c.fillStyle = side === 1 ? plum : iris
    c.fill(feather)
    line(c, 2, -2, -13, -16, gold, .6)
    c.restore()
  }
  c.fillStyle = plum
  c.fill(swallowBody)
  line(c, 0, 1, 5, .3, pearl, 1.5)
  c.restore()
}
