import type { Pen } from './api'
import { clamp, crest, curl, ease, glow, gold, leaf, noise, plum, radiance, ring, rose, runes, shower, silk, spark, stroke, sun, tau, violet } from './ornament'

function iris(c: Pen, t: number, open: number) {
  c.save()
  c.scale(1, .03 + .97 * open)
  c.beginPath()
  c.moveTo(-145, -8)
  c.bezierCurveTo(-76, -73, 53, -92, 145, -8)
  c.bezierCurveTo(46, 77, -46, 77, -145, -8)
  c.closePath()
  c.fillStyle = silk(c, 145, '#761461', '#ee8db6', '#fffacd', '#ed91cd', '#801561')
  c.fill()
  stroke(c, '#3f0b50', 13)
  stroke(c, gold, 4)
  c.clip()
  c.translate(Math.sin(t * tau) * 14, -3)
  const g = c.createRadialGradient(0, 0, 6, 0, 0, 65)
  g.addColorStop(0, '#1c0938')
  g.addColorStop(.35, '#ffd9b5')
  g.addColorStop(.56, '#ed4bae')
  g.addColorStop(.78, '#8124ec')
  g.addColorStop(1, '#270834')
  c.fillStyle = g
  c.beginPath()
  c.arc(0, 0, 64, 0, tau)
  c.fill()
  c.save()
  c.rotate(-t * 2.5)
  c.beginPath()
  for (let i = 0; i < 94; i++) {
    c.rotate(tau / 94)
    c.moveTo(24 + 10 * noise(i), 0)
    c.lineTo(44 + 18 * noise(i + 21), 3)
  }
  stroke(c, '#ffdaaf83', 1.25)
  runes(c, 50, 0, 16, sun)
  c.restore()
  c.fillStyle = '#250529'
  c.beginPath()
  c.ellipse(0, 0, 11 + open * 6, 34, 0, 0, tau)
  c.fill()
  stroke(c, '#ffc270', 1.5)
  spark(c, 0, 0, 7 + 3 * Math.sin(t * 17))
  glow(c, -18, -22, 17, '#ffffff')
  spark(c, -18, -22, 10, '#ffffff')
  c.restore()
}

export function enchant(c: Pen, t: number, simple = false) {
  const appear = ease(t * 5)
  const close = ease((t - .76) * 4.2)
  const open = ease((t - .11) * 5) * (1 - close)
  const spin = -5.4 * t - 2 * ease(t * 2)
  const d = appear * (1 - .94 * close)
  c.save()
  c.scale(d, d)
  glow(c, 0, 0, 248, plum, .93)
  glow(c, 0, 0, 173, violet, .73)
  if (!simple) radiance(c, t, 248, rose, true)
  for (let i = 0; i < 6; i++) {
    curl(c, 235, spin + tau * i / 6, 4.2, 13, i % 2 ? violet : rose)
  }
  if (!simple) {
    c.save()
    c.rotate(spin)
    ring(c, 155, '#ffa2ce', 1.4)
    ring(c, 174, sun)
    runes(c, 165, 0, 42, gold)
    for (let i = 0; i < 27; i++) {
      c.rotate(tau / 27)
      const depth = 1 + .22 * Math.sin(t * 12 + i * 3)
      const r = (i % 3 ? 144 : 182) + 63 * (1 - appear) + 7 * Math.cos(t * 8 + i)
      c.save()
      c.translate(0, -r)
      c.rotate(.44 + .21 * Math.cos(i + t * 14))
      c.scale(.45 + .55 * Math.abs(Math.cos(8 * t - i)), depth)
      c.beginPath()
      c.moveTo(-12, 5)
      c.lineTo(0, -50)
      c.lineTo(13, 14)
      c.lineTo(-4, 38)
      c.closePath()
      c.fillStyle = silk(c, 14, '#f65793', '#732991', '#fffade', '#e291f8')
      c.fill()
      stroke(c, sun, 1.3)
      spark(c, 0, -49, 5 + 2 * depth)
      c.restore()
    }
    c.restore()
  }
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    c.beginPath()
    c.moveTo(0, -63 * open)
    c.bezierCurveTo(101, -68 * open, 128, 12, 210, -72 * open)
    c.bezierCurveTo(176, 7, 95, -9, 0, -44 * open)
    c.fillStyle = plum
    c.fill()
    stroke(c, gold, 2)
    leaf(c, 0, -66, sign * .48, 58 * open, rose)
    c.restore()
  }
  iris(c, t, open)
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side * 147, -7)
    c.scale(1, .13)
    glow(c, 0, 0, 102 * open, sun)
    c.restore()
    spark(c, side * 147, -7, (10 + 4 * Math.sin(t * 23)) * open)
  }
  if (!simple) shower(c, t * 1.7, 245, 83, rose, true)
  c.restore()
}

export function wheel(c: Pen, t: number) {
  const unfold = ease(t * 4.3)
  const r = unfold * (1 - .8 * ease((t - .78) * 5))
  const spin = 3.4 * t + unfold * 1.5
  c.save()
  c.scale(r, r)
  glow(c, 0, 0, 231, '#55147a', .93)
  radiance(c, t, 200, violet, true)
  const bronze = silk(c, 186, '#bc6925', sun, '#d18542', '#ffeab3', '#a05c27')
  for (let i = 0; i < 3; i++) {
    c.save()
    c.rotate(i * Math.PI / 3 + spin * .7)
    c.scale(1, .24 + .35 * Math.sin(t * 6 + i) ** 2)
    ring(c, 222, bronze, 4)
    c.rotate(t * tau * 2)
    glow(c, 222, 0, 32, gold)
    spark(c, 222, 0, 22, '#ffffff')
    c.restore()
  }
  c.rotate(-spin)
  ring(c, 148, plum, 32)
  ring(c, 165, bronze, 8)
  ring(c, 130, bronze, 6)
  runes(c, 147, spin * 2, 36, sun)
  for (let i = 0; i < 9; i++) {
    c.rotate(tau / 9)
    c.beginPath()
    c.moveTo(0, -131)
    c.bezierCurveTo(65, -45, -71, -70, 0, -32)
    stroke(c, plum, 16)
    stroke(c, bronze, 10)
    stroke(c, sun, 1.5)
    leaf(c, 0, -137, 0, 70, violet)
    spark(c, 0, -171, 7)
  }
  ring(c, 40, bronze, 8)
  glow(c, 0, 0, 56, rose)
  crest(c, 36, spin * 3)
  shower(c, t, 234, 55, rose, true)
  c.restore()
}

export function nineLeaves(c: Pen, t: number, charging: boolean) {
  const power = clamp(t)
  const release = charging ? 0 : ease(t * 3.1)
  const spin = charging ? t * 1.36 : release * 1.3 + t * .52
  const radius = charging ? 116 + 48 * power : 86 + 99 * release
  const size = charging ? 32 + power * 27 : 76 + 62 * release
  glow(c, 0, 0, radius * 1.25, plum, .81)
  if (!charging) radiance(c, t, 258 * release, '#c05edd')
  ring(c, radius, '#892389b0', 8)
  ring(c, radius, sun, 2, charging ? power * tau : tau)
  runes(c, radius - 14, -spin, 36, gold)
  c.save()
  c.rotate(spin)
  for (let i = 0; i < 9; i++) {
    const a = i * tau / 9
    const lit = charging ? clamp((power * 9 - i) * 2) : 1
    if (!charging) curl(c, radius * 1.24, a, -1.45, 10, i % 2 ? rose : violet)
    c.save()
    c.rotate(a)
    c.translate(0, -radius + size * .48)
    c.rotate((1 - lit) * .4 + release * .16)
    c.globalAlpha *= .28 + .72 * lit
    glow(c, 0, -size * .53, size * .75, gold, lit * .88)
    leaf(c, 0, 0, 0, size, lit > .5 ? '#e38323' : violet)
    if (lit) spark(c, 0, -size, (13 + Math.sin(t * 13 + i) * 6) * lit, sun)
    c.restore()
  }
  c.restore()
  const heart = charging ? 36 + power * 47 : 93 - 39 * release
  crest(c, heart * (1 + .045 * Math.sin(t * 20)), -spin)
  glow(c, 0, 0, heart * 1.6, sun, charging ? power * .43 : 1 - release)
  shower(c, t * 1.23, 233, charging ? 50 : 95, rose, charging)
  if (!charging) {
    c.save()
    c.globalAlpha *= 1 - release
    ring(c, release * 248, sun, 16 * (1 - release))
    c.restore()
  }
}
