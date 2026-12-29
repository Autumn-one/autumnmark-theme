import { clamp, ease, noise, tau, type Pen } from './api'
import { amber, dial, jade, pearl, ring, seed, shape, silk, sparks, star, sun, wash } from './ink'

function gate(c: Pen, x: number, y: number, size: number, phase: number) {
  c.save()
  c.translate(x, y)
  c.rotate(phase)
  c.scale(size, size)
  sun(c, 0, 0, 63, '#ff8b07')
  ring(c, 0, 0, 13, '#722f11', 26)
  ring(c, 0, 0, 18, '#0b2734', 11)
  ring(c, 0, 0, 26, '#ffcb45', 5)
  ring(c, 0, 0, 26, pearl, 1.7)
  for (let i = 0; i < 5; i++) {
    shape(c, 'M-14 -23Q10 -41 36 -12Q14 -27 -14 -23', '#ffdf63')
    ring(c, 0, 0, 20, '#fd9d1c', 1.2, 0, .87)
    c.rotate(tau / 5)
  }
  sun(c, 0, 0, 19, '#fc7911')
  star(c, 0, 0, 12)
  c.restore()
}

function corona(c: Pen, t: number, spin: number) {
  c.save()
  c.rotate(spin * .72)
  const fire = wash(c, 0, -289, 0, 115, '#ffb30000', '#f59f25aa', '#fff9b8', '#d3681600')
  for (let i = 0; i < 50; i++) {
    c.rotate(tau / 50)
    const f = (noise(i + 14) + t * 2) % 1
    c.save()
    c.translate(0, -174)
    c.scale(.6 + noise(i), (i % 5 ? .7 : 1.3) * f)
    c.globalAlpha *= Math.sin(Math.PI * f)
    shape(c, 'M-4 0Q-11 -49 -58 -118Q-4 -74 4 0Z', fire)
    if (i % 3 === 0) star(c, -58, -115, 7, '#dd790c', -.5)
    c.restore()
  }
  c.restore()
}

export function tenHeavens(c: Pen, t: number, charging: boolean) {
  const power = clamp(t)
  const collapse = charging ? 0 : clamp((t - .51) / .24) ** 2
  const burst = charging ? 0 : ease((t - .725) / .275)
  const spin = t * (charging ? 2 : 4) + collapse * 2.4
  const radius = (charging ? 152 - 52 * power : 157) * (1 - collapse)
  const open = ease(t * 5)
  sun(c, 0, 0, 264 * open, '#ffb432', '#ffefa5')
  c.save()
  c.scale(open, open)
  if (!charging) corona(c, t, spin)
  dial(c, 194 + 26 * burst, spin * .36, '#ab5d13', 10)
  dial(c, 184, -spin * .6, '#fff4ac', 10)
  const inner = 70 + power * 20
  dial(c, inner, spin, jade, 10)
  for (let i = 0; i < 10; i++) {
    const f = ease(t * (charging ? 3.4 : 5) - i * (charging ? .26 : .12))
    if (!f) continue
    c.save()
    c.rotate(spin + i * tau / 10)
    c.scale(f, f)
    const r = radius + 7 * Math.sin(t * 10 + i * 1.25)
    const trail = wash(c, 0, -r, 0, r, '#f97500', '#ffea75', '#fffdeb00')
    c.beginPath()
    c.moveTo(0, -r)
    c.bezierCurveTo(-r * .43, -r * 1.1, -r * .57, -r * .26, 0, 0)
    c.bezierCurveTo(-r * .26, -r * .32, -r * .6, -r * .91, 0, -r)
    c.fillStyle = trail
    c.fill()
    if (collapse < 1) gate(c, 0, -r, (1 - collapse) * (charging ? .55 : 1), spin * 2 + i)
    c.restore()
  }
  seed(c, 0, 0, 1.22 + .6 * power + .3 * Math.sin(t * 15), spin)
  if (burst > 0) {
    c.save()
    c.globalAlpha *= 1 - burst * .75
    sun(c, 0, 0, 280 * burst, '#ff9818')
    const beam = wash(c, -38, 0, 76, 0, '#ffc64100', '#ffcd4b', pearl, '#ffcb41', '#ffb00000')
    c.fillStyle = beam
    c.fillRect(-38, -900, 76, 1800)
    c.save()
    c.scale(1, .09)
    star(c, 0, 0, 650 * burst, pearl, Math.PI / 2)
    c.restore()
    ring(c, 0, 0, 300 * burst, silk, 5)
    c.restore()
  }
  sparks(c, t, 88, 255)
  c.restore()
}

function carp(c: Pen, dark: boolean, t: number) {
  c.save()
  c.rotate(-t * 5 + (dark ? Math.PI : 0))
  c.translate(0, -75)
  const ink = dark ? '#0b2046' : '#b46824'
  const body = dark
    ? wash(c, 0, -40, 0, 80, '#073357', '#1d87a3', '#071e38', '#284694')
    : wash(c, 0, -40, 0, 85, '#ffbc47', '#fffdeb', '#fede86', '#ae541d')
  const fin = dark ? '#2089bfc9' : '#fff6bfde'
  c.save()
  c.translate(86, 58)
  c.rotate(.23 * Math.sin(24 * t))
  shape(c, 'M-12 -10Q14 13 49 12Q18 20 12 34Q8 50 17 72Q-15 52 -12 -10', fin, ink, 1.2)
  for (let i = 0; i < 5; i++) {
    c.beginPath()
    c.moveTo(-5, 2)
    c.quadraticCurveTo(2 - i * 2, 24, 32 - 5 * i, 19 + i * 10)
    c.strokeStyle = silk
    c.stroke()
  }
  c.restore()
  shape(c, 'M-25 -18Q-14 -55 35 -46Q3 -32 2 -17 M-28 14Q-18 41 21 53Q-1 29 -2 11', fin, ink)
  shape(c, 'M-81 28C-74 2 -24 -50 30 -21Q60 -9 88 62Q56 18 11 22C-22 25 -72 57 -81 28', body, ink, 2)
  shape(c, 'M-59 4Q-5 -34 46 -3Q10 -14 -6 -4Q-43 10 -59 4', dark ? '#70e9de' : pearl)
  c.save()
  c.globalAlpha *= .65
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 7 - row; i++) {
      const x = -29 + 11 * i + row * 4
      ring(c, x, -9 + row * 7 + x * x * .006, 6, dark ? '#80ece9' : amber, .9, -1.15, 2.3)
    }
  }
  c.restore()
  shape(c, 'M-35 -6Q-24 -12 33 -8Q7 -4 -8 3Z', fin, silk)
  ring(c, -62, 20, 3.2, ink, 5)
  ring(c, -62, 20, 5.5, silk, 1.4)
  star(c, -62, 20, 3, pearl)
  for (const d of [-1, 1]) {
    c.beginPath()
    c.moveTo(-79, 29)
    c.quadraticCurveTo(-122, 38 + 26 * d, -95, 86 + Math.sin(t * 18) * 13)
    c.strokeStyle = dark ? '#24b7c9' : '#df8e25'
    c.lineWidth = 1.6
    c.stroke()
  }
  c.restore()
}

export function rebirth(c: Pen, t: number) {
  const grow = ease(t * 4)
  const close = 1 - .86 * ease((t - .79) / .21)
  const spin = -t * 4 - (1 - close)
  c.save()
  c.scale(grow, grow)
  sun(c, 0, 0, 278, '#46d2ce', '#211747')
  ring(c, 0, 0, 174, '#152d5ee0', 45)
  dial(c, 200, spin, '#0f5064', 24)
  dial(c, 162, -spin * .48, '#ffd473', 12)
  ring(c, 0, 0, 144, '#2d5089bb', 7)
  c.save()
  c.rotate(spin * 1.2)
  for (let i = 0; i < 3; i++) {
    c.rotate(tau / 3)
    shape(c, 'M0 -214Q197 -202 222 44Q221 -194 0 -214',
      wash(c, 0, 0, 220, 0, '#128592', '#1d6495ad', '#9eeffb00'))
    sun(c, 0, -214, 21, '#1ccadd')
    star(c, 0, -214, 18, pearl)
  }
  c.restore()
  for (let i = 0; i < 12; i++) {
    c.save()
    c.rotate(i * tau / 12 - spin * .48)
    c.translate(0, -177)
    ring(c, 0, 0, 9, '#6fcfce', 1.2)
    c.beginPath()
    c.arc(0, 0, 8, -Math.PI / 2, Math.PI / 2)
    c.ellipse(0, 0, 8 * Math.abs(Math.cos(i * Math.PI / 6)), 8, 0, Math.PI / 2, -Math.PI / 2, i < 3 || i >= 9)
    c.fillStyle = silk
    c.fill()
    c.restore()
  }
  for (let i = 0; i < 48; i++) {
    const phase = (noise(i) + t * 1.3) % 1
    c.save()
    c.rotate(i * 2.4 + spin * phase)
    c.translate(0, -288 + phase * 147)
    c.rotate(phase * 5)
    c.globalAlpha *= Math.sin(phase * Math.PI)
    shape(c, 'M-5 -3L0 -18 4 2 -3 12Z', i % 2 ? '#428dcb' : '#9cb7fc', '#34467a')
    shape(c, 'M-5 -3L0 -18 -3 12Z', pearl)
    c.restore()
  }
  c.scale(close, close)
  for (let i = 1; i < 10; i++) {
    const a = i * 2.36 + spin + i * .08
    ring(c, 0, 0, 57 + i * 9, i % 2 ? '#e5fbffad' : '#199baa', 1 + i * .3, a, 1.5)
  }
  carp(c, false, t)
  carp(c, true, t)
  sun(c, 0, 0, 45, '#00dace')
  star(c, 0, 0, 34, pearl, spin)
  c.restore()
}
