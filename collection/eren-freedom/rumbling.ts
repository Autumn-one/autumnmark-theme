import { clamp, ease, noise, tau, type Pen } from './api'
import { disc, flare, glow, light, path, polygon, ramp, ripple, sparks } from './paint'
import { bolt } from './thunder'

function wall(c: Pen, side: number, open: number, ruined: boolean) {
  c.save()
  c.scale(side, 1)
  c.translate(open * 69, 34)
  c.rotate(ruined ? open * .34 : 0)
  const stone = ruined ? '#72332a' : '#788887'
  const edge = ruined ? '#ffac48' : '#ffefc4'
  const facade = new Path2D('M0 -112L159 -65V22L0 0Z')
  c.save()
  c.clip(facade)
  c.fillStyle = ramp(c, 0, -98, 0, 8, edge, stone, ruined ? '#391f25' : '#2b505b')
  c.fillRect(0, -114, 162, 140)
  const blocks = new Path2D()
  for (let row = 0; row < 10; row++) {
    const y = -109 + row * 12
    blocks.moveTo(0, y)
    blocks.lineTo(160, y + 47 - row * 3)
    for (let j = 0; j < 6; j++) {
      const x = 35 * j + 17 * (row % 2)
      const top = y + x * (47 - row * 3) / 160
      blocks.moveTo(x, top)
      blocks.lineTo(x, top + 12)
    }
  }
  path(c, blocks, '#35252b9e', 1.3)
  c.restore()
  path(c, facade, stone, 2)
  polygon(c, edge, 0, -112, 158, -66, 159, -60, 0, -101)
  for (const x of [116, 60, 0]) {
    const y = -124 + .35 * x
    const w = 15 - x * .05
    const foot = x * .135
    polygon(c, stone, x, y, x + w, y + 6, x + w + 6, foot + 3, x, foot)
    polygon(c, edge, x, y, x + 4, y + 1, x + 4, foot, x, foot)
    polygon(c, '#271f2ec4', x + w, y + 5, x + w + 6, y + 2, x + w + 11, foot, x + w + 6, foot + 3)
    polygon(c, light, x - 1, y, x + 5, y - 3, x + w + 7, y + 2, x + w, y + 6)
    c.fillStyle = '#392734'
    c.fillRect(x + 5, y + 11, 3.4, 7)
  }
  if (ruined) {
    for (const x of [23, 93, 137]) {
      const y = -108 + x * .3
      bolt(c, x, y, x - 12, y + 63, x, 1.3)
    }
  }
  c.restore()
}

export function gate(c: Pen, t: number) {
  glow(c, 0, -28, 212, '#64abad', '#fff3b2')
  disc(c, 0, -52, 54 * ease(6 * t), ramp(c, 0, -100, 0, 0, light, '#f4b43c'))
  for (const side of [-1, 1]) wall(c, side, ease(2.1 * t), false)
  polygon(c, ramp(c, 0, 32, 0, 145, '#ffbd55', '#fff7bc00'), -61, 32, 61, 32, 161, 145, -161, 145)
  flare(c, 0, 31, 83 * Math.sin(Math.PI * t))
  sparks(c, t, 23, 190, true)
}

function rubble(c: Pen, t: number, seed: number) {
  const a = noise(seed) * Math.PI
  const x = (25 + 182 * ease(t)) * Math.cos(a)
  const y = 22 - 95 * noise(seed + 8) - 163 * Math.sin(a) * t * 2.2 + t * t * 377
  const r = 1 + noise(seed + 3) * 11
  c.save()
  c.translate(x, y)
  c.rotate(seed + 7 * t)
  polygon(c, '#381f29', -r, 0, -.8 * r, -r, .94 * r, -.6 * r, r, r, 0, r)
  polygon(c, '#c76928', -r, 0, -.8 * r, -r, .94 * r, -.6 * r, 0, .3 * r)
  polygon(c, '#ffcc5b', -r, 0, -.8 * r, -r, .94 * r, -.6 * r, -.5 * r, -.6 * r)
  c.restore()
}

function impact(c: Pen, u: number, x: number, y: number, size: number, side: number) {
  if (u <= 0 || u >= 1) return
  c.save()
  c.translate(x, y)
  c.scale(side * size, size)
  c.globalAlpha *= clamp((1 - u) * 2.6)
  const d = ease(u * 1.42) * 123
  for (let i = 0; i < 12; i++) {
    const a = tau * noise(i + 7)
    const r = d * (.52 + .65 * noise(i))
    const crack = new Path2D()
    crack.moveTo(0, 0)
    for (let j = 1; j <= 5; j++) {
      crack.lineTo(Math.cos(a) * r * .2 * j + noise(i + j) * 13, Math.sin(a) * r * .1 * j)
    }
    path(c, crack, '#692323', 4.2)
    path(c, crack, '#ff9014', 1.9)
  }
  glow(c, 0, 0, 80, '#ff7512', '#fff2af')
  c.save()
  c.rotate(-.21)
  c.scale(1, .74)
  const print = new Path2D('M-14 49C-27 30 -32 -9 -29 -28C-25 -48 26 -53 30 -26C35 -7 14 -4 19 25C25 56 -3 62 -14 49Z')
  c.fillStyle = ramp(c, -20, -35, 26, 38, '#331925', '#a32b13', '#391c23')
  c.fill(print)
  path(c, print, '#ffb529', 4)
  for (let i = 0; i < 5; i++) {
    const px = 18 - 13 * i
    const py = -55 + i * i * .94
    disc(c, px, py, 11 - i * 1.3, '#ffb529')
    disc(c, px, py, 9 - i * 1.3, '#732619')
  }
  c.restore()
  ripple(c, 0, 0, d, d * .52, '#e44b15', 6)
  ripple(c, 0, 0, d, d * .52, light, 2)
  c.restore()
}

export function rumbling(c: Pen, t: number) {
  const u = ease(3.3 * t)
  const phase = t * 5
  const jolt = Math.exp(-7 * (phase % 1))
  c.translate(0, 8 * jolt)
  const sky = ramp(c, 0, -186, 0, 114, '#4d1b2b', '#d93f14', '#ffad32', '#771b18')
  glow(c, 0, -9, 222 * u, '#da3514', '#fff196')
  disc(c, 0, -24, 161 * u, sky)
  disc(c, 0, -38, 108 * u, ramp(c, 0, -150, 0, 60, '#ff942b', '#fff0ac', '#ff740e'))
  c.save()
  c.globalAlpha *= .86
  for (let i = 0; i < 4; i++) {
    const arc = new Path2D()
    const a = i * tau / 4 + t * 4.8
    arc.arc(0, -24, (165 + i * 4) * u, a, a + 1.28)
    path(c, arc, '#b22718', 4)
    path(c, arc, '#ffd378', 1.5)
  }
  c.restore()
  for (let i = -6; i <= 6; i++) {
    const x = i * 19
    const y = -134 + 2 * i * i + Math.sin(7 * t + i) * 8
    bolt(c, x, 0, x * 1.21, y, 43 + i, 1.6)
    for (let j = 0; j < 5; j++) {
      const f = (noise(i + j * 17) + 1.9 * t) % 1
      glow(c, x + 9 * Math.sin(i + 9 * f), 17 + (y - 4) * f, 33 * Math.sin(Math.PI * f), '#f96219', '#ffe993')
    }
  }
  for (const side of [-1, 1]) wall(c, side, ease(2.35 * t), true)
  for (let i = 0; i < 36; i++) rubble(c, clamp(1.24 * t - .16 * noise(i)), 33 + i)
  for (let i = 0; i < 4; i++) {
    const side = i % 2 === 0 ? -1 : 1
    impact(c, (t - .2 * i) * 2.14, side * (12 + i * 10), 12 + 36 * i, .54 + i * .21, side)
  }
  flare(c, 0, -4, (27 + jolt * 65) * (1 - t), '#ff4813')
  sparks(c, t, 86, 197)
}
