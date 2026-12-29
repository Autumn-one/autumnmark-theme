import { clamp, ease, noise, tau, type Pen } from './api'
import { circle, flash, frost, glow, gold, ink, line, needle, pearl, plum, rose } from './ink'

export function branches(c: Pen, t: number, pair: boolean) {
  const progress = ease(t * 2.4)
  for (let j = 0; j < (pair ? 2 : 1); j++) {
    c.save()
    c.rotate(j * Math.PI)
    c.translate(-101, 51)
    c.scale(progress, progress)
    c.fillStyle = ink
    c.fill(new Path2D('M0 0L35-13L73-45L114-54L167-99L133-74L145-110L129-73L112-58L72-49L59-76L67-46L34-18L0-10Z'))
    c.strokeStyle = '#9d6d6d'
    c.lineWidth = 1.4
    c.stroke(new Path2D('M30-14L42-54L26-69M42-54L56-91M92-53L123-85L122-105M156-89L177-90L189-80'))
    line(c, 4, -9, 33, -17, '#f6cf92', 1.7)
    for (const [i, [x, y, size]] of [[45, -27, 17], [74, -45, 12], [36, -55, 8], [54, -85, 6],
      [92, -50, 7], [119, -63, 17], [121, -95, 9], [147, -81, 7], [168, -99, 13], [185, -84, 6]].entries()) {
      const u = ease(3.5 * t - .128 * i)
      plum(c, x, y, size * u, i + u * .55, i % 4 === 3)
      flash(c, x - size * .44, y - size * .44, 6 * Math.sin(Math.PI * u))
    }
    c.restore()
  }
}

export function gauze(c: Pen, t: number, spread: number, color = frost) {
  c.save()
  c.scale(spread, spread)
  for (let j = -1; j <= 1; j += 2) {
    c.save()
    c.scale(j, 1)
    const wave = Math.sin(t * 6.8 + j) * 21
    const g = c.createLinearGradient(-58, 0, 115, 0)
    g.addColorStop(0, '#ffffff09')
    g.addColorStop(.38, color + 'b0')
    g.addColorStop(.52, '#ffffffc7')
    g.addColorStop(.74, color + '87')
    g.addColorStop(1, '#ffffff0d')
    c.beginPath()
    c.moveTo(-50, 12)
    c.bezierCurveTo(20, 65 + wave, 60, -90 - wave, 119, -21)
    c.bezierCurveTo(66, -51 - wave, 14, 100, -50, 12)
    c.fillStyle = g
    c.fill()
    for (let i = 0; i < 4; i++) {
      c.beginPath()
      c.moveTo(-52, 12)
      c.bezierCurveTo(18, 65 + wave + i * 8, 64, -90 - wave + i * 12, 120, -24 + i * 3)
      c.strokeStyle = [gold, pearl, pearl, '#4274ac'][i]
      c.lineWidth = i === 0 ? 1 : .57
      c.stroke()
    }
    c.restore()
  }
  c.restore()
}

export function pins(c: Pen, t: number, count: number, scale = 1, rotation = 0) {
  c.save()
  c.scale(scale, scale)
  for (let i = 0; i < count; i++) {
    const u = clamp(t * 1.5 - noise(i + 4) * .31)
    if (u <= 0) continue
    const a = i * tau / count + rotation
    const r = 10 + 80 * ease(u * 1.55) + u ** 5 * 32
    c.save()
    c.rotate(a)
    line(c, r * u * .7, 0, r, 0, '#3976ab97', 1.7)
    line(c, r * u * .5, 0, r + 3, 0, pearl, .87)
    needle(c, r, 0, 46 * Math.sin(Math.PI * Math.sqrt(u)), 0, i % 3 === 1)
    flash(c, r, 0, 8 * Math.sin(Math.PI * u), gold)
    c.restore()
  }
  c.restore()
}

export function rain(c: Pen, t: number) {
  for (let i = 0; i < 37; i++) {
    const u = clamp(2.45 * t - noise(i) * 1.42)
    if (u === 0 || u === 1) continue
    const x = (noise(47 + i) - .5) * 165
    const y = 36 + noise(18 + i) * 49
    c.save()
    c.translate(x, y)
    c.rotate(.27)
    const k = clamp(u / .6) ** 2
    if (k < 1) {
      const s = (k - 1) * 138
      line(c, 0, s, 0, s - 71, '#59abdc95', 1.1)
      needle(c, 0, s, (35 + noise(i * 6) * 19) * ease(6 * u), Math.PI / 2, i % 2 === 0)
    } else {
      const v = (u - .6) / .4
      c.globalAlpha *= 1 - v
      flash(c, 0, -2, 15, '#518bc4')
      plum(c, 0, -9 * v, 8 * ease(v * 3), v + i)
      c.rotate(-.27)
      c.scale(1, .23)
      circle(c, 0, 0, 21 * v, '#236f9e', 1.16)
    }
    c.restore()
  }
}

export function gates(c: Pen, t: number) {
  const f = ease(t * 2.75)
  c.save()
  c.scale(.75 + .25 * f, .75 + .25 * f)
  c.translate(0, 35 - 29 * f)
  for (let i = 0; i < 3; i++) {
    c.save()
    c.translate((i - 1) * 66, i === 1 ? -13 : 18)
    const size = i === 1 ? 1 : .52
    c.scale(size, size)
    for (let j = 0; j < 2; j++) {
      c.save()
      c.translate(0, 30 * j)
      if (j === 0) c.scale(.72, .8)
      c.fillStyle = '#e2f6ff'
      c.strokeStyle = '#284e7d'
      c.lineWidth = 1.5
      c.beginPath()
      c.roundRect(-30, -1, 60, 28, 2)
      c.fill()
      c.stroke()
      for (let x = -24; x <= 24; x += 8) line(c, x, 2, x, 23, x === 0 ? gold : '#5580a4', 2.3)
      const roof = new Path2D('M0-34Q-38-6-58-18Q-49-5-36 0H36Q49-5 58-18Q38-6 0-34')
      c.fillStyle = ink
      c.fill(roof)
      c.strokeStyle = gold
      c.stroke(roof)
      c.lineWidth = 2.1
      c.strokeStyle = pearl
      c.stroke(new Path2D('M-54-16Q-36-6 0-33Q36-6 54-16'))
      for (const x of [-44, 44]) {
        line(c, x, -4, x, 12, gold, 1)
        glow(c, x, 8, 9, '#ff9c50')
      }
      c.restore()
    }
    c.restore()
  }
  for (const j of [-1, 1]) {
    const x = j * (8 + f * 20)
    line(c, x, 29, x, 60, ink, 10)
    line(c, x, 29, x, 60, gold, 1.5)
  }
  glow(c, 0, 47, 29 * f, '#ffd182')
  flash(c, 0, 47, 17)
  c.restore()
}

export function lanterns(c: Pen, t: number) {
  for (let i = 0; i < 31; i++) {
    const u = clamp(t * 1.38 - noise(i) * .54)
    const x = (noise(i + 71) - .5) * 195 + 9 * Math.sin(5 * u + i)
    const y = 95 - u * (131 + noise(i + 24) * 75)
    const size = (.34 + .82 * noise(i + 47)) * Math.sin(Math.PI * u)
    c.save()
    c.translate(x, y)
    c.scale(size, size)
    glow(c, 0, 0, 25, '#ffbb65')
    c.fillStyle = rose
    c.beginPath()
    c.roundRect(-6, -11, 12, 19, 4)
    c.fill()
    line(c, 0, -7, 0, 6, '#ffe49e', 4)
    line(c, 0, 7, 0, 14, '#8c2942', 1.5)
    flash(c, 0, 1, 7)
    c.restore()
  }
}
