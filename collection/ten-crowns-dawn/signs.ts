import type { Pen } from './api'
import { arc, clamp, glow, gold, ink, jade, out, pearl, polar, seed, star, turn } from '../../src/themeInteraction/ten-crowns/light'

export const blue = '#123e70'
export const teal = '#07736c'
export const bronze = '#af5714'

export function enamel(c: Pen, r: number, first: string, middle: string, end: string) {
  const fill = c.createLinearGradient(-r * .45, -r, r * .45, r)
  fill.addColorStop(0, first)
  fill.addColorStop(.52, middle)
  fill.addColorStop(1, end)
  return fill
}

export function mist(c: Pen, r: number, color: string, opacity = .9) {
  c.save()
  c.globalAlpha *= opacity
  const shade = c.createRadialGradient(0, 0, 0, 0, 0, r)
  shade.addColorStop(0, '#081e39')
  shade.addColorStop(.47, color + 'c9')
  shade.addColorStop(.8, color + '31')
  shade.addColorStop(1, color + '00')
  c.fillStyle = shade
  c.fillRect(-r, -r, r * 2, r * 2)
  c.restore()
}

const crest = new Path2D('M0 -31 Q-12 -15 -5 -3 L-18 -16 L-14 -4 L-28 -9 Q-22 4 -14 6 Q-6 9 0 24 Q6 9 14 6 Q22 4 28 -9 L14 -4 L18 -16 L5 -3 Q12 -15 0 -31Z')
const ridge = new Path2D('M0 -31V20M-27 -9Q-5 -2 0 19Q5 -2 27 -9M-18 -16L0 9L18 -16')
const jewel = new Path2D('M0 -10L6 0L0 13L-6 0Z')

export function crown(c: Pen, r: number, lit = true) {
  c.save()
  c.scale(r / 30, r / 30)
  c.fillStyle = lit ? enamel(c, 23, '#fffbca', '#efad43', '#7e391c') : enamel(c, 25, '#ffffff', '#a0cfed', '#264b82')
  c.fill(crest)
  c.lineWidth = 1.3
  c.strokeStyle = lit ? bronze : blue
  c.stroke(crest)
  c.strokeStyle = '#fff6d5'
  c.stroke(ridge)
  c.fillStyle = lit ? blue : teal
  c.fill(jewel)
  c.stroke(jewel)
  if (lit) star(c, 0, 0, 6, gold)
  c.restore()
}

// Ten markers fill in order so a held press shows its strength even without sound.
export function coronation(c: Pen, r: number, spin: number, lit: number) {
  c.save()
  c.rotate(spin)
  arc(c, r, '#935323ab', 3.5)
  arc(c, r, '#fff2a9', 1.4)
  arc(c, r * .86, '#ffc564', 1)
  c.setLineDash([r * .01, r * (turn / 100 - .01)])
  arc(c, r * .937, '#ffe8a4', r * .042)
  c.setLineDash([])
  for (let i = 0; i < 10; i++) {
    c.save()
    c.translate(0, -r * .94)
    const power = clamp(lit - i)
    if (power) glow(c, 0, 0, r * .43, gold, power)
    crown(c, r * (.121 + .067 * power), power > .5)
    c.restore()
    c.rotate(turn / 10)
  }
  c.restore()
}

export function rays(c: Pen, t: number, r: number, color: string, count = 52) {
  c.save()
  for (let i = 0; i < count; i++) {
    const f = clamp(1.29 * t - seed(i) * .28)
    if (f === 1 || f === 0) continue
    const a = seed(i + 81) * turn
    const d = (.55 + seed(i + 7) * .55) * r
    const p = polar(a, d * out(f))
    const tail = polar(a, d * out(f) * (.18 + .81 * Math.sqrt(f)))
    c.beginPath()
    c.moveTo(p.x, p.y)
    c.lineTo(tail.x, tail.y)
    ink(c, color + '5e', (1 - f) * 5)
    ink(c, i % 3 ? color : pearl, (1 - f) * 2)
    if (i % 3 === 0) star(c, p.x, p.y, (1 - f) * 14, gold)
  }
  c.restore()
}

export function blade(c: Pen, x: number, y: number, angle: number, size: number, warm = false) {
  if (size < .3) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  c.beginPath()
  c.moveTo(-1, 0)
  c.bezierCurveTo(-.6, -.62, .4, -.42, 1, 0)
  c.quadraticCurveTo(.07, .76, -1, 0)
  c.fillStyle = warm ? gold : teal
  c.fill()
  ink(c, warm ? bronze : '#1a9e89', .052)
  c.beginPath()
  c.moveTo(-.84, 0)
  c.quadraticCurveTo(-.42, -.12, .87, .01)
  ink(c, pearl, .074)
  c.restore()
}

export function world(c: Pen, x: number, y: number, r: number, angle: number) {
  if (r < .2) return
  c.save()
  c.translate(x, y)
  glow(c, 0, 0, r * 2.8, gold, .85)
  c.beginPath()
  c.arc(0, 0, r, 0, turn)
  c.fillStyle = enamel(c, r, '#458ea5', '#fffed2', '#1c9a89')
  c.fill()
  ink(c, '#f6d174', r * .08)
  c.save()
  c.clip()
  if (r > 6) {
    for (let j = 0; j < 3; j++) {
      c.beginPath()
      c.moveTo(-r, r)
      for (let k = -14; k <= 14; k++) {
        const x = k / 14
        const horizon = .34 * j - .55 * Math.abs(Math.cos(x * 5.1 + j * 6.8)) ** 4
        c.lineTo(x * r, r * (horizon + .23 * seed(17 * j + k) + .05 * Math.sin(angle + j)))
      }
      c.lineTo(r, r)
      c.fillStyle = ['#358484a6', '#17566bc9', '#053652e3'][j]
      c.fill()
      ink(c, '#ffeac5d6', r * .028)
    }
    star(c, r * .4, -r * .33, r * .31, gold)
  }
  c.restore()
  arc(c, r * .88, pearl, r * .05, angle, 2.7)
  arc(c, r * .69, jade, r * .05, -2.8, 1.1)
  star(c, -.68 * r, -.53 * r, r * .48, pearl)
  c.restore()
}

export function tide(c: Pen, t: number, rise: boolean) {
  c.save()
  c.translate(0, (rise ? 1 : -1) * 140 * (.51 - t))
  for (let i = 0; i < 7; i++) {
    c.beginPath()
    for (let j = -40; j <= 40; j++) {
      const x = j / 40
      const y = 23 * Math.sin(x * 5 + t * 6 + i * .42) + Math.cos(x * 8 + t * 4) * 8 + i * 2
      c.lineTo(x * 174, y)
    }
    ink(c, i % 2 ? '#12679488' : '#11afa7aa', i % 2 ? 2 : 4)
    if (i % 3 === 0) ink(c, '#ffedbb', 1.5)
  }
  for (let i = 0; i < 19; i++) {
    const x = seed(i + 20) * 295 - 150
    const y = 90 * (seed(i) - .48) + 90 * (rise ? -t : t) * seed(i + 14)
    if (rise) world(c, x, y, 4 + seed(i) * 7, t * 3)
    else blade(c, x, y, i + t * 5, 9 + seed(i) * 9, i % 3 === 0)
  }
  c.restore()
}
