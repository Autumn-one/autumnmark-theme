import type { Pen } from './api'
import { crystal, gold, halo, ink, jade, light, line, noise, orbit, red, star, tau, tint } from './brush'

export function ward(c: Pen, radius: number, angle: number, color: string, count = 9) {
  c.save()
  c.scale(radius / 100, radius / 100)
  c.rotate(angle)
  orbit(c, 99, color, .76)
  orbit(c, 96, color, 1.8)
  orbit(c, 74, color, .87)
  orbit(c, 71, color, .5)
  for (let i = 0; i < count; i++) {
    c.rotate(tau / count)
    line(c, color, 1, 0, -98, 4, -89, 0, -75, -4, -89, 0, -98)
    line(c, color, 1.2, -11, -83, -5, -81, 0, -87, 5, -81, 11, -83)
    line(c, color, .86, -4, -71, 0, -63, 4, -71)
    line(c, tint(color, .69), .7, 0, -71, 71 * Math.sin(tau * 2 / count), -71 * Math.cos(tau * 2 / count))
    star(c, 0, -98, 4.2, light)
    c.save()
    c.rotate(Math.PI / count)
    for (let j = -2; j <= 2; j++) {
      const big = j === 0
      const h = big ? 8 : j % 2 ? 3 : 5
      line(c, color, big ? 1.7 : .8, j * 2.5, -95, j * 2.5, -95 + h)
    }
    line(c, color, 1, -7, -78, 0, -84, 7, -78)
    c.restore()
  }
  c.restore()
}

export function banner(c: Pen, x: number, y: number, scale: number, phase: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(scale, scale)
  line(c, ink, 5, 0, 8, 0, -159)
  line(c, '#cc8739', 1.45, -1, 7, -1, -160)
  for (const h of [-148, -141, -62, -59, -45, -26, 0]) line(c, gold, 2, -3, h, 3, h)
  crystal(c, 0, -164, 12, red)
  c.translate(2, -141)
  const silk = c.createLinearGradient(0, 0, 139, 0)
  for (const [k, color] of ['#161323', '#433248', '#161427', '#352635', '#0d0b17', '#403952'].entries()) {
    silk.addColorStop(k / 5, color)
  }
  const wave = (u: number) => 19 * u * Math.sin(u * 8 - phase) - u * 12
  for (let i = 0; i < 9; i++) {
    const l = i === 0 ? 0 : 50
    const end = i ? 94 + noise(i) * 78 : 82
    const h = i ? 9 * (i - 1) + 3 : 0
    const path: number[] = []
    const hem: number[] = []
    for (let k = 0; k <= 22; k++) {
      const x = l + (end - l) * k / 22
      const u = x / 152
      const lift = wave(u) + h + i * u * u * 3
      path.push(x, lift)
      hem.unshift(x, lift + (i ? (1 - k / 22) * 18 : 77))
    }
    c.fillStyle = silk
    c.beginPath()
    const shape = path.concat(hem)
    for (let j = 0; j < shape.length; j += 2) c.lineTo(shape[j], shape[j + 1])
    c.fill()
    if (!i || i === 1 || i === 8) line(c, gold, 1.3, ...path)
    if (!i) line(c, gold, 1.4, ...hem)
  }
  c.translate(39, 37 + wave(.25))
  c.rotate(.11 * Math.sin(phase))
  line(c, gold, 1, -34, 0, 0, -34, 34, 0, 0, 34, -34, 0)
  ward(c, 24, phase * .1, gold, 6)
  crystal(c, 0, 0, 11, gold)
  c.restore()
}

export function pearl(c: Pen, r: number, phase: number) {
  c.save()
  c.scale(r / 42, r / 42)
  halo(c, 0, 0, 87, jade, .82)
  const glass = c.createRadialGradient(-12, -16, 0, 0, 0, 42)
  glass.addColorStop(0, '#f8fff4')
  glass.addColorStop(.16, '#96e6d7')
  glass.addColorStop(.4, '#2d878f')
  glass.addColorStop(.78, '#0f2d43')
  glass.addColorStop(.93, '#446e77')
  glass.addColorStop(1, '#e7edc8')
  c.fillStyle = glass
  c.beginPath()
  c.arc(0, 0, 42, 0, tau)
  c.fill()
  orbit(c, 42, '#725735', 1.3)
  c.rotate(phase)
  for (let i = 0; i < 10; i++) {
    c.rotate(tau / 10)
    c.beginPath()
    c.moveTo(-8, -28)
    c.bezierCurveTo(4, -28, 6, -37, 0, -36)
    c.bezierCurveTo(-7, -35, -5, -30, -1, -32)
    c.moveTo(0, -28)
    c.quadraticCurveTo(7, -33, 8, -29)
    c.lineWidth = 1.5
    c.strokeStyle = '#ffdf9a'
    c.stroke()
  }
  star(c, 0, 0, 18)
  c.restore()
}

export function streamer(c: Pen, time: number, width: number, bend: number, silk = red) {
  const top: number[] = []
  const hem: number[] = []
  const trim: number[] = []
  const cloth = c.createLinearGradient(-210, 0, 210, 0)
  for (let i = 0; i <= 8; i++) {
    cloth.addColorStop(i / 8, i % 2 ? silk : i % 4 ? '#fc6940' : '#710e2c')
  }
  for (let i = 0; i <= 60; i++) {
    const u = i / 60
    const x = (u - .5) * 434
    const y = Math.sin(7 * u - time) * bend + 12 * Math.sin(13 * u + time)
    const h = Math.sin(u * Math.PI) * width * Math.cos(u * 9 - time)
    top.push(x, y - h)
    hem.unshift(x, y + h)
    trim.push(x, y - h * .74)
  }
  c.beginPath()
  const shape = top.concat(hem)
  for (let i = 0; i < shape.length; i += 2) c.lineTo(shape[i], shape[i + 1])
  c.fillStyle = cloth
  c.fill()
  line(c, gold, 1.5, ...top)
  line(c, light, .75, ...trim)
}
