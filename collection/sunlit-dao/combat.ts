import { gilt, polish, wrappedGrip } from '../../src/themeInteraction/steel'
import { clamp, ease, noise, tau, type Pen } from './api'
import { amber, dial, jade, pearl, ring, shape, silk, sparks, star, sun, wash } from './ink'

function fork(c: Pen, angle: number, length: number, n: number, power: number) {
  c.save()
  c.rotate(angle)
  const p = new Path2D()
  p.moveTo(0, 0)
  const step = length / 23
  for (let i = 1; i <= 23; i++) {
    const x = (noise(n + i) - .5) * Math.min(i * 9, 45)
    const y = -step * i
    p.lineTo(x, y)
    if (i % 5 !== 3) continue
    const side = i % 2 ? 1 : -1
    p.lineTo(x + side * 19, y - 8)
    p.lineTo(x + side * 15, y - 17)
    p.lineTo(x + side * 47, y - 43)
    p.moveTo(x, y)
  }
  c.lineJoin = 'bevel'
  for (const [width, color] of [[17, '#39c6ff38'], [7, '#3660c5a0'], [3, '#7af7ff'], [1.6, '#ffffff']] as const) {
    c.strokeStyle = color
    c.lineWidth = width * power
    c.stroke(p)
  }
  c.restore()
}

export function thunder(c: Pen, t: number, storm: boolean) {
  const f = ease(t * 4)
  const stormId = Math.floor(t * (storm ? 13 : 6))
  sun(c, 0, 0, 206, '#526acb', '#002b57')
  if (storm) dial(c, 142 * f, -t, '#224895')
  c.save()
  c.globalAlpha *= 1 - clamp((t - .57) * 3)
  for (let i = 0; i < (storm ? 5 : 1); i++) fork(c, (i % 2 ? 1 : -1) * i * .16, 620, stormId + 41 * i, i ? 1.35 : 2.35)
  for (let i = 0; i < 9; i++) fork(c, tau * i / 9, (62 + noise(i) * 117) * f, i * 11 + stormId, .65)
  c.restore()
  c.save()
  c.scale(1, .35)
  for (let i = 0; i < 3; i++) {
    ring(c, 0, 0, 190 * f - i * 36 * f, i % 2 ? '#0771d7' : '#ecffff', 4 - i)
  }
  c.restore()
  sparks(c, t, 66, 214, '#3d50dc')
  sun(c, 0, 0, 96, '#5ce2ff')
  star(c, 0, 0, 98, pearl, t * .5)
}

const embryo = new Path2D('M0 0L-13-164L-20-191L-8-217H8L20-191L13-164Z')

function sword(c: Pen) {
  polish(c, embryo, {
    root: [0, -210], tip: [0, 0], halfWidth: 14,
    shadow: '#063739', tint: '#159b90', light: '#e7ffe6'
  })
  shape(c, 'M0 -8L-4 -171 -12 -194H12L4 -171Z', '#064545', '#ffdf84', 1.2)
  for (let i = 0; i < 7; i++) star(c, 0, -177 + i * 15, 5, '#fdda81')
  shape(c, 'M-7 -203V-265L0 -282 7 -265V-203Z', jade, amber, 3)
  wrappedGrip(c, [0, -217], [0, -263], 13, jade, '#ffe5a0')
  for (const side of [1, -1]) {
    c.save()
    c.scale(side, 1)
    shape(c, 'M0 -181L-27 -197 -53 -231 -29 -215 -37 -229 -12 -215 0 -224Z',
      gilt(c, -24, -229, -9, -184), silk, 1.7)
    shape(c, 'M-39 -216L-16 -202 -8 -207 -10 -190Z', jade)
    c.restore()
  }
  ring(c, 0, -205, 10, jade, 18)
  star(c, 0, -205, 17, silk)
  star(c, 0, -270, 13)
}

export function plunge(c: Pen, t: number) {
  const impact = clamp((t - .23) / .77)
  const spread = ease(impact * 3)
  const y = -320 * (1 - clamp(t / .23) ** 2)
  c.save()
  c.scale(1, .32)
  dial(c, 115 + 83 * spread, t, amber)
  if (spread) {
    ring(c, 0, 0, spread * 295, '#13a994', 7)
    ring(c, 0, 0, spread * 256, silk, 5)
    for (let i = 0; i < 9; i++) {
      c.save()
      c.rotate(i * tau / 9)
      c.scale(spread * (.8 + .7 * noise(i)), spread)
      shape(c, 'M-8 0L-20 79 11 101 -8 121 24 236 4 122 22 97 -8 74 8 0', jade, '#f1b23c', 2)
      c.restore()
    }
  }
  c.restore()
  sun(c, 0, 0, 185, '#ffa622')
  c.fillStyle = wash(c, -108, 0, 216, 0, '#ffbc3400', '#ffd441b0', pearl, '#ffd441b0', '#ffbc3400')
  c.fillRect(-108, -1100, 216, 1100 + y)
  c.save()
  c.translate(0, y)
  sword(c)
  c.restore()
  sun(c, 0, y, 64)
  if (spread) {
    sparks(c, impact, 120, 255)
    c.save()
    c.scale(1, .13)
    star(c, 0, 0, spread * 302, pearl, Math.PI / 2)
    c.restore()
  }
}

export function swords(c: Pen, t: number, wall: boolean) {
  const f = ease(t * 4)
  dial(c, 168 * f, t, jade, 9)
  sun(c, 0, 0, 204, '#ffbf36')
  if (wall) {
    for (let i = -5; i <= 5; i++) {
      c.save()
      c.translate(i * 46, 113 - Math.abs(i) * 16 - 310 * (1 - ease(t * 4 - Math.abs(i) * .22)))
      c.scale(.85 - Math.abs(i) * .08, 1 - Math.abs(i) * .08)
      sword(c)
      c.restore()
    }
  } else {
    for (let i = -4; i <= 4; i++) {
      c.save()
      c.rotate(i * tau / 9 + t * 1.4)
      c.translate(0, 108 + 108 * f)
      c.scale(.78, .61)
      sword(c)
      c.restore()
    }
  }
  sparks(c, t, 80, 256)
}

export function grass(c: Pen, t: number) {
  const open = ease(t * 3.4)
  sun(c, 0, 0, 184, '#82ce3e', '#134940')
  c.save()
  c.scale(1, .36)
  dial(c, 156 * open, t * 1.3, '#0b685a', 9)
  c.restore()
  for (let i = -4; i <= 4; i++) {
    const f = ease(t * 5 - Math.abs(i) * .27)
    if (!f) continue
    c.save()
    c.rotate(i * (.11 + .26 * open) + .026 * Math.sin(t * 9 + i))
    c.scale(i < 0 ? -1 : 1, f * (1 - Math.abs(i) * .068))
    shape(c, 'M0 0Q-38 -87 29 -222Q1 -116 14 -84L0 0',
      wash(c, 0, -222, 0, 222, '#fdffb0', '#8ed151', '#0a6851', '#023840'), '#b89628', 2)
    shape(c, 'M0 0Q-15 -92 29 -222Q-7 -98 5 -88Z', '#fffcc6')
    star(c, 29, -222, 15, amber)
    star(c, 29, -222, 10, pearl)
    c.restore()
  }
  sparks(c, t, 72, 218, '#31926c')
  sun(c, 0, 0, 61)
  star(c, 0, 0, 78, pearl, Math.PI / 2)
}

export function slash(c: Pen, t: number, angle: number) {
  c.save()
  c.rotate(angle)
  c.scale(ease(5 * t), .6 + Math.sin(t * Math.PI))
  const g = wash(c, -260, 0, 520, 0, '#0e978400', '#036d5c', '#0b414c', '#37bd9700')
  shape(c, 'M-260 40Q-31 -37 260 2Q-5 -16 -260 40', g)
  shape(c, 'M-168 13Q25 -36 237 -11Q31 -24 -168 13', '#eba134')
  shape(c, 'M-188 21Q2 -23 226 -1Q-12 -17 -188 21', silk)
  c.restore()
  star(c, 0, 0, 44, amber, angle)
  sparks(c, t, 30, 125, jade)
}
