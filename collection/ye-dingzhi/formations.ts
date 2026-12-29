import { clamp, ease, noise, tau, type Pen } from './api'
import { blue, burst, flame, flares, gale, gleam, gold, ice, ink, line, mist, ramp, red, ring, slash, stamp, sweep, sword, violet, white } from './ink'
import { chargeMs } from './techniques'

const tongue = new Path2D('M0 0 C-12 -8 -11 -14 -8 -23 Q-8 -19 -4 -18 Q-2 -23 -7 -31 Q2 -26 2 -39 C14 -24 -3 -22 6 -12 L10 -22 Q14 -9 0 0Z')
const link = new Path2D('M-5 -2 H5 Q10 0 5 2 H-5 Q-10 0 -5 -2Z')

export function corona(c: Pen, t: number, r: number, count: number) {
  for (let i = 0; i < count; i++) {
    c.save()
    c.rotate(i * tau / count)
    c.translate(0, -r)
    c.scale(r / 42, r / 45 * (.65 + .29 * Math.sin(17 * t + 5 * i) + .23 * noise(i)))
    stamp(c, tongue, '#d62021db', '#ee562e', .8)
    c.scale(.64, .73)
    stamp(c, tongue, flame)
    c.scale(.58, .69)
    stamp(c, tongue, '#ffec83')
    c.restore()
  }
}

export function demonArray(c: Pen, t: number, start: number) {
  const summon = ease(t / .32)
  const split = ease(ramp(t, .56, .88))
  const radius = 79 * summon + 34 * split
  mist(c, 0, 0, radius * 1.39, '#9d1443', '#200d36')
  flares(c, t, 135 * summon, true)
  ring(c, 0, 0, radius + 3, '#9c2242', 2)
  ring(c, 0, 0, radius - 3 * summon, gold, .68)
  gale(c, t * 8 + start, radius + 15, red)
  gale(c, t * 6 + start, radius - 20 * summon, ink)
  c.save()
  c.rotate(start + t * 2.1 + .83 * summon)
  for (let i = 0; i < 12; i++) {
    c.save()
    c.rotate(tau * i / 12)
    const u = ease((t - i * .016) / .22)
    const y = 37 * u + 70 * split
    const s = (.44 + (i % 2) * .2) * u
    line(c, 0, -radius + 4, 0, -radius - 5, white, 1)
    for (let j = 1; j < 5; j++) {
      c.rotate(tau / 60)
      line(c, 0, -radius, 0, -radius + 2.5, gold, .75)
    }
    c.rotate(-tau / 15)
    sword(c, 0, -y, .86 * (1 - u) + .4 * (1 - split), s, i % 2 === 1)
    gleam(c, 0, -radius - 3, 5 * u * (1.2 + .6 * Math.sin(i + t * 23)), gold)
    c.restore()
  }
  c.restore()
  const plunge = ease(ramp(t, .13, .43))
  const impact = ramp(t, .43, .9)
  c.save()
  c.scale(plunge, plunge)
  c.rotate(-.35 + .35 * plunge + 1.05 * split)
  corona(c, t, 21 * summon, 12)
  mist(c, 0, 0, 33, flame, white)
  const hilt = -42 + (plunge - 1) * 79
  sword(c, 0, hilt, Math.PI, 1.32, true)
  const shine = hilt + 94 * ramp(t, .26, .6)
  mist(c, -2, shine, 16, flame, white)
  gleam(c, -2, shine, 15, white)
  gleam(c, 17, hilt + 7, 9, gold)
  c.restore()
  burst(c, t, 66, 132)
  burst(c, impact, 84, 142, flame)
  slash(c, ramp(t, .52, .93), -.49, 1.16, ink)
  slash(c, ramp(t, .61, 1), .2, 1.03)
}

export function voidArt(c: Pen, t: number, start: number) {
  const collapse = ease(ramp(t, .58, .91))
  const spread = ease(t / .26) * (1 - .92 * collapse)
  const pull = 11 * t + 3.2 * collapse
  const radius = 90 * spread
  mist(c, 0, 0, radius * 1.43, '#4e48ae', '#150f3c')
  c.save()
  c.rotate(-.29)
  c.scale(1.1, .79)
  flares(c, t, 134 * spread, false)
  for (let i = 0; i < 9; i++) {
    const a = start - pull * .37 - i * tau / 9
    const r = radius * (1.12 + .18 * Math.cos(t * 10 + i))
    const color = [ice, '#39227d', '#168aab'][i % 3]
    const arc = -3.75 - .35 * Math.sin(t * 9)
    sweep(c, r, a, arc, 16 * spread, color, r * .91)
    sweep(c, r, a, arc, 2.3 * spread, white, r * .91)
    sweep(c, r * 1.07, a, arc, 1.7 * spread, violet, r * .93)
    const u = (i / 9 + t * 1.62) % 1
    const d = r * (1 - .86 * u)
    const x = d * Math.cos(a + u * arc)
    const y = d * Math.sin(a + u * arc)
    mist(c, x, y, spread * 12, blue, ice)
    gleam(c, x, y, spread * 8, ice, a)
  }
  c.restore()
  burst(c, t * 1.22 % 1, 75, radius * 1.52, violet, true)
  const core = (20 + 13 * t + 1.8 * Math.sin(t * 29)) * spread
  mist(c, 0, 0, core * 2.1, '#292176', '#110822')
  c.beginPath()
  c.arc(0, 0, core, 0, tau)
  const sink = c.createRadialGradient(0, 0, 0, 0, 0, core + .1)
  sink.addColorStop(0, '#060417')
  sink.addColorStop(.72, '#100824')
  sink.addColorStop(.92, '#422277')
  sink.addColorStop(1, '#90d5ff')
  c.fillStyle = sink
  c.fill()
  ring(c, 0, 0, core, ice, 1.8)
  gale(c, -pull, core * 1.5, ice, -1)
  for (let i = 0; i < 3; i++) {
    const ang = -pull * .81 + i * tau / 3
    mist(c, Math.cos(ang) * core, Math.sin(ang) * core, 12 * spread, '#48afff', white)
  }
  c.save()
  c.rotate(-.29)
  c.scale(1, .24)
  sweep(c, core * 2.82, 3.25, -3.42, 24 * spread, '#72d9ff')
  sweep(c, core * 2.68, 3.25, -3.42, 9 * spread, white)
  c.restore()
  if (collapse > .3) {
    mist(c, 0, 0, 43 * collapse, ice, white)
    gleam(c, 0, 0, 64 * collapse, white, -.28)
    ring(c, 0, 0, 117 * collapse, violet, 1.5, .68)
  }
}

const palm = new Path2D('M-22 43 C-34 29 -29 12 -47 -6 Q-50 -20 -36 -12 L-24 1 L-30 -45 Q-30 -56 -20 -52 L-13 -14 L-15 -60 Q-13 -69 -4 -62 L-1 -15 L3 -69 Q8 -76 14 -68 L11 -14 L21 -57 Q28 -64 32 -54 L25 -4 C25 24 26 19 14 43 Q-4 48 -22 43Z')

export function palmSeal(c: Pen, t: number) {
  const p = ease(t * 3.4)
  const wave = ease((t - .25) * 1.8)
  c.scale(p, p)
  mist(c, 0, 0, 96, flame, white)
  ring(c, 0, 0, 53 + 66 * wave, red, 3.2 * (1 - .9 * wave))
  ring(c, 0, 0, 50 + 52 * wave, gold, 1.1)
  flares(c, t, 104, true)
  corona(c, t, 47, 18)
  c.rotate(.17)
  c.translate(4, 10)
  const g = c.createLinearGradient(0, -63, 0, 44)
  g.addColorStop(0, white)
  g.addColorStop(.44, '#ffbd58')
  g.addColorStop(.79, '#d8341d')
  g.addColorStop(1, '#871829')
  stamp(c, palm, g, '#9c2816', 3)
  stamp(c, palm, g, white, 1.4)
  for (let i = 0; i < 8; i++) {
    c.rotate(tau / 8)
    line(c, 0, -8, 0, -15, white, 1.3)
  }
  ring(c, 0, 0, 8, red, 1.6)
  ring(c, 0, 0, 15, white, .9)
  gleam(c, 0, 0, 13, white)
  burst(c, t, 46, 115)
}

export function prison(c: Pen, t: number) {
  const drop = ease(t * 3)
  const shatter = ease((t - .69) * 3.6)
  mist(c, 0, 0, 110 * drop, '#651336', ink)
  for (const y of [-46, 53]) {
    ring(c, 0, y, 83 * drop, gold, 1.5, .38)
    ring(c, 0, y, 90 * drop, red, 3, .38)
  }
  flares(c, t, 118 * drop, true)
  const angle = (i: number) => i * tau / 9 + t * 1.9
  const order = Array.from({ length: 9 }, (_, i) => i).sort((a, b) => Math.sin(angle(a)) - Math.sin(angle(b)))
  for (const i of order) {
    const a = angle(i)
    const landing = ease((t - i * .021) * 4.3)
    if (landing === 0) continue
    const x = 81 * Math.cos(a)
    const y = 31 * Math.sin(a)
    const z = 1 + y / 168
    const fall = 82 * (1 - landing) + shatter * 54
    const tilt = shatter * .65 * Math.cos(a)
    sword(c, x, y - 40 * z - fall, Math.PI + tilt, z * 1.1, i % 3 !== 0)
    gleam(c, x, y + 48 * z - fall, 12 * landing, gold)
    const next = angle(i + 1)
    const dx = 81 * Math.cos(next) - x
    const dy = 31 * Math.sin(next) - y
    const distance = Math.hypot(dx, dy)
    c.save()
    c.globalAlpha *= landing * (1 - shatter)
    c.translate(x, y - fall)
    c.rotate(Math.atan2(dy, dx))
    for (let j = 0; j < distance; j += 9) {
      c.save()
      c.translate(j, Math.sin(j / distance * Math.PI) * 4)
      c.strokeStyle = '#5a1a24'
      c.lineWidth = 3.6
      c.stroke(link)
      c.strokeStyle = gold
      c.lineWidth = 1.6
      c.stroke(link)
      c.restore()
    }
    c.restore()
  }
  burst(c, t, 72, 123, flame)
  slash(c, (t - .6) * 3, .41, 1.1)
}

export function gather(c: Pen, seconds: number) {
  const power = clamp(seconds * 1000 / chargeMs)
  const r = 64 + 20 * power + 3 * Math.cos(seconds * 9)
  mist(c, 0, 0, r * 1.44, power === 1 ? red : ink, '#311240')
  ring(c, 0, 0, r, gold, 1.5)
  gale(c, seconds * 3.6, r + 12, power === 1 ? flame : blue)
  for (let i = 0; i < 9; i++) {
    const a = i * tau / 9
    const lit = clamp(power * 9 - i)
    const x = Math.sin(a) * r
    const y = -Math.cos(a) * r
    mist(c, x, y, 4 + lit * 12, lit ? flame : ink, white)
    ring(c, x, y, 6, lit ? gold : ice, 1.7)
    gleam(c, x, y, lit * 10, white)
  }
  burst(c, seconds % 1, 41, 131, ice, true)
  if (power === 1) {
    corona(c, seconds, 33, 12)
    flares(c, seconds * .37, 127, true)
  }
  sword(c, 0, 30, Math.sin(seconds * 18) * .018, .74 + .42 * power, true)
  gleam(c, 0, -30 - 33 * power, 7 + 9 * power, gold)
}

export function cleave(c: Pen, t: number, power: number) {
  const strike = ease((t - .14) * 4)
  const out = ease((t - .51) * 2.4)
  const radius = 39 + 44 * strike + 24 * out
  mist(c, 0, 0, radius * 1.36, '#b7192c', ink)
  gale(c, 4 * strike + t, radius, flame)
  c.rotate(-.51)
  const count = 2 + Math.round(power * 5)
  for (let i = 0; i < count; i++) {
    const a = (i / (count - 1) - .5) * .9
    slash(c, (t - .07 * i) * 1.48, a, 1.1 - i * .04, i % 2 ? ink : red)
  }
  sword(c, -51 + out * 100, -41 * (1 - strike), -.54 + 2.14 * strike, 1.53, true)
  c.scale(1.45, .58)
  mist(c, 0, 0, 54 * strike, flame, white)
  c.scale(1 / 1.45, 1 / .58)
  burst(c, t, 50 + 42 * power, 139, gold)
  if (power > .92) {
    flares(c, t, 146 * strike, true)
    const glow = 38 * Math.sin(t * Math.PI)
    mist(c, 0, 0, glow, flame, white)
    gleam(c, 0, 0, glow * .86, white, .48)
    const split = ramp(t, .27, .94)
    for (let i = 0; i < 5; i++) {
      const a = i * tau / 5 + .78
      let x = 0
      let y = 0
      for (let j = 1; j < 13; j++) {
        const d = j * 10 * ease(split)
        const jitter = (noise(i * 13 + j + Math.floor(t * 10)) - .5) * .31
        const nx = Math.cos(a + jitter) * d
        const ny = Math.sin(a + jitter) * d
        line(c, x, y, nx, ny, red, 3 - j * .14)
        line(c, x, y, nx, ny, white, 1.5 - j * .1)
        x = nx
        y = ny
      }
    }
  }
}
