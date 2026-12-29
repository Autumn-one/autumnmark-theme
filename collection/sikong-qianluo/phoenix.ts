import { clamp, ease, noise, tau, type Pen } from './api'
import { arc, bird, burst, dot, feather, fill, glow, gold, ink, orbit, silk, star, stroke, sun, white } from './brush'
import { spear } from './spear'

const flight = new Path2D('M0 0 C8-11 28-1 57-17 C41-1 20 11 0 0')
const barb = new Path2D('M2 0 Q20-2 52-14 Q17 4 2 0')
const body = new Path2D('M0 29 C-19 9-7-4-5-8 Q0-17-7-21 L-16-20 Q-11-28-2-27 C18-25-4-7 7-6 Q16 7 0 29')
const crown = new Path2D('M-3-25 Q0-39 19-39 Q7-36 6-30 L21-33 L5-22')
const neck = new Path2D('M-7-21 Q6-20-3-6 Q-12 8 0 22 Q-5 8 4-5 Q11-24-7-21')

// Rotate the primaries about the joint, leaving the inner feathers anchored at the shoulder.
function wing(c: Pen, spread: number, beat: number, side: number) {
  c.save()
  c.scale(side * (.24 + .76 * spread), 1)
  c.rotate(-.15 - spread * .29 + beat * .085)
  const light = c.createLinearGradient(0, 0, 71, -18)
  light.addColorStop(0, '#831d38')
  light.addColorStop(.48, silk)
  light.addColorStop(.78, '#fa7721')
  light.addColorStop(1, sun)
  for (let i = 0; i < 12; i++) {
    const u = i / 11
    c.save()
    c.translate(5 + 24 * (1 - u), -4 - Math.sin(u * Math.PI) * 7)
    c.rotate(-.44 + u * (1.7 - .22 * spread) + beat * (.09 + .1 * u))
    c.scale(1.69 - u * .87, 1.55 - u * .5)
    c.fillStyle = light
    c.fill(flight)
    c.lineWidth = .6
    c.strokeStyle = '#bd4414'
    c.stroke(flight)
    c.fillStyle = i % 3 ? sun : white
    c.fill(barb)
    c.restore()
  }
  for (let i = 0; i < 8; i++) {
    c.save()
    c.translate(2, -2 + i * .68)
    c.rotate(.12 + i * .143)
    c.scale(.99 - i * .066, 1.06)
    c.fillStyle = i % 2 ? '#e66917' : '#a72627'
    c.fill(flight)
    c.strokeStyle = sun
    c.lineWidth = .92
    c.stroke(flight)
    c.fillStyle = '#ffb63b'
    c.fill(barb)
    c.restore()
  }
  c.restore()
}

function phoenix(c: Pen, t: number, open: number) {
  const beat = Math.sin(t * 14)
  c.save()
  c.translate(0, -10 + beat * 3)
  for (let i = -3; i <= 3; i++) {
    const x = 14 * i + Math.sin(t * 9 + i) * 9
    const y = 99 - Math.abs(i) * 13
    const sway = Math.sin(t * 9 + i * .53) * 16
    c.beginPath()
    c.moveTo(0, 4)
    c.bezierCurveTo(sway - 28, 44, x + 21, y - 17, x, y)
    c.bezierCurveTo(x + 31, y - 19, sway - 14, 47, 0, 4)
    fill(c, i % 2 ? '#fc942b' : silk)
    stroke(c, gold, .86)
    feather(c, x, y, 25, .6 + sway * .022, silk)
  }
  for (const side of [-1, 1]) wing(c, open, beat, side)
  c.fillStyle = gold
  c.fill(crown)
  c.fillStyle = '#ae1c25'
  c.fill(body)
  c.lineWidth = 1
  c.strokeStyle = sun
  c.stroke(body)
  c.fillStyle = sun
  c.fill(neck)
  dot(c, -5, -24, 1.4, white)
  dot(c, -5, -24, .8, ink)
  glow(c, 0, 8, 18, gold)
  star(c, 0, 8, 11, white)
  c.restore()
}

export function hundredBirds(c: Pen, t: number, origin: number) {
  const spin = origin + tau * (t * .44 + ease(t * 1.42) * .68)
  const reveal = ease((t - .19) / .3)
  const fly = clamp((t - .72) / .28) ** 2
  glow(c, 0, -8, (53 + 70 * reveal) * (1 - fly), gold, .64)
  for (let i = 0; i < 3; i++) {
    const a = spin + tau * i / 3
    const r = 56 + 43 * reveal
    arc(c, r, a, 1.95, 14, i ? silk : gold)
    star(c, Math.cos(a) * r, Math.sin(a) * r, 9, silk)
    arc(c, r + 8, a - .13, 1.33, 5, gold)
  }
  for (let i = 0; i < 31; i++) {
    const u = noise(i + 4)
    const a = spin * (.73 + .36 * u) + i * 2.4
    const r = (125 - 73 * ease(t * 3.9)) * (.68 + .49 * u) + 47 * reveal + 64 * fly
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    bird(c, x, y, (10 + u * 16) * (1 - fly), a + 1.92, t * 42 + i, i % 4 ? '#ad3822' : ink)
  }
  if (reveal) {
    c.save()
    c.translate(0, -fly * 92)
    const size = reveal * (.94 + .35 * fly)
    c.scale(size, size)
    phoenix(c, t, ease((t - .27) / .24))
    c.restore()
  }
  burst(c, (t - .33) * 1.57, 140, 55, true)
}

export function guard(c: Pen, t: number) {
  const rise = ease(t * 3.7)
  const spin = t * 1.7
  c.save()
  c.scale(rise, rise)
  dot(c, 0, 0, 69, '#ef7e2126')
  glow(c, 0, 0, 89, gold, .58)
  orbit(c, 72, silk, 2)
  orbit(c, 68, gold, .87)
  orbit(c, 62, '#9f3219', 1.1)
  for (let i = 0; i < 14; i++) {
    const a = i * tau / 14 + spin
    const x = 72 * Math.cos(a)
    const y = 72 * Math.sin(a)
    feather(c, x, y, i % 2 ? 15 : 25, a + 2.07, i % 2 ? silk : gold)
    star(c, x, y, 6, gold)
  }
  for (const side of [-1, 1]) wing(c, rise * .65, Math.sin(t * 9), side)
  spear(c, -tau / 4, 1, t)
  c.restore()
}

export function wildfire(c: Pen, t: number) {
  const spread = ease((t - .12) * 2.13)
  const swing = Math.PI * (1.18 + .95 * ease(t * 1.75))
  glow(c, 0, 14, spread * 111, gold, .72)
  c.save()
  c.translate(0, 28)
  arc(c, 121, swing, 3.21, 43, silk, .37)
  arc(c, 114, swing + .12, 3.7, 21, gold, .41)
  orbit(c, 136 * spread, '#d5671a', 1, 0, .26)
  for (let i = 0; i < 43; i++) {
    const k = (i / 42) * 2 - 1
    const x = 119 * k
    const y = 16 * Math.cos(k * 9)
    const u = clamp((spread - Math.abs(k)) * 4)
    const h = u * (57 + 55 * noise(i) - Math.abs(x) * .42) * (1 - .23 * Math.cos(t * 28 + i))
    if (h < 1) continue
    const wind = Math.sin(t * 17 + i) * 17
    c.beginPath()
    c.moveTo(x - 8, y)
    c.bezierCurveTo(x + 13, y - h * .53, x - 17, y - h * .54, x + wind, y - h)
    c.bezierCurveTo(x - 5, y - .53 * h, x + 24, y - h * .24, x + 5, y)
    const g = c.createLinearGradient(x, y - h, x, y + 4)
    g.addColorStop(0, '#bd1d2c')
    g.addColorStop(.48, '#f06917d3')
    g.addColorStop(.89, sun)
    g.addColorStop(1, '#fffba035')
    fill(c, g)
    star(c, x + wind, y - h - 9, 4, gold)
  }
  c.scale(1, .74)
  spear(c, swing, 1.23, t)
  c.restore()
  burst(c, t, 131, 43, true)
}
