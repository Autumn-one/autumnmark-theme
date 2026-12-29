import { clamp, ease, noise, tau, type Pen } from './api'
import { blue, crescent, disc, fill, flame, glint, gold, haze, ice, ink, jade, light, path, ring, shower, spark, stroke, wake } from './brush'

export function ripples(c: Pen, t: number, y: number, size: number, count = 4) {
  c.save()
  c.translate(0, y)
  c.scale(1, .21)
  for (let i = 0; i < count; i++) {
    const u = (t + i / count) % 1
    c.save()
    c.globalAlpha *= Math.sin(u * Math.PI)
    ring(c, u * size, blue, 2.7)
    ring(c, u * size + 2, ice, 1.8)
    ring(c, u * size + 5, jade, 2, Math.PI * 1.5 + u, u * 4)
    c.restore()
  }
  c.restore()
}

export function iris(c: Pen, t: number, opening: number) {
  c.save()
  c.scale(1, Math.max(.01, opening))
  c.beginPath()
  c.moveTo(-95, -10)
  c.bezierCurveTo(-50, -15, -24, -81, 95, -12)
  c.bezierCurveTo(49, -2, 19, 65, -71, 4)
  c.closePath()
  const sclera = c.createLinearGradient(0, -35, 0, 39)
  sclera.addColorStop(0, '#184775')
  sclera.addColorStop(.5, '#f5ffff')
  sclera.addColorStop(1, '#71b7d8')
  fill(c, sclera)
  stroke(c, ink, 2.6)
  c.save()
  c.clip()
  c.translate(6 * Math.sin(t * tau), -6)
  const pupil = c.createRadialGradient(0, 0, 1, 0, 0, 40)
  pupil.addColorStop(0, '#1b0b23')
  pupil.addColorStop(.34, '#08192b')
  pupil.addColorStop(.39, '#41dcfe')
  pupil.addColorStop(.58, '#107ba8')
  pupil.addColorStop(.82, '#0a3152')
  pupil.addColorStop(1, '#180a29')
  disc(c, 0, 0, 40, pupil)
  for (let i = 0; i < 58; i++) {
    const a = i * tau / 58 - t * 2
    const d = 17 + 17 * noise(i)
    c.beginPath()
    c.moveTo(14 * Math.cos(a), 14 * Math.sin(a))
    c.lineTo(d * Math.cos(a), d * Math.sin(a))
    stroke(c, i % 3 ? '#71f6fc70' : '#ffffff89', .72)
  }
  ring(c, 14, gold, 1)
  flame(c, 0, 9, 24, t * 2)
  disc(c, -14, -13, 4, '#faffff')
  disc(c, -10, -18, 1.9, ice)
  spark(c, 15, 7, 6, true)
  c.restore()
  path(c, 'M-106 -26C-76 -13 -39 -87 68 -36L91 -44L74 -29L112 -36L83 -20L103 -18L86 -8Q17 -54 -44 -22Q-99 1 -106 -26', '#32132b', gold, .86)
  path(c, 'M-100 -21Q-89 -36 -63 -38Q-79 -29 -86 -19Q-57 -51 -4 -49Q-52 -47 -74 -28Z', '#bd1a2b')
  c.restore()
}

export function crystal(c: Pen, u: number, count: number, radius: number, spin = 0) {
  const burst = u * u
  for (let i = 0; i < count; i++) {
    const a = tau * i / count + spin
    const r = radius * (.83 + noise(i + 36) * .26) + burst * (41 + noise(i) * 82)
    c.save()
    c.translate(Math.cos(a) * r, Math.sin(a) * r + 21 * burst)
    c.rotate(a + u * (noise(i + 7) - .5) * 11)
    const size = .42 + noise(i + 18) * .77
    c.scale(size, size * Math.cos(i * 2 + u * 5))
    c.globalAlpha *= 1 - u ** 3
    path(c, 'M-22 3L5 -13L21 -4L9 13Z', '#58c3e8a1', blue, .86)
    path(c, 'M-22 3L6 -3L9 13Z', '#fafaffda', jade, .5)
    path(c, 'M5 -13L6 -3L21 -4Z', '#186198cc', ice)
    if (i % 3 === 0) spark(c, 5, -13, 6, true)
    c.restore()
  }
}

export function memories(c: Pen, t: number, origin: number) {
  const open = ease((t - .12) / .32)
  const shatter = clamp((t - .59) / .41)
  const reveal = ease(t * 3.6)
  const a = origin - tau * t * 1.63
  haze(c, 0, 0, 145 * reveal, '#105890', '#280f32')
  wake(c, a, 102 * reveal, t, true)
  crystal(c, shatter, 30, 80 * reveal, a * .56)
  for (let j = 0; j < 3; j++) {
    const angle = a + j * tau / 3
    crescent(c, 103 * reveal, angle, 1.96, 17 * reveal, true)
    crescent(c, 114 * reveal, angle + .6, 1.36, 5 * reveal)
    spark(c, 97 * Math.cos(angle), 97 * Math.sin(angle), 11, true)
  }
  c.save()
  c.scale(reveal, reveal)
  c.globalAlpha *= 1 - shatter
  iris(c, t, open * (1 - ease(shatter * 1.65)))
  c.restore()
  ripples(c, t * 1.7, 57, 99 * reveal)
  if (shatter > 0) {
    glint(c, Math.sin(shatter * Math.PI) * 127, true)
    shower(c, shatter, 68, 142, true, -1.4)
    haze(c, 0, 0, 56 * Math.sin(shatter * Math.PI), '#12a3f3', light)
  }
}

export function prison(c: Pen, t: number, leaving: boolean) {
  const time = leaving ? 1 - t : t
  const open = clamp((time - .22) / .78)
  const crown = 58 * ease(time * 5)
  const rise = ease(open * 1.32)
  ripples(c, time * 1.42, 48, 123)
  c.save()
  c.scale(.8 + .2 * rise, 1.1)
  if (open < .72) {
    c.save()
    c.globalAlpha *= 1 - ease(open * 1.39)
    disc(c, 0, 0, crown, '#23b3d244')
    ring(c, crown, blue, 2)
    ring(c, Math.max(0, crown - 4), jade, 1)
    for (let i = -2; i <= 2; i++) {
      c.beginPath()
      c.ellipse(0, 0, Math.abs(i * 21), crown, 0, 0, tau)
      stroke(c, '#1679a7ad', 1.25)
    }
    c.restore()
  }
  crystal(c, open, 21, crown, open * .6)
  c.restore()
  haze(c, 0, 26 - 46 * rise, 24 + 27 * rise)
  flame(c, 0, 43 - 26 * rise, 24 + 68 * rise, time * 2)
  for (let i = 0; i < 2; i++) {
    crescent(c, 79 * rise, i * Math.PI + rise * 4.7, 2.4, rise * 14, true)
  }
  shower(c, time, 55, 112, true)
}
