import { clamp, ease, noise, tau, type Pen } from './api'
import { dial, jade, pearl, ring, seed, shape, silk, sparks, star, sun, wash } from './ink'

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
