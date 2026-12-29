import { clamp, ease, noise, type Pen, tau } from './api'
import { arc, cyan, disc, fill, flare, flash, glow, ink, jade, line, star } from './light'
import { nail } from './impact'

const wave = new Path2D('M-49 12C31 -11 -42 -111 42 -154C-2 -87 83 -23 22 10L2 20Z')
const edge = new Path2D('M-41 9C32 -12 -34 -96 31 -144C-28 -78 58 -20 -41 9Z')
const seal = new Path2D('M0 -47L41 23H-41ZM0 47L-41 -23H41Z')

export function garden(c: Pen, t: number) {
  const open = ease(t * 3.8) * ease((1 - t) * 4)
  const swell = flash(clamp(t * 1.27))
  c.save()
  c.scale(open, open)
  c.translate(0, 23)
  glow(c, 0, -12, 199, '#00918e')
  c.save()
  c.scale(1, .48)
  disc(c, 0, 0, 181, '#060c19')
  for (let i = 0; i < 49; i++) {
    const a = i * 2.4 - t * 2
    const r = 60 + ((noise(i) + t * .67) % 1) * 165
    arc(c, r, i % 5 === 0 ? jade : r < 175 ? '#19475b' : ink, 1 + noise(i + 2) * 6, a, 1.14)
  }
  c.restore()
  for (let i = 0; i < 10; i++) {
    const a = tau * i / 10 + t * .68
    const depth = Math.sin(a)
    const x = Math.cos(a) * 149
    const y = depth * 56
    const rise = ease((t - noise(i) * .16) * 4.2)
    c.save()
    c.translate(x, y)
    c.rotate(.3 * Math.cos(i + t * 9) + .22 * Math.cos(a))
    c.scale((i % 2 ? -1 : 1) * (.52 + noise(i + 3) * .49), (.81 - depth * .5) * rise)
    fill(c, ink, wave)
    line(c, '#035461', 2, wave)
    fill(c, i % 2 ? '#155464' : '#0b8591', edge)
    disc(c, 39, -142, 5 + 2 * Math.cos(t * 13), ink)
    star(c, 30, -125, 8, jade, .8)
    c.restore()
  }
  for (let i = 0; i < 103; i++) {
    const q = (noise(i + 34) + t * 1.25) % 1
    const a = noise(i + 11) * tau
    const distance = 133 + 112 * q
    const x = distance * Math.cos(a)
    const y = distance * .48 * Math.sin(a) - flash(q) * noise(i) * 116
    disc(c, x, y, (1 + 5 * noise(i + 4)) * flash(q), i % 4 ? ink : jade)
  }
  c.translate(0, -23)
  glow(c, 0, 0, 93, '#007370')
  c.rotate(-t * 2.4)
  c.scale(1 + swell * .36, 1 + swell * .36)
  line(c, jade, 5, seal)
  line(c, '#d3fffe', 1.4, seal)
  flare(c, 0, 0, 24, jade)
  c.restore()
}

export function tide(c: Pen, t: number, angle: number) {
  c.rotate(angle)
  for (let i = 0; i < 6; i++) {
    const q = (t + i / 6) % 1
    const y = -100 + ease(q) * 215
    c.beginPath()
    c.moveTo(-147, y)
    c.bezierCurveTo(-58, y + 31, 0, y - 78, 159, y - 12)
    line(c, i % 2 ? '#173a55' : jade, 6 * flash(q))
    star(c, Math.sin(q * 7) * 103, y - 14, 11, cyan)
  }
}

export function ward(c: Pen, t: number, saved: boolean) {
  c.rotate(-.16)
  const s = 1 + .76 * (1 - ease(t * 5))
  c.scale(s, s)
  glow(c, 0, 0, 181, saved ? '#368fff' : jade)
  c.fillStyle = '#fff9ea'
  c.fillRect(-53, -127, 106, 254)
  c.strokeStyle = ink
  c.lineWidth = 4
  c.strokeRect(-47, -121, 94, 242)
  c.fillStyle = saved ? '#a30c2d' : '#007363'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = 'bold 68px STKaiti, KaiTi, serif'
  c.fillText(saved ? '封' : '祓', 0, -8)
  arc(c, 39, saved ? '#941f3e' : '#007363', 2)
  c.beginPath()
  c.moveTo(-36, 66)
  c.lineTo(-18, 93)
  c.lineTo(32, 44)
  line(c, ink, 9)
  if (saved) flare(c, 0, 64, 36 * flash(t), cyan)
  else nail(c, 0, -97, -.87, 1.02)
}
