import { clamp, noise, tau, type Pen } from './api'

export const violet = '#723ab0'
export const ink = '#321654'
export const indigo = '#4242ac'
export const frost = '#62caff'
export const lilac = '#c586ff'
export const gold = '#db9036'
export const ivory = '#fff9d2'
export const pearl = '#f1fdff'
export const phase = (time: number, start: number, end: number) => clamp((time - start) / (end - start))

type Color = string | CanvasGradient
export function wash(c: Pen, y: number, h: number, ...colors: string[]) {
  const ramp = c.createLinearGradient(0, y, 0, y + h)
  colors.forEach((color, i) => ramp.addColorStop(i / (colors.length - 1), color))
  return ramp
}

export function line(c: Pen, color: Color, width: number) {
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

export function dot(c: Pen, x: number, y: number, r: number, color: Color) {
  if (r <= 0) return
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fill()
}

export function glow(c: Pen, x: number, y: number, radius: number, color: string, core = pearl) {
  if (radius <= .01) return
  const light = c.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, core)
  light.addColorStop(.16, color + 'b8')
  light.addColorStop(.46, color + '57')
  light.addColorStop(1, color + '00')
  c.fillStyle = light
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

export function flare(c: Pen, x: number, y: number, r: number, color = lilac, angle = 0) {
  if (r < .08) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r, r)
  glow(c, 0, 0, 1.12, color)
  c.beginPath()
  c.moveTo(-.78, 0)
  c.quadraticCurveTo(-.08, -.06, 0, -1.2)
  c.quadraticCurveTo(.08, -.06, .78, 0)
  c.quadraticCurveTo(.08, .06, 0, 1.2)
  c.quadraticCurveTo(-.08, .06, -.78, 0)
  c.fillStyle = '#fff'
  c.fill()
  line(c, color, .038)
  c.restore()
}

export function glint(c: Pen, x: number, y: number, length: number, angle: number, color = frost) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(1, .08)
  glow(c, 0, 0, length, color)
  c.beginPath()
  c.moveTo(-length, 0)
  c.lineTo(0, -4)
  c.lineTo(length, 0)
  c.lineTo(0, 4)
  c.fillStyle = pearl
  c.fill()
  c.restore()
  flare(c, x, y, Math.min(20, length * .2), color, angle)
}

export function ring(c: Pen, r: number, color: Color, width = .65, start = 0, arc = tau) {
  if (r <= 0 || !arc) return
  c.beginPath()
  c.arc(0, 0, r, start, start + arc, arc < 0)
  line(c, color, width)
}

export function beam(c: Pen, color: string, width: number) {
  line(c, color + '2e', width * 5.7)
  line(c, color + '75', width * 2.5)
  line(c, color, width)
  line(c, pearl, width * .43)
}

export function petal(c: Pen, x: number, y: number, r: number, a: number, color = violet) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(r, r)
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(-.58, -.49, -.57, -1.27, 0, -.98)
  c.bezierCurveTo(.47, -1.26, .52, -.35, 0, 0)
  c.fillStyle = wash(c, -1, 1, '#f6d9ff', color)
  c.fill()
  line(c, color, .048)
  c.restore()
}

export function bloom(c: Pen, x: number, y: number, r: number, a: number) {
  for (let i = 0; i < 5; i++) petal(c, x, y, r, a + i * tau / 5)
  dot(c, x, y, r * .22, ivory)
  dot(c, x, y, r * .1, gold)
}

export function frostStar(c: Pen, x: number, y: number, r: number, a: number) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(r, r)
  c.beginPath()
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    c.moveTo(0, 0)
    c.lineTo(0, 1)
    c.moveTo(-.23, .8)
    c.lineTo(0, .56)
    c.lineTo(.23, .8)
  }
  line(c, indigo, .145)
  line(c, pearl, .074)
  c.restore()
}

// Procedural ejecta share the same paths when scrubbing the replay backwards.
export function burst(c: Pen, t: number, n: number, radius: number, color: string, spin = 0) {
  if (t <= 0 || t >= 1) return
  c.save()
  const opacity = c.globalAlpha
  for (let i = 0; i < n; i++) {
    const u = phase(t, noise(i + 147) * .22, .64 + noise(i + 369) * .36)
    if (u <= 0 || u >= 1) continue
    const a = noise(i + 7) * tau + spin * u
    const d = radius * (.36 + .64 * noise(i + 42)) * (1 - (1 - u) ** 3)
    const x = d * Math.cos(a)
    const y = d * Math.sin(a) + 12 * u ** 2
    c.globalAlpha = opacity * Math.sin(u ** .68 * Math.PI)
    if (i % 9 === 0) flare(c, x, y, 4 + 6 * noise(i), color, a)
    else if (i % 4 === 0) {
      c.beginPath()
      c.moveTo(x, y)
      const size = (5 + noise(i) * 19) * (1 - u)
      c.lineTo(x - size * Math.cos(a), y - size * Math.sin(a))
      line(c, i % 3 ? color : gold, .88)
    } else dot(c, x, y, .44 + 1.2 * noise(i), i % 2 ? color : ivory)
  }
  c.restore()
}

export function mist(c: Pen, t: number, count: number, petals = false) {
  c.save()
  const opacity = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const u = (noise(i + 114) + t * (.62 + .73 * noise(i + 8))) % 1
    const x = 201 * (noise(i + 7) - .5) + Math.sin(i + u * 7) * 12 - u * 13
    const y = u * 192 - 96
    const scale = .36 + noise(i)
    c.globalAlpha = opacity * Math.sin(u * Math.PI)
    if (i % 4) dot(c, x, y, scale, i % 3 ? '#9db9ea' : pearl)
    else if (petals) petal(c, x, y, 7.4 * scale, i + 7 * t)
    else frostStar(c, x, y, 5.2 * scale, i + 3 * t)
  }
  c.restore()
}
