import type { Pen } from './api'
import { clamp, ease, fill, glow, gold, navy, noise, polar, ramp, ring, sparks, star, stroke, tau, wine } from './drawing'

function spear(c: Pen, angle: number, r: number, scale: number, t: number) {
  c.save()
  c.rotate(angle)
  c.translate(r, 0)
  c.scale(scale, scale)
  const tip = ramp(c, 0, -11, 0, 11, navy, '#ffffef', '#abc1c5', '#3a5160')
  const shell = ramp(c, 0, -12, 0, 11, '#111b26', '#577178', '#314346', '#16212c')
  stroke(c, 'M45-6Q81-57 152-19T221-12', 1.4, '#553d36')
  stroke(c, 'M37-4Q85-42 110-45T237 32', 1, '#b18148')
  fill(c, 'M115-6 193-19 176-7 250-3 201 4 221 16 117 7Z', '#ee5a20')
  fill(c, 'M115-5 172-8 158-3 217-2 142 5 115 5Z', '#fff3b7')
  fill(c, 'M0 0 38-10H119L127-8V8L119 10H38Z', shell, '#192c31', 1.65)
  fill(c, 'M0 0 36-10 39 0 36 10Z', tip, '#27363f', 1.3)
  for (const x of [38, 49, 97, 114]) {
    c.save()
    c.translate(x, 0)
    fill(c, 'M-3-12H3V12H-3Z', tip, '#213545', 1.25)
    c.restore()
  }
  stroke(c, 'M56-6H91M60-2H77', 1.8, '#d4b488')
  glow(c, 132, 0, 39 + 7 * Math.cos(33 * t), '#ffad32')
  star(c, 131, 0, 36)
  c.restore()
}

export function burst(c: Pen, t: number, size: number) {
  if (t <= 0 || t >= 1) return
  const spread = ease(t * 1.47)
  c.save()
  c.scale(size, size)
  c.globalAlpha *= clamp(1.45 - 1.48 * t)
  ring(c, 235 * spread, 1.6, wine)
  ring(c, 202 * spread, Math.max(1, 10 - 15 * t), '#f79427')
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4
    c.save()
    c.rotate(a)
    const reach = (100 + 160 * noise(i)) * spread
    c.scale(reach / 100, .5 + noise(i + 17) * .75)
    fill(c, 'M16-1 100 0 19 4Z', i % 3 ? '#f09031' : '#993121')
    c.restore()
  }
  for (let i = 0; i < 13; i++) {
    const { x, y } = polar(i * 2.4, spread * (57 + noise(i) * 74))
    const r = (16 + 51 * noise(i * 11)) * spread
    c.save()
    c.translate(x, y - 83 * t ** 2)
    c.rotate(i)
    c.scale(r / 54, r / 52)
    fill(c, 'M-48 3Q-62-33-24-39Q-3-69 23-32Q67-31 50 4Q65 36 21 40Q-12 63-27 36Q-61 33-48 3Z',
      ramp(c, 0, -32, 3, 44, '#422f37', '#864335', '#fe7c22', '#ffd45c'), '#572c28', 1.4)
    c.restore()
  }
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4 + .24 * t
    const p = polar(a, (78 + noise(i) * 151) * spread)
    c.save()
    c.translate(p.x, p.y + 56 * t * t)
    c.rotate(a + i * t)
    const size = .35 + noise(i + 7) * .94
    c.scale(size, size)
    fill(c, 'M-9 2 -6-9 10-2 5 8Z', '#6e3a2d', '#47232a')
    fill(c, 'M-9 2 -6-9 10-2 1-1Z', '#ec8638')
    c.restore()
  }
  const fire = 35 + 125 * Math.sin(t ** .64 * Math.PI)
  for (let i = 0; i < 3; i++) {
    const path = new Path2D()
    for (let j = 0; j < 64; j++) {
      const p = polar(j * tau / 64 + i * .08 + .34 * t, fire * (j % 2 ? .32 : .57 + noise(j + i * 14) * .71) * (1.1 - i * .22))
      path.lineTo(p.x, p.y)
    }
    fill(c, path, ['#e4421a', '#ffae19', '#fff8a8'][i])
  }
  glow(c, 0, 0, fire * .95, '#ffe461')
  star(c, 0, 0, fire * 1.46, '#fffdf3', -.21)
  star(c, 0, 0, fire * .94, '#fffdf3', .56)
  sparks(c, t, 315, 53, true)
  c.restore()
}

export function thunder(c: Pen, t: number) {
  const flight = clamp(t / .32)
  if (t < .49) {
    const r = 280 * (1 - flight ** 1.9)
    spear(c, -.73, r, 1.28, t)
    glow(c, 0, 0, 45, gold)
    ring(c, 66 - 54 * flight, 2.4, wine)
    for (let i = 0; i < 4; i++) {
      const p = polar(i * tau / 4 - .73, 69 - 54 * flight)
      star(c, p.x, p.y, 15, navy)
    }
  }
  burst(c, (t - .31) / .69, .96)
}

export function barrage(c: Pen, t: number) {
  const spin = -tau * t * .91
  const convergence = clamp((t - .34) / .3)
  const ringSize = 58 + 111 * ease(t * 4.5) - 153 * convergence
  if (t < .68) {
    c.save()
    c.globalAlpha *= clamp((.68 - t) * 8)
    glow(c, 0, 0, 95, '#ffbb54')
    ring(c, ringSize, 2, wine)
    ring(c, ringSize + 29, 1.3, '#7b3a31')
    for (let i = 0; i < 6; i++) {
      const a = spin + i * tau / 6
      const p = polar(a, ringSize)
      ring(c, ringSize - 7, 6, '#c0312b', a, -.4)
      ring(c, ringSize - 7, 2, gold, a, -.79)
      stroke(c, 'M' + p.x + ' ' + p.y + 'L0 0', 1.1, '#a44b31')
      const k = clamp((t - i * .031) * 6)
      spear(c, a, (ringSize * .8 + 165 * (1 - k)) * (1 - convergence), .68 * k, t + i)
    }
    star(c, 0, 0, 54, wine, spin)
    star(c, 0, 0, 40, '#fffbd9', spin)
    c.restore()
  }
  for (let i = 0; i < 6; i++) {
    const phase = (t - .38 - i * .036) / .28
    if (phase <= 0 || phase >= 1) continue
    const p = polar(-i * tau / 6 - 2.6, 127)
    c.save()
    c.translate(p.x, p.y)
    burst(c, phase, .33)
    c.restore()
  }
  burst(c, (t - .57) / .43, 1.16)
}
