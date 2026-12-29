import { clamp, ease, noise, tau, type Pen } from './api'
import { coral, disc, glint, gold, halo, ivory, jade, lotus, pearl, petal, red, ribbon, ring, shower, stroke, sweep, teal } from './brush'
import { court, cup, die, knife, lantern } from './objects'
import { fullChargeMs } from './techniques'

const phase = (t: number, start: number, duration: number) => clamp((t - start) / duration)

function flash(c: Pen, t: number, green = false) {
  const k = ease(t)
  const alpha = Math.sin(t * Math.PI)
  c.save()
  c.globalAlpha *= alpha
  halo(c, 0, 0, 102 * k, green ? jade : coral)
  glint(c, 0, 0, 65 * alpha)
  ring(c, k * 122, green ? teal : red, 4 * (1 - k) + .36)
  ring(c, k * 116, ivory, 1.6)
  for (let i = 0; i < 16; i++) {
    c.rotate(Math.PI / 8)
    const d = 75 + noise(i + 21) * 57
    c.beginPath()
    c.moveTo(k * d, 0)
    c.lineTo(k * d * .42, 0)
    stroke(c, i % 2 ? gold : ivory, .42 + noise(i) * 2)
  }
  c.restore()
}

export function threeBlades(c: Pen, t: number, origin: number) {
  const bloom = ease(t * 4.5)
  const strike = phase(t, .58, .16)
  const fly = ease(phase(t, .74, .26))
  const spin = origin + tau * (t * .95 + 1.32 * t ** 2)
  const radius = 89 * bloom - 63 * strike ** 2 + 104 * fly
  halo(c, 0, 0, 127 * bloom, '#a40834')
  court(c, 101 * bloom, -.52 + t * .68)
  lotus(c, 0, 0, (35 + fly * 30) * bloom, -spin * .15)
  for (let i = 0; i < 3; i++) {
    const u = ease(phase(t, i * .069, .18))
    if (!u) continue
    const a = spin + i * tau / 3
    const d = radius * u
    sweep(c, d, a, 2.16 * u, 21, i === 2)
    sweep(c, d * .73, a - .31, 1.5 * u, 4.5)
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d
    for (let n = 1; n <= 5; n++) {
      const b = a - .35 * n
      const r = d * (1.15 - .037 * n)
      petal(c, r * Math.cos(b), r * Math.sin(b), 14 - n, b - n * .14, i === 2)
    }
    halo(c, x, y, 23, i === 2 ? jade : coral)
    knife(c, x, y, a + Math.PI * (.59 + .35 * strike - .88 * fly), u * 1.17, i === 2)
  }
  shower(c, phase(t, .13, .75), 112, 42, false, true)
  if (strike > 0) {
    flash(c, phase(t, .66, .3))
    shower(c, phase(t, .69, .31), 128, 86)
  }
}

export function pearlWager(c: Pen, t: number, origin: number) {
  const rise = ease(t * 4)
  const lift = ease(phase(t, .15, .32))
  const close = phase(t, .55, .35)
  const a = origin - tau * (1.92 * t - .4 * t * t)
  const radius = 101 * rise * (1 - .5 * close)
  halo(c, 0, 0, 125 * rise, teal)
  c.save()
  c.scale(1, .32 + .42 * rise)
  court(c, radius * 1.13, a * .25, true, 36)
  ring(c, radius * 1.04, ivory, 1.1)
  disc(c, 0, 0, .98 * radius, '#084a5e63')
  for (let j = 0; j < 2; j++) {
    const head = a + j * Math.PI
    ribbon(c, u => {
      const b = head + u * tau * .92
      const d = radius * (1.05 - .82 * u)
      return [d * Math.cos(b), d * Math.sin(b)]
    }, 12, true)
    for (let i = 0; i < 25; i++) {
      const b = head + i * .234
      const d = radius * (1.14 - .032 * i)
      const x = d * Math.cos(b)
      const y = d * Math.sin(b)
      pearl(c, x, y, rise * (5.6 - i * .145), i % 6 === 4)
      if (i % 6 === 0) glint(c, x, y, 8 + 4 * Math.sin(i + t * 20), jade)
    }
  }
  c.restore()
  lotus(c, 0, 3, rise * (26 + 62 * ease(close)), a * .31, true, 10)
  for (let i = 0; i < 3; i++) {
    const b = a + i * tau / 3
    const d = lift * (65 - 53 * close)
    const y = Math.sin(b) * d * .58 - 16 * Math.sin(Math.PI * lift)
    die(c, Math.cos(b) * d, y, lift * (14 + 3 * Math.sin(b)) * (1 - close), b * 1.65, 3 * t + i * 2)
  }
  if (t < .67) cup(c, -75 * lift, rise * (1.39 - .48 * lift) * (1 - ease(phase(t, .46, .21))))
  if (close > 0) {
    flash(c, phase(t, .72, .28), true)
    pearl(c, 0, 0, close * 17)
    shower(c, close, 114, 47, true, true)
  }
}

export function gather(c: Pen, seconds: number) {
  const power = clamp(seconds * 1000 / fullChargeMs)
  const turn = seconds * 1.95
  const pulse = .5 + .5 * Math.sin(8 * seconds)
  halo(c, 0, 0, 75 + 38 * power, coral)
  ring(c, 94, '#7c102e66', 2.1)
  ring(c, 94, gold, 3.2, -Math.PI / 2, power * tau)
  ring(c, 94, ivory, 1.1, -Math.PI / 2, power * tau)
  if (power === 1) court(c, 108 + pulse * 3, -.4 * turn)
  lotus(c, 0, 0, 13 + 27 * power + 5 * pulse, -turn * .7)
  for (let i = 0; i < 3; i++) {
    const v = clamp(power * 3 - i)
    const a = -Math.PI / 2 + (i + 1) * tau / 3
    pearl(c, 94 * Math.cos(a), 94 * Math.sin(a), v === 1 ? 7 : 4, v < 1)
    if (!v) continue
    const b = a + turn
    sweep(c, 78, b, v * 1.89, 13)
    const x = 65 * Math.cos(b)
    const y = 65 * Math.sin(b)
    if (v === 1) glint(c, x, y, 29 + 9 * pulse)
    knife(c, x, y, b + 1.96, ease(v) * .93)
  }
  for (let i = 0; i < 17; i++) {
    const d = 115 * (1 - (seconds + noise(i)) % 1)
    const b = i * 2.41 + turn
    disc(c, d * Math.cos(b), d * Math.sin(b), 1.6, i % 2 ? ivory : red)
  }
}

export function volley(c: Pen, t: number, power: number, full: boolean) {
  const count = full ? 3 : Math.ceil(Math.max(.01, power) * 3)
  const impact = phase(t, .34, .56)
  const opening = ease(t * 6)
  if (full) {
    halo(c, 0, 0, 135 * opening, '#ab1637')
    for (let i = 0; i < 12; i++) {
      const a = i * tau / 12 - Math.PI / 2
      const cut = phase(t, .34 + .17 * (i % 4), .19)
      const r = opening * (89 + (i % 2) * 13 + cut * 20)
      const x = Math.cos(a) * r
      const y = Math.sin(a) * r
      lantern(c, x, y, 17 * opening * (1 - cut), .22 * Math.cos(a))
      if (cut > 0) {
        glint(c, x, y, Math.sin(cut * Math.PI) * 29)
        petal(c, x, y + cut * 17, cut * 15, a + cut * 2)
      }
    }
    lotus(c, 0, 0, 39 * opening, 1.7 * t)
  }
  for (let j = 0; j < count; j++) {
    const u = phase(t, j * .075, .64)
    const a = (j + .5) * tau / count - Math.PI / 2 + (full ? ease(impact) * 3.36 : 0)
    c.save()
    c.rotate(a)
    const x = (full ? 87 : 105) * ease(u) - 16
    ribbon(c, k => [x - (1 - k) * (54 + power * 50), 23 * Math.sin(k * Math.PI * 1.35 + u * 3) * (1 - k)], 17 * opening)
    if (full) sweep(c, x + 26, 0, impact * 2.7, 18)
    knife(c, x, 0, .25 + (full ? 1.4 * impact : 0), opening * (1.05 + .3 * power))
    c.restore()
  }
  if (full) flash(c, phase(t, .57, .42))
  shower(c, t, 125, full ? 86 : 28, false, true)
}

export function deflect(c: Pen, t: number) {
  const approach = ease(t * 3)
  const hit = phase(t, .31, .55)
  halo(c, 0, 0, 109 * approach, teal)
  disc(c, 0, -39, approach * 54, '#fff3bfc9')
  ring(c, 77, gold, 1, -2.9, approach * 2.6)
  for (const side of [-1, 1]) {
    const a = -Math.PI / 2 + side * (2.42 - 1.94 * approach - .56 * hit)
    sweep(c, 85, a, -side * 2.64, 17, side === 1)
    knife(c, side * (95 - approach * 69), 60 - approach * 34, side === 1 ? -2.1 : -.56, 1.28, side === 1)
  }
  const y = 61 - approach * 60 - hit * 103
  ribbon(c, u => [16 * Math.sin(6 * u + t * tau) * (1 - u), y + (1 - u) * 88], 13, true)
  knife(c, 0, y, -1.29 + (1 - approach) * tau, 1.38)
  flash(c, phase(t, .28, .37), true)
  shower(c, phase(t, .32, .67), 119, 62, false, true)
}
