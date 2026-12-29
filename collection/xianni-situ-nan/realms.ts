import { clamp, ease, noise, tau, type Pen } from './api'
import { at, dot, feather, flame, frost, glow, gold, ice, ink, ivory, pearl, red, ring, seal, shower, star, stroke, teal } from './brush'

function wing(c: Pen, openness: number, beat: number) {
  c.rotate(.87 * (1 - openness) + .13 * beat)
  c.scale(.43 + openness * .57, .83 + .17 * openness)
  for (let i = 0; i < 13; i++) {
    const u = i / 12
    feather(c, 6 + 19 * u, 3 - 26 * u, 57 + 48 * u + 6 * Math.sin(4 * u),
      .76 - u * 1.2 + beat * .1 * u)
  }
  for (let i = 0; i < 10; i++) {
    const u = i / 9
    feather(c, 2 + 7 * u, 3 - u * 12, 33 + u * 44, .98 - u * 1.6)
  }
  c.beginPath()
  c.moveTo(0, -6)
  c.bezierCurveTo(33, -19, 15, -44, 69, -49)
  c.quadraticCurveTo(38, -41, 30, -18)
  c.quadraticCurveTo(13, 7, 0, 8)
  c.fillStyle = red
  c.fill()
  stroke(c, gold, 1.4)
  for (let i = 0; i < 7; i++) {
    feather(c, 4 + i * 3.2, -5 - i * 4, 16 + i * 2.9, .84 - i * .23)
  }
}

export function bird(c: Pen, t: number) {
  const lift = ease(t * 3.8)
  const beat = Math.sin(t * 12 - 1.4)
  at(c, 0, 17 - lift * 24 - t ** 5 * 67, .25 + .75 * lift, 0, () => {
    for (const sign of [-1, 1]) {
      c.save()
      c.scale(sign, 1)
      for (let i = 0; i < 4; i++) {
        const f = i / 3
        const sway = 9 * Math.sin(t * 8 + f * 2)
        const x = 7 + f * 77 + sway
        const y = 117 - f * 45 - t * 8
        c.beginPath()
        c.moveTo(0, -5)
        c.bezierCurveTo(4, 47, 64 * f + sway, 43, x, y)
        c.bezierCurveTo(33 * f - 10 + sway, 48, -5, 61, 0, 0)
        c.fillStyle = i % 2 ? flame : red
        c.fill()
        stroke(c, gold, 1.3)
        feather(c, x - 10 * f, y - 14, 23, 1.95 - f * .6)
      }
      wing(c, lift, beat)
      c.restore()
    }
    const body = c.createLinearGradient(0, -42, 0, 35)
    body.addColorStop(0, '#80142a')
    body.addColorStop(.6, flame)
    body.addColorStop(1, gold)
    c.beginPath()
    c.moveTo(0, 39)
    c.bezierCurveTo(-32, -7, 7, -26, -11, -34)
    c.lineTo(-26, -34)
    c.quadraticCurveTo(-16, -39, -14, -42)
    c.quadraticCurveTo(-7, -50, 6, -41)
    c.bezierCurveTo(21, -25, 3, -20, 12, 0)
    c.quadraticCurveTo(15, 13, 0, 39)
    c.fillStyle = body
    c.fill()
    stroke(c, gold, 1.3)
    dot(c, -10, -40, 1.6, ivory)
    for (let i = 0; i < 3; i++) feather(c, -6, -45, 21 + 6 * i, -.73 + i * .37)
    glow(c, 0, 1, 17, gold)
    star(c, 0, 1, 8)
  })
}

export function vermilion(c: Pen, t: number, origin: number) {
  const open = ease(t * 3)
  glow(c, 0, 0, 132 * open, '#931126')
  glow(c, 0, -9, 96 * open, flame)
  seal(c, 92 * open, t * 2.4)
  at(c, 0, 0, open, origin + 6 * t, () => {
    for (let i = 0; i < 9; i++) {
      c.rotate(tau / 9)
      const r = 108 + 8 * Math.sin(14 * t + i)
      ring(c, r, red + 'a6', 2.7, -.57, .51)
      ring(c, r - 2, gold, 1.6, -.63, .62)
      feather(c, r - 3, 0, 34, 2.02)
      glow(c, r, 0, 14, gold)
      star(c, r, 0, 5)
    }
  })
  bird(c, clamp((t - .08) / .92))
  shower(c, t, 124, 136)
}

export function shard(c: Pen, x: number, y: number, height: number, angle: number) {
  at(c, x, y, height / 50, angle, () => {
    const g = c.createLinearGradient(-10, -21, 9, -20)
    for (const [j, color] of [ink, teal, ice, frost, '#2762ad'].entries()) g.addColorStop(j / 4, color)
    c.beginPath()
    c.moveTo(0, 3)
    c.lineTo(-9, -14)
    c.lineTo(0, -50)
    c.lineTo(8, -11)
    c.closePath()
    c.fillStyle = g
    c.fill()
    stroke(c, teal, .85)
    c.beginPath()
    c.moveTo(-8, -14)
    c.lineTo(2, -22)
    c.lineTo(8, -11)
    c.moveTo(2, -22)
    c.lineTo(0, -50)
    stroke(c, ice, 1)
  })
}

export function vortex(c: Pen, t: number, origin: number) {
  const open = ease(t * 5)
  const shrink = 1 - ease((t - .61) * 3) * .93
  const turn = origin - 5.5 * t - 7 * t ** 4
  at(c, 0, 0, open * shrink, turn, () => {
    glow(c, 0, 0, 144, teal)
    glow(c, 0, 0, 93, ink)
    for (let i = 0; i < 9; i++) {
      c.rotate(tau / 9)
      const r = 107 + 12 * Math.cos(13 * t + i * 7)
      c.beginPath()
      c.moveTo(0, -r)
      c.bezierCurveTo(-80, -87, -95, 23, -1, 27)
      c.bezierCurveTo(-72, -12, -38, -67, 0, -r)
      const g = c.createLinearGradient(-30, -r, -5, 23)
      g.addColorStop(0, '#0858a814')
      g.addColorStop(.37, '#07548ecc')
      g.addColorStop(.78, '#42f5f8d1')
      g.addColorStop(1, ice)
      c.fillStyle = g
      c.fill()
      stroke(c, frost, 1)
      shard(c, 18, -r + 2, 28, -1.98)
      star(c, -30, -r * .8, 5, ice)
    }
    for (let i = 0; i < 48; i++) {
      const a = tau * i / 48 - t * (1 + noise(i))
      const d = 128 * (1 - ((noise(i + 67) + t * 1.6) % 1))
      const x = d * Math.cos(a)
      const y = d * Math.sin(a)
      if (i % 5) dot(c, x, y, 1.6, ice)
      else shard(c, x, y, 19, a - 1)
    }
    ring(c, 59, ice, 1.6)
    for (let i = 0; i < 3; i++) {
      c.rotate(tau / 3)
      pearl(c, 59, 0, 10, -turn)
    }
  })
  pearl(c, 0, 0, 8 + open * (15 + 13 * t), turn / 3)
  if (t > .62) {
    const release = ease((t - .62) * 2.9)
    ring(c, 112 * release, frost, 3 * (1 - release) + .4)
    star(c, 0, 0, 42 * Math.sin(release * Math.PI), ice)
  }
}

export function iceFlame(c: Pen, t: number) {
  const h = ease(t * 3.5)
  at(c, 0, 22, h, 0, () => {
    glow(c, 0, -16, 87, '#187cd2')
    at(c, 0, 0, 1, -.09, () => {
      c.scale(1, .28)
      seal(c, 85, -3 * t, true)
    })
    for (let i = -5; i <= 5; i++) {
      shard(c, i * 6.1, 0, 40 + 25 * Math.sin(8 * t + i) ** 2, i * .21)
    }
    for (let i = -3; i <= 3; i++) {
      const l = 98 - Math.abs(i) * 13 + Math.sin(i * 3 + t * 12) * 12
      const x = i * 8
      const w = Math.cos(t * 13 + i * 2.3) * 26
      const g = c.createLinearGradient(0, 7, 0, -l)
      g.addColorStop(0, ice)
      g.addColorStop(.55, i % 2 ? teal : frost)
      g.addColorStop(1, '#3060d596')
      c.beginPath()
      c.moveTo(x, 6)
      c.bezierCurveTo(x - 36, -32, x + w, -l * .7, x - w, -l)
      c.bezierCurveTo(x + w * 1.8, -l * .7, x + 8, -12, x, 6)
      c.fillStyle = g
      c.fill()
      stroke(c, ice, 1)
    }
    glow(c, 0, -10, 31, ice)
    star(c, 0, -10, 15, ice)
  })
  shower(c, t, 52, 113, true)
}
