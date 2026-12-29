import { ease, noise, tau, type Pen } from './api'
import { at, blue, crescent, disc, fill, flash, gold, halo, ink, line, rose, white, wine } from './ink'

export function narcissus(c: Pen, t: number) {
  for (let i = 0; i < 6; i++) {
    const spread = ease(2.1 * t - (i % 2) * .33)
    at(c, 0, 0, spread, i * tau / 6 + t * .82, () => {
      c.beginPath()
      c.moveTo(0, 0)
      c.bezierCurveTo(-37, -32, -16, -59, 4, -73)
      c.bezierCurveTo(23, -51, 33, -20, 0, 0)
      const petal = c.createLinearGradient(0, 0, 0, -71)
      petal.addColorStop(0, '#f69a88')
      petal.addColorStop(.59, '#fff9e6')
      petal.addColorStop(1, '#fff4f6')
      fill(c, petal)
      line(c, wine, 1.55)
      c.beginPath()
      c.moveTo(0, -14)
      c.quadraticCurveTo(-4, -37, 3, -59)
      line(c, '#ed9b7a', 1.3)
    })
  }
  disc(c, 0, 0, 22 * ease(4 * t), '#df5c2a')
  for (let i = 0; i < 6; i++) {
    const a = i * tau / 6 + t
    disc(c, 15 * Math.cos(a), 15 * Math.sin(a), 10 * ease(t * 3), gold)
  }
  flash(c, 0, 0, 16, gold)
}

export function cup(c: Pen, t: number) {
  c.fillStyle = ink
  c.fillRect(-14, 19, 28, 8)
  c.fillStyle = gold
  c.fillRect(-13, 23, 26, 2)
  c.beginPath()
  c.moveTo(-49, -10)
  c.bezierCurveTo(-39, 31, 39, 31, 49, -10)
  fill(c, '#fff4dc')
  line(c, blue, 2)
  c.beginPath()
  c.ellipse(0, -10, 49, 10, 0, 0, tau)
  fill(c, white)
  line(c, blue, 2)
  c.beginPath()
  c.ellipse(0, -8, 42, 6, 0, 0, tau)
  fill(c, '#fbb25f')
  line(c, '#cf6334', 1)
  c.beginPath()
  c.moveTo(-39, 2)
  c.quadraticCurveTo(0, 14, 39, 2)
  line(c, rose, 2)
  for (let i = 0; i < 12; i++) {
    const a = (t + noise(i)) % 1
    const x = (noise(i + 37) - .5) * 130 * a
    const y = -9 - 64 * Math.sin(a * Math.PI) * noise(i + 14)
    disc(c, x, y, 1 + 2 * noise(i + 7), '#e07f2e')
  }
  flash(c, 31 * Math.cos(t * 8), -9, 11)
}

export function moon(c: Pen, t: number) {
  at(c, 0, -18, ease(3 * t), 0, () => {
    disc(c, 0, 0, 59, '#345673da')
    disc(c, 0, 0, 54, '#779cb7')
    disc(c, 0, -5, 46, '#fff2cd')
    halo(c, 14, -7, 45, '#ffd090')
    for (let i = 0; i < 4; i++) {
      flash(c, Math.sin(i * 2.47) * 48, Math.cos(i * 2.47) * 48, 6 + Math.sin(t * 16 + i) * 4)
    }
  })
  at(c, 0, 40, 1, 0, () => {
    c.scale(1, .21)
    for (let i = 0; i < 4; i++) {
      const u = (t + i / 4) % 1
      crescent(c, 18 + 96 * u, i * 3 + 4 * t, 5.4, 10 * (1 - u), i % 2 ? blue : '#e49044')
    }
  })
}

export function persimmons(c: Pen, t: number) {
  c.beginPath()
  c.moveTo(-109, 31)
  c.bezierCurveTo(-51, 13, -53, -21, -16, -43)
  c.lineTo(29, -71)
  line(c, ink, 4)
  c.beginPath()
  c.moveTo(-32, -31)
  c.lineTo(8, -19)
  c.lineTo(43, -30)
  line(c, ink, 2.3)
  for (const [i, x] of [-7, 36].entries()) {
    at(c, x, i ? -13 : 9, i ? .69 : 1, Math.cos(8 * t) * .19, () => {
      disc(c, 0, 0, 25, '#b3402a')
      disc(c, 1, -3, 23, '#fb8625')
      disc(c, 7, -9, 10, '#ffc949')
      flash(c, 14, -9, 7)
      c.fillStyle = '#28484a'
      c.fill(new Path2D('M0-23Q12-38 23-13L5-18L0-12L-7-18L-20-13Q-13-35 0-23Z'))
    })
  }
}
