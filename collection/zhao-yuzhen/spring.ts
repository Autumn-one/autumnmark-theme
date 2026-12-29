import { clamp, ease, noise, tau, type Pen } from './api'
import { blossom, disc, flare, gold, gradient, halo, ivory, jade, path, petal, pink, ring, rose, star, stroke } from './brush'
import { sword } from './sword'

export function snow(c: Pen, x: number, y: number, size: number, a: number) {
  if (size < .05) return
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  c.rotate(a)
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    path(c, 'M0 0V-1M-.23-.77L0-.54L.23-.77M-.18-.47L0-.29L.18-.47', null, '#428cb8', .12)
    path(c, 'M0 0V-1M-.23-.77L0-.54L.23-.77', null, '#f5ffff', .065)
  }
  c.restore()
}

export function peach(c: Pen, x: number, y: number, size: number) {
  if (size <= 0) return
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  path(c, 'M0-11Q-28-18-24 12Q-22 25 0 28Q26 22 24 2Q22-15 2-12Z', gradient(c, 0, -14, -9, 25, '#e0406e', '#ffada0', '#fff2be'), rose)
  path(c, 'M0-9Q-6-36-31-29Q-27-10 0-9M0-9Q14-30 32-21Q24-6 0-9', jade)
  path(c, 'M-19-23L0-10L20-18M4-9Q12 1 6 14', null, ivory, 1)
  disc(c, -13, 0, 4, '#fffdf195')
  c.restore()
}

// A branch starts growing only after its parent reaches the fork.
function branch(c: Pen, seed: number, depth: number, length: number, time: number) {
  if (time <= 0) return
  const u = ease(time)
  const bend = length * (noise(seed) - .5) * .67
  const x = bend * u * (1.7 - 1.9 * u)
  const y = -length * u
  const weight = .56 + .42 * depth ** 2
  c.beginPath()
  c.moveTo(0, 0)
  c.quadraticCurveTo(bend * .85 * u, y / 2, x, y)
  stroke(c, '#542834', weight)
  stroke(c, '#ad634c', weight * .43)
  if (depth >= 3) stroke(c, '#ffd28d', .6)
  c.save()
  c.translate(x, y)
  if (depth <= 2) {
    c.save()
    c.rotate(noise(seed + 1) * 4.3)
    const s = ease((time - .34) * .65)
    c.scale(s, s)
    path(c, 'M0 0Q-6-11 8-13Q11-6 0 0', '#347b69')
    blossom(c, 0, 0, 4 + noise(seed + 34) * 6, seed)
    if (depth === 0) blossom(c, 8, 6, 5 + noise(seed) * 3, seed + 4)
    c.restore()
  }
  if (depth) {
    for (const side of [-1, 1]) {
      const child = seed * 2 + (side > 0 ? 1 : 0)
      c.save()
      c.rotate(side * (.25 + noise(child) * .7))
      branch(c, child, depth - 1, length * (.65 + .28 * noise(child + 97)), time - .6)
      c.restore()
    }
  }
  c.restore()
}

export function tree(c: Pen, t: number) {
  const time = t * 10
  c.save()
  c.translate(0, 62)
  c.rotate(-.14)
  branch(c, 1, 5, 46, time)
  c.restore()
  for (const side of [-1, 1]) {
    c.save()
    c.translate(-11, 34)
    c.rotate(side * 1.05)
    branch(c, side === -1 ? 12 : 17, 4, 35, time - .91)
    c.restore()
  }
}

export function thaw(c: Pen, t: number, start: number) {
  const spring = ease((t - .14) / .38)
  const winter = 1 - spring
  const open = ease(t * 6)
  const spin = start - 9 * t
  halo(c, 0, 0, 132 * open, '#93cdf5', '#c7f9ff')
  halo(c, 0, 0, 142 * spring, '#fb8589', '#ffedbf')
  c.save()
  c.globalAlpha *= winter
  snow(c, 0, 0, 91 * open, spin / 3)
  for (let i = 0; i < 24; i++) {
    const a = spin + i * tau / 24
    const d = 82 + noise(i + 8) * 42 * spring
    snow(c, Math.cos(a) * d, Math.sin(a) * d, 3 + 8 * noise(i), a)
  }
  c.restore()
  c.save()
  c.translate(0, 62)
  c.scale(1, .26)
  for (let i = 0; i < 4; i++) {
    const r = (102 - i * 9) * open
    ring(c, r, i % 2 ? gold : rose, 1.7)
    ring(c, r - 2, ivory)
    c.rotate(spin + i * 1.1)
    for (let j = 0; j < 5; j++) {
      star(c, r, 0, 9, pink)
      c.rotate(tau / 5)
    }
  }
  c.restore()
  sword(c, 0, -58 + 91 * ease(t * 4.2), winter * 1.18, Math.PI, 'wood', 2 * t)
  const sun = spring * 38
  disc(c, 38, -44, sun, gradient(c, 0, -85, 0, -5, '#f36d45', '#ffcf88'))
  tree(c, t - .19)
  for (let i = 0; i < 2; i++) {
    c.beginPath()
    for (let j = 0; j <= 80; j++) {
      const u = j / 80
      const a = spin - u * 8 + i * Math.PI
      const x = (53 + 56 * u) * Math.cos(a)
      const y = 68 - 154 * u + Math.sin(a) * 18
      if (j === 0) c.moveTo(x, y)
      else c.lineTo(x, y)
    }
    flare(c, i ? gold : '#ec6881', .27 + .44 * spring)
  }
  for (let i = 0; i < 76; i++) {
    const u = (t * .88 + noise(i + 41)) % 1
    const a = spin * .63 - u * 5 + i * 2.4
    const r = 46 + u * 77
    const x = r * Math.cos(a)
    const y = 81 - 186 * u + 24 * Math.sin(a)
    const size = (4 + noise(i + 18) * 8) * Math.sin(u * Math.PI) * spring
    if (i % 5) petal(c, x, y, size, a)
    else star(c, x, y, size)
  }
}

export function bough(c: Pen, t: number) {
  c.save()
  c.translate(-91, 14)
  c.rotate(1.47)
  c.scale(1.27, 1.27)
  branch(c, 52, 4, 41, clamp(t) * 8)
  c.restore()
}
