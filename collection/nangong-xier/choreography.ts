import { clamp, ease, noise, tau, type Pen } from './api'
import { arcCut, breaker, crown } from './currents'
import { aqua, butterfly, gold, iris, jade, line, loop, mist, pearl, plum, pulse, ripples, spray, star, stroke, swallow, sword, tint } from './ink'

export function gather(c: Pen, seconds: number) {
  const strength = clamp(seconds / 1.4)
  const radius = 45 + 51 * strength
  tint(c, 0, 0, radius * 1.2, '#b98df2')
  for (let i = 0; i < 55; i++) {
    const k = (noise(i) + seconds * (.77 + .36 * noise(i + 11))) % 1
    const a = i * 2.4 + k * 1.6
    const x = Math.cos(a) * (1 - k) * 119
    const y = Math.sin(a) * (1 - k) * 103 - 21 * (1 - k)
    line(c, x, y, x * .88, y * .88 + 6 * (1 - k), i % 2 ? jade : iris, pulse(k) * 1.48 + .01)
    if (i % 3 === 0) star(c, x, y, pulse(k) * 5)
  }
  for (let i = 0; i < 3; i++) breaker(c, seconds * 3.6 + i * tau / 3, radius, 11, 1.7, i === 1)
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8 - Math.PI / 2
    const r = radius + 17
    const bright = clamp(strength * 8 - i)
    star(c, Math.cos(a) * r, Math.sin(a) * r, 3 + 11 * bright, bright > 0 ? gold : iris, a)
  }
  sword(c, 0, -9 + 3 * Math.sin(seconds * 6), 96 + 40 * strength, Math.PI / 2, true)
  star(c, 0, 46 + 24 * strength, 12 + 7 * Math.sin(seconds * 6), pearl)
  if (strength === 1) loop(c, 0, 0, 113, 113, '#e1ac47', 1)
}

export function cleave(c: Pen, t: number, power: number) {
  const k = ease(t * 2.85)
  const impact = clamp((t - .19) * 1.25)
  tint(c, 0, 0, 109 * pulse(t), '#79dbed')
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    c.translate(14 + 31 * impact, 20)
    breaker(c, -.86 - 1.73 * impact, 67 * k, 20 + 12 * power, k * 2.93)
    breaker(c, -.34 - impact, 78 * k, 12, 2.34 * k, true)
    c.restore()
  }
  ripples(c, 0, 19, 133, impact)
  spray(c, impact, Math.round(38 + power * 69), 121, 104)
  const drop = 128 * k - 134
  arcCut(c, -7, 0, 121, Math.PI / 2, t, iris)
  sword(c, 0, drop, 153, Math.PI / 2, true)
  star(c, 0, 20, 41 * pulse(impact * 2), pearl)
  if (power > .72) {
    for (let i = 0; i < 5; i++) {
      const k = clamp(1.6 * impact - i * .12)
      arcCut(c, 0, i * 6 - 12, 116, (i - 2) * .43, k, i % 2 ? iris : jade)
    }
  }
}

export function swordRain(c: Pen, t: number) {
  c.save()
  c.rotate(.23)
  for (let i = 0; i < 15; i++) {
    const x = (i - 7) * 13.2
    const k = clamp(t * 2.08 - noise(i) * .92)
    const y = -97 + 133 * clamp(k * 1.58) ** 2 + noise(i + 3) * 27
    c.save()
    c.globalAlpha *= pulse(k) ** .44
    line(c, x, -120, x, y, '#955ddb83', 2.1)
    line(c, x, -119, x, y, pearl, .73)
    sword(c, x, y, 41 + 28 * noise(i + 3), Math.PI / 2)
    ripples(c, x, y + 29, 32, (k - .61) * 2.6)
    c.restore()
  }
  c.restore()
  spray(c, clamp((t - .3) * 1.57), 72, 108, 75)
}

export function call(c: Pen, t: number, flock: boolean) {
  const rise = ease(t * 1.82)
  const r = 86 * rise
  tint(c, 0, 0, 95 * pulse(t), '#e8c6fc')
  for (let i = 0; i < 3; i++) {
    const k = clamp(t * 1.5 - .18 * i)
    loop(c, 0, 0, 84 * k, 55 * k, i % 2 ? iris : gold, .13 + pulse(k), i * 1.04 + t)
  }
  for (let i = 0; i < (flock ? 10 : 6); i++) {
    const a = i * 2.398 - t * tau * .9
    const d = (.38 + noise(i) * .94) * r
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d * .68 - t * 19
    c.beginPath()
    c.arc(0, 0, d, a, a + 1)
    stroke(c, '#dca35694', .71)
    if (flock) swallow(c, x, y, 18 + 18 * noise(i + 4), a - 1.5, t * 30 + i)
    else butterfly(c, x, y, 16 + 15 * noise(i + 4), a + .32, t * 13 + i)
  }
  if (flock) swallow(c, 6, -7, 55 * rise, -.45, t * 24)
  else butterfly(c, 0, 0, 74 * rise, -.25, t * 8)
  spray(c, t, 48, 95, 73, gold)
}

export function pavilion(c: Pen, t: number) {
  const k = ease(t * 2.7)
  tint(c, 0, -7, 102 * k, '#ffdead')
  loop(c, 0, -7, 69 * k, 69 * k, gold, 1.4)
  loop(c, 0, -7, 64 * k, 64 * k, iris, .65)
  c.save()
  c.scale(k, k)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let tier = 0; tier < 2; tier++) {
      const w = 67 + tier * 28
      const y = -67 + tier * 34
      c.beginPath()
      c.moveTo(0, y)
      c.quadraticCurveTo(w * .44, y + 35, w, y + 18)
      c.quadraticCurveTo(w * .91, y + 38, 0, y + 31)
      c.fillStyle = tier === 0 ? plum : iris
      c.fill()
      stroke(c, gold, 1)
      for (let i = 1; i < 9; i++) {
        const x = w * i / 10
        line(c, x, y + 32, x * .84, y + 12 + 13 * Math.sin(i / 4), '#e3b5e5', .75)
      }
      line(c, w - 5, y + 25, w - 5, y + 37, iris, .85)
      star(c, w - 5, y + 37, 6, gold)
      line(c, w * .52, y + 31, w * .52, y + (tier ? 87 : 56), plum, 4.2)
      line(c, w * .52, y + 31, w * .52, y + (tier ? 87 : 56), gold, 1.12)
    }
    const door = 31 * ease((t - .16) * 2.6)
    for (let i = 0; i < 6; i++) {
      const x = door + (45 - door) * i / 6
      line(c, x, 1, x, 54, i === 0 ? gold : '#6a3391bc', i === 0 ? 2 : 1.3)
    }
    for (const y of [7, 14, 42, 49]) line(c, door, y, 47, y, iris, 1.4)
    c.restore()
  }
  star(c, 0, -68, 13, pearl)
  c.restore()
  ripples(c, 0, 55, 117, t)
}

export function sunset(c: Pen, t: number, boat: boolean) {
  const k = ease(t * 2)
  const y = 12 - k * 43
  tint(c, 0, y, 94 * k, boat ? '#ffba76' : '#bda9ff')
  loop(c, 0, y, 44 * k, 44 * k, gold, 1.3)
  c.fillStyle = boat ? '#ffe3afe6' : '#fff9eb'
  c.fill()
  for (let i = 0; i < 19; i++) {
    const w = 18 + 82 * noise(i)
    const a = 15 * Math.sin(i + t * 4)
    line(c, a - w, 20 + 3 * i, a + w, 20 + 3 * i, i % 2 ? '#378c9d96' : '#9154bb95', 1.1)
    star(c, a + w * .49 * Math.sin(i), 20 + i * 3, 2 + 2 * Math.sin(i + t * 12))
  }
  if (!boat) return
  c.save()
  c.translate(t * 155 - 75, 24 + Math.sin(t * 11) * 2)
  c.fillStyle = plum
  c.fill(new Path2D('M-32 -5Q-12 1 32 -6L19 5H-19Z'))
  c.fillStyle = iris
  c.fill(new Path2D('M-4 -60Q-32 -34 -25 -9L-4 -11ZM0 -54Q22 -27 21 -11L0 -9Z'))
  line(c, -3, -62, -3, -2, gold, 1.4)
  for (let i = 1; i < 6; i++) line(c, -20, -12 - i * 5, 15, -14 - i * 5, mist, .6)
  c.restore()
}

export function heart(c: Pen, t: number, inner: boolean) {
  const r = ease(t * 2.7)
  tint(c, 0, 0, 101 * r, '#a580ec')
  if (!inner) crown(c, 0, 0, 101 * r, 1, -t)
  for (let i = 0; i < 8; i++) {
    const a = i * tau / 8 + t * 1.48
    loop(c, Math.cos(a) * 33 * r, Math.sin(a) * 33 * r, r * (inner ? 61 : 45), r * 18, i % 2 ? iris : gold, 1, a)
    star(c, Math.cos(a) * r * 76, Math.sin(a) * r * 76, 6, pearl, a)
  }
  if (inner) {
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 - t
      butterfly(c, Math.cos(a) * r * 80, Math.sin(a) * r * 80, 23, a - 1, 12 * t + i)
    }
  }
  butterfly(c, 0, 0, (inner ? 61 : 74) * r, -.24, t * 7)
}

export function seal(c: Pen, t: number, saved: boolean) {
  const k = ease(t * 3.7)
  c.save()
  c.scale(k, k)
  c.rotate(-.12)
  tint(c, 0, 0, 76, '#e9ccff')
  if (saved) {
    c.fillStyle = plum
    c.beginPath()
    c.roundRect(-33, -49, 66, 98, 12)
    c.fill()
    stroke(c, gold, 3)
    c.strokeStyle = '#ffe7aa'
    c.lineWidth = 1.1
    c.strokeRect(-28, -44, 56, 88)
    c.fillStyle = pearl
    c.textAlign = 'center'
    c.font = 'bold 39px STKaiti,KaiTi,serif'
    c.fillText('南', 0, -6)
    c.fillText('宫', 0, 34)
    butterfly(c, 33, -34, 52, .72, t * 9)
  } else {
    crown(c, 0, 0, 71, 1, -t * 2)
    line(c, -34, 0, -16, 24, iris, 8)
    sword(c, 7, 2, 92, -.8, true)
    star(c, 46, -37, 14, aqua)
  }
  c.restore()
  spray(c, t, 36, 87, 76, gold)
}
