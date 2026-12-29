import { clamp, ease, noise, tau, type Pen } from './api'
import { crescent, disc, fill, flame, fuse, glint, gold, haze, ink, light, orange, pin, red, ring, shower, spark, stroke, wake } from './brush'

export function formation(c: Pen, size: number, angle: number, power: number, clock: number) {
  c.save()
  c.rotate(angle)
  c.scale(size / 100, size / 100)
  const glow = c.createRadialGradient(0, 0, 1, 0, 0, 99)
  glow.addColorStop(0, '#ff701422')
  glow.addColorStop(.48, '#881523ad')
  glow.addColorStop(.76, '#330d22db')
  glow.addColorStop(1, '#b62a0f00')
  disc(c, 0, 0, 99, glow)
  ring(c, 89, red, 2.5)
  ring(c, 89, light, 1.2)
  ring(c, 94, gold, 1.3, tau * power)
  ring(c, 57, gold, .8)
  ring(c, 34, orange, 2)
  ring(c, 31, light, .6)
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    const on = power >= (i + 1) / 6
    c.beginPath()
    c.moveTo(72, 0)
    c.quadraticCurveTo(-4, 60, -36, 62.35)
    stroke(c, '#ef8725', 1.25)
    c.beginPath()
    c.moveTo(76, 0)
    c.bezierCurveTo(58, 8, 44, -22, 19, -19)
    c.bezierCurveTo(40, -30, 64, -21, 72, 0)
    fill(c, '#ff541456')
    stroke(c, '#ffcd6c', .7)
    ring(c, 82, orange, 1, .74, .31)
    for (let j = 1; j < 8; j++) {
      const a = j * tau / 48
      const x = Math.cos(a)
      const y = Math.sin(a)
      c.beginPath()
      c.moveTo(91 * x, 91 * y)
      const r = j === 4 ? 102 : 94
      c.lineTo(r * x, r * y)
      stroke(c, j === 4 ? orange : gold, 1.36)
    }
    c.save()
    c.translate(72, 0)
    disc(c, 0, 0, 14, on ? red : ink)
    ring(c, 15, on ? light : '#e09249', 1.45)
    ring(c, 12, gold, .7)
    if (on) {
      haze(c, 0, 0, 26)
      c.rotate(Math.PI / 2)
      flame(c, 0, 10, 27, clock + i)
    } else disc(c, 0, 0, 4.5, '#d78a53')
    c.restore()
  }
  c.restore()
}

export function charge(c: Pen, clock: number, power: number) {
  const full = power === 1
  const size = 70 + power * 23
  const angle = -Math.PI / 2 + clock * .63
  formation(c, size, angle, power, clock)
  for (let k = 0; k < 6; k++) {
    const a = angle + k * tau / 6
    const r = size * .72
    pin(c, r * Math.cos(a), r * Math.sin(a), a, 24 + power * 15)
  }
  const pulse = Math.sin(clock * 9)
  haze(c, 0, 0, 36 + 24 * power)
  flame(c, 0, 19, 29 + 28 * power + pulse * 3, clock)
  if (full) {
    glint(c, 141)
    ring(c, 105 + pulse, orange, 1.45)
    ring(c, 108 - pulse, gold)
    for (let i = 0; i < 3; i++) crescent(c, 117, clock * 2 + i * tau / 3, 1.6, 6)
  }
  for (let i = 0; i < 29; i++) {
    const u = (clock * .93 + noise(i)) % 1
    const a = i * 4 + u * 2
    const d = (1 - u) * 108 + 15
    disc(c, d * Math.cos(a), d * Math.sin(a), .5 + 1.1 * u, i % 2 ? gold : orange)
  }
}

export function blades(c: Pen, t: number, origin: number) {
  const appear = ease(t / .28)
  const flight = clamp((t - .58) / .32)
  const turn = origin + tau * (1.47 * t + 1.15 * t * t)
  wake(c, turn, 98 * appear, t)
  formation(c, 74 * appear, turn * .42, clamp(t / .34), t * 3)
  c.save()
  c.rotate(turn * .42)
  for (let k = 0; k < 6; k++) {
    c.rotate(tau / 6)
    const d = 54 * appear + 83 * flight ** 2
    pin(c, d, 0, 0, (28 + 17 * flight) * appear)
    if (flight > 0) {
      c.beginPath()
      c.moveTo(50, 0)
      c.lineTo(d, 0)
      fuse(c, false, 1.26)
    }
  }
  c.restore()
  for (let i = 0; i < 2; i++) {
    const a = turn + i * Math.PI
    const r = (93 + 6 * Math.sin(19 * t) - flight * 30) * appear
    crescent(c, r, a - 2.95, 2.97, appear * 19)
    crescent(c, r + 15, a - 2.84, 2.11, 5.3)
    c.save()
    c.rotate(a)
    for (let j = 1; j <= 8; j++) {
      c.rotate(-.255)
      flame(c, r, 0, (35 - j * 2) * appear, t * 7 + j)
    }
    c.restore()
    pin(c, r * Math.cos(a), r * Math.sin(a), a + 1.91, 76 * appear, true)
    spark(c, r * Math.cos(a), r * Math.sin(a), 16)
  }
  haze(c, 0, 0, 45 + 42 * flight)
  flame(c, 0, 19, 56 * appear, t * 4)
  shower(c, t, 92, 135, false, 4)
  if (t > .58) shower(c, (t - .58) / .42, 48, 142)
}

export function cross(c: Pen, t: number) {
  const swing = ease(t / .43)
  const impact = ease((t - .32) / .44)
  const retreat = ease((t - .71) / .29)
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    c.rotate(-2.92 + 2.06 * swing + .24 * impact)
    const r = 79 + 10 * impact
    crescent(c, r, -2.72, 2.85, 16 * swing)
    pin(c, -57 - 46 * retreat, 0, 0, 151 * swing, true)
    c.restore()
  }
  if (impact > 0) {
    ring(c, 112 * impact, '#ff7c28a3', 3 - 2 * impact)
    haze(c, 0, 0, 75 * (1.2 - impact))
    glint(c, 143 * Math.sin(Math.PI * impact))
    spark(c, 0, 0, 45 * (1.2 - impact))
    shower(c, (t - .32) / .68, 80, 134)
  }
}

export function arrows(c: Pen, t: number, power: number, radial = false) {
  const count = radial ? 18 : 1 + 2 * Math.round(power * 3)
  const bloom = ease(t / .26)
  if (radial) {
    wake(c, t * 5, bloom * 96, t)
    formation(c, 75 * bloom, t * 2, clamp(t * 4), t * 2)
  }
  for (let i = 0; i < count; i++) {
    const phase = clamp((t - (radial ? .18 + i % 3 * .085 : i % 2 * .09)) * 1.6)
    const aim = radial ? i * tau / count + t * (1 - phase) : (i - count / 2 + .5) * .27 - Math.PI / 2
    const travel = (radial ? 31 : -35) + 133 * phase ** 2
    c.save()
    c.rotate(aim)
    c.translate(travel, 0)
    c.globalAlpha *= 1 - ease((phase - .74) / .26)
    c.beginPath()
    c.moveTo(-14 - phase * 74, (i % 2 ? 1 : -1) * phase * 9)
    c.quadraticCurveTo(-20, 0, 20, 0)
    fuse(c, false, radial ? .95 : 1.45)
    pin(c, 0, 0, 0, (radial ? 41 : 68) * bloom)
    c.rotate(-Math.PI / 2)
    flame(c, 0, 0, (radial ? 33 : 46) * bloom, t * 5 + i)
    c.restore()
  }
  haze(c, 0, 0, (radial ? 79 : 44) * (1 - t))
  shower(c, t, radial ? 97 : 34, 110)
}

export function shield(c: Pen, t: number) {
  const size = ease(t * 3.6) * (1 - .25 * t)
  c.save()
  c.scale(size * .86, size)
  c.rotate(-.22)
  formation(c, 100, t * 1.9, clamp(t * 3.1), t * 2)
  for (let i = 0; i < 3; i++) crescent(c, 104, i * tau / 3 - 4 * t, 1.96, 12)
  flame(c, 0, 32, 81, t * 2)
  c.restore()
  shower(c, t, 32, 125)
}
