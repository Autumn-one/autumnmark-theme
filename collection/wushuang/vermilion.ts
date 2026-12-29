import { clamp, ease, noise, tau, type Pen } from './api'
import { disc, fire, gold, gradient, light, lineLight, ring, shape, sparks, star, stroke, sword } from './forge'
import { crest } from './arsenal'

function plume(c: Pen, x: number, y: number, a: number, size: number, width: number, lit: boolean) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(size / 80, width / 12)
  const hues = lit ? ['#fffb96', '#ffbd26', '#f83405', '#be1027', '#ffcc37'] :
    ['#a81522', '#ef3308', '#ff7d07', '#ffdf46', '#ff5514']
  shape(c, 'M0 0C15 -12 39 0 80 -19C72 -10 65 -8 59 -4L64 -5Q46 8 32 5L37 8Q9 10 0 0',
    gradient(c, 0, 0, 80, -16, ...hues), '#ffbc30', .7)
  shape(c, 'M5 0Q48 1 77 -17Q46 2 32 2L24 1L33 .6Z', '#fff29b')
  shape(c, 'M33 2Q55 5 75 -13L61 -5Q56 1 33 2', '#bf190daa')
  c.restore()
}

function wing(c: Pen, t: number, lift: number) {
  const extension = ease((t - .08) * 3.8)
  c.save()
  c.translate(0, -11)
  c.rotate(-.64 * (1 - extension) + lift)
  c.scale(.26 + .74 * extension, .78 + .22 * extension)
  shape(c, 'M0 -8Q12 -3 46 -28Q79 -26 116 -58Q96 -20 84 -6Q47 28 0 14Z',
    gradient(c, 27, -32, 36, 17, '#ffe853', '#ec3c06', '#a51e1f'))
  for (let i = 0; i < 13; i++) {
    const u = i / 12
    const len = (98 - 54 * u + 6 * noise(i)) * (.55 + .45 * extension)
    plume(c, 31 - 24 * u, -21 + 21 * u, -.44 + 1.18 * u + .041 * Math.sin(17 * t + i * .54), len, 14, i % 3 === 2)
  }
  for (let i = 0; i < 10; i++) {
    const u = i / 9
    plume(c, 13 - u * 12, -7 + 11 * u, -.53 + u * 1.28, 65 - u * 39 + Math.cos(t * 18 + i) * 4, 11.6, true)
  }
  shape(c, 'M0 -11Q10 -5 37 -26Q52 -38 78 -38Q58 -35 49 -25L58 -27Q31 -1 0 4',
    gradient(c, 0, 0, 64, -23, '#fff9ae', '#ffac1d', '#f54a13', '#ffd462'), '#ffe785')
  for (let i = 0; i < 9; ++i) {
    const u = i / 8
    star(c, 22 + u * 80, -12 - 27 * u + 6 * Math.sin(i + t * 6), 4.1 + Math.sin(t * 22 + i) * 2, '#ff870b')
  }
  c.restore()
}

export function bird(c: Pen, t: number) {
  const lift = Math.sin(t * tau * 1.5) * .22
  c.save()
  c.translate(0, 33 * (1 - ease(t * 4)) - 28 * clamp((t - .64) * 2.8) ** 2)
  const size = .11 + .89 * ease(t * 3.6)
  c.scale(size, size)
  light(c, 0, 0, 112, '#fa6d0e')
  for (let i = -5; i <= 5; ++i) {
    const x = i * 10 + Math.sin(t * 10 + i) * 8
    const y = 119 - Math.abs(i) * 13
    c.save()
    c.rotate(i * -.092)
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(8 + i * 2, 44, x - 41, y - 31, x, y)
    c.bezierCurveTo(x - 22, y - 29, 21 + 4 * i, 39, 0, 0)
    c.fillStyle = gradient(c, 0, 0, x, y, '#921622', '#ff6b00', '#ffcf37', '#fc3c0e')
    c.fill()
    stroke(c, '#ff5e10', .83)
    plume(c, x - 10, y - 12, 1.18, 24, 5.6, true)
    c.restore()
  }
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    wing(c, t, lift)
    c.restore()
  }
  shape(c, 'M0 33C-31 -7 17 -27 -11 -42L-22 -47L-15 -53Q-8 -61 8 -50C25 -35 6 -27 14 -8Q17 6 0 33',
    gradient(c, -14, -35, 13, 0, '#ffd644', '#d32213', '#f96307', '#ffe23c'), '#ffc426', 1)
  shape(c, 'M-13 -52Q-5 -61 17 -61L7 -57Q28 -61 37 -76Q33 -50 6 -50L24 -47Q10 -40 -13 -52',
    gradient(c, -8, -49, 33, -73, '#f3230d', '#ffab09', '#ea2012'), '#ffcb30')
  shape(c, 'M-13 -52L-15 -47L-25 -45Q-20 -53 -13 -52', '#ffdd75', '#932726')
  shape(c, 'M-16 -51L-1 -54L-10 -48Z', '#821118')
  disc(c, -11, -51, 1.18, '#fff8af')
  shape(c, 'M-11 -46C20 -24 -23 -21 0 31C-8 -15 25 -33 -11 -46', '#fff4ad')
  star(c, 0, -7, 26, gold)
  c.restore()
}

export function rising(c: Pen, t: number, angle: number) {
  const spin = angle - t * 4.8
  const r = 95 * ease(t * 4)
  for (let i = 0; i < 3; ++i) {
    const a = spin + i * tau / 3
    c.beginPath()
    c.arc(0, 0, r + i * 5, a, a + 1.76)
    lineLight(c, i % 2 ? fire : '#ff8e09', 1.6 - i * .4)
    plume(c, Math.cos(a) * r, Math.sin(a) * r, a - tau / 4, 25, 8, true)
  }
  bird(c, t)
  sparks(c, t, 110, 129, fire, -47)
  for (let i = 0; i < 24; ++i) {
    const u = (t + noise(i)) % 1
    const a = spin + i * 2.4
    const radius = 78 + u * 68
    plume(c, Math.cos(a) * radius, Math.sin(a) * radius, a - .88, 12 * Math.sin(u * Math.PI), 2.62, i % 2 === 0)
  }
}

export function thirteenth(c: Pen, t: number) {
  const drop = clamp(t * 3.08) ** 3
  const impact = clamp((t - .31) * 1.52)
  c.save()
  c.translate(0, 46)
  light(c, 0, -35, 126, '#ff8320')
  c.save()
  c.scale(1, .32)
  crest(c, 64 + 53 * ease(impact * 2), -t * 2, fire)
  for (let i = 0; i < 3; i++) {
    const u = clamp(impact * 2.48 - i * .42)
    if (u === 1) continue
    ring(c, 145 * u, i % 2 ? gold : fire, 4 * (1 - u) + .6)
  }
  c.restore()
  for (let i = 0; i < 12; i++) {
    const a = (i + .5) * tau / 12 - t * .9
    const x = Math.sin(a) * (64 + impact * 50)
    const y = Math.cos(a) * 20 - 55 + Math.sin(i * 2) * 9 - (1 - drop) * 28
    sword(c, x, y, tau / 4 + x * .004, 50, i, 51)
  }
  for (let i = 0; i < 24; i++) {
    const u = (noise(i) + t * 2.4) % 1
    const x = (noise(i + 17) - .5) * (29 + 84 * impact)
    plume(c, x, -u * 109, -1.48 + .21 * Math.sin(i + t * 14), (1 - u) * 71, 9.5, i % 2 === 0)
  }
  sword(c, 0, -74 - (1 - drop) * 107, tau / 4, 149, 12, 88)
  if (impact > 0) {
    star(c, 0, 0, 76 * (1 - impact), fire, tau / 4)
    sparks(c, impact, 98, 135, fire, -32)
  }
  c.restore()
}
