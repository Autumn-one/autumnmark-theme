import { clamp, ease, noise, tau, type Pen } from './api'
import { arc, blossom, dot, flame, frost, glow, gold, ivory, jade, mark, pine, ripples, rose, slash, spray, star, stroke, sun } from './brush'

const steel = new Path2D('M-31-4L35-3 51 0 35 3-31 4Z')
const bevel = new Path2D('M-28 0H50L34 2-30 3Z')
const hilt = new Path2D('M-34 0L-30-3Q-32-10-17-13Q-26-6-19-4L-13 0-19 4Q-26 6-17 13Q-32 10-30 3Z')
const filigree = new Path2D('M-29-2Q-32-7-20-12Q-28-6-25-4L-18 0-25 4Q-28 6-20 12Q-32 7-29 2Z')
const fuller = new Path2D('M-22 0L-16-2-8-.56 33 0-8 .56-16 2Z')
const tassel = new Path2D('M-49 0Q-60-10-71 1Q-64-2-55 5L-62 2Q-57 7-49 0')

export function sword(c: Pen, x: number, y: number, scale: number, angle: number, warm = false) {
  const ink = warm ? '#ab2937' : '#125678'
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(scale, scale)
  c.strokeStyle = ink
  c.lineWidth = .78
  const edge = warm ? flame : frost
  const steelColor = c.createLinearGradient(0, -4, 0, 4)
  steelColor.addColorStop(0, ivory)
  steelColor.addColorStop(.09, warm ? '#ffe065' : '#8dffff')
  steelColor.addColorStop(.45, edge)
  steelColor.addColorStop(.61, ink)
  steelColor.addColorStop(1, ivory)
  c.fillStyle = steelColor
  c.fill(steel)
  c.stroke(steel)
  c.fillStyle = ivory
  c.fill(bevel)
  c.fillStyle = ink
  c.fillRect(-48, -2.4, 20, 4.8)
  if (scale > .4) {
    c.fillStyle = warm ? rose : jade
    c.fill(tassel)
    for (let i = -46; i < -30; i += 4) {
      c.beginPath()
      c.moveTo(i, -2)
      c.lineTo(i + 2, 2)
      stroke(c, sun, 1)
    }
  }
  const brass = c.createLinearGradient(-30, -7, -23, 8)
  brass.addColorStop(0, '#ad5e25')
  brass.addColorStop(.22, sun)
  brass.addColorStop(.49, ivory)
  brass.addColorStop(.75, gold)
  brass.addColorStop(1, '#965823')
  c.fillStyle = brass
  c.fill(hilt)
  c.strokeStyle = '#965823'
  c.lineWidth = .55
  c.stroke(hilt)
  c.fillStyle = ink
  c.fill(filigree)
  c.fillStyle = edge
  c.fill(fuller)
  c.fillStyle = gold
  c.beginPath()
  c.moveTo(-34, 0)
  c.lineTo(-27, -4.3)
  c.lineTo(-15, 0)
  c.lineTo(-27, 4.3)
  c.fill()
  dot(c, -27, 0, 3, ink)
  dot(c, -49, 0, 3.5, gold)
  dot(c, -49, 0, 1.8, ink)
  if (scale > .4) {
    star(c, -27, 0, 4)
    glow(c, 43, 0, 8, warm ? gold : '#42dbfd')
    star(c, 43, 0, 6, ivory)
  }
  c.restore()
}

function comet(c: Pen, radius: number, a: number, warm: boolean, t: number) {
  const ink = warm ? flame : frost
  const halo = c.createRadialGradient(0, 0, 0, 0, 0, radius + 36)
  halo.addColorStop(0, ink + '00')
  halo.addColorStop(.52, ink + '00')
  halo.addColorStop(.72, ink + '89')
  halo.addColorStop(1, ink + '00')
  c.beginPath()
  c.moveTo(0, 0)
  c.arc(0, 0, radius + 36, a - Math.PI, a)
  c.fillStyle = halo
  c.fill()
  const light = warm ? '#ffbf45' : '#48eff9'
  for (let i = 0; i < 9; i++) {
    const trail = c.createLinearGradient(Math.cos(a - 2) * radius, Math.sin(a - 2) * radius, Math.cos(a) * radius, Math.sin(a) * radius)
    const color = i % 4 === 0 ? ink : i % 3 === 0 ? ivory : light
    trail.addColorStop(0, color + '00')
    trail.addColorStop(.62, color)
    trail.addColorStop(1, ivory)
    c.beginPath()
    for (let j = 0; j <= 46; j++) {
      const p = j / 46
      const r = radius + (1 - p) * (Math.sin(12 * p + 3 * i + t * 10) * 7 + i * 3 - 12)
      const angle = a - (1 - p) * (2.2 + noise(i) * 1.26)
      c.lineTo(r * Math.cos(angle), r * Math.sin(angle))
    }
    stroke(c, trail, i === 0 ? 10 : .68 + noise(i) * 2)
  }
  for (let i = 0; i < 42; i++) {
    const p = (i / 42 + t) % 1
    const r = radius + 47 * (noise(i) - .5) * p
    const angle = a - p * 3.2
    const x = r * Math.cos(angle)
    const y = r * Math.sin(angle)
    if (i % 3 === 0) star(c, x, y, 6 * (1 - p), ink)
    else if (warm) blossom(c, x, y, 7 * (1 - p), angle, true)
    else slash(c, x, y, 5 * (1 - p), angle + 1.5, 0, frost, 1.5)
  }
  const x = Math.cos(a) * radius
  const y = Math.sin(a) * radius
  glow(c, x, y, 24, ink)
  sword(c, x, y, .83, a + 1.68, warm)
}

export function twin(c: Pen, t: number, start: number) {
  const meet = ease((t - .54) * 5)
  const turn = start + tau * (t * 1.74 + .3 * ease(t * 4))
  const open = ease(t * 5)
  const radius = 82 * open - 54 * meet
  glow(c, 0, 0, 121 * open, '#99d4c2')
  c.save()
  c.rotate(turn * .39)
  for (let i = 0; i < 2; i++) {
    c.rotate(Math.PI)
    c.beginPath()
    c.arc(0, 0, 46 * open, 0, Math.PI)
    c.arc(-23 * open, 0, 23 * open, Math.PI, tau)
    c.arc(23 * open, 0, 23 * open, Math.PI, 0, true)
    const pool = c.createRadialGradient(0, -17, 0, 0, 0, 47)
    pool.addColorStop(0, i ? '#ffe580' : '#aef7ff')
    pool.addColorStop(.7, i ? '#f37c4cde' : '#169ac5d9')
    pool.addColorStop(1, i ? '#b02d44de' : '#0e518cde')
    c.fillStyle = pool
    c.fill()
    stroke(c, ivory, .8)
    dot(c, -23 * open, 0, 6.5 * open, i ? flame : frost)
    star(c, -23 * open, 0, 5 * open)
  }
  for (const radius of [48, 53, 107, 109]) arc(c, radius * open, 0, tau * open, gold, .44)
  for (let i = 0; i < 48; i++) {
    c.rotate(tau / 48)
    if (i % 6 === 0) star(c, 0, -106 * open, 6)
    else arc(c, 104 * open, 0, .036, i < 24 ? frost : flame, 1.25)
  }
  c.restore()
  comet(c, radius, turn, false, t)
  comet(c, radius, turn + Math.PI, true, t)
  if (t > .56) {
    const split = ease((t - .56) * 3.7)
    for (const s of [-1, 1]) {
      const a = .76 * s
      const r = (split - .47) * 107
      const ink = s < 0 ? frost : flame
      slash(c, 0, 0, 128 * split, a, 5, ink, 15)
      sword(c, r * Math.cos(a), r * Math.sin(a), 1.33, a, s > 0)
    }
    burst(c, 0, 0, split, 133)
    glow(c, 0, 0, 58 * (1 - split), gold)
    spray(c, (t - .56) / .44, 70, 140, jade)
  } else mark(c, 0, .63 * open)
}

function burst(c: Pen, x: number, y: number, progress: number, radius: number) {
  c.save()
  c.translate(x, y)
  c.globalAlpha *= Math.sin(progress * Math.PI)
  for (let i = 0; i < 48; i++) {
    c.rotate(2.39996)
    const length = (.48 + .52 * noise(i)) * radius * (.45 + .55 * progress)
    const from = length * (.13 + progress * noise(i + 48) * .82)
    c.beginPath()
    c.moveTo(from, 0)
    c.lineTo(length, -1)
    c.lineTo((length + from) / 2, 1.35 * noise(i + 76))
    c.fillStyle = i % 3 ? ivory : gold
    c.fill()
    if (i % 4 === 1) star(c, length, 0, 5, sun)
  }
  c.restore()
}

export function embroidery(c: Pen, seconds: number, power: number) {
  const ready = power >= 1
  const r = 74 + 3 * Math.sin(6 * seconds)
  const lit = Math.floor(19 * power)
  glow(c, 0, 0, 90, ready ? gold : '#67ccc1')
  for (let i = 0; i < 19; i++) {
    const a = tau * i / 19 - Math.PI / 2
    const x = r * Math.cos(a)
    const y = r * Math.sin(a)
    c.save()
    if (i >= lit) c.globalAlpha *= .27
    const b = a + tau * 8 / 19
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(r * Math.cos(b), r * Math.sin(b))
    stroke(c, i % 2 ? gold : jade, .48)
    sword(c, x, y, .36, a + Math.PI + .65 * (1 - power), i % 2 === 1)
    c.restore()
    if (i < lit) star(c, x * 1.38, y * 1.38, 5)
  }
  arc(c, 98, 0, tau, pine)
  arc(c, 98, -Math.PI / 2, power * tau, ready ? flame : gold, 3.4)
  arc(c, 45, seconds * 2, 4.2, frost, 1.7)
  arc(c, 40, -seconds * 2, 4.1, flame, 1.7)
  dot(c, 0, 0, 33, ivory)
  mark(c, 0, .84)
  if (ready) {
    glow(c, 0, 0, 14 + 7 * Math.sin(seconds * 12), gold)
    arc(c, 101 + 15 * (seconds * 1.9 % 1), 0, tau, gold)
  }
}

export function sky(c: Pen, t: number) {
  const flight = ease((t - .11) * 3.3)
  const impact = ease((t - .36) * 4)
  const spread = ease(t * 6)
  glow(c, 0, 0, 120 * spread, '#96d7c8')
  for (let i = 0; i < 19; i++) {
    const a = tau * i / 19 + flight * 1.52
    const r = (84 - 72 * flight + 102 * impact) * spread
    c.save()
    c.rotate(a)
    slash(c, 0, -r * .6, r * .64, -Math.PI / 2, (1 - impact) * 23, i % 2 ? frost : flame, 2.4)
    sword(c, 0, -r, .43 * spread, Math.PI * (.5 - impact), i % 2 === 0)
    c.restore()
  }
  if (t < .26) return
  const rise = ease((t - .26) * 5)
  c.save()
  c.rotate(-.26)
  for (const side of [-1, 1]) {
    const ink = side > 0 ? flame : frost
    slash(c, side * 28 * impact, 0, 133 * rise, -Math.PI / 2, side * -56 * impact, ink, 10)
    c.beginPath()
    c.moveTo(0, 122)
    for (let i = 0; i < 16; i++) {
      c.lineTo(side * (4 + noise(i + side) * 32) * impact, 120 - i * 16)
    }
    c.lineTo(0, -130)
    c.fillStyle = ink + '68'
    c.fill()
    stroke(c, ink, .7)
  }
  sword(c, 0, 70 - 91 * rise, 2.15 * rise, -Math.PI / 2)
  c.restore()
  const wave = clamp((t - .32) / .68)
  burst(c, 0, 0, ease(wave * 1.22), 144)
  glow(c, 0, 0, 57 * Math.sin(Math.PI * wave), gold)
  star(c, 0, 0, 23 * Math.sin(Math.PI * wave))
  arc(c, 129 * impact, -.6, tau * rise, gold, 1.2)
  spray(c, wave, 92, 148, flame, true)
}

function bolt(c: Pen, x: number, y: number, toX: number, toY: number, seed: number) {
  c.beginPath()
  c.moveTo(x, y)
  for (let i = 1; i < 23; i++) {
    const u = i / 23
    const dx = (noise(i + seed) - .5) * 27 * Math.sin(u * Math.PI)
    c.lineTo(x + (toX - x) * u + dx, y + (toY - y) * u)
  }
  c.lineTo(toX, toY)
  stroke(c, '#7151bb26', 13)
  stroke(c, '#7553bc51', 7)
  stroke(c, '#3a50bb', 2.5)
  stroke(c, '#edffff', 1.35)
  for (let j = 1; j < 6; j++) {
    const u = j / 6
    const x0 = x + (toX - x) * u
    const y0 = y + (toY - y) * u
    const dir = Math.sign(x0) * (j % 3 ? 1 : -1)
    c.beginPath()
    c.moveTo(x0, y0)
    for (let k = 1; k <= 9; k++) {
      const scatter = noise(k + 10 * j + seed) - .5
      c.lineTo(x0 + dir * k * 3.25 + 10 * scatter, y0 + k * 3.2 + scatter * 4)
    }
    stroke(c, '#7462bb8e', 1.6)
    stroke(c, '#efffff', .69)
  }
}

export function thunder(c: Pen, t: number) {
  const p = ease(t * 4)
  const strike = clamp((t - .19) * 5)
  const seed = Math.floor(t * 14) * 21
  glow(c, 0, 0, 122 * p, '#7783d4')
  ripples(c, 0, 55, t * 1.8, 127, 5)
  for (let i = 0; i < 4; i++) {
    c.save()
    c.translate(0, -79)
    c.scale(1, .27)
    arc(c, p * (78 - i * 10), i + t * 7, 4, i % 2 ? frost : '#6944a9', 4)
    c.restore()
  }
  if (t > .15 && t < .79) {
    for (const s of [-1, 1]) {
      bolt(c, s * 75, -82, s * 6, 58, seed + s)
      bolt(c, s * 40, -21, s * 102, 18 + noise(seed) * 47, seed * s)
    }
  }
  if (t > .19 && t < .72) {
    c.save()
    c.translate(0, -8)
    for (let j = 0; j < 3; j++) {
      c.rotate(tau / 3)
      arc(c, (65 + j * 7) * p, 7 * t, 1.47, '#4332a566', .7)
      arc(c, (68 + j * 7) * p, 7 * t, .95, '#fcf8ff', 1.12)
      star(c, 67 * Math.cos(t * 7), 67 * Math.sin(t * 7), 8, '#6940ce')
    }
    c.restore()
  }
  sword(c, Math.sin(t * 80) * Math.sin(Math.PI * strike) * 4, -90 + 82 * p, 1.31, Math.PI / 2)
  glow(c, 0, 54, 30 * strike, '#9ad6ff')
  if (t > .27) {
    const flash = (t - .27) / .73
    burst(c, 0, 52, clamp(flash * 1.48), 100)
    slash(c, 0, 55, ease(flash * 4) * 117, 0, -5, '#5841ac', 7)
    c.save()
    c.translate(0, 48)
    spray(c, flash, 43, 93, frost)
    c.restore()
  }
}
