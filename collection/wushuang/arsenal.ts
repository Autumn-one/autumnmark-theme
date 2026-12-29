import { clamp, ease, noise, tau, type Pen } from './api'
import { blades, disc, fire, gold, gradient, ice, ink, light, lineLight, ring, shape, sparks, star, stroke, sword, teal } from './forge'
import { fullChargeMs } from './techniques'

export function crest(c: Pen, radius: number, a: number, color = teal) {
  c.save()
  c.rotate(a)
  ring(c, radius * .91, color, .58)
  ring(c, radius, gold, .55)
  for (let i = 0; i < 12; i++) {
    c.rotate(tau / 12)
    const r = radius
    c.beginPath()
    c.moveTo(-r * .22, -.88 * r)
    c.bezierCurveTo(-r * .13, -r, -r * .05, -.85 * r, 0, -1.07 * r)
    c.bezierCurveTo(r * .05, -.85 * r, r * .13, -r, r * .22, -.88 * r)
    stroke(c, color, .64)
    disc(c, 0, -.94 * r, 1.24, gold)
    for (let j = 0; j < 4; j++) {
      c.rotate(tau / 48)
      c.fillStyle = j === 3 ? color : gold
      c.fillRect(-.35, -r * .88, .7, j === 3 ? 4 : 2)
    }
  }
  c.restore()
}

export function seal(c: Pen, glyph: string, r: number, color = ink) {
  c.save()
  c.scale(r / 24, r / 24)
  disc(c, 0, 0, 24, color)
  ring(c, 23, '#ffce64', 1.2)
  ring(c, 20.6, '#ffda81', .6)
  c.font = 'bold 28px STKaiti,KaiTi,serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = '#fff6d1'
  c.fillText(glyph, 0, 2)
  c.restore()
}

// Each scabbard pivots on the same engraved boss, including during the return.
function caseWing(c: Pen, angle: number, reach: number, broad: boolean) {
  c.save()
  c.rotate(angle)
  c.scale(broad ? 1 : .59, reach)
  shape(c, 'M-8 0L-9 -66L0 -71L9 -66L8 0Z',
    gradient(c, -9, 0, 9, 0, '#422f20', '#e29636', '#fbd272', '#cb7b27', '#733718'), '#532d1f', 1)
  shape(c, 'M-5 -5L-5 -63L0 -66L5 -63L5 -5Z', broad ? '#193e4a' : '#8f481e', '#ffe197', .86)
  for (const y of [-19, -52, -66]) {
    c.save()
    c.translate(0, y)
    shape(c, 'M-10 -3L-5 -3L0 -6L5 -3L10 -3L10 3L5 2L0 7L-5 2L-10 3Z',
      gradient(c, -10, 0, 10, 0, ink, '#eeffff', '#6594a7', '#f9ecb1', ink), ink)
    shape(c, 'M-3 0L0 -3L3 0L0 3Z', '#152f45', '#ffdb86')
    c.restore()
  }
  shape(c, 'M0 -45L2 -37L0 -25L-2 -37Z', '#ffdf7d')
  c.restore()
}

export function arsenal(c: Pen, t: number, kind: 'middle' | 'arrival' | 'departure' | 'city') {
  const returning = kind === 'departure'
  const five = kind === 'middle'
  const count = five ? 5 : 12
  const time = returning ? 1 - t : t
  const spread = ease((time - .08) * 2.55)
  const opened = ease(time * 6)
  c.save()
  c.translate(0, 42 - 8 * Math.sin(time * Math.PI))
  light(c, 0, -29, 82, five ? gold : ice)
  c.save()
  c.scale(1, .27)
  crest(c, 94 * opened, t * .75)
  ring(c, 113 * opened, gold, .78)
  c.restore()
  for (let i = 0; i < count; i++) {
    const u = i / (count - 1) - .5
    const a = u * (five ? 2.45 : 3.09) * spread
    caseWing(c, a, opened * (.96 - .45 * Math.abs(u)), false)
    const flight = ease((time - .17 - Math.abs(u) * .31) * 3.48)
    if (flight <= 0) continue
    c.save()
    c.rotate(a)
    const r = 36 + flight * (70 - Math.abs(u) * 18 + 4 * Math.sin(t * tau + i)) + 73 * clamp((time - .71) * 3.65) ** 2
    sword(c, 0, -r, -tau / 4, (five ? 55 : 38) * flight, i, r - 30)
    star(c, 0, -r - (five ? 27 : 19) * flight, 6 + 4 * Math.sin(i + t * 14), blades[i][1])
    c.restore()
  }
  caseWing(c, (1 - spread) * -.32, opened, true)
  if (kind === 'city') {
    for (let i = 0; i < 3; i++) {
      const y = 4 - i * 9
      c.save()
      c.translate(0, y)
      c.scale(1 - i * .2, 1)
      shape(c, 'M-56 0Q-38 5 0 -14Q38 5 56 0L48 7H-48Z', ink, '#ffc35f', 1.2)
      c.restore()
    }
  }
  seal(c, kind === 'city' ? '城' : '双', opened * 13 + 1)
  star(c, 0, -13, 18 * Math.sin(Math.PI * opened) + 6, gold)
  sparks(c, t, 54, 91, gold, -43)
  c.restore()
}

export function formation(c: Pen, t: number, origin: number) {
  const open = ease(t * 3.18)
  const converge = clamp((t - .63) * 4)
  const theta = origin + t * 4.72 + 1.65 * open + 2 * converge
  const r = open * (80 + 4 * Math.sin(t * 13)) * (1 - .96 * converge ** 2)
  light(c, 0, 0, r * 1.4, teal)
  crest(c, 102 * open, -theta * .58)
  crest(c, 44 * open, theta)
  for (let i = 0; i < 12; i++) {
    const [name, tint] = blades[i]
    const a = theta + i * tau / 12
    c.save()
    c.rotate(a)
    c.beginPath()
    c.moveTo(0, -18 * open)
    c.quadraticCurveTo(-r * .43, -r * .8, 0, -r)
    stroke(c, tint + '8a', 1.25)
    c.beginPath()
    c.arc(0, 0, r, -tau / 4 - .42, -tau / 4)
    lineLight(c, tint, 1.32)
    c.beginPath()
    c.moveTo(0, -r * .78)
    c.lineTo(r * .5, 0)
    stroke(c, '#18899891', .44)
    sword(c, 0, -r, -tau / 4 + 1.14 * (1 - open) - converge * Math.PI, open * 50, i)
    star(c, 0, -r - 25 * open, 6.8 + 3 * Math.sin(18 * t + i), tint, .3)
    c.restore()
    if (open < .6 || converge > .75) continue
    const x = Math.sin(a) * 115 * open
    const y = -Math.cos(a) * 115 * open
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.font = 'bold 7.4px STKaiti, KaiTi, serif'
    c.strokeStyle = '#fffff1'
    c.lineWidth = 1.64
    c.strokeText(name, x, y)
    c.fillStyle = ink
    c.fillText(name, x, y)
  }
  seal(c, '御', open * 24)
  sparks(c, t, 80, 131, ice)
  if (converge > .45) {
    light(c, 0, 0, 105 * converge, gold)
    star(c, 0, 0, 96 * converge, ice, .45)
    sparks(c, (converge - .45) * 1.8, 70, 128, gold)
  }
}

export function charge(c: Pen, seconds: number) {
  const power = clamp(seconds * 1000 / fullChargeMs)
  const rotation = seconds * 1.72
  const color = power === 1 ? fire : teal
  light(c, 0, 0, 60 + 25 * power, color)
  ring(c, 88, '#66422275', 2.5)
  ring(c, 88, color, 2.9, -tau / 4, power * tau)
  for (let i = 0; i < 12; ++i) {
    const lit = clamp(power * 12 - i)
    const a = i * tau / 12
    c.save()
    c.rotate(a)
    disc(c, 0, -88, 3.5, lit === 1 ? '#ffca47' : ink)
    if (lit === 1) star(c, 0, -88, 8, gold)
    c.rotate(rotation)
    c.globalAlpha *= .22 + lit * .78
    sword(c, 0, -55 - Math.sin(seconds * 5 + i) * 3, -tau / 4, 30 + 16 * lit, i)
    c.restore()
  }
  seal(c, power < 1 ? String(Math.floor(power * 12)) : '放', 23, power === 1 ? '#b52a12' : ink)
  if (power === 1) crest(c, 108 + 2 * Math.sin(seconds * 10), -seconds, fire)
  for (let i = 0; i < 20; i++) {
    const u = (seconds * 1.5 + noise(i)) % 1
    const a = noise(i + 13) * tau + u
    star(c, Math.cos(a) * (121 - 88 * u), Math.sin(a) * (121 - 88 * u), Math.sin(Math.PI * u) * 6, color)
  }
}

export function release(c: Pen, t: number, power: number) {
  const n = Math.max(1, Math.floor(power * 12))
  const r = 49 - ease(t * 4) * 37 + ease((t - .24) * 1.56) * 114
  light(c, 0, 0, 92 * Math.sin(t * Math.PI), gold)
  for (let i = 0; i < n; i++) {
    c.save()
    c.rotate(i * tau / n + ease(t * 4) * .57)
    sword(c, r, 0, 0, 54, i, r * .81)
    star(c, r + 25, 0, 10, blades[i][1])
    c.restore()
  }
  ring(c, r, teal, 1)
  sparks(c, t, 55, 120, ice)
}
