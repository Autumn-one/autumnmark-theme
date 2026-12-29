import { clamp, ease, noise, tau, type Pen, type Rect } from './api'
import { blossom, current, foam, glow, gold, ink, jade, line, oval, pearl, petal, pink, rays, ribbon, ripples, rose, scatter, shape, star, wash, wine } from './ink'
import { cup, gourd, jar, moon, sword } from './relics'
import { dragon, goldenDream, swordSong } from './swordSong'
import { chargeTime, type Action, type Cast } from './techniques'
import { drawTrail } from './trail'

export function underline(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, w, h] of rows) {
    if (w <= 2 || h <= 0 || h > 125) continue
    const end = x + ease(t * 2.2) * w
    line(c, x, y + h, end, y + h, wash(c, x, y, end, y, jade, gold, rose), 1.6)
    blossom(c, end, y + h, 6.7, 3 * t)
  }
}

function charge(c: Pen, seconds: number) {
  const power = clamp(seconds * 1000 / chargeTime)
  const a = seconds * 4.3
  glow(c, 0, 0, 59 + 45 * power, power === 1 ? gold : foam)
  ribbon(c, -Math.PI / 2, tau * power, 74, 6, wine)
  ribbon(c, -Math.PI / 2, tau * power, 74, 3.9, gold)
  current(c, -a, -4.4, 81, 3.8, true)
  current(c, a * 1.31, 3.7, 60, 4)
  for (let i = 0; i < 32; i++) {
    const f = (noise(i) + seconds * .87) % 1
    const r = 119 - f * 104
    const theta = 2.4 * i + f * 3.4
    const x = r * Math.cos(theta)
    const y = r * Math.sin(theta)
    if (i % 3) oval(c, x, y, 1 + f, 1.5 + f, gold, wine, .55)
    else petal(c, x, y, 5.6 - 3 * f, -theta)
  }
  gourd(c, 0, 0, 72 + 21 * power, -.3 + .06 * Math.sin(a), power)
  for (let i = 0; i < 6; i++) {
    const theta = i * tau / 6
    c.save()
    c.rotate(theta)
    if (power * 6 >= i + 1) sword(c, 0, -67, 38)
    else star(c, 0, -74, 4.4, pearl)
    c.restore()
  }
  if (power === 1) star(c, -10, -37, 12 + 5 * Math.cos(2 * a), pearl)
}

function heaven(c: Pen, t: number, power: number) {
  const a = t * tau
  const lift = ease(t * 4)
  const launch = clamp((t - .51) * 2.3) ** 2
  glow(c, 0, 0, 123 * lift, '#36bcd1')
  glow(c, 0, -25, (1 - launch) * 65, pink)
  rays(c, t, a * .24)
  const count = 4 + Math.round(8 * power)
  for (let i = 0; i < count; i++) {
    c.save()
    c.rotate(i * tau / count + a * .27)
    const r = (31 + 54 * lift) * (1 - launch)
    const length = lift * (36 + power * 34)
    line(c, 0, 0, 0, -r - length * .62, gold, 1.3)
    sword(c, 0, -r, length, .3 * (1 - lift))
    c.restore()
  }
  current(c, a, 5.85, 92 * lift, 6.4, true)
  current(c, -a, -4.6, 51 * lift, 7.2)
  shape(c, 'M-4 76L-24 -104L0 -140L24 -104L5 76Z', wash(c, 0, -140, 0, 83, '#fffefa00', '#fff7cddd', '#82faff46'))
  sword(c, 0, 105 - 66 * lift - 103 * launch, 179 * lift)
  star(c, 0, 36 - 112 * launch, 21 * lift, pearl)
  scatter(c, t, 79, 132, gold, true)
}

function peachBough(c: Pen, t: number) {
  c.save()
  const growth = ease(t * 2.5)
  c.scale(growth, growth)
  shape(c, 'M-91 56Q-52 54 -23 9L1 -16L37 -35L84 -44L44 -32L61 -26L41 -29L3 -9L-13 9Q-42 63 -91 56', ink)
  shape(c, 'M-36 34L-9 21L36 12L51 20L37 15L8 22L22 34L0 23L-35 41M-32 22L-24 -18L-43 -46L-19 -21L-18 -51L-14 -25L-26 18Z', '#714740')
  for (let i = 0; i < 23; i++) {
    const x = i < 6 ? -20 + noise(i) * 25 - 18 : -64 + noise(i) * 146
    const y = i < 6 ? -49 + 11 * i : -39 * Math.sin(x / 43) + noise(i + 8) * 15 - 7
    blossom(c, x, y, (5 + noise(i + 7) * 8) * ease((t - i * .012) * 3), i + t)
  }
  c.restore()
}

function sail(c: Pen, t: number) {
  const x = ease(t) * 128 - 79
  ripples(c, x - 15, 24, 86, t)
  c.save()
  c.translate(x, 11 + 3 * Math.sin(t * 11))
  c.scale(1 - .54 * t, 1 - .54 * t)
  shape(c, 'M-67 -2L-22 6L24 6L65 -8L44 13L-39 16Z', wash(c, 0, -2, 0, 16, gold, '#99522c', ink), ink, 1.6)
  line(c, -6, 5, -6, -76, ink, 3)
  shape(c, 'M-4 -72Q31 -52 38 -10Q13 -21 -3 -13Q9 -36 -4 -72Z', wash(c, 0, -67, 0, -12, pearl, '#fee0a2', gold), wine)
  shape(c, 'M-7 -75Q-21 -88 -42 -67Q-21 -79 -7 -66Z', rose)
  c.restore()
  scatter(c, t, 24, 94, jade, true)
}

function toast(c: Pen, t: number, count: number) {
  const touch = ease(t * 3.9) - .49 * ease((t - .26) * 3)
  for (let i = 0; i < count; i++) {
    c.save()
    c.rotate(tau * i / count + Math.PI / 2 + (count > 2 ? t * 1.7 : 0))
    cup(c, 0, 93 - 66 * touch, 50, -.24 + .45 * touch)
    c.restore()
  }
  star(c, 0, 0, 21 * Math.sin(clamp((t - .1) * 1.65) * Math.PI), gold)
  scatter(c, t, 42, 91, gold, true)
}

function hoofprints(c: Pen, t: number) {
  for (let i = 0; i < 5; i++) {
    const u = clamp((t - i * .109) * 2)
    if (!u || u === 1) continue
    c.save()
    c.globalAlpha *= Math.sin(u * Math.PI)
    c.translate(i * 40 - 80, 26 - i * 13 + (i % 2 ? 20 : -22))
    c.rotate(1.1)
    shape(c, 'M-16 13C-35 -31 35 -31 16 13L8 11C24 -19 -24 -19 -8 11Z', gold, wine, 1.9)
    for (const side of [-1, 1]) {
      for (let n = 0; n < 3; n++) oval(c, (14 + n) * side, n * 6 - 6, 1.3, 1.3, ink)
    }
    c.restore()
  }
  scatter(c, t, 37, 110, gold, true)
}

export function draw(c: Pen, kind: Action, t: number, cast: Cast) {
  const a = tau * t
  const start = cast.angle ?? -.6
  const rise = ease(t * 3.7)
  switch (kind) {
    case 'clockwise':
      swordSong(c, t, start)
      break
    case 'counterclockwise':
      goldenDream(c, t, start)
      break
    case 'click':
      ripples(c, 0, 27, 81, t)
      cup(c, 0, 24 - 34 * rise, 79 * rise, -.28 * Math.sin(a))
      scatter(c, t, 29, 96, gold, true)
      break
    case 'context':
      glow(c, 0, 0, 82 * rise, foam)
      c.rotate(-.47)
      for (let i = 0; i < 3; i++) {
        current(c, -3 + t * 3.4 - i * .38, 3.75, (58 + 18 * i) * rise, 18 - i * 6, false, .8)
      }
      sword(c, 30 - 54 * rise, 37, 125 * rise, 1.1 - t * 1.6)
      scatter(c, t, 41, 114, jade)
      break
    case 'charge':
      charge(c, t)
      break
    case 'release':
      heaven(c, t, cast.power ?? 1)
      break
    case 'middle':
      glow(c, 0, 0, 110 * rise, '#14a6be')
      rays(c, t, -.6, true)
      for (const side of [-1, 1]) {
        const angle = side * (2.6 - 1.86 * rise + .36 * clamp((t - .58) * 3))
        current(c, side * (a - 2.4), side * 4, 89 * rise, 11, side > 0)
        sword(c, -side * 39, 40, 172 * rise, angle, side > 0)
      }
      star(c, 0, 0, 17 * Math.sin(t * Math.PI), pearl)
      scatter(c, t, 60, 123)
      break
    case 'move':
      drawTrail(c, Array.from({ length: 45 }, (_, index) => {
        const u = t * 1.1 - .4 + index / 104
        return { x: 117 * Math.sin(u * 4.1 - 2), y: 37 * Math.sin(11 * u), time: u * 980, index }
      }), t * 1078 + 22, 477)
      break
    case 'arrival':
      glow(c, 0, -20, 98 * rise, gold)
      ripples(c, 0, 68, 96, t, true)
      jar(c, 0, 55 - 29 * rise, 1.37, ease((t - .12) * 4))
      scatter(c, t, 53, 113, gold, true)
      break
    case 'departure':
      sail(c, t)
      break
    case 'double':
    case 'combo':
      toast(c, t, kind === 'double' ? 2 : 3)
      break
    case 'cascade':
      for (let i = 0; i < 5; i++) {
        const turn = a * .42 + i * tau / 5
        blossom(c, 63 * Math.cos(turn) * rise, 63 * Math.sin(turn) * rise, 27 * rise, -turn)
      }
      blossom(c, 0, 0, 37 * rise, a)
      scatter(c, t, 67, 115, rose, true)
      break
    case 'flick':
    case 'stroke': {
      c.rotate(cast.angle ?? -.36)
      const fast = kind === 'flick'
      const reach = (fast ? ease(t * 2) : ease(t * 1.39)) * 200 - 100
      line(c, -100, 0, reach, 0, fast ? rose : jade, 5)
      line(c, -100, 0, reach, 0, pearl, 2)
      if (fast) sword(c, reach - 48, 0, 75, Math.PI / 2)
      else {
        for (let i = 0; i < 10; i++) petal(c, reach - 19 * i, 16 * Math.sin(i + a), 6, a + i)
        star(c, reach, 0, 12, gold)
      }
      break
    }
    case 'wheel':
      c.rotate(cast.angle ?? 0)
      current(c, a, 4.5, 73 * rise, 16)
      current(c, a + 2.9, 4.6, 46 * rise, 9, true)
      for (let i = 0; i < 3; i++) petal(c, 24 * Math.sin(i * 3 + a), 132 * t - 92 + i * 16, 9, a + i)
      break
    case 'dwell':
      glow(c, 0, 49, 41, gold)
      for (let i = 0; i < 3; i++) {
        const u = (t * 2 + i / 3) % 1
        ribbon(c, -a, 3.4, 59 + u * 19, 4, wine, .9)
      }
      gourd(c, 0, 0, 92 * rise, .23 * Math.sin(a))
      break
    case 'selection':
      underline(c, [[-95, -42, 190, 28], [-95, 4, 143, 28]], t)
      break
    case 'all':
      moon(c, 0, -15, 64 * rise)
      current(c, a, 5.6, 83 * rise, 4.2)
      peachBough(c, t)
      scatter(c, t, 38, 101, pearl)
      break
    case 'input':
      petal(c, 11 * Math.sin(a), -66 * t, 22 * rise, -3 * t)
      star(c, -18, -13, 13 * Math.sin(t * Math.PI))
      break
    case 'task':
      current(c, -1.6, tau * rise, 64, 6, true)
      line(c, -42, -3, -12, 32, jade, 9)
      line(c, -12, 32, -12 + 76 * rise, 32 - 94 * rise, jade, 9)
      star(c, 54, -52, 14, gold)
      scatter(c, t, 31, 101)
      break
    case 'save':
      jar(c, 0, 0, 1.63, (1 - rise) * 1.21)
      current(c, a, 5.7, 80 - 31 * rise, 7, true, .32)
      scatter(c, t, 28, 96)
      break
    case 'milestone':
      toast(c, t, 8)
      gourd(c, 0, 0, 80 * rise, t - .6)
      scatter(c, t, 109, 124, gold)
      break
    case 'focus':
      ripples(c, 0, 16, 103, t * .68)
      moon(c, 0, 8 - 52 * rise, 33 * rise)
      petal(c, -8 + 61 * Math.sin(a), -61 + 83 * t, 8, a)
      break
    case 'steed':
      hoofprints(c, t)
      break
    case 'market':
      jar(c, -31, 7, 1.15, .08)
      cup(c, 34, 36 - 16 * rise, 58, -.18)
      ripples(c, 0, 47, 97, t)
      scatter(c, t, 35, 94)
      break
    case 'garden':
      peachBough(c, t)
      scatter(c, t, 55, 104, rose, true)
      break
    case 'blade':
      glow(c, 0, 0, 101 * rise, pink)
      sword(c, 65 - 83 * rise, 0, 153, Math.PI / 2)
      ribbon(c, a, 4.8, 75 * rise, 8, rose, .47)
      star(c, 88 - 138 * t, -4, 15, pearl)
      scatter(c, t, 61, 109, pink, true)
      break
    case 'dragon':
      dragon(c, t, -2.5, 75)
      blossom(c, 0, 0, 32 * rise, a * .31)
      scatter(c, t, 52, 92, foam, true)
      break
    case 'dream':
      moon(c, 10, -29, 56 * rise)
      gourd(c, -18, 10, 93 * rise, .52 * Math.sin(a))
      for (let i = 0; i < 15; i++) star(c, 91 * Math.cos(i * 2.4 - a), 79 * Math.sin(i * 2.4 - a), 5 + 3 * Math.cos(i + a), gold)
      break
  }
}
