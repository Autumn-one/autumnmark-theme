import { type Pen, ease, noise, tau } from './api'
import { amber, dial, jade, leaf, ring, seed, shape, silk, sparks, star, sun, wash } from './ink'

function wing(c: Pen, t: number) {
  c.save()
  c.translate(7, 3)
  c.rotate(-.21 + .32 * Math.cos(t * 9))
  for (const tier of [0, 1, 2]) {
    const gold = tier === 2
    const plume = wash(c, 0, 0, 187, 0, '#103844', gold ? '#c27718' : '#076e85',
      gold ? '#ffe990' : '#27caca', '#ffef9c')
    for (let i = 0; i < 14 - tier * 2; i++) {
      c.save()
      c.translate(54 - i * 3, -33 + i * 3 + tier * 6)
      c.rotate((i - 3) * (.09 + .016 * Math.sin(t * 12)))
      const length = (1.18 - i * .052) * (1 - tier * .32)
      c.scale(length, 1 - tier * .18)
      shape(c, 'M0 0Q33 -25 85 -16Q142 -10 190 -46Q120 34 0 15Z', plume, '#b67b32', 1.3)
      shape(c, 'M0 6Q53 -12 103 -10Q134 -12 173 -35Q144 -12 112 -8Q55 -7 0 6', silk)
      shape(c, 'M75 -4L47 15 55 4 10 8Z', '#113e54a6')
      c.restore()
    }
  }
  shape(c, 'M0 -4Q69 -93 182 -71Q97 -64 82 -37Q115 -45 138 -42Q70 -24 58 2L88 -5Q61 28 4 21Z',
    wash(c, 0, -78, 0, 80, '#fffacd', '#d69328', '#fff3b8', '#116968'), amber)
  shape(c, 'M0 0Q64 -69 118 -61Q51 -45 37 -16L70 -25 18 14Z', jade, silk)
  c.restore()
}

export function tide(c: Pen, t: number) {
  c.save()
  c.scale(ease(t * 4), ease(t * 4))
  for (let i = 0; i < 5; i++) {
    c.save()
    c.scale(i % 2 ? -1 : 1, 1)
    c.translate(-70 + i * 18, i * 9 + Math.sin(7 * t + i) * 11)
    c.scale(1 - i * .075, 1 - i * .12)
    shape(c, 'M-234 15Q-108 48 -6 -15C37 -39 93 -124 167 -79Q203 -52 165 -25Q178 -52 151 -52L159 -34Q127 -58 101 -30Q-6 62 -234 15',
      wash(c, 0, -80, 0, 120, '#eefeff', '#00acae', '#045a77', '#07304b00'), '#a3eeea')
    shape(c, 'M-163 23Q-33 19 45 -48Q124 -119 169 -70Q127 -98 66 -55Q-15 28 -163 23', '#fff8d5')
    c.restore()
  }
  c.restore()
  sparks(c, t, 57, 215, '#179ba3')
}

export function kunpeng(c: Pen, t: number) {
  sun(c, 0, 0, 225, '#1daec2')
  const f = ease(t * 3)
  for (let i = 0; i < 24; i++) {
    const flight = (noise(i) + t * 1.1) % 1
    c.save()
    c.scale(i % 2 ? 1 : -1, 1)
    c.translate(87 + 226 * flight, 90 - (145 + noise(i + 7) * 180) * Math.sin(flight * 2))
    c.rotate(4 * flight + i)
    c.globalAlpha *= .74 * Math.sin(flight * Math.PI) * f
    shape(c, 'M-4 17Q-6 -7 11 -21L7 -5 12 -10Q9 6 -4 17', i % 3 ? '#de9024' : jade, silk)
    shape(c, 'M-7 23Q-1 3 8 -16L0 7Z', '#fff4b0')
    c.restore()
  }
  c.save()
  c.translate(0, 20 + 80 * f)
  tide(c, t)
  c.restore()
  c.save()
  c.translate(0, (1 - f) * 120 - 32 * t)
  c.scale(f, f)
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    wing(c, t)
    shape(c, 'M3 10Q59 47 41 130L23 92 28 152 0 107Z',
      wash(c, 0, 0, 24, 145, '#082b40', '#079299', '#ffc869'), silk)
    c.restore()
  }
  shape(c, 'M-12 -36C-41 4 -23 57 0 94Q46 24 17 -30Z',
    wash(c, -21, 0, 43, 0, '#d68b28', '#0d6875', '#083a57', '#ffcd57'), silk, 2)
  shape(c, 'M-37 -21C-39 -50 -13 -49 -4 -55L41 -64L18 -47 34 -42Q9 -37 -1 -12L-1 -25Q-29 -34 -37 -21Z',
    wash(c, 0, -52, 0, 35, '#fff7bb', '#cf7b19', '#fff3a4'), '#984f18', 1.5)
  shape(c, 'M-33 -38L-18 -34 -35 -28ZM-20 -41L9 -46 -15 -34Z', jade)
  sun(c, -12, -38, 6)
  seed(c, 0, 16, .49, t * 8)
  c.restore()
}

export function spring(c: Pen, t: number, grove: boolean) {
  for (let branch = 0; branch < (grove ? 6 : 3); branch++) {
    c.save()
    c.rotate((branch - 1) * (grove ? tau / 6 : .62) - .55)
    const f = ease(t * 3.5 - branch * .08)
    const x = (v: number) => v * 200
    const y = (v: number) => v * (-164 + Math.sin(t * 6 - v * 3 + branch) * 17 + v * 210)
    c.beginPath()
    for (let i = 0; i <= 30; i++) {
      const v = i / 30 * f
      c.lineTo(x(v), y(v))
    }
    c.lineWidth = 2
    c.strokeStyle = wash(c, 0, 0, 200, 0, '#aa6718', '#258b69', '#adcb56')
    c.stroke()
    for (let i = 1; i < 16; i++) {
      const v = i / 16
      if (v > f) break
      const a = (i % 2 ? -.72 : .72) - .55 + v * 1.4 + .24 * Math.sin(t * 8 + i)
      leaf(c, x(v), y(v), ease((f - v) * 6) * (50 - 17 * v), a, i % 6 === 0)
    }
    sun(c, x(f), y(f), 20)
    c.restore()
  }
  seed(c, 0, 0, .7 + .33 * Math.sin(t * Math.PI), t * 3)
  sparks(c, t, 34, 208, jade)
}

export function rain(c: Pen, t: number) {
  for (let i = 0; i < 44; i++) {
    const f = (noise(i) + t) % 1
    c.save()
    c.globalAlpha *= Math.sin(f * Math.PI)
    c.translate((noise(i + 33) - .5) * 430 + Math.sin(f * 5) * 47, 165 - f * 350)
    c.rotate(-.55)
    const color = i % 3 ? '#e28423' : '#bc3113'
    shape(c, 'M0 -10Q3 1 0 77Q-4 2 0 -10', wash(c, 0, 0, 0, 75, color, color + '00'))
    sun(c, 0, 0, 9, color)
    star(c, 0, 0, 9)
    c.restore()
  }
  seed(c, 0, 0, 1.35 * (1 - t), -t * 4)
}

export function scripture(c: Pen, t: number, six: boolean) {
  const f = ease(t * 4)
  c.save()
  c.scale(f, f)
  dial(c, 166, -t * 2, jade)
  dial(c, 156, t * 3, amber)
  sun(c, 0, 0, 188, '#ffb135')
  const count = six ? 6 : 10
  for (let i = 0; i < count; i++) {
    c.save()
    c.rotate(i * tau / count + t)
    c.translate(0, -103)
    if (six) {
      ring(c, 0, 0, 20, jade, 39)
      dial(c, 39, -4 * t, '#ffd96b', 6)
      shape(c, 'M-11 -12L0 -5 11 -12 4 0 12 7 2 6 0 20 -2 6 -12 7 -4 0Z', silk)
    } else {
      shape(c, 'M0 -35 Q-8 -16 -19 -4Q-11 37 0 75Q11 37 19 -4Q8 -16 0 -35',
        wash(c, 0, -35, 0, 115, '#ffe99e', '#cb7a18', '#fff8b4', '#ffffef00'), '#ffedab')
      star(c, 0, -4, 25)
    }
    c.restore()
  }
  seed(c, 0, 0, 1.52, t * 4)
  sparks(c, t, 44, 210)
  c.restore()
}
