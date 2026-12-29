import { gilt, polish, wrappedGrip } from '../../src/themeInteraction/steel'
import { clamp, noise, tau, type Pen } from './api'
import { blue, brush, cyan, flare, glow, gold, ivory, line, night, poly, ramp, red, stroke } from './brush'

const kunlun = new Path2D('M-4.3 25L-3 -42L0 -57L3 -42L4.3 25Z')

export function sword(c: Pen, x: number, y: number, size: number, angle: number, warm = false) {
  if (size < .1) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size / 100, size / 100)
  const edge = warm ? '#e33a1a' : blue
  const light = warm ? '#fcde88' : cyan
  polish(c, kunlun, {
    root: [0, 25], tip: [0, -57], halfWidth: 4.3,
    shadow: warm ? '#6d2231' : night, tint: edge, light: warm ? '#ffefbb' : '#dbffff'
  })
  wrappedGrip(c, [0, 23], [0, 44], 5.3, night, light)
  const bronze = gilt(c, -5, 18, 5, 21)
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    poly(c, ramp(c, 0, 12, 0, 27, edge, night, edge), 0, 10, 5, 18, 10, 18, 15, 12, 13, 21, 9, 24, 0, 28)
    stroke(c, gold, 1)
    poly(c, ivory, 3, 20, 10, 20, 13, 16, 11, 21, 5, 23)
    c.restore()
  }
  poly(c, bronze, 0, 14, 5.1, 21, 0, 29, -5.1, 21)
  poly(c, night, 0, 16, 3.4, 21, 0, 27, -3.4, 21)
  flare(c, 0, 21, 4, light)
  poly(c, gilt(c, -4, 41, 4, 44), 0, 39, 4, 43, 0, 48, -4, 43)
  poly(c, night, 0, 41, 2, 43, 0, 45, -2, 43)
  c.restore()
}

export function scroll(c: Pen, unfold: number, words: string, angle = -.12) {
  const w = 3 + clamp(unfold) * 63
  c.save()
  c.rotate(angle)
  c.fillStyle = ramp(c, -w, 0, w, 0, '#b16c35', '#ffe6ab', '#fffbe8', '#ffeabc', '#ae7339')
  c.fillRect(-w, -32, 2 * w, 64)
  for (const side of [-1, 1]) {
    const x = side * w
    line(c, -w, side * 29, w, side * 29, red, 1.7)
    line(c, -w, side * 26, w, side * 26, gold, .7)
    c.fillStyle = ramp(c, x - 5, 0, x + 5, 0, night, blue, night)
    c.fillRect(x - 5, -38, 10, 76)
    for (const end of [-1, 1]) {
      c.fillStyle = gold
      c.fillRect(x - 6, end * 35 - 2, 12, 4)
      line(c, x - 5, end * 31, x + 5, end * 31, ivory)
    }
  }
  c.beginPath()
  c.rect(-w + 5, -26, Math.max(0, 2 * w - 10), 52)
  c.clip()
  for (let i = -5; i <= 5; i++) line(c, i * 10, -26, i * 10, 26, '#ae692444', .5)
  c.fillStyle = night
  c.font = 'bold ' + (words.length === 3 ? 28 : 23) + 'px ' + brush
  c.textBaseline = 'middle'
  c.textAlign = 'center'
  c.fillText(words, -3, 1)
  c.fillStyle = red
  c.fillRect(46, 7, 8, 12)
  line(c, 48, 9, 48, 16, ivory)
  line(c, 51, 9, 51, 16, ivory)
  c.restore()
}

export function page(c: Pen, x: number, y: number, length: number, tilt: number, phase: number) {
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  c.scale(Math.max(.13, Math.abs(Math.cos(phase))) * length / 40, length / 40)
  c.transform(1, .21 * Math.sin(phase), 0, 1, 0, 0)
  c.beginPath()
  c.moveTo(-14, -19)
  c.quadraticCurveTo(2, -24, 14, -18)
  c.bezierCurveTo(19, -4, 5, 12, 13, 22)
  c.quadraticCurveTo(-1, 15, -15, 20)
  c.bezierCurveTo(-22, 10, -8, -7, -14, -19)
  c.fillStyle = ramp(c, 0, -18, 0, 22, '#efb458', ivory, '#fff8d7', '#e6aa57')
  c.fill()
  stroke(c, '#9c5326', .69)
  for (let i = -2; i <= 2; i++) {
    const v = i * 4
    line(c, v, -13, v - 1, 3 + noise(i) * 11, '#7c321d', 1.18)
  }
  c.fillStyle = red
  c.fillRect(-11, 9, 4, 6)
  c.restore()
}

export function book(c: Pen, x: number, y: number, scale: number, open: number, time: number) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  c.rotate(-.12)
  glow(c, 0, -14, 79, '#ffbe54', .55)
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    c.rotate((open - 1) * 1.46)
    poly(c, night, 0, -17, 45, -28, 66, 13, 0, 27)
    stroke(c, gold, 2)
    for (let i = 0; i < 4; i++) {
      c.translate(0, -1.8)
      c.beginPath()
      c.moveTo(0, -18)
      c.quadraticCurveTo(10, -33, 46, -27)
      c.lineTo(61, 12)
      c.quadraticCurveTo(19, 6, 0, 25)
      c.closePath()
      c.fillStyle = ramp(c, 0, 0, 48, -9, '#c16c25', ivory, '#ffefbc', '#fffde9')
      c.fill()
      stroke(c, '#ac652c', .67)
    }
    for (let i = 1; i < 8; i++) {
      const u = i * 5.9
      const a = -23 + 6 * Math.cos(i * .44)
      for (let k = 0; k < 5; k++) {
        if (noise(k * 9 + i) > .84) continue
        line(c, u + k * 1.64, a + k * 5.6, u + k * 1.64 + 1, a + k * 5.6 + 3.8, '#6f4431', 1.17)
      }
    }
    c.restore()
  }
  if (open > .4) {
    for (let i = 0; i < 3; i++) {
      const angle = (time * 2 + i * .32) % 1 * Math.PI
      const dx = -Math.cos(angle) * 47 * open
      const dy = -Math.sin(angle) * 34
      c.beginPath()
      c.moveTo(0, -21)
      c.quadraticCurveTo(dx * .7, dy - 48, dx, dy - 33)
      c.lineTo(dx * 1.17, dy + 3)
      c.quadraticCurveTo(dx * .6, dy - 6, 0, 17)
      c.fillStyle = ramp(c, 0, 18, dx, dy - 33, '#e49a48', ivory, '#fff')
      c.fill()
      stroke(c, gold, .8)
    }
  }
  flare(c, 0, 13, 8, gold)
  c.restore()
}

export function seal(c: Pen, x: number, y: number, scale: number, text: string) {
  c.save()
  c.translate(x, y)
  c.rotate(-.14)
  c.scale(scale, scale)
  c.fillStyle = red
  c.beginPath()
  c.roundRect(-25, -35, 50, 70, 5)
  c.fill()
  c.strokeStyle = ivory
  c.lineWidth = 1.5
  c.strokeRect(-21, -31, 42, 62)
  c.fillStyle = ivory
  c.font = 'bold 27px ' + brush
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  Array.from(text).forEach((letter, i) => c.fillText(letter, 0, -13 + i * 28))
  c.restore()
}

export function orbitPages(c: Pen, t: number, count: number, r: number, front: boolean) {
  for (let i = 0; i < count; i++) {
    const a = tau * (i / count - t)
    const z = Math.sin(a)
    if ((z > 0) !== front) continue
    const x = r * Math.cos(a)
    const y = r * .42 * z - x * .24 + 7 * Math.sin(4 * a)
    page(c, x, y, 24 + z * 9, -.42 + .47 * Math.cos(a), t * 9 + i * .7)
  }
}
