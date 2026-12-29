import type { Pen } from './api'
import { enchant, nineLeaves, wheel } from './formations'
import { clamp, crest, curl, ease, glow, gold, leaf, noise, plum, ring, rose, runes, shower, silk, spark, stroke, sun, tau, violet } from './ornament'
import { bestiary, scroll } from './scroll'

export const duration = {
  bestiary: 2710, enchant: 2490, bloom: 690, split: 1320, gather: 1440, burst: 1560,
  wheel: 2070, open: 1490, close: 1180, echo: 940, wind: 790, slash: 810, orbit: 1180,
  seal: 1050, vines: 1680, bind: 1690, vow: 1060, mist: 1490, tree: 1930, mirror: 1870,
  dragon: 2230, tiger: 2110
}

export type Spell = keyof typeof duration
export const chapters: Spell[] = ['mist', 'tree', 'mirror', 'dragon', 'tiger']

function souls(c: Pen, t: number, count: number) {
  const spread = Math.sin(t * Math.PI) ** .66
  const rotation = t * tau + .85 * ease(t * 3)
  const r = (count === 2 ? 135 : 112) * spread
  glow(c, 0, 0, 168, plum, .44)
  for (let i = 0; i < count; i++) {
    const color = [rose, violet, '#be6339'][i]
    const a = rotation + i * tau / count
    const x = r * Math.cos(a)
    const y = r * Math.sin(a)
    curl(c, r, a, -3.6, 28, color)
    curl(c, r * 1.25, a - .25, -2.8, 6, color, .42)
    glow(c, x, y, 88, color)
    glow(c, x, y, 46, sun)
    crest(c, 34, a, color)
    spark(c, x, y, 17, '#ffffff')
  }
  crest(c, 31 * (1 - spread), -rotation)
  shower(c, t, 211 * spread, 54, rose)
}

function forest(c: Pen, t: number, binding: boolean) {
  const grow = ease(t * 2.8)
  const wave = 13 * Math.sin(4 * t)
  const colors = silk(c, 172, '#ca823c', plum, violet, '#c53383', '#c1843f')
  glow(c, 0, 0, 220, '#974179', .48)
  c.save()
  c.translate(0, binding ? 0 : 143)
  if (binding) c.rotate(-t * .94)
  for (let i = 0; i < 9; i++) {
    c.save()
    c.rotate(binding ? tau * i / 9 : (i - 4) * .251)
    const h = (binding ? 179 : 282 - 14 * Math.abs(i - 4)) * ease(t * 3.2 - i * .052)
    const s = i % 2 ? -1 : 1
    c.scale(s, 1)
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(-37, -h * .38, 57 + wave, -h * .66, 8, -h)
    c.bezierCurveTo(89 + wave, -h * .6, -16, -h * .54, 0, 0)
    c.fillStyle = colors
    c.fill()
    stroke(c, gold, 1.6)
    leaf(c, 8, -h, -.38, 57 * grow, i % 3 ? '#d17b30' : rose)
    leaf(c, 26, -h * .65, 1.42, 33 * grow, violet)
    glow(c, 20, -h, 38, gold, .87)
    spark(c, 8, -h, 12)
    c.restore()
  }
  if (!binding) {
    c.scale(1, .2)
    ring(c, grow * 184, gold, 7)
    ring(c, grow * 162, plum, 4)
  }
  c.restore()
  if (binding) {
    ring(c, 132 * grow, gold, 2)
    runes(c, 119 * grow, 2 * t, 27, sun)
    crest(c, 56 * grow, t)
  }
  shower(c, t, 219 * grow, 94, gold, binding)
}

function threshold(c: Pen, t: number, entering: boolean) {
  const phase = entering ? t : 1 - t
  const r = ease(phase * 2)
  glow(c, 0, 0, 235 * r, violet, .54)
  c.save()
  c.rotate(-.18 * r)
  if (entering) {
    scroll(c, phase * 2.2, t)
    c.globalAlpha *= r
    for (let i = 0; i < 9; i++) {
      const a = i * tau / 9 + t * 1.7
      leaf(c, 134 * Math.sin(a) * r, -87 * Math.cos(a) * r, a, 46 * r, rose)
    }
  } else {
    ring(c, 148 * r, plum, 15)
    ring(c, 154 * r, gold, 3)
    runes(c, 144 * r, -t * 2, 27, sun)
    for (let i = 0; i < 4; i++) curl(c, 192 * r, i * tau / 4 - t * 4, 4, 22, rose)
    crest(c, 68 * r, t * 4)
    glow(c, 0, 0, 80 * r, sun, 1 - r)
  }
  c.restore()
  shower(c, t, 224 * r, 46, violet, !entering)
}

function breeze(c: Pen, t: number, slash: boolean, angle: number) {
  c.rotate(angle)
  const progress = ease(t)
  if (slash) {
    for (let i = -1; i <= 1; i++) {
      const x = 353 * progress - 175 - Math.abs(i) * 38
      const y = i * 48 * progress
      c.beginPath()
      c.moveTo(-158, 0)
      c.quadraticCurveTo(x - 85, y + 42, x, y)
      stroke(c, '#9435b966', 13)
      stroke(c, gold, 3)
      leaf(c, x - 26, y, 1.34, 68, violet)
      spark(c, x + 22, y - 4, 21)
    }
  } else {
    for (let i = 0; i < 16; i++) {
      const x = (noise(i) - .5) * 295 + Math.sin(t * 5 + i) * 31
      const y = (t - .5) * (170 + noise(i + 27) * 204)
      leaf(c, x, y, i + t * 4, 20 + 28 * noise(i + 8), i % 2 ? rose : violet, .58)
      spark(c, x, y - 12, 7, gold)
    }
  }
}

function seal(c: Pen, t: number) {
  const scale = 1 + .64 * (1 - ease(t * 3.6))
  c.scale(scale, scale)
  c.rotate(-.12)
  c.fillStyle = '#94274de5'
  c.beginPath()
  c.roundRect(-75, -75, 150, 150, 15)
  c.fill()
  stroke(c, gold, 6)
  c.strokeStyle = sun
  c.lineWidth = 2
  c.strokeRect(-64, -64, 128, 128)
  crest(c, 62, Math.PI, '#fba63c')
  shower(c, t, 209 * ease(t * 2), 55, rose)
}

export function paint(c: Pen, spell: Spell, elapsed: number, radius: number, angle = 0) {
  if (elapsed <= 0 || radius <= 0) return
  const age = elapsed / duration[spell]
  const charging = spell === 'gather'
  const t = charging ? age : clamp(age)
  const rise = ease(t * 3.7)
  c.save()
  c.scale(radius / 200, radius / 200)
  c.globalAlpha *= clamp(age * 11) * (charging ? 1 : clamp((1 - age) * 4))
  c.lineJoin = 'round'
  c.lineCap = 'round'
  switch (spell) {
    case 'bestiary':
    case 'dragon':
    case 'tiger':
      bestiary(c, t, spell === 'bestiary' ? 'both' : spell)
      break
    case 'enchant':
    case 'mirror':
      enchant(c, t, spell === 'mirror')
      break
    case 'wheel':
      wheel(c, t)
      break
    case 'gather':
    case 'burst':
      nineLeaves(c, t, charging)
      break
    case 'split':
    case 'vines':
      souls(c, t, spell === 'split' ? 2 : 3)
      break
    case 'bind':
    case 'tree':
      forest(c, t, spell === 'bind')
      break
    case 'open':
    case 'close':
      threshold(c, t, spell === 'open')
      break
    case 'slash':
    case 'wind':
      breeze(c, t, spell === 'slash', angle)
      break
    case 'seal':
      seal(c, t)
      break
    case 'mist':
    case 'orbit':
      for (let i = 0; i < 5; i++) {
        const a = i * tau / 5 + t * 2
        const x = Math.cos(a) * rise * 133
        const y = Math.sin(a) * rise * 102
        glow(c, x, y, 84, i % 2 ? violet : rose, .58)
        if (spell === 'mist') curl(c, 173, a, -3, 24, i % 2 ? violet : rose)
        else spark(c, x, y, 18)
      }
      crest(c, 68 * rise, -t)
      shower(c, t, 204, 36, rose)
      break
    case 'vow':
    case 'echo':
    case 'bloom':
      glow(c, 0, 0, 165, rose, .57)
      if (spell === 'echo') {
        for (const side of [-1, 1]) {
          c.save()
          c.translate(side * 76 * rise, 0)
          ring(c, 91 * rise, side > 0 ? plum : rose, 6)
          crest(c, 80 * rise, t * 3 * side)
          c.restore()
        }
      } else {
        ring(c, 142 * rise, gold, 3)
        crest(c, 115 * rise, t * 1.65, spell === 'vow' ? '#cc6738' : violet)
        if (spell === 'vow') runes(c, 160, -t * 2, 27, plum)
      }
      shower(c, t, 217 * rise, 48, violet)
      spark(c, 0, 0, 42 * (1 - t), '#ffffff')
  }
  c.restore()
}
