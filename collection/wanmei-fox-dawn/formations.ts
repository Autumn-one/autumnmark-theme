import type { Pen } from './api'
import { burst, clamp, fleck, glint, gold, gradient, halo, iris, jade, mask, noise, out, path, pearl, ring, stroke, turn } from './ink'

function tail(c: Pen, phase: number, length: number, accent: string) {
  const sway = Math.sin(phase)
  const tip = 26 * sway
  const end = -195 + 10 * Math.cos(phase)
  const ridge = 4 + 15 * sway
  c.save()
  c.scale(length, length)
  c.beginPath()
  c.moveTo(0, 6)
  c.bezierCurveTo(-10, -42, ridge - 39, -63, ridge - 31, -100)
  c.bezierCurveTo(ridge - 22, -151, tip + 22, -142, tip, end)
  c.bezierCurveTo(tip + 52, -156, ridge + 23, -139, ridge + 30, -108)
  c.bezierCurveTo(ridge + 42, -68, 10, -44, 0, 6)
  c.fillStyle = gradient(c, -29, -63, 38, -129, '#5e419d', accent, '#ffddee', '#fffbfa', '#fffdeb', '#ffc1d5', accent)
  c.fill()
  stroke(c, '#fff2cf', 2)
  stroke(c, '#b7755e', .62)
  for (let j = -6; j <= 6; j++) {
    const spread = j * 5.5
    c.beginPath()
    c.moveTo(j * .4, 0)
    c.bezierCurveTo(spread * .5, -64, ridge + spread * 1.25, -61, ridge + spread, -106)
    c.bezierCurveTo(ridge + spread * .82, -139, tip + 23 + spread * .68, -150, tip + j * .75, end + Math.abs(j) * 2)
    stroke(c, j % 3 === 0 ? '#fffcda' : '#ffffff82', j % 3 === 0 ? 1.4 : .82)
  }
  c.beginPath()
  c.moveTo(-3, -17)
  c.bezierCurveTo(-42, -87, ridge + 18, -141, tip + 29, end - 5)
  stroke(c, '#eaa555', 1)
  fleck(c, tip + 29, end - 5, 6, .2, '#ffbf68')
  halo(c, tip, end, 23, accent)
  glint(c, tip, end, 14)
  c.restore()
}

export function nineTails(c: Pen, t: number) {
  const spread = out(t * 2.9)
  const vanish = 1 - clamp((t - .72) / .28) ** 2
  const sweep = (1 - spread) * 3.8 - t * .95 + .54
  halo(c, 0, 0, 238 * spread, '#6650bd')
  c.save()
  c.rotate(-turn * t)
  for (let k = 0; k < 9; k++) {
    c.rotate(turn / 9)
    ring(c, 159 * spread, k % 2 ? jade : iris, 4, 0, .52)
    ring(c, 167 * spread, '#dfa753', 1.3, .12, .65)
    glint(c, 166 * spread, 0, 13, '#ffdd73')
  }
  c.restore()
  c.save()
  c.translate(0, 19 * spread)
  for (let k = -4; k <= 4; k++) {
    const open = out(t * 3.3 - (4 - k) * .065)
    if (open <= 0) continue
    c.save()
    c.rotate(sweep + k * (.29 + spread * .31) + .11 * Math.sin(11 * t + k))
    tail(c, k * 2 + t * 8, open * (1.01 - .05 * Math.abs(k)) * vanish, k % 2 ? '#e752aa' : '#73cbe3')
    c.restore()
  }
  c.restore()
  mask(c, 0, 0, (.33 + 1.03 * spread) * vanish, sweep * .14)
  burst(c, t, 95, 250, '#ff7fac', true)
  for (const side of [-1, 1]) {
    const a = -t * turn * 1.4
    pearl(c, Math.sin(a) * 118 * spread * side, Math.cos(a) * 61 * spread * side + 27, 13, t)
  }
}

function sundial(c: Pen, phase: number, r: number, broken: number) {
  c.save()
  c.rotate(phase)
  for (let i = 0; i < 7; i++) {
    c.rotate(turn / 7)
    c.save()
    c.translate(r * broken * (.2 + noise(i)), 0)
    c.rotate(broken * 2)
    ring(c, r, '#a64230', 6, -.43, .86)
    ring(c, r, '#ffd466', 4, -.43, .86)
    ring(c, r * .94, '#faf2be', 1.75, -.43, .86)
    ring(c, r * 1.16, '#d49430', 1, -.34, .68)
    for (let j = -3; j <= 3; j++) {
      c.save()
      c.rotate(j * turn / 49)
      const tip = r * (j === 0 ? 1.36 : 1.15 - .028 * Math.abs(j))
      c.beginPath()
      c.moveTo(r * .68, 0)
      c.lineTo(r * 1.04, j ? -3 : -7)
      c.lineTo(tip, 0)
      c.lineTo(r * 1.04, j ? 3 : 7)
      c.closePath()
      c.fillStyle = j === 0 ? '#bc411c' : '#f4a21a'
      c.fill()
      stroke(c, '#fff1a2', 1.4)
      if (!j) {
        halo(c, tip, 0, 20, gold)
        glint(c, tip, 0, 12)
      }
      c.restore()
    }
    c.restore()
  }
  c.restore()
}

function flare(c: Pen, extension: number, gap: number) {
  const length = extension * 286
  if (!length) return
  const glow = gradient(c, 0, 0, length, 0, '#fffade', '#ffeb78', '#f89621', '#ce506300')
  for (let j = 0; j < 21; j++) {
    const width = (1 - gap * .66) * (18 + 128 * noise(j))
    const phase = noise(j + 72)
    const end = length * (.35 + .65 * phase)
    const y = width * (j % 2 ? .62 : -1)
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(end * .46, y * .22, end, y)
    c.quadraticCurveTo(end * .34, y * .23 + 7 * phase, 0, 0)
    c.fillStyle = glow
    c.fill()
  }
  for (let j = 0; j < 3; j++) {
    const lift = gap * (41 + 13 * j)
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(length * .3, -lift * 2, length * .67, lift, length, -lift * .37)
    stroke(c, glow, 3.4 - j)
  }
}

export function cut(c: Pen, t: number) {
  const extend = out((t - .24) * 6)
  const split = clamp((t - .36) * 2)
  const r = 150 * out(t * 4) * (1 - .32 * extend)
  halo(c, 0, 0, 234, '#ea7128')
  sundial(c, turn * (t + .38 * out(3 * t)), r, split ** 2)
  c.save()
  c.rotate(-.48)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, side)
    flare(c, extend, (1 - split) * extend)
    for (let j = 0; j < 6; j++) {
      c.beginPath()
      c.moveTo(0, 0)
      const f = (1 - extend) * (1 + j * .22)
      c.bezierCurveTo(-r * f, 126 * f, r * 1.4 * f, r * f, (110 + 90 * extend) * Math.cos(j * f), 134 * Math.sin(j * f))
      stroke(c, j % 2 ? '#fff6b3' : '#bd3234', 1.6)
    }
    const distance = extend * 292
    if (distance > 0) {
      const gap = (1 - split) * extend
      const scar = new Path2D()
      scar.moveTo(0, -4)
      for (let i = 0; i <= 31; i++) {
        const h = gap * (1 - i / 31) ** .7 * (24 + 63 * noise(i + side * 12))
        scar.lineTo(distance * i / 31, -h)
      }
      scar.lineTo(0, 1)
      const g = gradient(c, 0, 0, 0, -58, '#fff2bc', '#f97c18', '#942143', '#391751', '#ef8021')
      path(c, scar, g, '#ffcd5a', 1.5)
      c.save()
      c.clip(scar)
      for (let i = 0; i < 38; i++) {
        const px = distance * noise(i + 5) * .79
        const py = -gap * (13 + 48 * noise(i + 39))
        glint(c, px, py, 1 + 5 * noise(i * 3))
      }
      c.restore()
      for (let i = 0; i < 29; i++) {
        const d = noise(i) * distance
        const loft = (14 + 186 * split) * noise(i + 45) * (1 - d / 310)
        fleck(c, d, -loft, 2 + 19 * noise(i + 92), i + 9 * t, i % 2 ? gold : '#e65125')
      }
    }
    c.restore()
  }
  c.scale(1, .072)
  halo(c, 0, 0, 280 * extend + 1, gold)
  c.restore()
  burst(c, clamp((t - .23) * 1.3), 88, 261, '#ffc227')
  halo(c, 0, 0, 82, gold)
  if (t < .4) pearl(c, 0, 0, 28 * (1 - extend) + 4, t)
  c.save()
  c.rotate(-.48)
  c.scale(2.8, 1)
  glint(c, 0, 0, 41 - 34 * split)
  c.restore()
}

const obelisk = new Path2D('M0 9 L-15 -9 -10 -107 -18 -120 0 -161 18 -120 10 -107 15 -9Z')
function pillar(c: Pen, x: number, y: number, height: number, zoom: number) {
  c.save()
  c.translate(x, y)
  c.scale(zoom, height * zoom)
  path(c, obelisk, gradient(c, -14, 0, 14, 0, '#43318b', '#9fa5fb', '#edffff', '#9580fb', '#392068'), '#faca76', 2)
  c.beginPath()
  c.moveTo(0, -159)
  c.lineTo(0, -6)
  c.lineTo(-12, -12)
  c.moveTo(-16, -120)
  c.lineTo(16, -120)
  stroke(c, '#fff6ac', 1.4)
  for (const dy of [-25, -55, -85]) fleck(c, 0, dy, 11, 0, iris)
  halo(c, 0, -146, 28, jade)
  glint(c, 0, -146, 19)
  c.restore()
}

export function realm(c: Pen, t: number) {
  const open = out(t * 3.7)
  const close = 1 - clamp((t - .72) * 3.5) ** 2
  const radius = open * close * 167
  const angle = t * 2.7 + .73 * open
  halo(c, 0, 0, 223, '#6749bf')
  c.save()
  c.translate(0, 70 * open)
  c.save()
  c.scale(1, .4)
  c.rotate(angle)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, Math.max(1, radius))
  g.addColorStop(0, '#afdfff')
  g.addColorStop(1, '#462eabbf')
  ring(c, radius, '#edbe62', 5)
  c.fillStyle = g
  c.fill()
  for (const n of [.34, .54, .84, 1.1]) ring(c, radius * n, '#ffea99', 2)
  for (let j = 0; j < 8; j++) {
    c.rotate(turn / 8)
    c.beginPath()
    c.moveTo(radius, 0)
    c.lineTo(-radius * .707, radius * .707)
    stroke(c, '#fff2ba', 1.5)
  }
  c.restore()
  const posts = Array.from({ length: 8 }, (_, i) => {
    const a = angle + turn * i / 8
    return { x: Math.cos(a) * radius, depth: Math.sin(a), h: out(t * 5.1 - i * .075) * close }
  }).sort((a, b) => a.depth - b.depth)
  for (const [index, p] of posts.entries()) {
    if (index === 4) {
      c.save()
      c.translate(0, -70 * open)
      for (let j = -1; j <= 1; j++) {
        c.save()
        c.rotate(.5 * j + angle)
        c.scale(1, .42)
        ring(c, radius * .74, '#7149b9', 5)
        ring(c, radius * .74, '#ffe5a1', 2)
        glint(c, radius * .74, 0, 21)
        c.restore()
      }
      pearl(c, 0, 0, 12 + open * 22, t)
      c.restore()
    }
    if (p.h) pillar(c, p.x, p.depth * radius * .4, p.h, .92 + p.depth * .24)
  }
  c.translate(0, -154 * open * close)
  c.scale(1, .4)
  for (let i = 0; i < 4; i++) ring(c, radius * (1 + .05 * i), i % 2 ? '#ffdf87' : '#7764db', i % 2 ? 2 : 4, angle + i * 1.47, 3.51)
  c.restore()
  burst(c, t, 62, 225, iris)
}
