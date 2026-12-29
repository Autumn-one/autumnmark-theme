import { dragon, impact } from '../../src/themeInteraction/ten-crowns/dragon'
import { arc, clamp, glow, gold, ice, ink, jade, out, pearl, polar, seed, sparks, star, turn, violet } from '../../src/themeInteraction/ten-crowns/light'
import type { Pen } from './api'
import { blue, bronze, coronation, crown, mist, rays } from './signs'

function sun(c: Pen, r: number, t: number) {
  glow(c, 0, 0, r * 3.6, gold, .84)
  const flare = c.createRadialGradient(-r * .25, -r * .33, 0, 0, 0, r)
  flare.addColorStop(0, '#fffef3')
  flare.addColorStop(.46, '#ffdc63')
  flare.addColorStop(.88, '#f4790c')
  flare.addColorStop(1, '#fff2ab')
  c.beginPath()
  c.arc(0, 0, r, 0, turn)
  c.fillStyle = flare
  c.fill()
  for (let j = 0; j < 14; j++) {
    c.beginPath()
    for (let i = 0; i <= 46; i++) {
      const a = turn * i / 46
      const heat = Math.sin(t * 38 + a * 7 + j) + Math.cos(t * 13 + a * 4 + j * 5)
      const pos = polar(a + t * 6 + j, r * (.51 + .046 * j + .15 * seed(i * j) * heat))
      c.lineTo(pos.x, pos.y)
    }
    ink(c, j % 2 ? '#ffeda88c' : '#ffad2cbd', 1.2)
  }
  star(c, 0, 0, r * .82, gold)
}

export function eclipse(c: Pen, t: number, origin: number) {
  const open = out(t * 3.1)
  const close = out((t - .73) / .27)
  const spin = origin + turn * (out(t * .95) + t * .82)
  const r = (31 + open * 115) * (1 - .74 * close)
  mist(c, r * 1.79, blue)
  coronation(c, r * .74, -.65 * t, 32 * t)
  sun(c, 20 + 19 * open, t)
  for (let j = 0; j < 6; j++) {
    const a = spin * .6 + turn * j / 6
    c.beginPath()
    for (let i = 0; i < 16; i++) {
      const d = i / 15
      const ripple = Math.sin(11 * d + 14 * t) * .24 + Math.sin(37 * t + i * 3 + j) * .12
      const p = polar(a - d * .4 + ripple, r * (.25 + d * .82))
      c.lineTo(p.x, p.y)
    }
    ink(c, j % 2 ? '#47cfff63' : '#ffb3375e', 5)
    ink(c, j % 2 ? '#b3eaffcf' : '#ffedaccc', 1.2)
  }
  for (let i = 0; i < 10; i++) {
    const a = spin - i * 1.58
    arc(c, r * (1.04 + i * .031), i % 2 ? '#ffb02dbe' : '#4abfffbd', 2, a, -1.72)
  }
  for (const [index, color] of [ice, gold].entries()) {
    dragon(c, u => {
      const a = spin + index * Math.PI - (1 - u) * (.68 + open * 2.4)
      return polar(a, r * (1 + .13 * Math.sin(a * 4 - t * 13) + .14 * (1 - u)))
    }, 5 + 14 * open, color, t * 17)
  }
  sparks(c, 226, t, gold, 94)
  if (t > .75) {
    const f = (t - .75) * 4
    impact(c, 185, f)
    rays(c, f, 259, bronze)
  }
}

export function charge(c: Pen, t: number) {
  const f = clamp(t)
  const spin = 5 * t
  mist(c, 188, blue)
  coronation(c, 105 + 42 * f, -.1, 10 * f)
  const r = 125 + 43 * f
  dragon(c, u => polar(spin - (1 - u) * 3.22, r - 8 * Math.sin(8 * u + spin)), 12, gold, t * 15)
  for (let i = 0; i < 36; i++) {
    const phase = (seed(i) + t * 1.64) % 1
    const angle = i * 2.4 - spin * .73 + phase * 1.9
    arc(c, (1 - phase) * r, i % 3 ? '#ffed9fe0' : ice, 1 + phase, angle, -.34)
  }
  crown(c, 42 + 34 * f, f === 1)
  star(c, 0, 0, 16 + 25 * f + 4 * Math.cos(t * 15), gold)
}

export function strike(c: Pen, t: number, direction: number) {
  c.save()
  c.scale(direction, 1)
  c.rotate(-.18)
  const head = 320 * (out(t * 1.45) - .43)
  mist(c, 238, '#58250c', 1 - t)
  for (let i = 0; i < 5; i++) {
    c.save()
    c.translate(head - 80 * i, 0)
    c.scale(.31, 1)
    const r = 35 + 94 * out(t * 2.3) + i * 9
    arc(c, r, '#bc510e75', 5, i + t * 14, 4.9)
    arc(c, r + 6, '#ffeab3', 2.4, i + t * 14, 5.4)
    c.restore()
  }
  for (let i = 0; i < 34; i++) {
    const y = (seed(i) - .5) * 245
    const x = head + 120 * (seed(39 + i) - .4)
    glow(c, x - 95, y, 231, i % 3 ? gold : ice, .95, i % 5 ? 2 : 7)
  }
  dragon(c, u => {
    const x = head - (1 - u) * 440
    return { x, y: (96 - 78 * u) * Math.sin(.024 * x - 12 * t) }
  }, 32, gold, t * 21)
  c.restore()
  if (t > .1) {
    const f = (t - .1) / .9
    impact(c, 205, f)
    rays(c, f, 241, bronze)
  }
}

export function talons(c: Pen, t: number, direction: number) {
  c.save()
  c.scale(direction, 1)
  c.rotate(.46)
  mist(c, 186, '#132c57', .91)
  for (let i = -2; i <= 2; i++) {
    const f = out((t - .033 * (2 + i)) * 3)
    const y = -145 + (315 - Math.abs(i) * 37) * f
    const x = i * 46 + 23
    if (!f) continue
    const drift = 48 * f
    c.beginPath()
    c.moveTo(x, -145)
    c.quadraticCurveTo(x - drift * 1.61, .5 * y - 80, x - drift, y)
    c.quadraticCurveTo(x - drift * .84, .5 * y - 70, x, -145)
    c.fillStyle = '#082952'
    c.fill()
    ink(c, bronze, 5)
    ink(c, '#ffb546', 3.5)
    ink(c, pearl, 1.7)
    star(c, x - drift, y, 26, gold)
    glow(c, x, y, 45, gold, .6, 6)
  }
  c.restore()
  if (t > .18) sparks(c, 202, (t - .18) / .82, gold, 60)
}

export function currents(c: Pen, t: number) {
  const f = out(t * 2)
  mist(c, 235, '#292667')
  for (let i = 0; i < 5; i++) {
    c.save()
    c.translate(0, 131)
    arc(c, f * (68 + 23 * i), i % 2 ? '#4068a7' : '#ecb743', 2, i + t * 5, 4.2, .2)
    c.restore()
  }
  for (const [i, color] of [ice, violet, gold].entries()) {
    const spine = (u: number) => {
      const a = turn * (u * f + i / 3 + t * 1.34)
      const r = 96 + 23 * Math.cos(u * turn + t * 9)
      return { x: r * Math.cos(a), y: 130 - u * 269 * f + 29 * Math.sin(a) }
    }
    dragon(c, spine, 5 + 8 * f, color, t * 13)
    const p = spine(1)
    star(c, p.x, p.y, 22, color)
  }
  crown(c, 34 * f, false)
  star(c, 0, 0, 27, jade)
  sparks(c, 190, t, violet, 62)
}

export function seal(c: Pen, t: number, text: string) {
  const r = 1.6 - .6 * out(t * 4)
  c.rotate(-.12)
  c.scale(r, r)
  c.beginPath()
  c.roundRect(-82, -82, 164, 164, [26, 6])
  c.fillStyle = blue
  c.fill()
  ink(c, '#c07c1a', 5)
  c.strokeStyle = pearl
  c.lineWidth = 2.8
  c.strokeRect(-67, -67, 134, 134)
  c.fillStyle = '#fff2b6'
  c.font = 'bold 114px KaiTi,STKaiti,serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(text, 0, 7)
  rays(c, t, 189, bronze)
}
