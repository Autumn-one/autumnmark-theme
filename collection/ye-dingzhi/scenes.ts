import { clamp, ease, noise, tau, type Pen } from './api'
import { blue, burst, flame, gale, gleam, gold, ice, ink, leaf, line, mist, ramp, red, ring, slash, stamp, sweep, sword, white } from './ink'
import { corona } from './formations'
import type { chapters } from './techniques'

const roof = new Path2D('M-93 -53 Q-79 -43 -57 -50 Q-16 -55 0 -69 Q16 -55 57 -50 Q79 -43 93 -53 L71 -33 L-71 -33Z')
const peaks = new Path2D('M-135 46 L-97 14 L-90 18 L-69 -10 L-42 17 L-21 4 L-6 29 L33 -4 L46 6 L80 -25 L115 17 L125 24 L137 46Z')
const scabbard = new Path2D('M-8 -19 Q-13 -26 -8 -27 H8 Q13 -26 8 -19 L6 56 L0 66 L-6 56Z')
const drop = new Path2D('M0 -14 L12 0 L0 19 L-12 0Z')
const bowl = new Path2D('M-47 0 Q-40 27 -14 34 V39 H14 V34 Q40 27 47 0Z')
const hat = new Path2D('M-80 5 Q-52 -13 -10 -32 H10 Q51 -17 80 5 Q0 22 -80 5Z')

function mountains(c: Pen, t: number) {
  c.save()
  c.translate(0, 30 - ease(t * 3) * 20)
  stamp(c, peaks, '#5398c9aa', white, 1.2)
  c.scale(-.86, .73)
  c.translate(0, 18)
  stamp(c, peaks, '#1c4278d9', ice, 1.4)
  c.restore()
}

function leaves(c: Pen, t: number) {
  for (let i = 0; i < 15; i++) {
    const u = (noise(i) + t) % 1
    const y = 168 * (u - .5) + Math.sin(u * 10 + i) * 13
    leaf(c, (noise(i + 12) - .5) * 170 - y * .37, y, (4 + 5 * noise(i + 1)) * Math.sin(u * Math.PI), i + 6 * t)
  }
}

export function pendant(c: Pen, t: number) {
  c.save()
  c.translate(0, -32)
  c.rotate(Math.sin(t * 8) * .41 * (1 - t))
  ring(c, 0, 0, 32, ink, 7)
  ring(c, 0, 0, 32, '#a7d6ff', 4.5)
  sweep(c, 34, 3 + 4 * t, 1.62, 2.2, white)
  for (const d of [-1, 1]) {
    c.save()
    c.translate(d * 10, 27)
    c.rotate(-.18 * d)
    line(c, 0, 0, 0, 32, ink, 3)
    line(c, 0, 0, 0, 32, gold)
    c.translate(0, d > 0 ? 34 : 50)
    stamp(c, drop, ice, ink, 2)
    c.scale(.52, .65)
    stamp(c, drop, d > 0 ? blue : red, white, 1.8)
    c.restore()
  }
  gleam(c, 17, -26, 12 + Math.cos(t * 14) * 6)
  c.restore()
}

export function cleft(c: Pen, t: number) {
  const split = ease((t - .17) * 2)
  c.save()
  c.scale(.83, .83)
  for (const d of [-1, 1]) {
    c.save()
    c.translate(d * 27 * split, 0)
    c.beginPath()
    c.rect(0, -80, d * 140, 157)
    c.clip()
    mountains(c, t)
    c.restore()
  }
  c.restore()
  slash(c, t, -1.38, .9)
  sword(c, 0, 20 - 68 * split, Math.PI + .18, .92)
  burst(c, t, 25, 109, blue)
}

export function vow(c: Pen, t: number) {
  const wrap = ease(t * 1.97)
  const turn = t * 4
  for (let s = 0; s < 2; s++) {
    c.beginPath()
    for (let j = 0; j < 100 * wrap; j++) {
      const a = j * tau / 99
      const x = Math.cos(a + turn) * 95
      const y = Math.sin(2 * (a + turn)) * 36 + (s ? -1 : 1) * 5 * Math.sin(12 * (a + turn))
      c.lineTo(x, y)
    }
    c.lineWidth = 5
    c.strokeStyle = s ? red : ink
    c.stroke()
    c.lineWidth = 1
    c.strokeStyle = s ? gold : ice
    c.stroke()
    gleam(c, Math.cos(tau * wrap + turn) * 95, Math.sin(2 * (tau * wrap + turn)) * 36, 9)
  }
  c.scale(.76, .76)
  pendant(c, t)
  burst(c, t, 22, 126)
}

export function gates(c: Pen, t: number) {
  const open = ease(ramp(t, .18, .78))
  const rise = ease(t * 3.65)
  c.scale(rise, rise)
  mist(c, 0, -12, 109, gold, white)
  mountains(c, t)
  c.save()
  c.globalAlpha *= 1 - .81 * open
  stamp(c, roof, ink, gold, 1.5)
  line(c, -76, -38, 76, -38, red, 4)
  for (const d of [-1, 1]) {
    c.save()
    c.scale(d, 1)
    line(c, 58, -33, 58, 49, ink, 10)
    line(c, 54, -29, 54, 48, gold, 2.5)
    line(c, 49, 49, 65, 49, ink, 6)
    c.translate(53, 0)
    c.scale(1 - .98 * open, 1)
    c.fillStyle = '#991c24'
    c.fillRect(-53, -33, 52, 80)
    c.strokeStyle = gold
    c.strokeRect(-49, -30, 43, 73)
    ring(c, -40, 7, 5, gold, 2)
    c.restore()
  }
  c.restore()
  sword(c, 0, 59 - 44 * open, .17, open * 1.23)
  leaves(c, t)
  burst(c, t, 36, 127)
}

export function sheathe(c: Pen, t: number) {
  const close = ease(ramp(t, .09, .78))
  c.rotate(.86)
  c.translate(0, 34 - close * 21)
  sword(c, 0, -96 + 60 * close, Math.PI, .95)
  stamp(c, scabbard, ink, gold, 2)
  for (let i = 0; i < 6; i++) line(c, -6, -19 + 11 * i, 6, -16 + 11 * i, i % 2 ? blue : gold, 1.6)
  c.translate(0, -26)
  gleam(c, 0, 0, 26 * Math.sin(close * 2.91), white)
  burst(c, t, 35, 104, blue, true)
  if (t > .38) slash(c, (t - .38) * 1.65, .1, .83, ink)
}

function lantern(c: Pen, x: number, y: number, r: number) {
  c.save()
  c.translate(x, y)
  c.scale(r, r)
  mist(c, 0, 0, 25, flame, gold)
  c.beginPath()
  c.roundRect(-9, -13, 18, 25, 5)
  c.fillStyle = '#c8341a'
  c.fill()
  c.strokeStyle = '#832129'
  c.stroke()
  line(c, -6, -13, 6, -13, gold, 2)
  line(c, -7, 12, 7, 12, gold, 2)
  line(c, 0, 12, 0, 21, red, 1.8)
  mist(c, 0, 0, 12, gold, white)
  c.restore()
}

export function lights(c: Pen, t: number) {
  for (let i = 0; i < 25; i++) {
    const u = (t * .93 + noise(i + 14)) % 1
    lantern(c, (noise(i + 3) - .5) * 187 + Math.sin(i + u * 6) * 11, 100 - u * 205, (.42 + noise(i) * .75) * Math.sin(u * Math.PI))
  }
  burst(c, t, 51, 139)
}

export function stillWater(c: Pen, t: number) {
  mist(c, 0, -12, 77, '#367dad', ink)
  c.beginPath()
  c.arc(0, -12, 31 * ease(t * 3), 0, tau)
  c.fillStyle = '#fff6c4'
  c.fill()
  for (let i = 0; i < 14; i++) {
    const y = 22 + i * 3.8
    const x = 7 * Math.sin(i * 71 + t * 11)
    const w = (15 - i) * 2 * (.74 + .3 * Math.cos(i + t * 8))
    line(c, x - w, y, x + w, y, i % 2 ? gold : ink, 1.6)
  }
  for (let i = 0; i < 3; i++) ring(c, 0, 33 + i * 8, 100 * ((t + i / 3) % 1), blue, 1.2, .13)
}

export function chapter(c: Pen, kind: typeof chapters[number], t: number) {
  const u = ease(t * 3)
  c.scale(u, u)
  switch (kind) {
    case 'pass':
      mountains(c, t)
      c.rotate(-.09 + .24 * Math.sin(t * 4))
      stamp(c, hat, '#af6437', ink, 1.8)
      for (let i = -6; i <= 6; i++) line(c, i * 2, -28, i * 11, 9 - i * i / 12, gold, 1.7)
      sweep(c, 80, t * 4, 2.6, 5, ink)
      leaves(c, t)
      break
    case 'tavern':
      stillWater(c, t)
      stamp(c, bowl, '#233561', gold, 2)
      ring(c, 0, 0, 47, white, 2.4, .12)
      for (let i = 0; i < 18; i++) {
        const p = clamp(t * 1.44 - noise(i) * .37)
        const x = (noise(i + 1) - .5) * 157 * p
        const y = -Math.sin(p * Math.PI) * (28 + noise(i + 9) * 57)
        mist(c, x, y, 7, ice, blue)
      }
      break
    case 'trial':
      for (let i = -2; i <= 2; i++) sword(c, 0, 28, i * (.24 + .26 * u) + .13 * Math.sin(t * 8), 1.34 - .27 * Math.abs(i), i % 2 !== 0)
      gale(c, t * 5, 87, ink)
      burst(c, t, 46, 114, blue)
      break
    case 'fire':
      c.rotate(-1.26)
      mist(c, 0, 0, 92, flame, '#91252c')
      sword(c, 0, 63, 0, 1.87)
      for (let i = 0; i < 14; i++) gleam(c, 13 * Math.sin(t * 19 + i), -78 + 10 * i, 7 + 5 * Math.cos(i + t * 21), gold)
      burst(c, t, 67, 119)
      slash(c, t, 1.57, .88, flame)
      break
    case 'whisper':
      stillWater(c, t)
      leaves(c, t)
      break
    case 'wrath':
      mist(c, 0, 0, 103, '#9f0415', ink)
      corona(c, t * 2, 60, 22)
      for (let i = 0; i < 3; i++) ring(c, 0, 0, 52 + 5 * i, i % 2 ? white : gold, 1.5)
      for (let i = 0; i < 6; i++) sword(c, 0, 0, i * tau / 6 + t * 2.4, .62, true)
      gleam(c, 0, 0, 28, white)
      burst(c, t, 63, 128, red)
      break
    case 'oath':
      mountains(c, t)
      gale(c, t * 4, 96, blue)
      for (const sign of [-1, 1]) sword(c, sign * 25, 44, sign * (.57 - .43 * u), 1.37, sign === -1)
      burst(c, t, 50, 117)
      break
  }
}
