import { clamp, ease, frost, glow, gold, jade, jewel, lilac, line, purple, star, stroke, tau, type Pen } from './ink'

export function web(c: Pen, radius: number, angle: number, tension: number, rows = 6, strands = 12) {
  if (radius < 2) return
  const step = tau / strands
  c.save()
  c.rotate(angle)
  for (let j = 1; j <= rows; j++) {
    const d = radius * (j / rows) ** 1.14
    const bow = d * (0.67 + 0.2 * tension)
    c.beginPath()
    c.moveTo(d, 0)
    for (let i = 1; i <= strands; i++) {
      const a = i * step
      c.quadraticCurveTo(Math.cos(a - step / 2) * bow, Math.sin(a - step / 2) * bow, d * Math.cos(a), d * Math.sin(a))
    }
    stroke(c, '#9c44ff55', j === rows ? 6 : 2.6)
    stroke(c, j % 2 ? '#e7c1ffaa' : '#cab6ffec', j === rows ? 1.55 : 0.76)
  }
  for (let i = 0; i < strands; i++) {
    c.rotate(step)
    line(c, '#ead7ffcc', 0.95, 0, 0, radius * 1.08, 0)
    const d = radius * (0.36 + 0.54 * ((i * 0.33 + tension) % 1))
    star(c, d, 0, 0.019 * radius, lilac)
    if (i % 2 === 0) jewel(c, radius, 0, 0.034 * radius, purple)
  }
  c.restore()
}

// The limb tapers from an armoured joint to a hooked, translucent point.
export function fang(c: Pen, length: number, width: number, color: string, bend = 0) {
  if (length < 1) return
  c.save()
  c.scale(length, width)
  const plate = c.createLinearGradient(0, -1, 0, 1)
  for (const [i, tint] of [frost, color, '#190e35', '#45215f', color].entries()) plate.addColorStop(i / 4, tint)
  c.beginPath()
  c.moveTo(0, -0.45)
  c.lineTo(0.27, -1)
  c.quadraticCurveTo(0.6, -0.87, 1, bend)
  c.quadraticCurveTo(0.69, 0.11, 0.5, 0.38)
  c.lineTo(0.22, 0.95)
  c.lineTo(0, 0.4)
  c.closePath()
  c.fillStyle = plate
  c.fill()
  c.beginPath()
  c.moveTo(0.13, -0.16)
  c.quadraticCurveTo(0.56, -0.75, 1, bend)
  c.quadraticCurveTo(0.61, -0.46, 0.28, 0.15)
  c.fillStyle = frost
  c.fill()
  c.restore()
}

export function spider(c: Pen, radius: number, spread: number, phase: number) {
  if (radius < 2) return
  c.save()
  c.scale(radius / 100, radius / 100)
  glow(c, 0, -3, 70, purple, 0.88)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let i = 0; i < 4; i++) {
      const p = ease((spread - i * 0.09) * 1.38)
      const beat = Math.sin(phase * 6 + i * 1.36)
      const reach = [43, 81, 87, 57][i] * (0.3 + p * 0.7)
      const rise = [-79, -43, 19, 67][i] * (0.52 + p * 0.48) + 4.6 * beat
      const root = i * 7 - 12
      const knee = Math.atan2(rise - root, reach - 8)
      c.save()
      c.translate(8, root)
      c.rotate(knee)
      fang(c, Math.hypot(reach - 8, rise - root) + 3, 7.7, lilac)
      c.restore()
      c.save()
      c.translate(reach, rise)
      c.rotate([1.86, 1.3, 2.0, 2.52][i] + beat * 0.12 + (1 - p) * 0.77)
      fang(c, (i === 1 ? 51 : 45) * (0.4 + p * 0.6), 5.4, purple, 1.7)
      c.restore()
      jewel(c, reach, rise, 5.7, gold)
    }
    c.restore()
  }
  c.beginPath()
  c.moveTo(0, -62)
  for (const [x, y] of [[22, -37], [14, -5], [19, 9], [14, 36], [7, 45], [7, 30], [0, 38],
    [-7, 30], [-7, 45], [-14, 36], [-19, 9], [-14, -5], [-22, -37]]) c.lineTo(x, y)
  c.closePath()
  c.fillStyle = '#170d2d'
  c.fill()
  stroke(c, gold, 1.6)
  jewel(c, 0, -30, 26, purple)
  jewel(c, 0, 7, 14, lilac)
  star(c, 0, -30, 8 + 3 * Math.cos(phase * 12), lilac)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) star(c, side * (4 + i * 4), 24 - i * 2, 3.4 - i * 0.55, '#ff4071')
  }
  c.restore()
}

export function scythe(c: Pen, r: number, color: string, angle: number) {
  if (r < 2) return
  c.save()
  c.rotate(angle)
  c.scale(r / 100, r / 100)
  const bevel = c.createLinearGradient(-8, -8, 18, -47)
  for (const [i, tint] of [color, '#110c24', '#52325f', color, frost].entries()) bevel.addColorStop(i / 4, tint)
  line(c, color, 7, 0, -16, 0, 98)
  line(c, '#221433', 5, 0, -16, 0, 98)
  line(c, gold, 1.3, 1, 4, 1, 86)
  for (const at of [21, 26, 58, 80]) line(c, color, 3, -4, at, 4, at - 3)
  jewel(c, 0, 94, 9, color)
  c.fillStyle = bevel
  c.beginPath()
  c.moveTo(0, 8)
  c.quadraticCurveTo(31, -20, 92, 17)
  c.bezierCurveTo(71, -18, 42, -32, 23, -32)
  c.lineTo(29, -22)
  c.lineTo(5, -29)
  c.lineTo(0, -46)
  c.lineTo(-6, -23)
  c.lineTo(-20, -28)
  c.lineTo(-10, -6)
  c.lineTo(-19, 10)
  c.closePath()
  c.fill()
  stroke(c, color, 1.9)
  c.beginPath()
  c.moveTo(5, -3)
  c.bezierCurveTo(26, -21, 65, -8, 92, 17)
  c.quadraticCurveTo(41, -14, 2, 10)
  c.fillStyle = color
  c.fill()
  stroke(c, frost, 1.4)
  c.beginPath()
  c.moveTo(15, -16)
  c.quadraticCurveTo(40, -22, 69, -2)
  stroke(c, gold, 1.1)
  jewel(c, 0, -9, 17, color)
  star(c, 0, -9, 8, color)
  c.restore()
}

export function cortege(c: Pen, r: number, turn: number, p: number, color: string) {
  c.save()
  c.rotate(turn)
  for (let i = 0; i < 9; i++) {
    c.rotate(tau / 9)
    c.save()
    c.translate(0, -r)
    const size = clamp(p * 9 - i)
    scythe(c, r * 0.55 * size, color, -0.72 * size)
    c.restore()
  }
  c.restore()
}

export function coronet(c: Pen, r: number) {
  if (r < 1) return
  c.save()
  c.scale(r / 100, r / 100)
  const metal = c.createLinearGradient(0, -64, 0, 55)
  for (const [i, tint] of ['#fffbdc', '#ce8849', '#ffefb1', '#642e55', gold].entries()) metal.addColorStop(i / 4, tint)
  c.beginPath()
  c.moveTo(-93, -41)
  c.lineTo(-45, -4)
  c.lineTo(-47, -58)
  c.lineTo(-19, -14)
  c.lineTo(0, -82)
  c.lineTo(19, -14)
  c.lineTo(47, -58)
  c.lineTo(45, -4)
  c.lineTo(93, -41)
  c.quadraticCurveTo(72, 23, 60, 32)
  c.quadraticCurveTo(23, 38, 0, 66)
  c.quadraticCurveTo(-23, 38, -60, 32)
  c.closePath()
  c.fillStyle = metal
  c.fill()
  stroke(c, gold, 2.2)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    c.beginPath()
    c.moveTo(8, 38)
    c.quadraticCurveTo(64, 24, 80, -24)
    c.quadraticCurveTo(58, 4, 8, 16)
    c.fillStyle = '#562962'
    c.fill()
    stroke(c, frost, 1)
    jewel(c, 43, -5, 12, purple)
    star(c, 47, -57, 10, gold)
    c.restore()
  }
  jewel(c, 0, 9, 45, purple)
  star(c, 0, -16, 13, lilac)
  c.restore()
}

export function slash(c: Pen, r: number, angle: number, t: number, color = jade) {
  if (t <= 0 || t >= 1) return
  c.save()
  c.rotate(angle)
  c.globalAlpha *= Math.min(1, (1 - t) * 2.6)
  const half = r * ease(t * 3)
  const edge = r * (0.03 + 0.08 * (1 - t) ** 2)
  c.scale(1, 0.76 + t * 0.24)
  for (const [i, tint] of [color + '20', color + '60', color, frost].entries()) {
    const width = edge * [3, 1.65, 0.72, 0.23][i]
    c.beginPath()
    c.moveTo(-half, -edge)
    c.quadraticCurveTo(0, edge + width, half, -edge)
    c.quadraticCurveTo(0, edge - width, -half, -edge)
    c.fillStyle = tint
    c.fill()
  }
  star(c, half * (1 - t * 0.6), -edge * (1 - t), edge * 0.69, color)
  c.restore()
}
