import { clamp, ease, noise, tau, type Pen } from './api'
import { beam, burst, dot, flare, frost, glint, glow, gold, indigo, ink, ivory, lilac, line, mist, pearl, phase, ring, violet, wash } from './light'
import { crescent, cut, jewel, moon, sash, sword } from './relics'
import { fullChargeMs } from './techniques'

function night(c: Pen, r: number, tint: string) {
  if (r <= 0) return
  const sky = c.createRadialGradient(0, 0, 0, 0, 0, r)
  sky.addColorStop(0, ink + 'ed')
  sky.addColorStop(.48, tint + 'd3')
  sky.addColorStop(.72, tint + '5c')
  sky.addColorStop(1, tint + '00')
  dot(c, 0, 0, r, sky)
  for (let i = 0; i < 70; i++) {
    const a = i * 2.4
    const d = noise(i) * r * .73
    dot(c, d * Math.cos(a), d * Math.sin(a), .25 + noise(i + 8) * .5, pearl)
  }
}

function dial(c: Pen, radius: number, angle: number, color: string, progress = 1) {
  if (radius < 1) return
  c.save()
  c.rotate(angle)
  ring(c, radius, color, 1.4, 0, progress * tau)
  ring(c, radius + 5, ivory, .6, 0, progress * tau)
  ring(c, radius - 4, color, .6, 0, progress * tau)
  for (let i = 0; i < 72 * progress; i++) {
    if (i % 9 === 0) jewel(c, radius, 0, 4.5)
    else {
      c.beginPath()
      c.moveTo(radius + 1, 0)
      c.lineTo(radius + (i % 3 ? 3 : 6), 0)
      line(c, i % 3 ? ivory : gold, .75)
    }
    c.rotate(tau / 72)
  }
  c.restore()
}

function scythe(c: Pen, radius: number, a: number, color: string) {
  c.save()
  c.rotate(a)
  c.beginPath()
  c.arc(0, 0, radius, -1.96, 0)
  c.bezierCurveTo(radius * .72, -radius * .74, radius * .42, -radius * .9, -radius * .38, -radius * .925)
  c.fillStyle = wash(c, -radius, radius, color + '00', color, pearl)
  c.fill()
  ring(c, radius, color + '8a', 5, -1.64, 1.64)
  ring(c, radius, pearl, 1.55, -1.93, 1.93)
  ring(c, radius - 4, ivory, .6, -2, 1.67)
  ring(c, radius + 3, color, .68, -1.2, 1.32)
  flare(c, radius, 0, 11, color)
  c.restore()
}

export function moonshadow(c: Pen, t: number, origin: number) {
  const rise = ease(t / .36)
  const breakaway = ease(phase(t, .59, .96))
  const radius = 74 * rise + 30 * breakaway
  const spin = origin + tau * (t * 1.14 + t ** 2 * .62)
  night(c, 124 * rise, '#323984')
  mist(c, t, 49)
  dial(c, radius, spin * .6, frost, ease(t / .44))
  moon(c, 42 * rise - 16 * breakaway, clamp(t * 2.25))
  for (let i = 0; i < 3; i++) {
    const a = spin + i * tau / 3
    scythe(c, radius + 13, a, [frost, lilac, gold][i])
    const q = a + Math.PI / 2
    sword(c, Math.cos(a) * radius, Math.sin(a) * radius, 69 * rise, q)
  }
  const fan = ease(phase(t, .26, .54))
  if (fan > 0) {
    c.save()
    c.rotate(spin * .4)
    for (let i = 0; i < 12; i++) {
      const d = 23 + 26 * fan + 62 * breakaway
      c.rotate(tau / 12)
      const size = i % 2 ? 28 : 46
      c.beginPath()
      c.moveTo(15, 0)
      c.lineTo(d + 10, 0)
      beam(c, i % 2 ? frost : lilac, .92)
      sword(c, d, 0, size * fan, .97 * (1 - fan))
    }
    c.restore()
    crescent(c, 0, 0, 29 * fan, -.38 + .42 * t, true)
  }
  if (t > .57) {
    const p = phase(t, .57, 1)
    const flash = Math.sin(p * Math.PI)
    glint(c, 0, 0, 144 * flash, -.23, frost)
    glow(c, 0, 0, 81 * flash, lilac)
    burst(c, p, 140, 133, frost, .37)
    ring(c, ease(p) * 124, pearl, (1 - p) * 2)
  }
}

function mirror(c: Pen, color: string, z: number) {
  c.save()
  c.scale(z, z)
  c.beginPath()
  c.moveTo(-29, 0)
  c.quadraticCurveTo(-15, -26, 0, -29)
  c.quadraticCurveTo(15, -26, 29, 0)
  c.quadraticCurveTo(13, 27, 0, 29)
  c.quadraticCurveTo(-13, 27, -29, 0)
  c.fillStyle = wash(c, -26, 52, color, ink, '#180b35', violet)
  c.fill()
  line(c, lilac, 2)
  line(c, ivory, .65)
  crescent(c, 0, 0, 20, Math.PI, true)
  jewel(c, 3, 0, 5)
  c.restore()
}

export function mimicry(c: Pen, t: number, origin: number) {
  const rise = ease(t / .28)
  const gather = phase(t, .51, .72) ** 2
  const strike = phase(t, .69, 1)
  night(c, 130 * rise, '#532172')
  c.save()
  c.scale(1, .46 + .36 * rise - .59 * gather)
  const spin = origin - tau * (.94 * t + .33 * gather)
  for (let j = 0; j < 4; j++) {
    const a = spin - j * tau / 4
    const r = (91 - 7 * j - 48 * gather) * rise
    ring(c, r, j % 2 ? lilac : ink, 4, a, -1.36)
    ring(c, r + 1.5, pearl, .67, a, -1.25)
  }
  c.restore()
  for (let i = 0; i < 8; i++) {
    const p = ease(phase(t, .02 * i, .26 + .024 * i))
    if (p === 0 || gather === 1) continue
    const a = spin - i * tau / 8
    const d = p * (86 + 6 * Math.cos(a * 2) - 71 * gather)
    c.save()
    c.rotate(a)
    c.globalAlpha *= 1 - gather * .78
    c.beginPath()
    c.moveTo(d, 0)
    c.quadraticCurveTo(d * .72, 43, d * .39, 48)
    beam(c, violet, 2.1)
    c.translate(d, 0)
    mirror(c, i % 2 ? '#d765d7' : '#757deb', p * (.73 + .09 * Math.sin(a)))
    for (let j = 2; j >= 0; j--) {
      c.save()
      c.globalAlpha *= 1 - j * .36
      sword(c, -24, j * 4, p * 57, Math.PI + j * .17 + (1 - p) * 1.4)
      c.restore()
    }
    c.restore()
  }
  if (strike === 0) {
    glow(c, 0, 0, 36 * rise, violet, ink)
    mirror(c, indigo, rise * (1 - gather) * .86)
    flare(c, 0, 0, 7 + gather * 44, lilac, spin)
    burst(c, t * 1.5, 72, 120, lilac, -2.23)
  } else {
    const z = ease(strike)
    c.save()
    c.translate(0, 52 - z * 55)
    c.scale(1, z)
    for (let j = -2; j <= 2; j++) {
      c.save()
      c.globalAlpha *= 1 - .36 * Math.abs(j)
      sword(c, j * 18 * z, 0, 217, -1.25 + j * .17)
      c.restore()
    }
    c.restore()
    cut(c, 118 * z, -1.22, 12, lilac)
    burst(c, strike, 124, 135, violet, -.63)
  }
}

export function charge(c: Pen, seconds: number) {
  const p = clamp(seconds * 1000 / fullChargeMs)
  const a = seconds * 2.8
  const pulse = Math.sin(seconds * 5)
  night(c, 61 + 53 * p, '#493679')
  moon(c, 24 + p * 26, p)
  dial(c, 69, -Math.PI / 2, gold, p)
  for (let i = 0; i < 3; i++) {
    scythe(c, 39 + 41 * p + pulse * 3, a + tau * i / 3, i ? lilac : frost)
  }
  for (let i = 0; i < 36; i++) {
    const u = (seconds * .77 + noise(i)) % 1
    const theta = i * 2.4 + u * 1.3
    const d = 117 - u * 81
    dot(c, d * Math.cos(theta), d * Math.sin(theta), .53 + u, i % 2 ? pearl : gold)
  }
  if (p === 1) {
    sword(c, 0, 0, 112 + pulse * 4, -.75)
    glint(c, 0, 0, 105 + pulse * 16, 0, gold)
    ring(c, 93 + pulse * 4, ivory, 1.38)
  }
}

export function release(c: Pen, t: number, power: number) {
  const stretch = ease(phase(t, .05, .43))
  const pierce = ease(phase(t, .33, .8))
  c.rotate(-.39)
  glow(c, 0, 0, 43 + power * 58, indigo)
  sash(c, 139 + stretch * 87, 81 * (1 - stretch), t * 7, 9, lilac)
  if (stretch > 0) {
    sword(c, -39 + pierce * 90, 0, 171 * stretch, 0)
    glint(c, 20 * pierce, 0, 101 * stretch, 0)
  }
  burst(c, phase(t, .32, 1), 48 + 36 * power, 98, gold)
}

export function snowbreak(c: Pen, t: number) {
  const open = ease(t / .34)
  const fall = phase(t, .25, .52) ** 2
  const shock = phase(t, .49, 1)
  const wave = ease(shock)
  night(c, 134 * open, '#39236c')
  moon(c, (58 - 24 * wave) * open)
  mist(c, t, 72)
  dial(c, 82 * open, t * 3, gold)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    crescent(c, wave * 29, 0, (66 + wave * 24) * open, -.37, true)
    for (let i = 0; i < 5; i++) {
      const a = -.97 + i * .45 - fall * .23
      const d = (92 - i * 4) * open - 45 * fall + wave * 47
      sword(c, d * Math.cos(a), d * Math.sin(a), 62 * open, a + Math.PI)
    }
    c.restore()
  }
  sword(c, 0, -51 * (1 - fall), open * 218, Math.PI / 2)
  glow(c, 0, 0, 33 * open, lilac)
  if (shock > 0) {
    for (let i = 0; i < 7; i++) {
      c.rotate(tau / 7)
      sash(c, 247 * wave, 64 * (1 - wave), i + wave, 3, i % 2 ? violet : frost)
    }
    cut(c, 145 * wave, -.35, 4, gold)
    ring(c, wave * 127, lilac, 4 - 3 * wave)
    ring(c, wave * 116, pearl, 2.2)
    burst(c, shock, 170, 144, frost, .45)
    burst(c, phase(shock, .12, 1), 68, 120, gold)
  }
}
