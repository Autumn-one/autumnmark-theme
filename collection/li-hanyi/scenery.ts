import { ease, noise, tau, type Pen } from './api'
import { arc, at, blossom, blue, crystal, cut, disc, flake, glow, gold, ink, jade, mist, moon, path, petal, pink, rose, star, stroke, sword, tint, white } from './brush'

export function tower(c: Pen, t: number, lit = false) {
  const up = ease(t * 2.5)
  moon(c, 13, -19, 57 * up)
  for (let k = 0; k < 3; k++) {
    const color = [blue, ink, jade][k]
    at(c, 0, 38 + k * 21, 0, up, () => {
      c.beginPath()
      c.moveTo(-116, 5)
      for (let j = 0; j <= 38; j++) c.lineTo(j * 6 - 114, -noise(j + 40 * k) * 24 - Math.cos(j * .5 + k) * 12)
      c.lineTo(116, 27)
      c.lineTo(-116, 27)
      c.fillStyle = tint(c, 0, -31, 0, 23, color + 'bb', color + '00')
      c.fill()
    })
  }
  for (let k = 0; k < 6; k++) {
    const built = ease((t - k * .038) * 4)
    at(c, 0, 52 - k * 17 * built, 0, (1.08 - k * .095) * built, () => {
      c.fillStyle = ink
      c.fillRect(-26, -13, 52, 21)
      for (let j = -3; j <= 3; j++) {
        c.fillStyle = lit || j % 2 === 0 ? '#ffd384' : mist
        c.fillRect(j * 7 - 1.75, -5, 3.5, 10)
      }
      path(c, 'M-43 -15Q-24 -9 0 -29Q24 -9 43 -15Q36 -6 28 -7H-28Q-36 -6 -43 -15', ink, '#e8fbff', 1.6)
      path(c, 'M-34 6H34L30 9H-30Z', gold)
    })
  }
  for (let i = 0; i < 35; i++) {
    const x = (noise(i + 11) - .5) * 208
    const y = 95 - ((t + noise(i)) % 1) * 196
    if (lit) {
      at(c, x, y, .14 * Math.cos(i + 7 * t), .5 + noise(i + 6), () => {
        glow(c, 0, 0, 17, '#ffbb68')
        path(c, 'M-3 -5H3Q6 0 3 5H-3Q-6 0 -3 -5', '#fa7b51', gold)
        star(c, 0, 0, 3.6, '#ffde83')
      })
    } else if (i % 4) petal(c, x, y, 4.8, i + t * 3)
    else flake(c, x, y, 6.1, i - 4 * t)
  }
}

export function ripples(c: Pen, x: number, y: number, t: number, size: number) {
  for (let j = 0; j < 4; j++) {
    const u = (t + j / 4) % 1
    const r = u * size
    c.save()
    c.globalAlpha *= Math.sin(u * Math.PI)
    arc(c, x, y, r, .12, tau, jade, 1, .22)
    arc(c, x, y - 2, r, 3 * u + j, 3, mist, 1.63, .22)
    arc(c, x, y + 1, r, -4 * u + j, 2, white, 1.3, .22)
    c.restore()
  }
}

export function mountains(c: Pen, t: number, reflected: boolean) {
  const r = ease(t * 2.6)
  moon(c, 0, -24 * r, 52 * r)
  for (let i = 0; i < 3; i++) {
    const side = i === 1 ? -1 : 1
    at(c, 0, 15 + i * 8, 0, r, () => {
      c.scale(side, 1 - .19 * i)
      path(c, 'M-113 4L-93 -12L-87 -9L-44 -76L-21 -37L-16 -40L9 -16L46 -33L61 -26L81 -42L109 2Z',
        tint(c, 0, -70, 0, 9, i === 2 ? ink : blue, '#71c0cddb', '#e1ffff21'))
      path(c, 'M-77 -25L-44 -76L-21 -37L-41 -54L-36 -31L-50 -54L-61 -39L-58 -50Z', '#f6ffffda')
    })
  }
  ripples(c, 0, 45, t * .72, 119)
  if (reflected) {
    for (let j = 0; j < 23; j++) {
      const w = noise(j + 48) * (13 + j * .56)
      c.fillStyle = j % 3 ? '#dc975a8f' : '#f6fefe'
      c.fillRect(Math.sin(j + t * 8) * 4 - w / 2, 42 + 2 * j, w, 1.2)
    }
  } else sword(c, 0, 52, 0, 137)
  for (let j = 0; j < 26; j++) flake(c, 206 * noise(j + 7) - 103, ((noise(j) + t * .87) % 1) * 174 - 88, 4, j + t)
}

export function cloudInk(c: Pen, t: number) {
  const a = 1.6 + t * 4.3
  const strokeLength = ease(t * 2) * 5.39
  for (let i = 0; i < 46; i++) {
    const r = 64 + (noise(i) - .5) * 23
    arc(c, 0, 0, r, a - noise(i + 64) * .7, -strokeLength * (.65 + .35 * noise(i + 23)), '#123c5e65', .6 + noise(i) * 1.86)
    const dir = a - noise(i + 24) * tau
    disc(c, r * 1.34 * Math.cos(dir), r * 1.34 * Math.sin(dir), .6 + noise(i) * 1.91, ink)
  }
  for (let i = 0; i < 9; i++) {
    const b = i * tau / 9 + a
    const d = 85 * ease(t * 2) + Math.sin(i + 9 * t) * 11
    at(c, d * Math.cos(b), d * Math.sin(b), b + .2, .63 + noise(i), () => {
      c.scale(.56 + .38 * Math.sin(i + t * 9), 1)
      path(c, 'M-9 -16Q-2 -13 8 -17L10 11Q2 16 -8 14Z', '#fff8de', gold, .7)
      c.fillStyle = ink
      for (let j = 0; j < 4; j++) c.fillRect(j * 3 - 5, -10, .9, 9 + noise(j + 83) * 8)
      c.fillStyle = rose
      c.fillRect(-5, 7, 3, 3)
    })
  }
  cut(c, -.73, 102, t, ink)
  blossom(c, 19, -16, 14 * ease(t * 4), a * .51)
}

export function branch(c: Pen, t: number) {
  const r = ease(t * 2.1)
  at(c, -67 * r, 51 * r, -.17, r, () => {
    path(c, 'M-17 5L29 -28L52 -32L86 -65L131 -69L88 -62L54 -26L28 -21L-12 16Z', ink)
    path(c, 'M43 -29L55 -69L80 -91L59 -66L47 -29M91 -65L92 -93L95 -64M66 -42L108 -43L131 -59L108 -40Z', ink)
    for (let j = 0; j < 13; j++) {
      const x = 15 + 9 * j
      const y = -x * .51 - 7 + Math.sin(j) * 8
      blossom(c, x, y, (7 + noise(j) * 9) * ease((t - j * .021) * 4), j - .5 * t)
    }
    blossom(c, 78, -89, 16 * r, 2.7)
    blossom(c, 57, -66, 11 * r, 4)
    blossom(c, 94, -91, 9 * r, 2)
    blossom(c, 109, -42, 17 * r, .5)
  })
  for (let i = 0; i < 29; i++) {
    const u = (noise(i) + t) % 1
    petal(c, 141 * noise(i + 40) - 71 + 23 * Math.sin(u * 5 + i), 195 * u - 99, 2 + noise(i + 68) * 6, i + t * 5)
  }
}

export function coverArt(c: Pen, name: 'moon' | 'ice' | 'rain' | 'mask' | 'court' | 'cangshan', t: number) {
  const u = ease(t * 3)
  switch (name) {
    case 'moon':
      moon(c, 0, 0, 66 * u)
      for (let i = 0; i < 24; i++) {
        const a = i * tau / 24 + .64 * t
        const d = (74 + 7 * Math.cos(i * 1.57)) * u
        blossom(c, Math.cos(a) * d, Math.sin(a) * d, (i % 2 ? 6 : 12) * u, a)
      }
      sword(c, -19, 24, .64, 108)
      break
    case 'ice':
      for (let i = 0; i < 21; i++) {
        const x = (i - 10) * 10
        crystal(c, x, 47, (15 + noise(i) * 94) * ease(3 * t - i * .053), x * .003, .8)
      }
      cut(c, -.12, 135, t)
      sword(c, 68, -8, -1.69, 175)
      break
    case 'rain':
      for (let i = 0; i < 36; i++) {
        const x = noise(i) * 164 - 82
        const y = (noise(i + 20) + t * 2) % 1 * 133 - 91
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(x - 3, y + 13)
        stroke(c, jade, .74)
      }
      ripples(c, 0, 39, t, 112)
      sword(c, 0, -59, Math.PI, 119, true)
      star(c, 0, 39, 12 + Math.sin(12 * t) * 5, mist)
      break
    case 'mask': {
      const split = ease((t - .29) * 1.45)
      for (const sign of [-1, 1]) {
        at(c, sign * 54 * split, split * 9, sign * split * .62, u, () => {
          c.scale(sign, 1)
          path(c, 'M0 -65Q38 -69 49 -44Q57 28 0 65L9 19L-3 -12Z', tint(c, 0, -60, 45, 47, white, '#c1cce1', '#fff6d8'), ink, .87)
          path(c, 'M8 -9Q24 -22 44 -21Q36 -4 8 -9M12 -17Q36 -43 44 -31Q35 -35 12 -17', ink)
        })
      }
      cut(c, -1.28, 123, t, gold)
      for (let k = 0; k < 22; k++) {
        const a = noise(k) * tau
        crystal(c, Math.cos(a) * split * 106, Math.sin(a) * split * 106, split * 18, a)
      }
      break
    }
    case 'court':
      glow(c, 0, 0, 111, pink)
      branch(c, t)
      break
    case 'cangshan':
      mountains(c, t, true)
  }
}
