import { clamp, ease, noise, tau, type Pen } from './api'
import { arc, blossom, dot, glow, gold, ivory, jade, leaf, pine, ripples, rose, star, stroke, sun } from './brush'

type Branch = [string, number, number]
const boughs: Branch[] = [
  ['M-32 73Q-1 69-8 41C-19 6 24 19 9-16Q3-40 39-60', 10, 0],
  ['M-4 70Q-12 57-9 47C-4 7 23 29 48 5L67-25', 6, .08],
  ['M-6 38C-16 14 2-13-33-17L-62-38', 5, .1],
  ['M8-12Q5-39-22-50L-26-73', 4, .14],
  ['M-13-10L-34-35-35-57', 3, .17],
  ['M-29-16Q-51-11-75-20L-83-14', 2.5, .2],
  ['M16-37Q16-59 5-70', 2.1, .18],
  ['M20-45L52-47 71-37', 2.3, .19],
  ['M35 12Q72 10 85-13', 3.4, .2],
  ['M-7 40Q-26 23-51 18L-71 3', 4.2, .17],
  ['M-40 20Q-58 31-78 18', 2, .21],
  ['M17 15Q53-8 41-28L50-40', 3.3, .16],
  ['M-17 26L-44-1-65-2', 2.7, .21],
  ['M11-14L33-30 56-29', 2.1, .23],
  ['M-7 54Q-16 72-48 70M-10 57Q6 77 33 73M-7 58Q-14 76 2 79', 3.2, .06]
]
const wood = boughs.map(([d, width, delay]) => ({ path: new Path2D(d), width, delay }))
const crown = [[-67, -29], [-34, -42], [-18, -63], [9, -57], [40, -54], [66, -31], [53, -7],
  [79, -7], [-64, 7], [-50, -8], [32, -28], [-17, -25], [-63, 18], [31, 5]]

export function tree(c: Pen, t: number) {
  c.save()
  for (const { path, width, delay } of wood) {
    const growth = clamp((t - delay) * 3.2)
    if (growth <= 0) continue
    c.setLineDash([growth * 195, 300])
    c.lineWidth = width * ease(growth)
    c.strokeStyle = '#5c3b32'
    c.stroke(path)
    c.strokeStyle = '#aa6941'
    c.lineWidth = width * .43 * ease(growth)
    c.stroke(path)
    c.lineWidth = .56
    c.strokeStyle = sun
    c.stroke(path)
  }
  c.setLineDash([])
  for (const [index, [x, y]] of crown.entries()) {
    const grow = clamp((t - .22 - noise(index) * .23) * 4.6)
    if (grow <= 0) continue
    c.save()
    c.translate(x, y)
    c.rotate(.1 * Math.sin(t * 13 + index))
    c.scale(ease(grow), ease(grow))
    for (let j = 0; j < 8; j++) {
      const a = 2.4 * j + index
      const r = 8 + noise(index * 7 + j) * 14
      const dx = Math.cos(a) * r
      const dy = Math.sin(a) * r * .71
      c.beginPath()
      c.moveTo(0, 0)
      c.quadraticCurveTo(dx, 0, dx, dy)
      stroke(c, '#925332', .76)
      leaf(c, dx, dy, 6.8, a, j % 3 ? jade : '#5eb885')
      if (j % 2 === 0) blossom(c, dx, dy, 7.8 * clamp((grow - .43) * 2), a)
    }
    blossom(c, 0, 0, 9 * grow, index)
    c.restore()
  }
  c.restore()
}

export function reversal(c: Pen, t: number, origin: number) {
  const turn = origin - tau * (ease(t * 1.24) * 1.2 + t * .28)
  const open = ease(t * 4)
  const clock = clamp(t / .73)
  glow(c, 0, 0, 129 * open, '#ffc797')
  c.save()
  c.scale(open, open)
  for (let i = 0; i < 7; i++) {
    c.save()
    c.rotate(turn - i * .22)
    c.scale(1, 1 - .017 * i)
    arc(c, 109 - i * 2.4, -.13, -tau * (i % 2 ? .71 : .93), i % 2 ? jade : gold, i < 2 ? 1.2 : .49)
    c.restore()
  }
  for (let i = 0; i < 30; i++) {
    const a = origin - i * tau / 30
    const x = Math.cos(a)
    const y = Math.sin(a)
    const now = i <= 30 * clock
    c.beginPath()
    c.moveTo(x * 100, y * 100)
    c.lineTo(x * 116, y * 116)
    stroke(c, now ? jade : gold, i % 5 === 0 ? 2 : .76)
    if (now) leaf(c, x * 116, y * 116, 7.6, a - .56, i % 3 ? jade : rose)
    else dot(c, x * 116, y * 116, 2.1, gold)
  }
  const hand = origin - clock * tau
  glow(c, 108 * Math.cos(hand), 108 * Math.sin(hand), 16, gold)
  for (let i = 0; i < 36; i++) {
    const age = (t * 1.24 + noise(i)) % 1
    const a = turn - i * 2.39 - age * 2
    const r = 131 - age * 96
    const x = r * Math.cos(a)
    const y = r * Math.sin(a)
    if (t > .48) blossom(c, x, y, 9 * Math.sin(Math.PI * age), a, true)
    else star(c, x, y, 6 * Math.sin(Math.PI * age), gold)
  }
  c.restore()
  c.save()
  c.translate(0, 4)
  ripples(c, 0, 66, t * 1.36, 87 * open)
  tree(c, t)
  c.restore()
}

export function mountains(c: Pen, width: number, base: number, height: number) {
  for (let j = 0; j < 3; j++) {
    c.beginPath()
    c.moveTo(-width, base)
    for (let i = 0; i <= 44; i++) {
      const p = i / 44
      const crest = Math.sin(p * Math.PI) * (.45 + noise(i + j * 11) * .32 + Math.sin(p * 23 + j * 2) * .25)
      c.lineTo((2 * p - 1) * width, base - height * crest * (1 - j * .24))
    }
    c.closePath()
    const wash = c.createLinearGradient(0, base - height, 0, base + 1)
    wash.addColorStop(0, ivory)
    wash.addColorStop(.52, ['#6fb0a7c9', '#309a92e8', '#095967'][j])
    wash.addColorStop(1, ['#fcf4dfc7', '#d7ebe7', '#60b4aafa'][j])
    c.fillStyle = wash
    c.fill()
    stroke(c, j === 1 ? ivory : gold, .67)
  }
}

export function scroll(c: Pen, t: number) {
  const open = ease(t * 3.2)
  const width = 94 * open
  c.save()
  c.rotate(.13 * (open - 1))
  const paper = c.createLinearGradient(-width, 0, width, 0)
  paper.addColorStop(0, '#d6b379')
  paper.addColorStop(.15, ivory)
  paper.addColorStop(.75, '#fff8e8')
  paper.addColorStop(1, '#e6c694')
  c.fillStyle = paper
  c.fillRect(-width, -48, width * 2, 96)
  c.save()
  c.beginPath()
  c.rect(-width, -48, width * 2, 96)
  c.clip()
  dot(c, 39, -20, 16 * ease(t * 2), '#e57459')
  mountains(c, 105, 47, 69)
  c.save()
  c.translate(-41, -2)
  c.scale(.59, .59)
  tree(c, t * 1.21)
  c.restore()
  c.restore()
  for (const side of [-1, 1]) {
    c.fillStyle = jade
    c.fillRect(side * width - 4, -54, 8, 108)
    c.fillStyle = pine
    c.fillRect(side * width - 2, -54, 3.5, 108)
    for (const h of [-56, 51]) {
      c.fillStyle = gold
      c.fillRect(side * width - 6, h, 12, 6)
      dot(c, side * width, h + 3, 2, sun)
    }
    c.fillStyle = gold
    c.fillRect(-width, side * 44, 2 * width, .85)
  }
  c.restore()
}

const flask = new Path2D('M-8-37C-5-29-28-18-13-4C-42 18-21 42 0 42S42 18 13-4C28-18 5-29 8-37Z')
export function wine(c: Pen, x: number, y: number, scale: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(scale, scale)
  const glaze = c.createLinearGradient(-20, -12, 22, 15)
  glaze.addColorStop(0, '#a7f2ca')
  glaze.addColorStop(.58, jade)
  glaze.addColorStop(1, pine)
  c.fillStyle = glaze
  c.fill(flask)
  c.strokeStyle = pine
  c.lineWidth = 1.5
  c.stroke(flask)
  c.fillStyle = '#923c26'
  c.fillRect(-6, -45, 12, 10)
  c.fillStyle = gold
  c.fillRect(-11, -38, 22, 5)
  c.beginPath()
  c.moveTo(-16, -6)
  c.bezierCurveTo(26, 9, 28, -24, 11, -5)
  c.bezierCurveTo(32, -8, 36, 6, 49, 1)
  stroke(c, rose, 4)
  blossom(c, 0, 18, 15, .29)
  c.restore()
}
