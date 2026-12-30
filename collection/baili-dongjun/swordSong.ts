import { clamp, ease, noise, tau, type Pen } from './api'
import { current, foam, glow, gold, ink, jade, line, oval, pearl, petal, pink, rays, ribbon, rose, scatter, shape, star, wash, wine } from './ink'
import { cup, gourd, moon, sword } from './relics'
import { azureDragon } from './qinglong'

function dragonHead(c: Pen, t: number) {
  const whisker = 5 * Math.sin(16 * t)
  glow(c, 0, 0, 38, foam)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(1, side)
    shape(c, 'M-4 -4Q-18 -24 -34 -15L-29 -12Q-36 -8 -51 -16Q-40 1 -18 -2L-10 1Z', '#15a4bb', ink, .65)
    shape(c, 'M-6 -5Q-17 -20 -31 -14L-21 -10Q-38 -4 -49 -14Q-35 1 -13 -6Z', foam)
    shape(c, 'M-4 -6C-9 -21 -22 -16 -29 -30L-26 -20L-40 -22Q-33 -16 -20 -16Q-13 -14 -9 -5Z', gold, '#974b23', .7)
    line(c, -25, -18, -35, -20, pearl, .8)
    c.restore()
  }
  shape(c, 'M-22 0Q-14 -16 1 -12L11 -7L20 -7L25 -3L24 5L18 9L8 8Q-10 21 -22 0Z',
    wash(c, 0, -12, 0, 11, pearl, foam, '#007590', ink), ink, 1.15)
  shape(c, 'M-16 0L-7 -5L4 -2L15 0L3 2L-7 5Z', '#cffff3')
  for (const side of [-1, 1]) {
    c.save()
    c.scale(1, side)
    shape(c, 'M-11 -7L-18 -15L-3 -10Q7 -11 9 -3L2 -5Z', '#d6fff6', jade, .63)
    shape(c, 'M-4 -8L6 -5Q-2 -2 -4 -8Z', gold, ink, .82)
    oval(c, 0, -6, 1, 1.6, ink)
    oval(c, 19, -3.7, 2, 1, ink)
    for (const [color, width] of [[jade, 1.7], [pearl, .76]] as const) {
      c.beginPath()
      c.moveTo(16, -5)
      c.bezierCurveTo(33, -29, -4, -21 + whisker, -18, -31 + whisker)
      c.bezierCurveTo(-33, -40 + whisker, -25, -45, -17, -41)
      c.strokeStyle = color
      c.lineWidth = width
      c.stroke()
    }
    c.restore()
  }
  star(c, -7, 0, 5.2, gold)
  star(c, 25, 0, 4.2, pearl)
}

export function dragon(c: Pen, t: number, angle: number, radius: number) {
  const head = angle + tau * (1.23 * t + .42 * ease(t * 2.7))
  const span = Math.min(1, .12 + t * 3.35) * tau * .87
  const r = radius * (.4 + .6 * ease(t * 4)) * (1 - .61 * clamp((t - .74) * 4) ** 2)
  // Each scale follows the local tangent, with progressively smaller fins toward the tail.
  for (let i = 0; i <= 80; i++) {
    const u = i / 80
    const a = head - span * (1 - u)
    const phase = u * 14 - 21 * t
    const distance = r * (.87 + .13 * u + .059 * Math.sin(phase))
    const w = (.14 + .86 * Math.sqrt(u)) * (.88 + .16 * Math.cos(phase))
    c.save()
    c.translate(distance * Math.cos(a), distance * Math.sin(a))
    c.rotate(a + Math.PI / 2 - .19 * Math.cos(phase))
    if (i === 80) {
      c.scale(1.04, 1.04)
      dragonHead(c, t)
    } else {
      c.scale(1, w)
      if (i % 2 === 0) {
        shape(c, 'M-7 -6Q-13 -15 -19 -18Q-7 -16 4 -7Z', i % 4 ? foam : gold, jade, .5)
      }
      oval(c, 0, 0, 10, 9.6, '#00798dbe', '#095978a6', .55)
      oval(c, -1, -1, 9, 7.2, '#30c9cd')
      shape(c, 'M-8 4Q-3 10 7 6Q0 13 -8 4', '#e6fff4')
      shape(c, 'M-6 -7L3 -5L-2 -1L3 3L-7 1L-11 -3Z', i % 3 === 0 ? '#96fff2' : '#0c92ad', pearl, .54)
      line(c, -5, 3, 4, 4, foam, 1)
    }
    c.restore()
  }
}

export function swordSong(c: Pen, t: number, origin: number) {
  const phase = origin + t * tau
  const rise = ease(t * 3.1)
  // Let the jaw clear the top of the circle before the blade reaches it.
  const open = ease((t - .2) * 4)
  const alpha = c.globalAlpha
  c.save()
  c.globalAlpha = alpha * .28
  glow(c, 0, 0, 132 * rise, '#1aa6bf')
  c.globalAlpha = alpha * .1
  glow(c, 0, -36, 73 * open, '#ed6694')
  c.globalAlpha = alpha * .4
  rays(c, t, phase * .49)
  current(c, phase, tau * .94, 114 * rise, 3)
  current(c, phase + 3, 4, 118 * rise, 1.9, true)
  ribbon(c, phase + 2.4, 5.87, 68 * rise, 5, pearl)
  for (let i = 0; i < 12; i++) {
    const a = phase + i * tau / 12
    const r = (59 + 3.4 * Math.sin(t * 33 + i)) * rise
    star(c, r * Math.cos(a), r * Math.sin(a), i % 3 ? 2.9 : 6, i % 3 ? pearl : gold)
  }
  c.globalAlpha = alpha * .77
  scatter(c, t, 56, 150, gold, true)
  c.globalAlpha = alpha
  azureDragon(c, t)
  c.save()
  c.scale(open, open)
  c.globalAlpha = alpha * .5
  shape(c, 'M-24 48L-3 -49L0 -128L4 -50L24 48L0 94Z', wash(c, 0, -120, 0, 70, '#ffd7fc00', '#ffc2f277', '#fffefbc0', '#5fdcfa00'))
  c.globalAlpha = alpha
  c.shadowColor = '#fffacf88'
  c.shadowBlur = c.getTransform().a * 2
  sword(c, 0, 38 - 13 * t, 148, .095 * Math.sin(t * 7))
  star(c, 0, 35 - t * 13, 13 * (1 + .32 * Math.sin(22 * t)), gold)
  c.restore()
  c.globalAlpha = alpha * .46
  current(c, phase * 1.7, 3.1, 44 * rise, 4.5, false, .43)
  c.restore()
}

function risingWine(c: Pen, t: number, mouthX: number, mouthY: number) {
  const goldStream = wash(c, -36, 0, 49, 0, '#ad3b27', '#ff9724', pearl, gold)
  for (let i = 0; i < 4; i++) {
    const dx = 12 * Math.cos(t * 13 + i)
    c.beginPath()
    c.moveTo(-54 + dx, 62)
    c.bezierCurveTo(-74, 28, 77 + dx, 21, mouthX, mouthY)
    c.bezierCurveTo(97 + dx, 24, -39, 36, -11 + dx, 64)
    c.fillStyle = i ? [pearl, '#e9712152', '#ffe59d9c'][i - 1] : goldStream
    c.fill()
  }
  for (let i = 0; i < 66; i++) {
    const u = (noise(i) + t * 2.75) % 1
    const a = i * 2.4 - u * 9.8
    const x = Math.cos(a) * (105 - 101 * u) + u * mouthX
    const y = 62 - (62 - mouthY) * u + (1 - u) * Math.sin(a) * 22
    if (i % 4) oval(c, x, y, 2.2 - u, 3.1 - u, gold, wine, .5)
    else petal(c, x, y, 6 - u * 4, a)
  }
}

export function goldenDream(c: Pen, t: number, origin: number) {
  const angle = origin - t * tau * 1.17
  const lift = ease(t * 3.1)
  const tilt = 2.38 + Math.sin(7 * t) * .17
  const y = 32 - 90 * lift + Math.sin(12 * t) * 4
  glow(c, 0, 14, 130 * lift, '#ffad34')
  rays(c, t, angle * .43, true)
  moon(c, -22, -39, lift * 57)
  c.save()
  c.translate(0, 55)
  for (let j = 0; j < 4; j++) {
    current(c, angle * (1 + .1 * j) + j * 2, -5.3, lift * (123 - j * 19), 10 - j, true, .34, -12)
  }
  c.restore()
  scatter(c, t, 67, 127, rose, true)
  const mouthX = 38 * Math.sin(tilt) - 12
  const mouthY = y - 38 * Math.cos(tilt)
  c.save()
  c.globalAlpha *= lift
  risingWine(c, t, mouthX, mouthY)
  c.restore()
  gourd(c, -12, y, 84 * lift, tilt, t, true)
  star(c, mouthX, mouthY, lift * (9 + 3 * Math.sin(18 * t)), gold)
  for (let i = 0; i < 5; i++) {
    const a = angle + i * tau / 5
    const depth = (1 + Math.sin(a)) * .5
    const r = (96 + 13 * Math.sin(i * 7 + t * 6)) * lift
    const y = 22 + Math.sin(a) * r * .53
    cup(c, Math.cos(a) * r, y, (20 + depth * 17) * lift, -.53 * Math.cos(a))
  }
  ribbon(c, angle, -4.6, 122 * lift, 3.7, pink, .69)
}
