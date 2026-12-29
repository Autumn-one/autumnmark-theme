import { clamp, ease, noise, type Pen, tau } from './api'
import { crystal, dust, feather, flare, glow, gold, gradient, jade, lilac, line, metal, pearl, pendant, polygon, rim, setting, star } from './jewels'
import { lotus } from './relics'

export function charge(c: Pen, t: number) {
  const power = clamp(t)
  const pulse = 1 + Math.sin(t * 12) * .026
  const r = (64 + 104 * power) * pulse
  glow(c, 0, 0, r + 24, '#8b39ca')
  setting(c, r, t * 1.2, 8)
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6)
    const fall = (t * 1.34 + i * .37) % 1
    const a = -t * 2.65 + fall * .9
    const d = 190 - fall * 156
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(Math.sin(a + .95) * d * .84, -Math.cos(a + .95) * d * .84, Math.sin(a) * d, -Math.cos(a) * d)
    line(c, pearl, 1 + power)
    crystal(c, Math.sin(a) * d, -Math.cos(a) * d, 14, t * 7, a)
  }
  rim(c, r + 12, '#a348aa', 5, 1, -Math.PI / 2, -Math.PI / 2 + power * tau)
  rim(c, r + 12, '#ffe4a3', 3, 1, -Math.PI / 2, -Math.PI / 2 + power * tau)
  pendant(c, 0, 0, .23 + .55 * power, .13 * Math.sin(7 * t))
  flare(c, 0, -13 * power, 12 + power * 21)
}

function pillar(c: Pen, width: number, height: number, color: string) {
  const g = gradient(c, -width, 0, width, 0, color + '00', color + '90', '#fffbe3', color + '90', color + '00')
  c.beginPath()
  c.moveTo(0, -height)
  c.quadraticCurveTo(width * 2, -height * .09, 0, height)
  c.quadraticCurveTo(-width * 2, -height * .09, 0, -height)
  c.fillStyle = g
  c.fill()
  polygon(c, '#fffcf5c9', [[0, -height], [width * .16, 0], [0, height], [-width * .16, 0]])
}

export function immortal(c: Pen, t: number) {
  const up = ease(t * 5)
  const burst = ease((t - .16) * 3.5)
  const power = Math.sin(Math.PI * clamp(t * 1.12))
  glow(c, 0, 0, 223 * up, lilac)
  c.save()
  c.scale(1, .31)
  setting(c, 179 * up, t * 1.24, 10)
  rim(c, 198 * up, '#a85acd', 2)
  rim(c, 238 * burst, gold, 3)
  c.restore()
  for (let i = 0; i < 22; i++) {
    const f = (t + noise(i)) % 1
    const x = Math.sin(i * 5.83) * 152 * up
    const y = 45 - f * 288 * up
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x, y + 61)
    line(c, gradient(c, x, y, x, y + 61, i % 2 ? '#ca65ff' : pearl, '#ebacff00'), 1.8)
    star(c, x, y, 8 * Math.sin(Math.PI * f), i % 2 ? lilac : gold)
  }
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    c.rotate(.22 * burst)
    for (let i = 0; i < 5; i++) {
      const h = (226 - i * 29) * burst
      c.beginPath()
      c.moveTo(0, 37)
      c.bezierCurveTo(16, -62, 122, -35, h, -h * .86 + i * 21)
      c.bezierCurveTo(h * .72, -h * .23 + i * 17, 76, 9 + i * 9, 0, 37)
      c.fillStyle = gradient(c, 0, 23, h, -h, '#6d36c1', '#dc95ffb0', '#fff9f5')
      c.fill()
      line(c, metal(c, h), 2)
    }
    c.restore()
  }
  pillar(c, 66 * power + 1, 305 * up, '#9320f0')
  const g = metal(c, 126)
  for (let i = 0; i < 3; i++) {
    const phase = t * 9 + i * tau / 3
    c.beginPath()
    for (let j = -50; j <= 50; j++) {
      const u = j / 50
      const x = Math.sin(u * 8 + phase) * (1 - u * u) * (51 + 33 * burst)
      const y = u * up * 258
      if (j === -50) c.moveTo(x, y)
      else c.lineTo(x, y)
    }
    line(c, g, 2)
    for (let k = -2; k <= 2; k++) {
      const f = k * .35
      const x = Math.sin(f * 8 + phase) * (1 - f * f) * (51 + 33 * burst)
      flare(c, x, f * up * 258, 8)
    }
  }
  c.save()
  c.rotate(-t * 1.4)
  setting(c, 53 * up, 0, 6)
  c.restore()
  crystal(c, 0, 0, 52 * up, t * 7)
  flare(c, 0, 0, 36 * power + 14)
  dust(c, t, 52, 261)
}

export function ribbon(c: Pen, t: number, angle: number, sharp = false) {
  c.save()
  c.rotate(angle)
  const head = -233 + 484 * ease(t * 1.45)
  const tail = -240 + 466 * t ** 2
  for (let i = 0; i < (sharp ? 2 : 3); i++) {
    const lift = (sharp ? 13 : 57) * Math.cos(i * 2.6 + t * 4)
    const width = (sharp ? 8 : 23) * (1 - t)
    c.beginPath()
    c.moveTo(tail, 0)
    c.bezierCurveTo(tail + 93, lift * 3, head - 90, -lift * 3, head, 0)
    c.bezierCurveTo(head - 106, -lift * 3 - width * 2, tail + 77, lift * 3 + width, tail, 0)
    c.fillStyle = gradient(c, tail, 0, head, 0, '#c9abff00', sharp ? '#ffc957' : '#b367e7b8', '#fffde9')
    c.fill()
    line(c, gradient(c, tail, 0, head, 0, '#eeacff00', '#eeb352', sharp ? '#ac6419' : '#8039bc'), 1.8)
  }
  flare(c, head, 0, sharp ? 23 : 16)
  if (sharp) {
    polygon(c, metal(c, 164), [[head - 129, -8], [head + 26, 0], [head - 12, 5], [head - 116, 3]])
  } else {
    for (let i = 0; i < 10; i++) {
      const x = tail + (head - tail) * noise(i)
      feather(c, x, Math.sin(i + t * 7) * 58, 26, i + t * 5, i % 2 === 0)
    }
  }
  c.restore()
}

export function rain(c: Pen, t: number, up: boolean) {
  for (let i = 0; i < 33; i++) {
    const f = (t + noise(i * 1.3)) % 1
    const x = 360 * (noise(i + 3) - .5) + 39 * Math.cos(i + t * 5)
    const y = (f - .5) * 369 * (up ? -1 : 1)
    const size = Math.sin(f * Math.PI) * (21 + 31 * noise(i * 2))
    if (up) crystal(c, x, y, size * .42, i + t * 6, .23 * Math.sin(i + t * 7))
    else feather(c, x, y, size, t * 6 + i, i % 3 !== 0)
    if (i % 4 === 0) flare(c, x, y, size * .24)
  }
}

export function vow(c: Pen, t: number, two = true) {
  const shrink = 1 - ease((t - .53) * 2)
  const r = ease(t * 3) * 129 * shrink
  const g = metal(c, 130)
  glow(c, 0, 0, 182, '#e68bc8')
  if (two) {
    c.save()
    c.rotate(-.27)
    for (const sign of [-1, 1]) {
      c.save()
      c.scale(sign, 1)
      c.beginPath()
      c.moveTo(0, 0)
      c.bezierCurveTo(r * .83, -154, r * 1.8, 131, r, 5)
      c.bezierCurveTo(r * .5, -91, r * .63, 78, 0, 0)
      line(c, '#cd4387', 4.5)
      line(c, g, 2.7)
      c.restore()
    }
    c.restore()
  }
  for (const sign of two ? [-1, 1] : [0]) {
    const x = sign * r * .8
    const y = sign * -r * .24
    const angle = Math.sin(t * 8 + sign) * .23
    pendant(c, x, y, ease(t * 5) * (two ? .82 : 1.19), angle)
    flare(c, x + 13 * Math.sin(angle), y - 13, 20)
  }
  dust(c, t, 34, 190, '#d671aa')
}

export function sunrise(c: Pen, t: number, close = false) {
  const f = close ? 1 - t : ease(t * 2.4)
  const y = 91 - f * 121
  c.save()
  c.translate(0, y)
  glow(c, 0, 0, 238 * f, '#ffbf5a')
  c.beginPath()
  c.arc(0, 0, 97 * f, 0, tau)
  c.fillStyle = gradient(c, 0, -98, 0, 100, '#fff9c9', '#ffbe79', '#ff90b6')
  c.fill()
  setting(c, 106 * f, t * .7, 12)
  for (let i = 0; i < 24; i++) {
    c.rotate(tau / 24)
    star(c, 0, 143 * f, (i % 2 ? 8 : 18) * f, gold)
  }
  c.restore()
  for (let j = 0; j < 3; j++) {
    const sign = j % 2 ? 1 : -1
    const shift = sign * (f * 38 + 14 * j)
    c.beginPath()
    c.moveTo(-230, 145)
    for (let i = 0; i <= 46; i++) {
      const x = 10 * i - 230
      const h = (32 + 89 * noise(Math.floor(i / 4) + j * 40) + 35 * noise(i)) * Math.sin(i * Math.PI / 46)
      c.lineTo(x + shift * .48, 152 - h * (.65 + Math.abs(x) / 271) * f + 14 * j)
    }
    c.lineTo(230, 187)
    c.closePath()
    c.fillStyle = gradient(c, 0, -30, 0, 169, ['#9d75ce','#8146a8','#4e387e'][j], '#e0c3ed00')
    c.fill()
  }
  for (let i = 0; i < 3; i++) {
    c.save()
    c.translate((i - 1) * 21, 50 + i * 30)
    c.scale(1, .11)
    glow(c, 0, 0, 211, '#fffaed')
    c.restore()
  }
  dust(c, t, 48, 207, gold)
}

export function water(c: Pen, t: number) {
  c.save()
  c.translate(0, 55)
  c.scale(1, .3)
  glow(c, 0, 0, 239, '#71c2ea')
  for (let i = 0; i < 4; i++) {
    const u = (t + i / 4) % 1
    rim(c, 219 * u, jade, 3 * (1 - u))
    rim(c, 218 * u + 6, pearl, 2)
  }
  c.restore()
  c.translate(0, 18 * Math.cos(t * 6))
  c.scale(1.12, .73)
  lotus(c, t, .95)
}

export function ward(c: Pen, t: number, count: number) {
  const r = ease(t * 3.2)
  glow(c, 0, 0, 180 * r, lilac)
  setting(c, 177 * r, -.75 * t, count * 2)
  for (let i = 0; i < count; i++) {
    c.rotate(tau / count)
    crystal(c, 0, -114 * r, 37 * r, t * 8 + i, .25)
    star(c, -25, -100 * r, 9, pearl)
  }
  pendant(c, 0, 0, r * .72, 0)
  dust(c, t, 38, 188, jade)
}
