import { clamp, ease, noise, tau, type Pen } from './api'
import { arc, at, blossom, blue, crystal, cut, disc, flake, glow, gold, ink, mist, moon, path, petal, pink, rose, star, stroke, sword, tint, white } from './brush'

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

export function bloomStorm(c: Pen, t: number, start: number) {
  const draw = ease(t * 3.2)
  const burst = ease((t - .53) * 2.5)
  const spin = start + tau * (t * 1.32 + draw * .25)
  const radius = 96 - 54 * draw + burst * 76
  glow(c, 0, 0, 132 * draw, '#df6487')
  moon(c, 0, -4, (28 + 23 * burst) * draw)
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
  blossom(c, 0, 0, 26 * draw * (1 - burst), spin * .47)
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
    shockwave(c, (t - .55) * 2.5, a, mist)
    cut(c, Math.PI * .5, 134, (t - .55) * 2.2)
    arc(c, 0, 31, 144 * split, 0, tau, ink, .58, .26)
    arc(c, 0, 31, 140 * split, 0, tau, mist, 2.1, .26)
  }
}

export function charge(c: Pen, seconds: number) {
  const power = clamp(seconds / 1.4)
  const a = seconds * 3
  const r = 52 + 32 * power
  glow(c, 0, 0, r * 1.42, '#54badd')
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
