import { clamp, ease, noise, tau, type Pen } from './api'
import { arc, blue, burst, dot, fill, glow, gold, ice, ink, jade, orbit, star, stroke, white } from './brush'
import { spear } from './spear'

export function cloud(c: Pen, x: number, y: number, scale: number) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  c.beginPath()
  c.moveTo(-57, 9)
  c.bezierCurveTo(-39, 9, -45, -7, -24, -4)
  c.bezierCurveTo(-14, -27, 14, -23, 18, -8)
  c.bezierCurveTo(39, -9, 31, 6, 58, 9)
  c.quadraticCurveTo(23, 12, -57, 9)
  const g = c.createLinearGradient(0, -18, 0, 12)
  g.addColorStop(0, '#056283cf')
  g.addColorStop(.61, '#5fcdc8ba')
  g.addColorStop(1, '#d2fff77a')
  fill(c, g)
  stroke(c, ink, .64)
  c.beginPath()
  c.moveTo(-33, 3)
  c.bezierCurveTo(-24, 4, -18, 1, -12, -8)
  c.bezierCurveTo(-5, -20, 12, -8, 0, -4)
  c.moveTo(-20, 6)
  c.bezierCurveTo(13, 9, 11, -9, 22, -1)
  stroke(c, white, 1.3)
  c.restore()
}

export function ripples(c: Pen, t: number, y: number, radius: number) {
  c.save()
  c.translate(0, y)
  for (let i = 0; i < 4; i++) {
    c.save()
    const u = (t + i / 4) % 1
    c.globalAlpha *= Math.sin(Math.PI * u)
    const r = u * radius
    orbit(c, r, blue, 1, 0, .24)
    arc(c, r, -u * 4, -2.79, 10, jade, .24)
    arc(c, r, Math.PI - u * 4, -2.42, 8, ice, .24)
    c.restore()
  }
  c.restore()
}

export function crescent(c: Pen, radius: number, angle: number, color = gold) {
  if (radius <= 0) return
  c.save()
  c.rotate(angle)
  c.scale(radius, radius)
  c.beginPath()
  c.arc(0, 0, 1, -.85, .85, true)
  c.bezierCurveTo(-.92, 1.18, -.92, -1.18, Math.cos(.85), -Math.sin(.85))
  fill(c, color)
  stroke(c, ink, .012)
  c.restore()
}

function bolt(c: Pen, x: number, y: number, t: number) {
  c.beginPath()
  c.moveTo(x, -84)
  for (let i = 1; i <= 11; i++) {
    const u = i / 11
    const offset = noise(i + Math.floor(t * 11) * 17)
    c.lineTo(x * (1 - .53 * u) + (offset - .5) * 28, -84 + u * (y + 84))
  }
  stroke(c, '#136fc69e', 5)
  stroke(c, ice, 2.8)
  stroke(c, white, 1.4)
}

export function cloudburst(c: Pen, t: number, origin: number) {
  const spin = origin - tau * (ease(t * 1.68) + t * .74)
  const height = ease(t * 3)
  const fall = ease((t - .45) * 4.7)
  const radius = 111 * height
  c.save()
  c.scale(height, height)
  glow(c, 0, 0, 118, '#16bfee', .74)
  crescent(c, 56, spin * .34, ice)
  for (let i = 0; i < 4; i++) {
    const a = spin + i * tau / 4
    cloud(c, 61 * Math.cos(a), -73 + 21 * Math.sin(a), .97)
  }
  for (let i = 0; i < 59; i++) {
    const u = (noise(i) + t * (1.7 + noise(i + 8))) % 1
    const x = (noise(i + 53) - .5) * 212 - 20 * (u - .5)
    const y = u * 170 - 83
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + 3, y - 12 - 15 * noise(i + 6))
    stroke(c, i % 3 ? '#116ca5b3' : white, i % 3 ? .78 : 1.48)
  }
  ripples(c, t * 1.6, 67, radius)
  for (let i = 0; i < 9; i++) {
    const u = (i / 9 + t * .62) % 1
    const r = 31 + 80 * (1 - u) ** 2
    c.save()
    c.translate(Math.sin(4 * u + spin) * 13, u * 133 - 69)
    arc(c, r, spin - u * 6, -3.7, 20, i % 2 ? blue : jade, .36)
    arc(c, r + 6, spin - u * 6 + Math.PI, -3.05, 14, i % 2 ? ice : ink, .35)
    c.restore()
  }
  if (t > .31 && t < .77) {
    bolt(c, 74, 66, t)
    bolt(c, -61, 51, t + .42)
  }
  for (const side of [-1, 1]) {
    for (let i = 1; i <= 4; i++) {
      const u = clamp((t - .21 - i * .049) * 2.86)
      if (u === 0 || u === 1) continue
      c.save()
      c.globalAlpha *= Math.sin(u * Math.PI)
      spear(c, 1.78, .32, t, 23 * i * side + 8 - u * 12, -98 + 172 * u)
      c.restore()
    }
  }
  spear(c, 1.64 + .42 * (1 - height), .89, t, 0, -54 + fall * 48)
  c.translate(-6, 73)
  burst(c, (t - .54) * 2.2, 81, 44)
  glow(c, 0, 0, 33 * fall, ice)
  star(c, 0, 0, 23 * fall, white)
  c.restore()
}

export function tower(c: Pen, t: number) {
  const up = ease(t * 2.1)
  c.save()
  c.translate(0, 61)
  glow(c, 0, -50, 95 * up, gold, .58)
  for (let i = 0; i < 14; i++) {
    const p = ease(t * 4.4 - i * .12)
    if (p === 0) break
    const r = (33 - i * 1.41) * p
    c.save()
    c.translate(0, -i * 8.2 * p)
    c.fillStyle = '#9f5326'
    c.fillRect(-r * .6, -8, r * 1.2, 8)
    c.fillStyle = '#fff3af'
    for (let j = -2; j <= 2; j++) c.fillRect(j * r * .22 - 1, -6, 1.9, 4.6)
    c.beginPath()
    c.moveTo(-r, -12)
    c.quadraticCurveTo(0, -6, r, -12)
    c.quadraticCurveTo(.52 * r, -1, 0, -8)
    c.quadraticCurveTo(-r * .52, -1, -r, -12)
    fill(c, ink)
    stroke(c, gold, .8)
    c.restore()
  }
  if (t > .43) {
    star(c, 0, -124, 18 * Math.sin((t - .43) * 5.3))
    dot(c, 0, -122, 2.2, gold)
  }
  cloud(c, -84 * up, -15, 1.1)
  cloud(c, 81 * up, -35, 1.3)
  arc(c, 96, t * tau, 3.7, 12, jade, .22)
  c.restore()
}
