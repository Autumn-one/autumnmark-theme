import type { Pen } from './api'
import {
  arc,
  clamp,
  crescent,
  crown,
  ease,
  flare,
  gold,
  haze,
  ivory,
  jade,
  jewel,
  night,
  out,
  path,
  ramp,
  ring,
  ruby,
  scythe,
  shards,
  shock,
  star,
  tau,
  violet
} from './jewels'
import { abyss, domain, gathering, spider, web, wings, wound } from './spirits'

export const chapters = ['scepter', 'spines', 'brood', 'halo', 'rakshasa'] as const
export const duration = {
  domain: 2510,
  abyss: 2320,
  moon: 700,
  bind: 1280,
  wings: 1810,
  gather: 1120,
  wound: 1550,
  reign: 1680,
  dissolve: 990,
  twins: 1030,
  spears: 930,
  spiral: 780,
  dart: 610,
  sight: 1280,
  oath: 1940,
  fleck: 460,
  seal: 1120,
  scepter: 1140,
  spines: 1080,
  brood: 1440,
  halo: 1290,
  rakshasa: 1670
}
export type Art = keyof typeof duration

function coronation(c: Pen, t: number) {
  const spread = out(t * 2.65)
  haze(c, 0, 0, 102, violet, 0.64)
  c.save()
  c.translate(0, 34)
  c.scale(spread, spread * 0.31)
  for (let i = 0; i < 3; i++) {
    c.translate(0, 44)
    ring(c, 76 + i * 10, (i % 2 ? 1 : -1) * t * 0.57, i === 1 ? gold : violet, 9)
  }
  c.restore()
  c.save()
  c.translate(0, -10 - 72 * (1 - spread))
  c.scale(spread, spread)
  for (let i = -4; i <= 4; i++) {
    const x = i * 15
    const light = ramp(c, 0, -87, 0, 36, gold + '00', ivory, gold + '00')
    c.fillStyle = light
    c.fillRect(x - 1, -87, 2, 123)
    star(c, x, -64 + 10 * Math.abs(i) + t * 16, 6)
  }
  crown(c, spread)
  c.restore()
  shards(c, t, 111, gold, 36)
  flare(c, 32 * (1 - ease(t)), violet)
}

function vanish(c: Pen, t: number) {
  const closing = 1 - ease(t * 1.5)
  shock(c, 1 - t, violet)
  shards(c, 1 - t, 126, violet, 44, -1.7)
  for (let i = 0; i < 8; i++) {
    c.save()
    c.rotate((i * tau) / 8 + 2.7 * t)
    c.translate(0, -80 * closing)
    c.scale(0.37, 0.37)
    scythe(c, 0, 0, 1.63 + 1.2 * t, 1, violet)
    c.restore()
  }
  ring(c, 93 * closing, -t * 1.8, violet)
  shards(c, clamp((t - 0.46) * 2), 97, ruby, 36)
  flare(c, 15 + 45 * Math.sin(t * Math.PI), violet)
}

function scepter(c: Pen, t: number) {
  c.translate(0, -80 * (1 - out(t * 3.5)))
  const metal = ramp(c, -7, 0, 6, 0, night, ivory, gold, ivory, night)
  c.fillStyle = metal
  c.fillRect(-4, -29, 8, 121)
  c.save()
  c.translate(0, 87)
  c.scale(1, 0.17)
  ring(c, 83 * out((t - 0.22) * 3), t, violet)
  c.restore()
  c.translate(0, -46)
  c.scale(0.72, 0.72)
  crown(c, out(t * 3))
  jewel(c, 0, -15, 46)
  flare(c, 30 + 18 * Math.sin(t * Math.PI), violet)
}

const thorn = new Path2D('M0 -104 L10 -45 5 -48 8 -31 0 -8 -8 -31 -5 -48 -10 -45Z')
function spikes(c: Pen, t: number, radial: boolean) {
  const n = radial ? 16 : 8
  const metal = ramp(c, -10, 0, 10, 0, night, radial ? ruby : jade, ivory, night)
  for (let i = 0; i < n; i++) {
    const p = out(t * 3.25 - i * 0.041)
    c.save()
    if (radial) c.rotate((i * tau) / n + t * 0.36)
    else {
      c.translate(0, 44)
      c.rotate((i - 3.5) * 0.31)
    }
    c.scale(0.7, p * (i % 2 ? 0.8 : 1))
    path(c, thorn, metal, ivory, 0.85)
    jewel(c, 0, -40, 10, radial ? ruby : jade)
    star(c, 0, -104, 7)
    c.restore()
  }
  flare(c, 32, radial ? ruby : jade)
}

function iris(c: Pen, t: number) {
  const open = out(t * 3)
  ring(c, 70 * open, t, gold, 9)
  c.save()
  c.scale(open, open * (1 - 0.88 * ease((t - 0.71) * 3.6)))
  path(
    c,
    new Path2D('M-94 0 Q0 -80 94 0 Q0 80 -94 0Z'),
    ramp(c, 0, -40, 0, 40, night, '#9156c4', night),
    gold,
    2
  )
  haze(c, 0, 0, 43, ruby)
  arc(c, 31, ivory, 1.3)
  jewel(c, 0, 0, 29, ruby)
  star(c, -10, -12, 11)
  c.restore()
}

function imperialSeal(c: Pen, t: number) {
  const size = 1.48 - 0.62 * out(t * 4)
  c.scale(size, size)
  c.rotate(-0.15)
  const stamp = new Path2D('M0 -94L79 -46 79 46 0 94 -79 46 -79 -46Z')
  path(c, stamp, '#fff5faeb', violet, 4)
  c.scale(0.91, 0.91)
  path(c, stamp, 'transparent', gold, 1.8)
  crown(c, out(t * 3.5))
  shards(c, t, 119, gold, 23)
}

// All techniques use a radius of 100 units. The same timeline drives the live effect and the replay.
export function paint(c: Pen, art: Art, elapsed: number, radius: number, angle = 0) {
  const t = clamp(elapsed / duration[art])
  c.save()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.rotate(angle)
  c.scale(radius / 100, radius / 100)
  c.globalAlpha *= clamp(t * 15) * (art === 'gather' ? 1 : 1 - ease((t - 0.7) / 0.3))
  switch (art) {
    case 'domain':
      domain(c, t)
      break
    case 'abyss':
      abyss(c, t)
      break
    case 'wings':
      wings(c, t)
      break
    case 'gather':
      gathering(c, t, elapsed / 1000)
      break
    case 'wound':
      wound(c, t)
      break
    case 'moon':
      crescent(c, t, -0.46)
      shards(c, t, 91, jade, 19)
      flare(c, 23, jade)
      break
    case 'bind':
      haze(c, 0, 0, 95, violet, 0.64)
      web(c, t, 94 - 50 * ease((t - 0.39) * 2))
      shards(c, 1 - t, 107, violet, 25)
      flare(c, 23, violet)
      break
    case 'reign':
      coronation(c, t)
      break
    case 'dissolve':
      vanish(c, t)
      break
    case 'twins':
      for (const side of [-1, 1]) {
        c.save()
        c.translate(46 * side * out(t * 3), 0)
        c.scale(0.42, 0.42)
        spider(c, out(t * 2), t, side === 1 ? violet : jade)
        c.restore()
      }
      break
    case 'spears':
      spikes(c, t, false)
      break
    case 'spines':
      spikes(c, t, true)
      break
    case 'spiral':
      c.scale(1, 0.34)
      for (let i = 0; i < 3; i++) {
        c.translate(0, 68 * t - 55)
        ring(c, 63 + i * 8, t * 1.85 + i * 0.5, i === 1 ? gold : violet)
      }
      break
    case 'dart':
      c.translate(141 * t - 69, 0)
      c.rotate(Math.PI / 2)
      c.scale(0.58, 0.9)
      path(c, thorn, ramp(c, -10, 0, 10, 0, night, violet, ivory, ruby), gold, 1)
      flare(c, 19, ruby)
      break
    case 'sight':
      iris(c, t)
      break
    case 'oath':
      web(c, t, 87)
      ring(c, 91 * out(t * 3), t, violet, 9)
      for (let i = 0; i < 2; i++) {
        c.save()
        c.rotate(Math.PI * i + t * 1.8)
        c.translate(0, -66)
        c.scale(0.38, 0.38)
        spider(c, out(t * 3), t, i ? jade : violet)
        c.restore()
      }
      crown(c, out(t * 3))
      break
    case 'fleck':
      star(c, 0, -34 * t, 58 * (1 - t), violet, t)
      shards(c, t, 95, gold, 9)
      break
    case 'seal':
      imperialSeal(c, t)
      break
    case 'scepter':
      scepter(c, t)
      break
    case 'brood':
      web(c, t, 72, jade, 6)
      for (let i = 0; i < 6; i++) {
        c.save()
        c.rotate((tau * i) / 6)
        c.translate(0, 73 * out(t * 1.4))
        c.scale(0.21, 0.21)
        spider(c, out(t * 3), t * 1.7, jade)
        c.restore()
      }
      ring(c, 38, t * 2, jade)
      break
    case 'halo':
      shock(c, t, ruby)
      shards(c, t, 104, ruby, 32)
      for (let i = 0; i < 9; i++) {
        c.save()
        c.rotate(t * 1.4 + (i * tau) / 9)
        c.translate(60 * out(t * 3), 0)
        ring(c, 29, t * 3, ruby, 6)
        c.restore()
      }
      flare(c, 32, ruby)
      break
    case 'rakshasa':
      haze(c, 0, 0, 108, violet, 0.62)
      ring(c, 92 * out(t * 3), -t, ruby, 8)
      for (let i = 0; i < 8; i++) {
        c.save()
        c.rotate((i * tau) / 8 + out(t) * 3)
        scythe(c, 0, -52 * out(t * 3), 0.73, 0.41, violet)
        c.restore()
      }
      scythe(c, -13, 5, ease(t * 1.75) * 2 - 0.95, 1, violet)
      shards(c, t, 102, ruby, 30)
      break
  }
  c.restore()
}
