import { clamp, ease, noise, tau, type Pen } from './api'
import { amber, at, burst, disk, flare, glint, glow, ice, ink, jade, line, mint, path, ring, ripple, shard } from './ink'

export function moon(c: Pen, radius: number, a: number) {
  at(c, 0, 0, a, radius / 50, () => {
    glow(c, 0, 0, 89, '#5aecc7')
    path(c, 'M28 -42A50 50 0 1 0 49 13A44 44 0 0 1 28-42Z', ice, jade, 1.2)
    glint(c, 27, -42, 16, ice, a)
  })
}

export function palace(c: Pen, t: number) {
  at(c, 0, -25, 0, 1, () => moon(c, 55, -.27 + .47 * t))
  at(c, 0, 30, 0, ease(t * 3), () => {
    const white = c.createLinearGradient(-76, -26, 80, 0)
    white.addColorStop(0, '#e1fcf5')
    white.addColorStop(.55, '#ffffff')
    white.addColorStop(1, '#72b2ad')
    path(c, 'M-99 9Q-95 -27 0 -27T99 9Z', white, ink, 1.2)
    path(c, 'M0-27Q66-26 76 9H99Q93-27 0-27ZM-99 2H99V12H-99Z', '#143c45')
    for (let i = -10; i <= 10; i++) {
      const x = i * 10
      const y = i % 4 === 0 ? -55 + 4 * Math.abs(i) : -10 * noise(i + 18)
      line(c, x, y, x, 12, ink, 5)
      line(c, x - .65, y, x - .65, 11, ice, 3)
    }
    path(c, 'M-131 14Q-75 3 0 15T131 12Q75 28 0 21T-131 14Z', ice, jade, .85)
    path(c, 'M-116 25Q-87 13 5 26T118 18Q89 37 4 29T-116 25Z', jade)
  })
}

export function gate(c: Pen, t: number) {
  const open = ease(t * 3.8) * (1 - ease((t - .71) * 3.45))
  at(c, 0, 0, -.09, 1, () => {
    c.scale(.15 + .85 * ease(t * 6), .025 + open)
    const slit = new Path2D('M-138 0 -108 -7 -113 -11 -63 -26 -70 -32 -12 -49 60 -31 55 -26 104 -15 98 -11 140 0 99 10 107 16 58 27 61 35 0 48 -55 36 -49 29 -110 12 -103 8Z')
    path(c, slit, ink, jade, 2)
    c.save()
    c.clip(slit)
    for (let i = 0; i < 28; i++) {
      const sign = i % 2 ? 1 : -1
      const x = -119 + i * 9
      const h = sign * (48 - Math.abs(x) * .31)
      const floor = h * (.6 + noise(i + 16) * .55)
      line(c, x, h, x, floor, '#348b83', 6)
      line(c, x - 1, h, x - 1, floor, '#c6ffed', 1.8)
    }
    at(c, 0, 1, .09, .5, () => palace(c, t))
    c.restore()
    glint(c, -105, -10, 19, mint, .04)
    glint(c, 106, 9, 20, mint)
  })
  burst(c, t, 30, 91)
}

export function ashes(c: Pen, t: number, heart = false) {
  const split = ease(t)
  const r = 48 * (1 - t)
  c.save()
  c.globalAlpha *= 1 - t
  if (heart) {
    glow(c, 0, 0, 80, amber)
    for (const side of [-1, 1]) {
      at(c, side * (25 - Math.sin(t * Math.PI) * 22), 0, 0, 1, () => {
        line(c, side * 65, side * 14, 0, 0, side > 0 ? jade : ink, 1.6)
        glint(c, 0, 0, 23, side > 0 ? mint : ice)
      })
    }
  } else {
    disk(c, 0, 0, r, ink)
    ring(c, r + 2, mint, 2)
  }
  c.restore()
  for (let i = 0; i < 147; i++) {
    const a = i * 2.4
    const d = Math.sqrt(noise(i + 5)) * (heart ? 14 : 49)
    const x = Math.cos(a) * d + split * (noise(i + 8) - .38) * 150
    const y = Math.sin(a) * d - t * (noise(i + 31) * 103 - 14)
    const size = (1 - t) * (1 + 6 * noise(i + 7))
    if (i % 9 === 1) glint(c, x, y, size * 2.2, heart ? amber : mint, a)
    else shard(c, x, y, size, a + t * 2, i % 5 ? ink : jade)
  }
  glint(c, 0, 0, 50 * Math.sin(t * Math.PI), heart ? amber : mint, -.1)
}

export function vista(c: Pen, t: number) {
  const split = ease((t - .44) * 1.8)
  const eye = new Path2D('M-93 0Q-3-72 93-4Q15 76-93 0')
  glow(c, 0, 0, 114, '#0caf88')
  at(c, 0, 0, 0, 1, () => {
    c.scale(1, .04 + ease(t * 4) * (1 - split))
    path(c, eye, ice, ink, 3)
    c.clip(eye)
    disk(c, 0, -4, 38, ink)
    disk(c, 0, -4, 35, jade)
    for (let i = 0; i < 65; i++) {
      const a = i * tau / 65
      shard(c, 23 * Math.cos(a), -4 + 23 * Math.sin(a), 5 + noise(i) * 7, a, i % 2 ? '#43ffb8a6' : ink)
    }
    ring(c, 19, mint, 1)
    disk(c, 0, -3, 15, ink)
    glint(c, -15, -15, 20, ice, -.58)
  })
  for (let i = 0; i < 22; i++) {
    const a = i * tau / 22
    const d = 4 + (55 + 61 * noise(i + 6)) * split
    at(c, Math.cos(a) * d, Math.sin(a) * d, a + split * 1.7, split, () => {
      path(c, 'M-16 0 9-9 18 0 3 12Z', i % 3 ? '#10323f' : '#c2fff5', jade)
      path(c, 'M-16 0 9-9 1 3Z', i % 2 ? mint : ice)
    })
  }
  ripple(c, (t - .4) * 1.7, 121, 1)
  if (split) flare(c, t, 16 * split)
}

export function beam(c: Pen, t: number, angle: number, dark = true) {
  const aim = ease(t * 4.6)
  const length = ease((t - .11) * 4)
  const power = Math.sin(Math.PI * clamp(t))
  at(c, 0, 0, angle, 1, () => {
    if (length) {
      c.save()
      c.scale(length, power)
      const g = c.createLinearGradient(0, 0, 149, 0)
      g.addColorStop(0, dark ? '#0b1a25' : '#edfff9')
      g.addColorStop(.7, dark ? '#020810' : '#80ffdb')
      g.addColorStop(1, dark ? '#04192300' : '#ccfff500')
      path(c, 'M0 -9 74-30 61-23 145-46 131-23 158 1 128 26 144 42 58 19 77 30 0 9Z', g, '#04c686', 2)
      for (let i = 0; i < 14; i++) {
        const x = (t * 273 + noise(i + 40) * 124) % 124
        const y = (i % 2 ? -1 : 1) * (6 + x * .24 + noise(i + 11) * 15)
        shard(c, x, y, 11 + 23 * noise(i), y < 0 ? -.23 : .23, i % 3 ? mint : ink)
      }
      for (let i = 0; i < 4; i++) {
        const x = (t * 158 + i * 36) % 145
        at(c, x, 0, Math.PI / 2, 1, () => ring(c, 17 + x * .26, i % 2 ? ice : jade, 1.3, -.8, 4.6, .21))
      }
      c.restore()
    }
    flare(c, t, (13 + power * 13) * aim, dark)
  })
}
