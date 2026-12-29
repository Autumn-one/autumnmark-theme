import { gilt, polish, wrappedGrip } from '../../src/themeInteraction/steel'
import { clamp, ease, noise, tau, type Pen } from './api'
import { deep, disc, flare, gold, gradient, halo, ivory, jade, mint, path, pink, ring, rose, scatter, star, stroke } from './brush'
import { fullChargeMs } from './techniques'

const edgePath = new Path2D('M0-62L3-50L4 12L0 19L-4 12L-3-50Z')

type Blade = 'jade' | 'wood' | 'sun'
const blades = {
  jade: [deep, jade, mint],
  wood: ['#732638', '#c84b45', '#ffb17c'],
  sun: ['#912b15', '#ef6817', '#ffdf75']
}

export function sword(c: Pen, x: number, y: number, size: number, a: number, type: Blade = 'jade', wind = 0) {
  if (size < .01) return
  const [shade, tone, edge] = blades[type]
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(size, size)
  polish(c, edgePath, {
    root: [0, 14], tip: [0, -62], halfWidth: 4, shadow: shade, tint: tone,
    light: type === 'wood' ? '#ffbc87' : type === 'sun' ? '#fff6a8' : '#e0fff8',
    grain: type === 'wood'
  })
  wrappedGrip(c, [0, 16], [0, 36], 4.7, shade, '#ffdc9a')
  const brass = gilt(c, -13, -1, 13, 6)
  path(c, 'M0 4L5 13Q11 14 15 9Q14 17 5 18L0 23L-5 18Q-14 17-15 9Q-11 14-5 13Z', brass, shade)
  path(c, 'M0 7L5 15L0 20L-5 15ZM0 31L4 36L0 41L-4 36Z', shade, gold)
  disc(c, 0, 15, 2.6, edge)
  disc(c, -.75, 14.3, .83, ivory)
  disc(c, 0, 36, 1.6, ivory)
  if (size > .46) {
    path(c, 'M-1-6L1-5L-1-2L1 0L0 5', null, gold, .8)
    c.translate(0, 40)
    c.rotate(wind)
    path(c, 'M0 0Q-2 7 2 10Q6 16 1 24Q3 17-1 15Q-6 12 0 0', rose)
    path(c, 'M0 0Q-6 13 0 16Q4 23-3 27', null, pink, 1)
    disc(c, -.8, 6, 1.9, gold)
  }
  c.restore()
}

export function taiji(c: Pen, radius: number, angle: number, ink = deep) {
  c.save()
  c.rotate(angle)
  c.scale(radius, radius)
  disc(c, 0, 0, 1, ivory)
  path(c, 'M0-1A1 1 0 0 1 0 1A.5 .5 0 0 1 0 0A.5 .5 0 0 0 0-1', ink)
  disc(c, 0, .5, .153, ivory)
  disc(c, 0, -.5, .153, ink)
  ring(c, 1, gold, .048)
  c.restore()
}

const trigrams = [7, 3, 5, 1, 0, 4, 2, 6]
export function seal(c: Pen, r: number, a: number, light = 1, ink = jade) {
  c.save()
  c.scale(r / 100, r / 100)
  c.rotate(a)
  ring(c, 99, gold, 1.1)
  ring(c, 94, ink, 1.5)
  ring(c, 60, ink, 1)
  ring(c, 56, gold, 1.25)
  for (const [i, bits] of trigrams.entries()) {
    c.save()
    c.rotate(i * tau / 8)
    const lit = light * 8 >= i + 1
    path(c, 'M-36-87H36L24-58H-24Z', lit ? ink + 'd8' : ink + '22', gold, .72)
    for (let j = 0; j < 3; j++) {
      const y = -65 - j * 8
      c.beginPath()
      c.moveTo(-16, y)
      if (!(bits & (1 << j))) {
        c.lineTo(-5, y)
        c.moveTo(5, y)
      }
      c.lineTo(16, y)
      stroke(c, lit ? ivory : ink + '88', 3.9)
    }
    path(c, 'M0-104L4-97L0-90L-4-97Z', lit ? gold : ink, ivory)
    if (lit) star(c, 0, -97, 6)
    c.restore()
  }
  c.restore()
}

export function current(c: Pen, a: number, r: number, tone: string, sweep = 4.5, width = 1.6) {
  c.beginPath()
  for (let i = 0; i <= 48; i++) {
    const k = i / 48
    const x = Math.cos(a + sweep * k) * r * (1 - .63 * k)
    const y = Math.sin(a + sweep * k) * r * (1 - .63 * k)
    if (!i) c.moveTo(x, y)
    else c.lineTo(x, y)
  }
  flare(c, tone, width)
  star(c, r * Math.cos(a), r * Math.sin(a), width * 6, tone)
}

export function formation(c: Pen, t: number, start: number) {
  const open = ease(t / .36)
  const gather = ease((t - .58) / .25)
  const blast = ease((t - .78) / .22)
  const turn = start + tau * (.67 * t + .65 * t ** 3)
  const radius = open * (1 - .91 * gather) + blast
  halo(c, 0, 0, 140 * open, jade, deep)
  c.save()
  c.rotate(-.25)
  c.scale(1, .54 + .36 * open - .45 * gather)
  seal(c, 78 * radius, turn * .55)
  for (let i = 0; i < 3; i++) current(c, turn + tau * i / 3, 115 * radius, i === 0 ? gold : mint, -3.1, 1.2)
  for (let i = 0; i < 54; i++) {
    const a = turn + tau * i / 54
    const d = (112 + noise(i) * 34) * radius
    const length = (.14 + noise(i + 8) * .44) * open
    const x = d * Math.cos(a)
    const y = d * Math.sin(a)
    const tail = a - length
    const ink = i % 4 ? mint : gold
    c.beginPath()
    c.arc(0, 0, d, tail, a)
    stroke(c, gradient(c, d * Math.cos(tail), d * Math.sin(tail), x, y, ink + '00', ink), .4 + noise(i + 9))
    if (i % 3 === 0) star(c, x, y, 4 * open, ink)
  }
  for (let i = 0; i < 36; i++) {
    const k = i % 2
    const phase = ease((t - i * .004) / .27)
    const a = turn * (k ? 1 : 1.38) + i * tau / 36
    const d = radius * (k ? 104 : 46)
    sword(c, Math.cos(a) * d, Math.sin(a) * d, (k ? .59 : .35) * phase, a + Math.PI * (.64 + gather), k ? 'jade' : 'sun')
  }
  c.restore()
  taiji(c, 22 * radius, turn)
  sword(c, 0, -6, open * (1 + .89 * gather), 0, gather > .5 ? 'sun' : 'jade', .62 * Math.sin(12 * t))
  star(c, 0, -67 * open, 10 * open)
  if (t > .68) scatter(c, (t - .68) / .32, 70, 139, false, mint)
}

export function charge(c: Pen, seconds: number) {
  const power = clamp(seconds * 1000 / fullChargeMs)
  const r = 53 + 40 * power
  const pulse = Math.sin(10 * seconds)
  halo(c, 0, 0, r * 1.4, power === 1 ? gold : mint, deep)
  seal(c, r, seconds * .49, power)
  for (let i = 0; i < 33; i++) {
    const d = 122 * (1 - (seconds * .93 + noise(i)) % 1)
    const a = i * 3 + seconds * 4.5
    star(c, d * Math.cos(a), d * Math.sin(a), (1 - d / 122) * 8, i % 2 ? gold : jade)
  }
  sword(c, 0, 0, .82 + .62 * power, .15 * pulse, power === 1 ? 'sun' : 'jade', pulse)
  ring(c, r + 8, gold, 2.6, -Math.PI / 2, tau * power)
  if (power === 1) {
    current(c, seconds * 4, r + 14 + pulse * 6, gold, -4)
    star(c, 0, 0, 20 + pulse * 7)
  }
}

export function heaven(c: Pen, t: number) {
  const open = ease(t * 3)
  const drop = ease((t - .23) * 5)
  const blast = ease((t - .34) * 3)
  const rise = ease((t - .65) * 3)
  halo(c, 0, 0, 132 * open, '#fa7213', '#6d2024')
  for (let i = 0; i < 22; i++) {
    const x = (noise(i) - .5) * 162 * open
    const y = (t * 207 + i * 47) % 218 - 109
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x, Math.max(y - noise(i + 7) * 89, -136))
    stroke(c, gradient(c, x, y, x, y - 70, ivory, '#f78c1300'), .7 + 3 * noise(i + 9))
  }
  c.save()
  c.translate(0, 43)
  c.scale(1, .32)
  seal(c, 106 * open, t * 3.6, 1, '#8b2d17')
  ring(c, 127 * blast, ivory, 1.6)
  c.restore()
  for (let i = -1; i <= 1; i += 2) {
    c.save()
    c.scale(i, 1)
    c.translate(6, 46)
    c.scale(blast, blast)
    path(c, 'M0 0C76-29 54-92 120-138C56-43 102-71 129-93Q116-63 73-30L121-50Q81-5 0 0', gradient(c, 0, 0, 100, -106, ivory, '#ffb31bdf', '#f9811b00'), '#ffdb81')
    for (let j = 0; j < 7; j++) {
      c.rotate(.075)
      path(c, 'M0 0Q57-33 55-82L77-132', null, j % 2 ? gold : ivory, 1.2)
    }
    c.restore()
  }
  sword(c, 0, -118 + 101 * drop - 52 * rise, 1.61 * open, Math.PI, 'sun', t * 3)
  if (blast > 0) {
    c.save()
    c.translate(0, 47)
    c.scale(blast, .19 + .21 * rise)
    halo(c, 0, 0, 126, gold)
    for (let i = 0; i < 3; i++) {
      const a = t * 7 + i * tau / 3
      ring(c, 125 + i * 6, '#ffe591', 3, a, 1.87)
      ring(c, 128 + i * 6, '#f2811c', 1.25, a, 1.42)
    }
    c.restore()
  }
  star(c, 0, 47, 38 * blast)
  scatter(c, (t - .32) * 1.5, 65, 144)
}
