import { clamp, ease, noise, tau, type Pen, type Rect } from './api'
import { arc, blossom, dot, flame, frost, glow, gold, ivory, jade, leaf, mark, ripples, rose, slash, spray, star, stroke, sun } from './brush'
import { mountains, reversal, scroll, tree, wine } from './spring'
import { embroidery, sky, sword, thunder, twin } from './swords'
import { fullChargeMs, type Action, type Cast } from './techniques'

export function underline(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, w, h] of rows) {
    if (w <= 1 || h <= 0) continue
    const edge = x + w * ease(t * 2)
    c.beginPath()
    c.moveTo(x, y + h)
    c.lineTo(edge, y + h)
    stroke(c, jade, 1.5)
    c.save()
    c.setLineDash([5, 4])
    c.lineDashOffset = -t * 14
    stroke(c, sun, 1.5)
    c.restore()
    blossom(c, edge, y + h, 6, t * 5)
  }
}

function snowfall(c: Pen, t: number, up: boolean) {
  for (let i = 0; i < 28; i++) {
    const p = clamp((t - noise(i) * .32) * 1.57)
    const x = (noise(i + 70) - .5) * 170 + 22 * Math.sin(i + p * 4)
    const y = (up ? -1 : 1) * (p * 179 - 90)
    const size = Math.sin(p * Math.PI) * (6 + noise(i + 31) * 7)
    if (up) leaf(c, x, y, size, -t * 8 + i, i % 3 ? jade : gold)
    else {
      star(c, x, y, size, frost)
      c.save()
      c.translate(x, y)
      c.rotate(.8 + t)
      star(c, 0, 0, size * .8, '#8ccfeb')
      c.restore()
    }
  }
}

function needle(c: Pen, t: number, angle: number, power: number) {
  c.save()
  c.rotate(angle)
  const rise = ease(t * 2.55)
  const x = (2 * rise - 1) * (61 + power * 14)
  slash(c, 0, 0, rise * 118, 0, 3, frost, power * 8 + 4)
  slash(c, -9, 0, rise * 96, .09, -9, flame, power * 5 + 2)
  sword(c, x, 0, .68 + power * .42, 0)
  glow(c, x, 0, 23, gold)
  spray(c, t, 32, 82, jade, true)
  c.restore()
}

function circleOfBlades(c: Pen, t: number, count: number) {
  const open = ease(t * 3.2)
  for (let i = 0; i < count; i++) {
    const a = (i - (count - 1) / 2) * .57
    const ready = ease((t - i * .04) * 4)
    c.save()
    c.rotate(a)
    slash(c, 0, 0, 109 * ready, -Math.PI / 2, 12 * a, i % 2 ? jade : flame, 6)
    sword(c, 0, 50 - ready * 92, .99 * ready, -Math.PI / 2, i % 2 === 0)
    c.restore()
  }
  arc(c, open * 57, 0, tau * open, gold, 1.3)
  spray(c, t, count * 10, 108, flame)
}

function seal(c: Pen, t: number) {
  const scale = 1.22 - .54 * ease(t * 4) + .11 * Math.sin(Math.PI * clamp(t * 4))
  c.save()
  c.rotate(-.14)
  c.scale(scale, scale)
  c.fillStyle = '#b6293bee'
  c.beginPath()
  c.roundRect(-61, -62, 122, 124, 8)
  c.fill()
  c.strokeStyle = ivory
  c.lineWidth = 3
  c.strokeRect(-53, -53, 106, 106)
  c.fillStyle = ivory
  c.font = 'bold 45px KaiTi, serif'
  c.textAlign = 'center'
  c.fillText('長', 0, -5)
  c.fillText('生', 0, 40)
  c.restore()
  spray(c, t, 18, 97, rose, true)
}

function branch(c: Pen, t: number) {
  c.save()
  const grow = ease(t * 3)
  c.scale(grow, grow)
  c.beginPath()
  c.moveTo(-60, 51)
  c.bezierCurveTo(-31, -17, 21, 15, 57, -61)
  c.moveTo(-22, 10)
  c.lineTo(-21, -29)
  c.moveTo(15, -14)
  c.lineTo(45, -7)
  stroke(c, '#77402b', 5.5)
  stroke(c, gold, 1.6)
  for (let i = 0; i < 5; i++) {
    const x = i * 18 - 38
    leaf(c, x, -x * .7, 14, i * 3.3 - .1)
  }
  blossom(c, -21, -29, 19, t)
  blossom(c, 45, -7, 16, t * 2)
  blossom(c, 57, -60, 11, -t)
  c.restore()
}

function breeze(c: Pen, t: number) {
  for (let i = 0; i < 17; i++) {
    const p = (i / 17 + t) % 1
    const x = 175 * p - 87
    const y = 32 * Math.sin(tau * p)
    if (i % 3 === 0) leaf(c, x, y, 12, p * 5)
    else blossom(c, x, y, 8, -p * 8, i % 4 > 0)
  }
  for (const side of [-1, 1]) {
    c.beginPath()
    c.moveTo(-87, 0)
    c.bezierCurveTo(-46, 106, 43, -109, 87, 0)
    stroke(c, side === 1 ? gold : jade, 1.4)
    c.translate(0, 4)
  }
}

export function draw(c: Pen, kind: Action, t: number, cast: Cast) {
  const open = ease(t * 3.6)
  const pulse = Math.sin(Math.PI * clamp(t))
  const origin = cast.angle ?? -.84
  switch (kind) {
    case 'clockwise':
      twin(c, t, origin)
      break
    case 'counterclockwise':
      reversal(c, t, origin)
      break
    case 'click':
      branch(c, t)
      slash(c, 0, 0, 100 * open, -.72, 6, jade)
      star(c, 0, 0, 30 * pulse)
      spray(c, t, 14, 93, rose, true)
      break
    case 'context':
      glow(c, 0, 0, open * 91, '#81e7e1')
      ripples(c, 0, 30, t, 120 * open, 6)
      sword(c, 0, 89 * open - 117, 1.16, Math.PI / 2)
      for (let i = 0; i < 15; i++) {
        const a = i * 2.4
        const r = (40 + noise(i) * 58) * open
        const x = Math.sin(a) * r
        const y = 29 + r * .23 * Math.cos(a) - pulse * (i % 4) * 12
        dot(c, x, y, 4 * pulse, jade)
        dot(c, x - 1, y - 1, 2 * pulse, ivory)
      }
      leaf(c, 57 * open, 33, 17, -.33)
      break
    case 'middle':
      thunder(c, t)
      break
    case 'charge':
      embroidery(c, t, clamp(t * 1000 / fullChargeMs))
      break
    case 'release':
      needle(c, t, -.34, cast.power ?? .56)
      break
    case 'breakthrough':
      sky(c, t)
      break
    case 'arrival':
      scroll(c, t)
      spray(c, t, 24, 127, gold, true)
      break
    case 'departure':
      mountains(c, 102 * (1 - t), 39, 93 * (1 - t))
      ripples(c, 0, 41, t, 95 * (1 - t))
      for (let i = 0; i < 16; i++) {
        const x = (2 * noise(i) - 1) * 64 + 61 * t
        const y = 45 - t * 127 * (.38 + noise(i + 91)) + Math.sin(i + t * 7) * 15
        leaf(c, x, y, 4 + noise(i) * 9, i + t * 4, i % 2 ? jade : gold)
      }
      break
    case 'move':
      breeze(c, t)
      break
    case 'double':
      slash(c, 0, 0, 98 * open, -.79, 0, frost, 9)
      slash(c, 0, 0, 96 * open, .88, 26, flame, 16)
      sword(c, 0, 0, 1.42 * open, -.79)
      star(c, 0, 0, 36 * pulse)
      break
    case 'combo':
      circleOfBlades(c, t, 3)
      break
    case 'cascade':
      mountains(c, 110, 64, 108)
      circleOfBlades(c, t, 5)
      break
    case 'wheel':
    case 'updraft':
      snowfall(c, t, kind === 'updraft')
      break
    case 'flick':
      needle(c, t, origin, .09)
      break
    case 'stroke':
      c.rotate(origin)
      breeze(c, t)
      sword(c, 133 * t - 74, 31 * Math.sin(tau * t), .72, Math.cos(tau * t))
      break
    case 'dwell':
      wine(c, 0, Math.sin(t * 7) * 11, 1.5 * open, .4 + pulse * .35)
      ripples(c, 0, 72, t, 79 * open)
      break
    case 'heading':
      mountains(c, 97, 37, 82 * open)
      slash(c, 0, 3, 115 * open, -.11, 8, jade, 7)
      sword(c, -68 + open * 107, -2, 1.19, -.11)
      break
    case 'quote':
      wine(c, -40, -17, 1.2 * open, 1.62 * open)
      c.beginPath()
      c.moveTo(16, -16)
      c.quadraticCurveTo(35, -17, 38, 59 * open)
      stroke(c, gold, 5 * pulse)
      stroke(c, ivory, 1.5 * pulse)
      ripples(c, 38, 57, t, 74 * open)
      blossom(c, 63, 58, 14, -t)
      break
    case 'selection':
      underline(c, [[-89, -23, 178, 8], [-89, 9, 145, 8], [-89, 41, 105, 8]], t)
      break
    case 'all':
      for (const s of [-1, 0, 1]) {
        c.save()
        c.translate(s * 48, Math.abs(s) * 30 - 12)
        c.rotate(s * .6)
        c.scale(.49, .49)
        scroll(c, t)
        c.restore()
      }
      break
    case 'input':
      leaf(c, 21, 5 - 41 * open, 25 * pulse, -1.1)
      blossom(c, 12, 19 - 30 * open, 33 * pulse, -t)
      break
    case 'task':
      arc(c, 47, -1, open * tau, gold, 3)
      c.beginPath()
      c.moveTo(-32, 0)
      c.lineTo(-5, 21)
      c.lineTo(76 * open, -61 * open)
      stroke(c, rose, 11)
      blossom(c, -30, -19, 21, pulse)
      break
    case 'save':
      seal(c, t)
      break
    case 'milestone':
      for (let i = -4; i <= 4; i++) {
        const y = 103 - 175 * ease((t - noise(i) * .27) * 2.2)
        sword(c, i * 23, y, .91, -Math.PI / 2, i % 2 === 0)
      }
      mountains(c, 115, 78, 114 * open)
      spray(c, t, 53, 120, gold)
      break
    case 'focus':
      ripples(c, 0, 14, t * .57, 108 * open)
      leaf(c, 18 * Math.cos(5 * t), 13 - 66 * (1 - open), 31, .16 + t * .43)
      break
    case 'master':
      scroll(c, t)
      sword(c, 0, 45 - 85 * open, open * 1.42, -.32)
      break
    case 'court':
      for (let i = -3; i <= 3; i++) {
        const x = i * 29
        sword(c, x, -64 + (112 - Math.abs(i) * 18) * open, 1.08, Math.PI / 2, i === 0)
        star(c, x, 97 - Math.abs(i) * 18, 9 * pulse)
      }
      slash(c, 0, 0, 113 * open, -.42, 6, flame, 15)
      break
    case 'rebirth':
      tree(c, t)
      glow(c, 0, 0, pulse * 66, sun)
      arc(c, open * 94, -t * 6, -tau * open, gold, 2)
      mark(c, 0, open * 1.18)
      break
    case 'cup':
      wine(c, 0, -64 + open * 56, 1.44, -.33 + t)
      spray(c, t, 43, 104, gold, true)
      break
    case 'twig':
      branch(c, t)
      sword(c, 0, 4, 1.67 * ease((t - .22) * 4), -.74)
      spray(c, t, 44, 115, jade, true)
      break
    case 'spring':
      ripples(c, 0, 58, t, 109 * open)
      glow(c, 0, -12, 98 * open, '#a5cded')
      arc(c, 58 * open, -2.4, 4.3, frost, 2.4)
      mark(c, -7, 1.68 * open)
      blossom(c, 39, 44, 19 * open, -t)
      break
    case 'heaven':
      for (let i = 0; i < 12; i++) {
        const a = i * tau / 12 + t * 3
        c.save()
        c.rotate(a)
        slash(c, 0, -57 * open, 57 * open, -1.08, -34, i % 2 ? flame : frost, 8)
        c.restore()
      }
      glow(c, 0, 0, 66, gold)
      sword(c, 0, 76 - 99 * open, 1.76, -Math.PI / 2)
      break
    case 'academy':
      dot(c, 51, -49, 24 * open, '#f59271')
      mountains(c, 112, 42, 111 * open)
      c.save()
      c.translate(-29, -9)
      c.scale(.72, .72)
      tree(c, t)
      c.restore()
      ripples(c, 0, 54, t, 104)
      break
    default: {
      const missing: never = kind
      throw new Error('Unknown effect ' + missing)
    }
  }
}
