import type { Pen } from './api'
import { blue, bolt, burst, clamp, disk, flare, glint, gold, ice, ink, line, mist, noise, out, pearl, pulse, ramp, ring, script, seal, shape, tau, tint, vortex } from './ink'
import { current } from './wind'

const tear = new Path2D('M0-1.6C-.12-.82-1-.32-1 .39a1 1 0 1 0 2 0C1-.32.12-.82 0-1.6')

export function drop(c: Pen, x: number, y: number, r: number, color = blue) {
  if (r < .1) return
  c.save()
  c.translate(x, y)
  c.scale(r, r)
  const glass = c.createRadialGradient(.12, .64, .06, 0, .18, 1.32)
  glass.addColorStop(0, pearl)
  glass.addColorStop(.39, '#8ddffbaa')
  glass.addColorStop(.72, color + 'ca')
  glass.addColorStop(.84, '#e0faffbd')
  glass.addColorStop(1, color)
  c.fillStyle = glass
  c.fill(tear)
  c.strokeStyle = color
  c.lineWidth = .058
  c.stroke(tear)
  disk(c, -.45, -.09, .15, pearl)
  disk(c, -.3, -.36, .07, pearl)
  glint(c, .57, .88, .27, '#ffffff')
  c.restore()
}

function crystal(c: Pen, len: number, w: number) {
  shape(c, '#1e79aadb', 0, 0, w, -len * .28, 0, -len, -w, -len * .49)
  shape(c, '#baf4ff', 0, -len, w, -len * .28, w * .22, -len * .4)
  shape(c, '#5ccde3', -w, -len * .49, w * .22, -len * .4, 0, 0)
  shape(c, '#ffffffbf', -w, -len * .49, 0, -len, -w * .59, -len * .55, w * .22, -len * .4)
  line(c, pearl, 1, 0, -len, w * .22, -len * .4, 0, 0)
  line(c, '#08547f', .8, -w, -len * .49, 0, -len)
}

export function icefall(c: Pen, t: number, start: number) {
  const grow = out(ramp(t, .17, .51))
  const shatter = ramp(t, .66, 1)
  const turn = start - t * 3 - out(t * 2) * 1.45
  const freeze = ramp(t, .34, .55)
  const depth = 1 - out(shatter)
  mist(c, 0, 0, 231, '#006395', .71)
  mist(c, 0, 0, 184, ice, .63)
  c.save()
  c.globalAlpha *= depth * .77
  vortex(c, t, turn, false)
  c.restore()
  for (let i = 0; i < 74; i++) {
    const p = (noise(i + 50) + Math.min(t, .35) * 1.62 + shatter ** 2 * 1.14) % 1
    const x = (noise(i) - .5) * 377 + Math.sin(7 * p) * 12
    const y = p * 412 - 206
    if (Math.hypot(x, y) > 211) continue
    if (freeze < 1) line(c, '#138fbee3', 1, x + 4, y - 30 * (1 - freeze), x, y)
    drop(c, x, y, 1.4 + noise(i + 6) * 4)
  }
  c.save()
  c.rotate(turn)
  for (let i = 0; i < 18; i++) {
    c.rotate(tau / 18)
    const d = i % 3 === 0 ? 168 : 124
    current(c, d + 30, 0, i % 3 === 0 ? blue : pearl, .6, 11)
    drop(c, 0, -d, 5 + 6 * pulse((t * 3 + i * .27) % 1))
  }
  c.restore()
  c.save()
  c.globalAlpha *= depth * grow
  c.rotate(-t * .87)
  seal(c, 154 * grow, -.5 * t, pearl)
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    c.save()
    c.scale(grow, grow)
    crystal(c, 210, 23)
    for (const sign of [-1, 1]) {
      c.save()
      c.translate(0, -104)
      c.rotate(sign * .64)
      crystal(c, 65, 8)
      c.translate(0, 41)
      c.rotate(-sign * .21)
      crystal(c, 60, 8)
      c.restore()
    }
    glint(c, 0, -192, 9 * pulse((t * 3 + i / 6) % 1))
    mist(c, 0, -181, 28, ice, .65)
    c.rotate(Math.PI / 6)
    crystal(c, 134, 21)
    c.restore()
  }
  c.restore()
  if (shatter > 0) {
    for (let i = 0; i < 82; i++) {
      c.save()
      c.rotate(i * 2.4 - shatter)
      c.translate(0, -(49 + noise(i) * 257) * out(shatter))
      c.rotate(shatter * 6 * Math.sin(i))
      crystal(c, 15 + noise(i + 8) * 78, 3 + 9 * noise(i))
      c.restore()
    }
    burst(c, shatter, pearl, 74)
    flare(c, 0, 0, pulse(shatter) * 245, ice)
  }
  c.globalAlpha *= depth
  mist(c, 0, 0, 98 * grow, pearl, 1)
  drop(c, 0, 5, 54 * (1 - grow))
  if (grow > .2) {
    disk(c, 0, 0, grow * 67, '#103f61ec')
    ring(c, grow * 65, ice, 2)
    script(c, '雨封', grow * 54, pearl, ink)
  }
}

export function shower(c: Pen, t: number) {
  const spread = out(t * 2.2)
  mist(c, 0, 20, 190, blue, .27)
  for (let i = 0; i < 44; i++) {
    const p = clamp(t * 1.7 - noise(i) * .7)
    if (p <= 0 || p >= 1) continue
    const x = (noise(i + 11) - .5) * 294
    const y = -183 + p ** 1.41 * 285
    line(c, tint(blue, pulse(p)), 1.3, x + 5, y - p * 34, x, y)
    drop(c, x, y, pulse(p) * (4 + noise(i) * 4))
  }
  c.translate(0, 89)
  for (let i = 0; i < 6; i++) {
    const p = (i / 6 + t * 1.3) % 1
    ring(c, p * spread * 200, tint(i % 2 ? blue : '#24577c', pulse(p)), 3 * (1 - p) + .5, .24)
  }
  c.translate(0, -116)
  drop(c, 0, 0, 48 * pulse(t))
  for (let i = 0; i < 5; i++) {
    c.save()
    c.scale(1, .35)
    current(c, (93 + i * 19) * spread, i * 3.7 - t * 6, i % 2 ? pearl : blue, 2.7, 9)
    c.restore()
  }
}

export function frozenBolt(c: Pen, t: number) {
  const close = out(ramp(t, .1, .52))
  mist(c, 0, 0, 200, blue, .38)
  drop(c, 0, 4, 97 * out(4 * t))
  c.save()
  c.globalAlpha *= 1 - .83 * close
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    bolt(c, 0, 8, 8, 174 - close * 115, i + Math.floor(t * 12), i % 2 ? gold : '#dc2049')
  }
  c.restore()
  seal(c, 150 - 69 * close, t * 2, ink)
  c.globalAlpha *= close
  script(c, '封', 89)
  burst(c, ramp(t, .32, 1), blue)
}
