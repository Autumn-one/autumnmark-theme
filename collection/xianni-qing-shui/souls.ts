import type { Pen } from './api'
import { blue, burst, disk, glint, gold, ice, ink, line, mist, noise, out, pearl, purple, ramp, red, ring, script, seal, shape, tau } from './ink'

export function orb(c: Pen, x: number, y: number, r: number, color: string) {
  if (r < .01) return
  const core = c.createRadialGradient(x - .26 * r, y - .32 * r, 0, x, y, r)
  core.addColorStop(0, pearl)
  core.addColorStop(.55, color + '79')
  core.addColorStop(.82, color)
  core.addColorStop(1, '#fffad3')
  mist(c, x, y, r * 1.8, color, .41)
  disk(c, x, y, r, core)
  glint(c, x - .4 * r, y - .47 * r, r * .31)
}

function sentinel(c: Pen, t: number, index: number) {
  const cloak = c.createLinearGradient(0, -15, 0, 61)
  cloak.addColorStop(0, '#13223f')
  cloak.addColorStop(.64, '#223c6de8')
  cloak.addColorStop(1, '#2c73aa00')
  const wave = 4 * Math.sin(18 * t + index)
  line(c, ink, 3, 26, 45, 26, -58)
  shape(c, gold, 26, -84, 32, -64, 26, -53, 20, -64)
  shape(c, ink, 26, -79, 26, -56, 21, -64)
  shape(c, '#a72641', 25, -56, 48, -53 + wave, 62, -55 + wave, 49, -46 + wave, 36, -44, 25, -48)
  shape(c, cloak, -11, -7, -25, 42, -34 + wave, 59, 22, 59, 12, -7)
  shape(c, ink, -16, -14, -6, -20, 6, -20, 17, -14, 11, 1, 13, 14, -12, 14, -10, 2)
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    shape(c, '#385c82', 8, -13, 21, -22, 19, -15, 26, -7, 13, -2)
    line(c, gold, 1.6, 9, -12, 21, -21, 19, -14, 26, -7)
    line(c, ice, 1, 2, -7, 11, -10, 10, -2, 0, 4)
    line(c, ink, 6, 15, -6, 20, 4, 26, 0)
    c.restore()
  }
  line(c, gold, 2, -11, 10, 11, 10)
  shape(c, '#0b1831', -10, -20, -7, -33, 0, -41, 7, -33, 10, -20, 0, -14)
  line(c, gold, 1.7, -12, -32, 0, -27, 12, -32)
  line(c, ice, 1.6, -5, -25, 0, -23, 5, -25)
  shape(c, '#b73646', -2, -37, 0, -48, 11, -53, 22 + wave, -52, 10, -49, 2, -37)
}

export function army(c: Pen, t: number, summon: boolean) {
  const opening = out(t * 3.7)
  const march = summon ? ramp(t, .22, .46) : 0
  const fade = 1 - ramp(t, .76, .95)
  mist(c, 0, -15, 224, purple, .56)
  mist(c, 0, -37, 185, '#fca966', .39)
  c.save()
  c.translate(0, summon ? -52 : 0)
  seal(c, 125 * opening, t * 1.2, '#b57728')
  seal(c, 102 * opening, -t * .85, '#fffade')
  if (summon) script(c, '兵', 112 * opening, ink, '#ffde91')
  else {
    c.rotate(2.7 * t)
    for (let i = 0; i < 3; i++) {
      c.rotate(tau / 3)
      ring(c, 132, [purple, '#bd7623', blue][i], 2, .34)
      orb(c, 132 * Math.cos(t * 7), 45 * Math.sin(t * 7), 18, [purple, gold, blue][i])
    }
    orb(c, 0, 0, 45 * opening, '#6a3faf')
  }
  c.restore()
  c.save()
  c.translate(0, 103)
  ring(c, 191 * opening, purple, 1.8, .25)
  ring(c, 173 * opening, gold, 2.7, .22)
  c.restore()
  for (let row = 0; row < 3; row++) {
    for (let i = row - 4; i <= 4 - row; i++) {
      const index = row * 9 + i + 4
      const h = out(ramp(t, .08 * row, .26 + .08 * row))
      const scale = .59 + row * .27
      const a = i * .58 + row * .18
      const x = summon ? i * (43 + row * 9) : 166 * Math.cos(a + t * 4)
      const y = summon ? 13 + row * 53 - Math.abs(i) * 8 : 119 * Math.sin(a + t * 4) - row * 19
      const d = summon ? Math.sin(h * Math.PI) * (82 + noise(index) * 104) : 0
      const u = x * h
      const v = y * h - d
      if (h > 0 && march < 1) {
        orb(c, u, v, (1 - march) * (6 + 14 * scale) * fade, [purple, blue, red, gold][index % 4])
      }
      if (march > 0) {
        c.save()
        c.translate(u, v + (1 - march) * 24 - 51 * (1 - fade))
        c.scale(scale, scale * march)
        c.globalAlpha *= march * fade
        sentinel(c, t, index)
        c.restore()
      }
    }
  }
  burst(c, ramp(t, .18, .91), gold, 53)
  if (summon && fade < 1) burst(c, 1 - fade, blue, 57)
}
