import type { Pen } from './api'
import {
  arc, blossom, blush, clamp, fill, flare, glint, gold, gradient, halo, ink, jewel,
  line, noise, out, path, ramp, sea, shaft, shard, silk, tau, wave, white, wine
} from './art'

export function sparks(c: Pen, t: number, r: number, n: number, color = gold) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + t * .28
    const f = clamp((t - .25 * noise(i)) * 1.34)
    const d = (r * .36 + r * .7 * noise(i + 2)) * out(f)
    const size = Math.sin(f * Math.PI) * (2 + 11 * noise(i + 5))
    glint(c, Math.cos(a) * d, Math.sin(a) * d, size, i % 3 ? color : blush, a + f)
  }
}

const hood = new Path2D('M-10 -12 Q-25 0 -10 16 Q-6 31 10 32 L20 24 Q22 10 9 1 L10 -11 Z')
const tongue = new Path2D('M3 28 Q7 43 -2 54 L8 46 14 53 Q8 44 11 28')

export function serpent(c: Pen, r: number, start: number, length: number, jade = false) {
  c.save()
  c.rotate(start)
  const band = arc(r, -length, length)
  const edge = jade ? '#0c505e' : '#a14113'
  const hot = jade ? '#42e1c5' : '#ffab25'
  line(c, band, edge, 15)
  line(c, band, gradient(c, -r, 0, r, 0, hot, white, hot, white, hot), 12)
  line(c, arc(r - 4, -length, length), white, 1.2)
  for (let a = .14; a < length; a += 12 / r) {
    c.save()
    c.rotate(-a)
    line(c, path(r - 5, 0, r, 3, r + 6, 0), edge, 1.3)
    c.restore()
  }
  c.translate(r, 0)
  fill(c, tongue, wine)
  fill(c, hood, gradient(c, -15, 2, 17, 0, hot, white, hot, edge))
  line(c, hood, edge, 1.8)
  fill(c, path(-9, 7, 1, 13, -4, 16), ink)
  glint(c, -5, 10, 2.4, white)
  line(c, path(-5, 23, 2, 25, 17, 22), wine, 1.5)
  c.restore()
}

export function rubble(c: Pen, t: number, r: number, n: number) {
  if (t <= 0 || t >= 1) return
  c.save()
  c.globalAlpha *= 1 - t ** 3
  for (let i = 0; i < n; i++) {
    const a = i * 2.4
    const speed = r * (.25 + .83 * noise(i))
    const dist = .12 * r + speed * out(t)
    shard(c, dist * Math.cos(a), dist * Math.sin(a) + r * (t * t * .94 - .35 * t),
      (.034 + noise(i + 31) ** 3 * .102) * r * (1 - t * .64), a + t * 10)
  }
  c.restore()
}

export function petrify(c: Pen, t: number, angle: number) {
  const rise = out(ramp(t, 0, .25))
  const stone = ramp(t, .31, .68)
  const burst = ramp(t, .72, 1)
  const spin = angle + tau * out(t)
  halo(c, 0, 0, 235 * rise, stone > .6 ? sea : blush, .66 - .44 * burst)
  for (let i = 0; i < 4; i++) {
    const u = ramp(t, i * .069, .64 + i * .069)
    if (u === 0 || u === 1) continue
    c.save()
    c.globalAlpha *= Math.sin(Math.PI * u)
    wave(c, 24 + 202 * out(u), i === 1 ? gold : blush, 8 - 6 * u)
    c.restore()
  }
  const ring = 132 * rise + 36 * burst
  if (ring > 12) {
    flare(c, arc(ring, angle, tau * rise), stone > .84 ? sea : blush, 2.5)
    for (let i = 0; i < 9; i++) {
      c.save()
      c.rotate(spin + i * tau / 9)
      const frozen = ramp(t, .31 + i * .037, .41 + i * .037)
      const ray = ring + 34 * frozen
      fill(c, path(ring, -9, ray + 23, 0, ring, 9),
        gradient(c, ring, 0, ray + 23, 0, frozen > .72 ? '#557389' : blush, white, gold))
      line(c, arc(ring + 14, .11, .48), frozen > .72 ? sea : gold, 2)
      c.translate(ring, 0)
      c.rotate(Math.PI / 2)
      jewel(c, 13 * rise, frozen)
      c.restore()
    }
    sparks(c, t, 234, 48)
  }
  jewel(c, (85 + 5 * Math.sin(10 * t)) * rise * (1 - burst ** 2), stone)
  if (t < .65) glint(c, -43 * rise, -44 * rise, rise * 22, white, t)
  if (burst > 0) {
    halo(c, 0, 0, 114, white, Math.sin(Math.PI * burst))
    rubble(c, burst, 179, 40)
  }
}

export function freeHeart(c: Pen, t: number, angle: number) {
  const open = out(ramp(t, 0, .21))
  const free = ramp(t, .34, .56)
  const bloom = out(ramp(t, .38, .78))
  const swirl = angle - tau * (1.32 * t - .29 * t * t)
  const r = 99 * open + 60 * bloom
  halo(c, 0, 0, 233 * open, sea, .5)
  if (r > 15) {
    c.save()
    c.scale(1.19, .81)
    c.rotate(-.22)
    for (const i of [0, 1]) {
      serpent(c, r, swirl + i * Math.PI, open * 2.57, i === 0)
      flare(c, arc(r + 14, swirl + i * Math.PI - 2.3, 2.05), i ? gold : sea, 2)
    }
    c.restore()
  }
  if (bloom > 0) {
    for (let i = 0; i < 18; i++) {
      const a = i * tau / 18 + swirl * 1.28
      const radius = (124 + 88 * noise(i)) * bloom
      const x = Math.cos(a) * radius
      const y = Math.sin(a) * radius
      const color = i % 3 === 0 ? blush : gold
      c.save()
      c.globalAlpha *= .8
      line(c, arc(radius, a, .25 + noise(i) * .5), color + '8a', 1.2)
      silk(c, x, y, (12 + 18 * noise(i + 73)) * bloom, a - .34, color)
      glint(c, x, y, 6 * bloom, white, a)
      c.restore()
    }
    for (let i = 0; i < 12; i++) {
      c.save()
      c.rotate(-t * 1.87 + i * tau / 12)
      const length = (i % 2 ? 102 : 139) * bloom
      silk(c, 0, 4, length, 0, i % 2 ? '#ffd68c' : '#f9678e')
      line(c, path(0, -4, 0, -length), white, 2)
      if (i % 2 === 0) blossom(c, 0, -length, 17 * bloom, t, true)
      c.restore()
    }
    rubble(c, ramp(t, .39, .88), 176, 25)
    sparks(c, ramp(t, .35, 1), 239, 57, sea)
  }
  const pulse = Math.sin(free * Math.PI)
  halo(c, 0, 0, 166, gold, pulse)
  jewel(c, open * (65 + 12 * pulse + 5 * Math.sin(t * 24)), 1 - free, t > .21)
  glint(c, -31, -36, 22 * bloom, white, -.4)
  const kiss = ramp(t, .07, .37)
  if (kiss > 0 && kiss < 1) shaft(c, (kiss - 1) * 185, (1 - kiss) * 82, -.42, 96, 16)
}

export function bow(c: Pen, power: number, time: number) {
  const nock = -27 - power * 77
  const rim = 107 + power * 12
  const x = -5 + power * 13
  const string = path(x, -rim, nock, 0, x, rim)
  flare(c, string, blush, 2.9)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(1, side)
    const limb = path(44, 0)
    limb.bezierCurveTo(129, -85, x + 12, -134, x, -rim)
    flare(c, limb, wine, 11)
    line(c, limb, '#ffaf4f', 5)
    line(c, limb, '#fff9ce', 2)
    blossom(c, x, -rim, 16, -time)
    glint(c, 72, -61, 16 + 4 * Math.sin(time * 6), white)
    c.restore()
  }
  halo(c, nock, 0, 70 + power * 35, blush, .76)
  shaft(c, nock + 186, 0, 0, 186, 15 + 5 * power)
  glint(c, nock, 0, 24, gold, time)
  for (let i = 0; i < 9; i++) {
    const a = i * tau / 9 + time * .74
    const r = 139 + Math.sin(time * 3 + i) * 4
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    if ((i + 1) / 9 <= power) {
      c.save()
      c.translate(x, y)
      jewel(c, 8)
      c.restore()
    } else glint(c, x, y, 6, gold)
  }
  flare(c, arc(153, -Math.PI / 2, power * tau), power === 1 ? blush : gold, 2.6)
}

export function volley(c: Pen, t: number, power: number) {
  const count = 3 + Math.round(11 * power)
  if (t < .43) {
    c.save()
    c.globalAlpha *= 1 - ramp(t, .09, .43)
    bow(c, power * (1 - out(ramp(t, 0, .28))), .3 + t)
    c.restore()
  }
  sparks(c, t, 129, 29)
  for (let i = 0; i < 3; i++) {
    const f = ramp(t, i * .075, .54 + i * .08)
    if (f <= 0 || f >= 1) continue
    c.save()
    c.translate(f * 145, 0)
    c.scale(.25, 1)
    c.globalAlpha *= (1 - f) * .95
    wave(c, 32 + f * 124, i === 1 ? gold : blush, 4)
    c.restore()
  }
  for (let i = -count; i <= count; i++) {
    const f = ramp(t, .18 * noise(i), .78 + noise(i) * .22)
    if (f === 0 || f === 1) continue
    const a = i / count * (.39 + power * .31)
    const dist = 410 * (.68 + .54 * noise(i + 10)) * (f * (2 - f))
    const y = Math.sin(a) * dist
    c.save()
    c.globalAlpha *= 1 - ramp(f, .66, 1)
    shaft(c, Math.cos(a) * dist, y, a, dist * .7, i ? 5 + 7 * noise(i) : 19)
    c.restore()
  }
}

const sweep = new Path2D('M-214 62 Q-10 -111 218 -52 Q49 -60 -30 -15 Q-8 -33 27 -42 Q-88 -12 -214 62')
export function kick(c: Pen, t: number) {
  const strike = out(ramp(t, 0, .4))
  c.save()
  c.rotate(-.38 + .32 * strike)
  c.scale(.18 + .85 * strike, .64 + .55 * Math.sin(t * Math.PI))
  c.translate((strike - 1) * 92, 0)
  const blade = gradient(c, -196, 0, 205, 0, '#e6196c00', '#921038', '#fa3b80', '#ffa744', '#ff568800')
  fill(c, sweep, blade)
  line(c, sweep, '#d60c504d', 4)
  c.translate(2, 12)
  c.scale(.92, .9)
  fill(c, sweep, white)
  c.translate(18, 16)
  c.scale(.85, .9)
  fill(c, sweep, blade)
  c.restore()
  rubble(c, ramp(t, .1, 1), 186, 40)
  if (t < .28) jewel(c, 54 * (1 - ramp(t, .1, .28)), 1)
  const flash = Math.sin(Math.PI * ramp(t, .07, .74))
  glint(c, 0, 0, 93 * flash, blush, .64)
  sparks(c, t, 186, 28)
}

function lightning(c: Pen, len: number, width: number, seed: number) {
  const bolt = path(0, -width)
  const core = path(0, 0)
  const lower: number[] = []
  for (let j = 1; j < 7; j++) {
    const x = j * len / 7
    const y = (noise(seed + j) - .5) * len * .27
    const bend = (j % 2 ? 1 : -1) * (.04 + noise(seed + 20 + j) * .06) * len
    const edge = width * (1 - j / 7)
    bolt.lineTo(x, y - edge)
    bolt.lineTo(x - 6, y + bend - edge)
    core.lineTo(x, y)
    core.lineTo(x - 6, y + bend)
    lower.push(x, y + edge, x - 6, y + bend + edge)
    if (j === 3 || j === 5) {
      const spark = path(x, y, x + 18, y - bend * 1.42, x + 14, y - bend * 1.73,
        x + len * .21, y - bend * 3.4, x + 23, y - bend * 1.62, x + 25, y - bend * 1.35)
      fill(c, spark, '#240b24')
      line(c, spark, '#e30b46', 1)
    }
  }
  bolt.lineTo(len, 0)
  core.lineTo(len, 0)
  for (let i = lower.length - 2; i >= 0; i -= 2) bolt.lineTo(lower[i], lower[i + 1])
  bolt.lineTo(0, width)
  bolt.closePath()
  line(c, bolt, '#fc104837', 10)
  line(c, bolt, '#ed003a', 3.6)
  fill(c, bolt, '#1f0a22')
  line(c, core, gradient(c, 0, 0, len, 0, white, '#ff5977aa', '#87032c00'), 1.6)
}

export function haki(c: Pen, t: number) {
  const strength = out(ramp(t, 0, .37))
  const pulse = Math.sin(Math.PI * t)
  const r = 214 * strength
  halo(c, 0, 0, r, wine, .69)
  for (let i = 0; i < 3; i++) {
    const v = ramp(t, .15 * i, .69 + .15 * i)
    if (v > 0 && v < 1) flare(c, arc(20 + out(v) * 177, i * 3, 5.71, .86), i === 1 ? ink : wine, (1 - v) * 8)
  }
  if (strength === 0) return
  for (let i = 0; i < 54; i++) {
    c.save()
    c.rotate(i * 2.4)
    const tip = r * (.55 + .52 * noise(i))
    fill(c, path(17, 0, tip, -3, tip * .41, 2), i % 2 ? '#9b04245e' : '#ffcc6866')
    c.restore()
  }
  for (let i = 0; i < 11; i++) {
    c.save()
    c.rotate(i * tau / 11 + .3 * noise(i) - .21 * t)
    lightning(c, r * (.68 + .4 * noise(i)), (5 + noise(i + 4) * 9) * pulse, i * 16 + Math.floor(t * 9))
    c.restore()
  }
  halo(c, 0, 0, 77, blush, .85)
  glint(c, 0, 0, 86 * strength, wine, t)
  jewel(c, 37 * strength)
  sparks(c, t, 227, 39)
}
