import { clamp, ease, noise, tau, type Pen } from './api'
import { arc, at, blossom, blue, crystal, cut, disc, flake, glow, gold, ink, mist, moon, path, petal, pink, rose, star, stroke, sword, tint, white } from './brush'
import { fullChargeMs } from './techniques'

function shockwave(c: Pen, t: number, angle: number, color: string) {
  if (t <= 0 || t >= 1) return
  const lift = ease(t)
  c.save()
  c.globalAlpha *= (1 - t) ** 1.4
  const radius = 144 * lift
  for (let i = 0; i < 48; i++) {
    const a = angle + tau * i / 48 + noise(i) * .12
    const distance = radius * (.54 + .43 * noise(i + 19))
    const x = Math.cos(a) * distance
    const y = Math.sin(a) * distance
    const tail = .54 + .32 * noise(i)
    c.beginPath()
    c.moveTo(x * tail, y * tail)
    c.lineTo(x, y)
    stroke(c, tint(c, x * tail, y * tail, x, y, color + '00', color, white), .6 + noise(i + 50))
    if (i % 4 === 0) star(c, x, y, 5, white, a)
  }
  arc(c, 0, 0, radius, 0, tau, white, 2.4)
  arc(c, 0, 0, radius * .98, 0, tau, color, .9)
  c.restore()
}

function petalsOnTheWind(c: Pen, spin: number, draw: number, burst: number) {
  for (let i = 0; i < 2; i++) {
    at(c, 0, 0, -.39 + i * .78, draw, () => {
      const a = spin * (i === 0 ? 1 : 1.3)
      const r = 123 + burst * 21
      const light = tint(c, -r, 0, r, 0, '#a3155c00', '#ea5186', white, '#e05679', '#a3155c00')
      arc(c, 0, 0, r, a, 5.27, light, 1.4, .39)
      arc(c, 0, 0, r - 6, a + .72, 4.34, '#ce8a46c9', .63, .41)
      for (let k = 0; k < 12; k++) {
        const b = a + k * .44
        const x = r * Math.cos(b)
        const y = .39 * r * Math.sin(b)
        const size = 4 + 3.3 * Math.sin(b)
        if (k === 0) blossom(c, x, y, size + 6, a)
        else if (k % 3 === 0) star(c, x, y, size + 1, gold, b)
        else petal(c, x, y, size + 2, b + 2, Math.cos(b * 3))
      }
    })
  }
}

export function bloomStorm(c: Pen, t: number, start: number) {
  const draw = ease(t * 3.2)
  const burst = ease((t - .53) * 2.5)
  const spin = start + tau * (t * 1.32 + draw * .25)
  const radius = 96 - 54 * draw + burst * 76
  glow(c, 0, 0, 132 * draw, '#df6487')
  moon(c, 0, -4 - 22 * draw, (46 + 24 * burst) * draw)
  petalsOnTheWind(c, spin, draw, burst)
  for (let arm = 0; arm < 5; arm++) {
    const a = spin + tau * arm / 5
    // The two edges meet at the head of the spiral and flare as the petals escape.
    const point = (v: number, side: number) => {
      const d = (v * 86 + 12 + burst * 39) * draw + side * Math.sin(v * Math.PI) * (9 + 7 * burst)
      const theta = a - v * 2.64
      return [Math.cos(theta) * d, Math.sin(theta) * d] as const
    }
    c.beginPath()
    for (let k = 0; k <= 28; k++) c.lineTo(...point(k / 28, 1))
    for (let k = 28; k >= 0; k--) c.lineTo(...point(k / 28, -1))
    c.fillStyle = tint(c, 0, 0, ...point(1, 0), '#fff5e8cf', '#ff83ade6', '#bf184fc4', '#fa82ae00')
    c.fill()
    c.beginPath()
    for (let k = 0; k <= 28; k++) c.lineTo(...point(k / 28, .83))
    stroke(c, '#fff4d7', .86)
    const [x, y] = point(.76, .8)
    glow(c, x, y, 13, '#ffbd7d')
    star(c, x, y, 6)
  }
  for (let i = 0; i < 132; i++) {
    const p = noise(i + 40)
    const a = spin + (i % 5) * tau / 5 - p * 2.64 + (noise(i + 14) - .5) * .83
    const r = (12 + p * 95) * draw + 43 * burst + (1 - draw) * 133
    const x = r * Math.cos(a)
    const y = r * Math.sin(a) + burst * burst * 14
    if (i % 17 === 0) blossom(c, x, y, 4 + noise(i) * 5, a / 2)
    else if (i % 3 === 0) star(c, x, y, 1 + p * 3, i % 2 ? gold : white, a)
    else petal(c, x, y, 2.4 + noise(i) * 5.7, a - 1.3, Math.cos(16 * t + i))
  }
  arc(c, 0, 0, radius, spin, tau * draw, '#fff0a9', 1.1)
  arc(c, 0, 0, radius + 4, spin, 4.6 * draw, rose, .48)
  const tilt = -.82 + .5 * draw + 1.57 * burst
  sword(c, 57 * Math.sin(tilt), 57 * Math.cos(tilt), -tilt, 145 * draw, true)
  blossom(c, 0, 0, 21 * draw * (1 - burst), spin * .47)
  if (t > .53) {
    shockwave(c, (t - .53) * 2.8, spin, pink)
    cut(c, -.36, 125, (t - .53) * 2.2, rose)
    glow(c, 0, 0, 67 * (1 - burst), white)
  }
}

function branch(c: Pen, r: number, a: number, burst: number) {
  at(c, 0, 0, a, r / 100, () => {
    const split = burst * 34
    crystal(c, 0, -split, 103, 0, .43)
    for (const sign of [1, -1]) {
      for (let j = 0; j < 3; j++) {
        crystal(c, sign * split * (1.13 - j * .21), -21 - j * 19 - split, 46 - 7 * j, sign * (.88 + burst * .52), .83)
      }
      path(c, 'M0 -47L20 -20L0 -12Z', '#76deff38', '#ccfbff', .66)
      c.scale(-1, 1)
    }
    star(c, 0, -102 - split, 8, mist)
  })
}

export function augustSnow(c: Pen, t: number, origin: number) {
  const grow = ease(t * 2.1)
  const split = ease((t - .55) * 2.37)
  const a = origin - 2.64 * grow - 1.26 * t - split * 1.55
  const r = 90 * grow
  glow(c, 0, 0, 134 * grow, '#1a69aa')
  disc(c, 0, 0, r * .91, tint(c, -r, -r, r, r, '#118ab633', '#0a3f77ac', '#34a1ce1a'))
  for (let k = 0; k < 3; k++) {
    arc(c, 0, 0, 95 + k * 4, a * 2 + k * 2.09, -1.9 * grow, k === 1 ? blue : mist, k === 1 ? 1.7 : .9)
  }
  for (let k = 0; k < 6; k++) {
    const theta = a - k * tau / 6
    branch(c, r, theta, split)
    at(c, 0, 0, theta + Math.PI / 6, grow, () => {
      const distance = 123 - 93 * split
      const size = 60 * (1 - split)
      sword(c, 0, -distance, Math.PI, size)
      star(c, 0, -distance + size * .83, 7, white, -theta)
    })
    const x = Math.cos(theta) * r
    const y = Math.sin(theta) * r
    star(c, x, y, 5, white)
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(Math.cos(theta - tau / 6) * r, Math.sin(theta - tau / 6) * r)
    stroke(c, '#efffff', .81)
  }
  for (let i = 0; i < 82; i++) {
    const p = noise(i + 54)
    const theta = a - noise(i) * tau - t * (2 + p)
    const d = (1 - grow) * (121 - p * 46) + 19 + p * 75 + split * (34 + p * 28)
    const x = Math.cos(theta) * d
    const y = Math.sin(theta) * d
    if (i % 7 === 0) flake(c, x, y, 4.4 + 4 * p, theta)
    else if (i % 3 === 1) crystal(c, x, y, 6 + p * 12, theta + (1 - split) * .17 + split * 1.57)
    else star(c, x, y, 1 + 3 * noise(i), i % 2 ? white : mist, a)
  }
  glow(c, 0, 0, 41 + split * 49, '#c3fbff')
  sword(c, 0, -41 * grow + 104 * split, Math.PI, 109 * grow)
  if (t > .55) {
    fractures(c, split)
    shockwave(c, (t - .55) * 2.5, a, mist)
    cut(c, Math.PI * .5, 134, (t - .55) * 2.2)
    arc(c, 0, 31, 144 * split, 0, tau, ink, .58, .26)
    arc(c, 0, 31, 140 * split, 0, tau, mist, 2.1, .26)
  }
}

export function charge(c: Pen, seconds: number) {
  const power = clamp(seconds * 1000 / fullChargeMs)
  const a = seconds * 3
  const r = 52 + 32 * power
  glow(c, 0, 0, r * 1.42, '#54badd')
  const ready = ease((seconds - fullChargeMs / 1000) * 4)
  if (ready > 0) {
    moon(c, 0, -29, ready * 42)
    for (let k = 0; k < 6; k++) {
      at(c, 0, 0, a + (k + .5) * tau / 6, ready, () => {
        crystal(c, 0, -79, 43, 0, 1.2)
        star(c, 0, -122, 8, gold)
      })
    }
    arc(c, 0, 0, 93, a, tau, gold, 1)
    arc(c, 0, 0, 97, -a, tau * .86, white, 2.1)
  }
  for (let i = 0; i < 34; i++) {
    const k = (noise(i) + seconds * .93) % 1
    const angle = tau * noise(i + 22) - k * 1.9
    const d = 111 * (1 - k)
    crystal(c, Math.cos(angle) * d, Math.sin(angle) * d, 4 + k * 13, angle - 1.57, .71)
  }
  arc(c, 0, 0, r, 0, tau, '#166aa761', 1)
  arc(c, 0, 0, r, -Math.PI / 2, power * tau, blue, 2.7)
  arc(c, 0, 0, r - 2, -Math.PI / 2, power * tau, white, .9)
  for (let k = 0; k < 6; k++) {
    const theta = a + k * tau / 6
    flake(c, Math.cos(theta) * r, Math.sin(theta) * r, 3 + 7 * power, -a)
  }
  sword(c, 0, 28, 0, 87 + power * 38)
  star(c, 0, -44 - 31.54 * power, 8 + power * (15 + Math.sin(a * 4) * 6), mist)
}

function fractures(c: Pen, progress: number) {
  c.save()
  c.globalAlpha *= 1 - progress ** 3
  for (let k = 0; k < 13; k++) {
    const a = k * tau / 13 + .23 * noise(k)
    const reach = (87 + 56 * noise(k + 53)) * progress
    at(c, 0, 0, a, reach / 100, () => {
      c.scale(1, k % 2 ? 1 : -1)
      const shape = 'M0 -2L31 0L43 -9L62 -4L73 -6L100 0L73 -5L62 -2L43 -6L32 2L0 2Z'
      path(c, shape, white, blue, .76)
      path(c, 'M43 -7L48 -25L67 -36L49 -24L45 -7M62 -3L79 9L92 8L79 10Z', ink, mist, .6)
    })
  }
  c.restore()
}

function snowPeak(c: Pen, opening: number, rise: number) {
  for (const side of [1, -1]) {
    at(c, side * opening * 49, 32 + 22 * opening, side * .24 * opening, 1, () => {
      c.scale(side, rise)
      const stone = tint(c, 0, -88, 0, 15, '#4d94bb', ink, '#15527be6', '#9feaff00')
      path(c, 'M0 -101L24 -63L33 -69L61 -29L70 -39L110 0L106 12H0Z', stone)
      path(c, 'M0 -101L24 -63L33 -69L61 -29L36 -50L37 -43L20 -58L13 -54L4 -79L0 -72Z', white)
      path(c, 'M0 -93L14 -32L4 -49L11 -12L0 0ZM33 -68L20 -35L31 -48L49 -22ZM70 -39L61 -12L72 -25L95 -12Z', '#75cef2')
      path(c, 'M0 -88L2 -29L0 4L-3 -43Z', white, mist, 1.4)
      path(c, 'M4 -8L24 -38L30 -29L43 -47L72 -15L61 -20L85 0H0Z', tint(c, 0, -44, 0, 0, '#f6ffff', '#5096bc4a'))
    })
  }
}

export function summit(c: Pen, t: number) {
  const rise = ease(t * 4.9)
  const strike = ease((t - .21) * 5.6)
  const opening = ease((t - .32) * 1.85)
  const light = Math.sin(strike * Math.PI)
  glow(c, 0, -14, 150 * rise, '#1d74bd')
  moon(c, 0, -36 * rise, rise * (57 + 15 * opening))
  snowPeak(c, opening, rise)
  for (let k = 0; k < 4; k++) {
    const r = (36 + k * 18 + 52 * opening) * rise
    arc(c, 0, 36 + k * 6, r, -t * 5 + k, 5.8, k % 2 ? mist : blue, 1.5, .18)
    arc(c, 0, 36 + k * 6, r + 2, t * 8 + k, 4.5, white, .81, .18)
  }
  if (strike > 0) {
    fractures(c, opening)
    shockwave(c, (t - .31) * 2.23, 1.57, mist)
    cut(c, Math.PI / 2, 140, (t - .21) * 1.6, ink)
    glow(c, 0, 0, 69 * light, white)
  }
  for (let k = 0; k < 75; k++) {
    const side = k % 2 ? 1 : -1
    const h = noise(k + 6)
    const x = side * (7 + noise(k) * (69 + opening * 67))
    const y = (h * 138 - 62) * rise - (34 + h * 45) * Math.sin(opening * Math.PI) + opening * 34
    if (k % 3 === 0) flake(c, x, y, 2.4 + 3 * h, t * 4 + k)
    else crystal(c, x, y, (3 + 29 * h * strike) * rise, side * (opening * 1.67 + .22))
  }
  sword(c, 0, -103 + 64 * strike, Math.PI, (114 + strike * 35) * rise)
  star(c, 0, -103 + 64 * strike + 124 * rise, 9 + 19 * strike, white)
}

export function release(c: Pen, t: number, power: number) {
  const hit = ease((t - .16) * 2.5)
  const r = 134 * hit
  glow(c, 0, 0, 132, '#3c9ada')
  for (let k = 0; k < 3; k++) arc(c, 0, 15, r - 17 * k, 0, tau, k === 0 ? blue : mist, 1.5, .24)
  for (let i = 0; i < 49 + power * 40; i++) {
    const a = noise(i) * tau
    const d = (13 + 100 * hit) * (.36 + noise(i + 21) * .68)
    crystal(c, d * Math.cos(a), d * Math.sin(a), 7 + noise(i + 31) * 39 * (1 - hit * .48), a + 1.57, .84)
  }
  shockwave(c, (t - .14) * 1.76, 1.11, mist)
  sword(c, -28 + hit * 74, -85 + 163 * hit, 2.68, 151)
  cut(c, 1.11, 143, t)
  if (t > .17) cut(c, -.3, 128, t - .17, ink)
  star(c, 0, 0, 49 * (1 - hit), white)
}

export function twins(c: Pen, t: number) {
  const a = ease(t * 1.56) * tau - 1.88
  const space = 65 - 42 * ease(t * 2) + 18 * ease((t - .57) * 3)
  for (const sign of [1, -1]) {
    const angle = a + (sign === 1 ? 0 : Math.PI)
    const color = sign === 1 ? rose : blue
    glow(c, Math.cos(angle) * 46, Math.sin(angle) * 46, 79, sign === 1 ? pink : mist)
    arc(c, 0, 0, 81, angle, -2.94, color, 3)
    arc(c, 0, 0, 86, angle, -2.74, gold, .87)
    for (let i = 0; i < 28; i++) {
      const d = 65 + noise(i) * 36
      const b = angle - i * .102
      const x = Math.cos(b) * d
      const y = Math.sin(b) * d
      if (sign === 1) petal(c, x, y, 6 - i / 7, b + t * 6)
      else crystal(c, x, y, 17 - i / 2, b + Math.PI)
    }
    sword(c, Math.cos(angle) * space, Math.sin(angle) * space + 25, sign * (a - 3.68), 109, sign === 1)
  }
  if (t > .4) {
    shockwave(c, (t - .4) * 2, a, '#ffce74')
    star(c, 0, 0, 33 * Math.sin((t - .4) * 5), white)
  }
}
