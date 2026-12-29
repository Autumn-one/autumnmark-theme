import { clamp, ease, noise, type Pen, tau } from './api'
import { crystal, dust, flare, glow, gold, gradient, jade, line, metal, pearl, polygon, rim, setting, star } from './jewels'

function petals(c: Pen, n: number, size: number, turn: number, open: number, inner: boolean) {
  c.save()
  c.rotate(turn)
  const edge = metal(c, size)
  const petal = gradient(c, 0, 0, 0, -size, '#9967e6', inner ? '#ffd0ed' : '#cab9ff', '#fffefe', '#d5eeff')
  const facet = gradient(c, 0, 0, 0, -size, '#8534af8c', '#c499ff5e', '#ffffff', '#fff1bd')
  for (let i = 0; i < n; i++) {
    c.rotate(tau / n)
    c.save()
    const f = ease(open * 1.65 - .055 * i)
    c.scale(.24 + .76 * f, .08 + .92 * f)
    c.beginPath()
    c.moveTo(0, -size * .03)
    c.bezierCurveTo(-size * .39, -size * .59, -size * .14, -size * .7, 0, -size)
    c.bezierCurveTo(size * .14, -size * .7, size * .39, -size * .59, 0, -size * .03)
    c.fillStyle = petal
    c.fill()
    line(c, inner ? '#be759f' : '#8346bf', 2)
    c.beginPath()
    c.moveTo(0, -size * .04)
    c.quadraticCurveTo(-size * .09, -size * .61, 0, -size * .96)
    c.bezierCurveTo(size * .21, -size * .52, size * .2, -size * .53, 0, -size * .04)
    c.fillStyle = facet
    c.fill()
    line(c, edge, 1.3)
    for (const side of [-1,1]) {
      c.beginPath()
      c.moveTo(0, -size * .14)
      c.quadraticCurveTo(side * size * .24, -size * .52, 0, -size * .9)
      line(c, '#fff7dc', 1.25)
    }
    star(c, 0, -size * .74, size * .07, edge)
    star(c, 0, -size, 6, pearl)
    c.restore()
  }
  c.restore()
}

export function lotus(c: Pen, t: number, size = 1) {
  c.save()
  c.scale(size, size)
  c.rotate(t * .66)
  petals(c, 12, 162, 0, t * 3.5, false)
  petals(c, 10, 124, .31 + t * .25, (t - .08) * 3.6, true)
  petals(c, 7, 87, .15 + t * .63, (t - .14) * 4.4, false)
  const f = ease(t * 4)
  glow(c, 0, 0, 73 * f, '#ffbd64')
  for (let i = 0; i < 20; i++) {
    c.rotate(tau / 20)
    const y = f * (i % 2 ? 36 : 48)
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(10, -y * .63, 0, -y)
    line(c, gold, 1.4)
    star(c, 0, -y, 5, pearl)
  }
  flare(c, 0, 0, 23 + 13 * f, '#ef982d')
  c.restore()
}

function fracture(c: Pen, t: number) {
  if (t <= 0) return
  const f = ease(t * 2.6)
  const alpha = c.globalAlpha
  c.save()
  for (let i = 0; i < 15; i++) {
    c.rotate(tau / 15)
    const size = (175 + noise(i) * 102) * f
    c.globalAlpha = alpha * clamp((1 - t) * 2)
    c.beginPath()
    c.moveTo(0, 0)
    for (let j = 1; j <= 9; j++) {
      const x = (noise(i * 14 + j) - .5) * j * 6
      const y = -size * j / 9
      c.lineTo(x, y)
      if (j === 7) {
        c.lineTo(x + 15, y - size * .04)
        c.lineTo(x + 19, y - size * .12)
        c.moveTo(x, y)
      }
    }
    line(c, '#863ed48a', 3.4)
    line(c, pearl, 1.12)
    if (i % 3 !== 0) crystal(c, 0, -size, 10 * (1 - t), i + t, i * 2)
  }
  c.restore()
}

export function blooming(c: Pen, t: number) {
  const f = ease(t * 3)
  const impact = clamp((t - .29) * 1.41)
  glow(c, 0, 0, 247 * f, '#7231bf')
  glow(c, 0, 0, 174 * f, '#e166dc')
  fracture(c, impact)
  setting(c, 174 * f, t * 1.38)
  for (let i = 0; i < 3; i++) {
    const start = i * tau / 3 + t * 6
    rim(c, 199 * f, '#9660e1', 3, 1, start - 1.6 * f, start)
    rim(c, 203 * f, gold, 1, 1, start - 1.8 * f, start)
    flare(c, Math.cos(start) * 199 * f, Math.sin(start) * 199 * f, 14)
  }
  lotus(c, t, .42 + f * .58 + Math.sin(impact * Math.PI) * .12)
  if (impact > 0) {
    c.save()
    c.globalAlpha *= (1 - impact) ** 2
    rim(c, 62 + 193 * ease(impact * 1.6), pearl, 8 - 6 * impact)
    glow(c, 0, 0, 230, '#fff5c4')
    c.restore()
  }
  dust(c, t, 76, 274)
}

export function convergence(c: Pen, t: number) {
  const gather = clamp(t / .68)
  const lock = ease((t - .49) * 4)
  const core = ease(t * 1.65)
  glow(c, 0, 0, 222, '#5831a7')
  glow(c, 0, 0, 139, '#9472ff')
  c.save()
  c.rotate(-t * 2.85)
  const metalBand = metal(c, 184)
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    const r = 180 - 68 * gather ** 2 + 42 * lock
    rim(c, r, '#623885', 9, 1, .11, .93)
    rim(c, r, metalBand, 6.5, 1, .1, .92)
    rim(c, r + 12, pearl, 1.4, 1, .01, 1)
    for (let k = 0; k < 10; k++) {
      c.rotate(.079)
      c.fillStyle = metalBand
      c.fillRect(r + 1, 0, k % 3 === 0 ? 18 : 9, 1.5)
    }
    c.rotate(-.79)
    star(c, r, 0, 13, gold)
    star(c, r, 0, 8)
  }
  c.restore()
  for (let i = 0; i < 24; i++) {
    const u = clamp((t - noise(i) * .21) * 2.2)
    if (u >= 1) continue
    const a = i * 2.4 - u * u * 5.35
    const r = (249 - 62 * noise(i + 37)) * (1 - u ** 3)
    c.save()
    c.rotate(a)
    c.beginPath()
    c.moveTo(r, 0)
    c.quadraticCurveTo(r * 1.15, 58, r * .72, 113)
    line(c, gradient(c, r, 0, r, 113, pearl, '#d687ff9b', '#a36ceb00'), 2.1)
    crystal(c, r, 0, (13 + noise(i) * 16) * (1 - u ** 3), i + u * 5, -u)
    c.restore()
  }
  dust(c, t, 87, 258, '#ab6ef7', true)
  c.save()
  c.rotate(.27 - .46 * core)
  const g = metal(c, 147)
  for (const side of [-1, 1]) {
    if (side === 1) {
      crystal(c, 0, 0, 24 + core * 73 + lock * 22, -t * 6)
      flare(c, -8, 1, 12 + lock * 24, '#e97dfc')
    }
    for (let j = 0; j < 2; j++) {
      c.save()
      c.rotate(j * .77 - .36)
      const r = 135 * core + 38
      const start = side === 1 ? 0 : Math.PI
      rim(c, r, g, 4, .24, start, start + Math.PI)
      rim(c, r - 4, pearl, 1, .24, start, start + Math.PI)
      const a = -t * 12 + j * Math.PI
      if (Math.sign(Math.sin(a)) === side) flare(c, r * Math.cos(a), .24 * r * Math.sin(a), 16)
      c.restore()
    }
  }
  c.restore()
  if (lock > 0) {
    c.save()
    c.globalAlpha *= Math.sin(lock * Math.PI)
    rim(c, 88 + 142 * lock, '#fae4ff', 5)
    c.scale(1, .12)
    glow(c, 0, 0, 290, '#ffffff')
    c.restore()
  }
}

export function rings(c: Pen, t: number) {
  glow(c, 0, 0, 200, '#9070dc')
  const g = metal(c, 186)
  const open = ease(t * 3.86)
  for (const near of [false, true]) {
    if (near) {
      setting(c, 59 * open, -t * 4, 8)
      crystal(c, 0, 0, 45, t * 4)
      flare(c, 0, 0, 18, '#ff94e6')
    }
    for (let i = 0; i < 3; i++) {
      c.save()
      const turn = t * 3 + i * Math.PI / 3
      c.rotate(turn)
      const r = (179 + 8 * Math.sin(turn * 6)) * open
      const tilt = .29 + .13 * Math.cos(turn * 2)
      const start = near ? 0 : Math.PI
      rim(c, r, '#672c95', 10, tilt, start, start + Math.PI)
      rim(c, r, g, 8, tilt, start, start + Math.PI)
      rim(c, r + 4, pearl, 1.3, tilt, start, start + Math.PI)
      rim(c, r + 21, '#bd74d6', 1.6, tilt, start, start + Math.PI)
      for (let k = 0; k < 6; k++) {
        const a = k * tau / 6 - t * 8
        if ((Math.sin(a) > 0) !== near) continue
        const x = Math.cos(a) * r
        const y = Math.sin(a) * r * tilt
        if (k % 3 === 0) flare(c, x, y, 22, '#f69f2b')
        else crystal(c, x, y, 12, a, a + Math.PI / 2)
      }
      c.restore()
    }
  }
  dust(c, t, 42, 240, gold)
}

export function mirror(c: Pen, t: number, split: boolean) {
  const f = ease(t * 4)
  const hit = ease((t - .18) * 3.9)
  c.save()
  c.rotate(-.35)
  glow(c, 0, 0, 206 * f, jade)
  c.save()
  c.scale((.35 + .48 * f) * f, f)
  c.beginPath()
  c.arc(0, 0, 123, 0, tau)
  c.fillStyle = gradient(c, -85, -98, 94, 110, '#106077', '#76edff', '#fffbd6', '#96b3ed', '#462683')
  c.fill()
  setting(c, 133, t * 1.7)
  c.clip()
  for (let i = 0; i < 4; i++) {
    const offset = (t * 425 + i * 85) % 352 - 176
    polygon(c, '#ffffff68', [[offset - 116, 136], [offset + 81, -136], [offset + 131, -136], [offset - 98, 136]])
  }
  c.restore()
  if (split) fracture(c, clamp((t - .15) / .85))
  const rays = split ? 7 : 2
  for (let i = 0; i < rays; i++) {
    c.save()
    c.rotate(i * tau / rays + (split ? t * .47 : 0))
    c.scale(hit, hit)
    polygon(c, gradient(c, 0, 0, 281, 0, '#fffce6', '#fff5cce3', '#4cced100'),
      [[0, -7], [280, -34], [280, 31], [0, 7]])
    star(c, 140, 0, 16, '#ffefae', .6)
    c.restore()
  }
  flare(c, 0, 0, 37, '#ffcb6d')
  dust(c, t, 44, 222, jade)
  c.restore()
}
