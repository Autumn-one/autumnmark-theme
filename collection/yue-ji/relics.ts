import { gilt, polish, wrappedGrip } from '../../src/themeInteraction/steel'
import { noise, tau, type Pen } from './api'
import { beam, dot, flare, frost, glint, glow, gold, indigo, ink, ivory, lilac, line, pearl, ring, violet, wash } from './light'

export function jewel(c: Pen, x: number, y: number, r: number) {
  c.save()
  c.translate(x, y)
  c.scale(r, r)
  c.beginPath()
  c.moveTo(0, -1.3)
  c.lineTo(.76, 0)
  c.lineTo(0, 1.25)
  c.lineTo(-.76, 0)
  c.closePath()
  c.fillStyle = wash(c, -1.2, 2.4, lilac, violet, ink)
  c.fill()
  line(c, ivory, .24)
  line(c, gold, .09)
  c.fillStyle = '#ffffffb8'
  c.beginPath()
  c.moveTo(0, -1)
  c.lineTo(-.49, 0)
  c.lineTo(0, .2)
  c.fill()
  c.restore()
}

export function moon(c: Pen, r: number, amount = 1) {
  if (r <= 0) return
  c.save()
  c.scale(r / 50, r / 50)
  glow(c, 0, 0, 82, lilac, '#dbefff')
  dot(c, 0, 0, 50, wash(c, -50, 100, ink, indigo, '#9777bd'))
  ring(c, 50.6, violet, 1.1)
  ring(c, 49, ivory, .66)
  if (amount > 0) {
    c.beginPath()
    c.arc(0, 0, 48, -Math.PI / 2, Math.PI / 2)
    // The terminator flips curvature as the lit area grows past a half moon.
    const tilt = Math.cos(amount * Math.PI)
    c.ellipse(0, 0, 48 * Math.abs(tilt), 48, 0, Math.PI / 2, -Math.PI / 2, tilt > 0)
    c.closePath()
    c.clip()
    c.fillStyle = wash(c, -48, 96, '#e2cfff', pearl, '#fff8e2', '#b8cfff')
    c.fillRect(-49, -49, 98, 98)
    for (let i = 0; i < 60; i++) {
      const d = Math.sqrt(noise(i)) * 47
      const a = noise(i + 70) * tau
      dot(c, d * Math.cos(a), d * Math.sin(a), 1 + noise(i + 130) ** 3 * 8, i % 2 ? '#8273bc15' : '#ffffff5e')
    }
  }
  c.restore()
}

export function crescent(c: Pen, x: number, y: number, r: number, a: number, ornate = false) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(r / 50, r / 50)
  c.beginPath()
  c.moveTo(-12, -49)
  c.bezierCurveTo(64, -59, 78, 63, -12, 49)
  c.bezierCurveTo(45, 35, 45, -35, -12, -49)
  c.closePath()
  c.fillStyle = wash(c, -49, 98, '#7655be', pearl, '#a0c3ef', '#f0e2ff', '#7463b8', pearl)
  c.fill()
  line(c, violet, 1.5)
  if (ornate) {
    for (let i = -2; i <= 2; i++) {
      c.save()
      c.translate(-4, 0)
      c.rotate(i * .424)
      c.beginPath()
      c.moveTo(43, -12)
      c.bezierCurveTo(32, -2, 52, 6, 45, -2)
      c.bezierCurveTo(37, -3, 48, 5, 42, 11)
      line(c, '#674087', 1.37)
      dot(c, 47, 7, 1.85, ivory)
      c.restore()
    }
    jewel(c, 39, 0, 6)
    flare(c, 38, -2, 5, frost)
  }
  c.restore()
}

export function crown(c: Pen, r: number, sway: number) {
  c.save()
  c.scale(r / 50, r / 50)
  crescent(c, 0, -6, 49, -.57, true)
  c.beginPath()
  c.moveTo(-68, -21)
  c.bezierCurveTo(-13, -20, -19, 10, 5, -9)
  c.bezierCurveTo(26, -21, 47, -17, 62, -12)
  line(c, violet, 2.2)
  line(c, pearl, 1.08)
  c.translate(-8, -7)
  crescent(c, 0, -9, 17, Math.PI / 2)
  c.rotate(sway)
  c.beginPath()
  c.moveTo(0, 6)
  c.lineTo(0, 41)
  line(c, gold, 1.65)
  for (const side of [-1, 1]) {
    for (let i = 1; i < 7; i++) dot(c, side * 3, 6 + i * 3.8, 1, i % 2 ? gold : violet)
  }
  jewel(c, 0, 9, 7)
  jewel(c, 0, 43, 3.1)
  flare(c, 0, 7, 7, lilac)
  c.restore()
}

const scroll = new Path2D('M-25-37h50q0 6 6 6v62q-6 0-6 6h-50q0-6-6-6v-62q6 0 6-6Z')
const script = new Path2D('M-24-16L11-20 22-18 16-15-19-12Z M-7-15Q-12-1-25 6Q-17-6-15-13Z M-13-6L-5-8 0-6Q-6 17-24 21Q-10 11-6-4L-15-2Z M-18 2L-9 3-10 9Z M2-12L8-9 Q5 3 6 13Q9 17 17 14L21 4 24 18Q20 22 7 21Q0 21 1 13Z M16-9L23-4Q17 1 5 4Z')

export function invitation(c: Pen, x: number, y: number, size: number, angle: number, signed = true) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size / 82, size / 82)
  c.fillStyle = '#3c145756'
  c.fillRect(-32, -38, 71, 84)
  c.fillStyle = wash(c, -42, 84, '#ae6315', '#ffda84', ivory, '#efb756', '#f9de88', '#ac5d18')
  c.fillRect(-35, -41, 70, 82)
  c.strokeStyle = '#86431a'
  c.lineWidth = 1.2
  c.strokeRect(-35, -41, 70, 82)
  c.stroke(scroll)
  c.strokeStyle = ivory
  c.strokeRect(-33, -39, 66, 78)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, side)
    c.beginPath()
    c.moveTo(-30, -22)
    c.lineTo(-19, -32)
    c.lineTo(19, -32)
    c.lineTo(30, -22)
    line(c, '#b07028', .9)
    dot(c, 0, -31, 3, '#b05c2e')
    dot(c, 0, -31, 1.36, ivory)
    c.restore()
  }
  if (signed) {
    c.fillStyle = '#541a3c'
    c.fill(script)
    c.fillStyle = '#af283f'
    c.fillRect(21, 21, 6, 6)
    c.fillStyle = ivory
    c.fillRect(23, 22, 1, 4)
  } else crescent(c, 0, 0, 22, -.65, true)
  c.restore()
}

// A single curved spine lets the same steel coil like a belt, then straighten under tension.
export function sash(c: Pen, span: number, bend: number, wave: number, width: number, color = violet) {
  const point = (i: number) => {
    const p = i / 32
    const y = bend * Math.sin(p * Math.PI) * Math.cos(p * 4 + wave)
    return { x: (p - .5) * span, y, half: width * (.12 + Math.sin(p * Math.PI) * (.68 + .26 * Math.cos(p * 6 + wave))) }
  }
  const nodes = Array.from({ length: 33 }, (_, i) => point(i))
  c.beginPath()
  for (const p of nodes) c.lineTo(p.x, p.y - p.half)
  for (let i = nodes.length - 1; i >= 0; i--) c.lineTo(nodes[i].x, nodes[i].y + nodes[i].half)
  c.closePath()
  const silk = c.createLinearGradient(-span / 2, 0, span / 2, 0)
  for (const [i, tint] of [color + '00', color, '#e1cbff', pearl, frost, color, color + '00'].entries()) {
    silk.addColorStop(i / 6, tint)
  }
  c.fillStyle = silk
  c.fill()
  line(c, color + 'a8', .7)
  c.beginPath()
  for (const p of nodes) c.lineTo(p.x, p.y - p.half * .44)
  line(c, '#ffffffcf', .96)
}

const edge = new Path2D('M-44-4Q13-5 67-2.4L88 0 67 2.4Q13 5-44 4Z')
const giant = new Path2D('M-38-14L44-14 79-8 58 14H-25L-39 7Z')
const hilt = new Path2D('M-35-16Q-44-4-28 0Q-44 4-35 16L-50 4V-4Z')

export function sword(c: Pen, x: number, y: number, span: number, angle: number, heavy = false) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(span / 168, span / 168)
  const shade = heavy ? '#733920' : indigo
  const bright = heavy ? gold : frost
  polish(c, heavy ? giant : edge, {
    root: [-39, 0], tip: heavy ? [74, 0] : [88, 0], halfWidth: heavy ? 14 : 4.3,
    shadow: heavy ? '#4d231e' : indigo, tint: heavy ? '#be7731' : '#9673dc',
    light: heavy ? ivory : '#e2fdff'
  })
  if (!heavy) {
    c.beginPath()
    c.moveTo(-32, -2)
    c.bezierCurveTo(5, 3, 22, -3, 61, 0)
    line(c, '#fff9b1', .56)
  }
  if (heavy) {
    for (let i = 0; i < 6; i++) {
      const a = -22 + 12 * i
      c.beginPath()
      c.moveTo(a, -9)
      c.lineTo(a + 6, -5)
      c.lineTo(a, -1)
      c.lineTo(a - 6, -5)
      c.closePath()
      line(c, '#7d4020', 1.25)
    }
  }
  wrappedGrip(c, [-79, 0], [-45, 0], 6, ink, heavy ? gold : frost)
  c.fillStyle = heavy ? gilt(c, -43, -15, -33, 15) : wash(c, -16, 32, shade, frost, pearl, violet, shade)
  c.lineWidth = 1
  c.strokeStyle = heavy ? shade : gold
  c.fill(hilt)
  c.stroke(hilt)
  if (!heavy) crescent(c, -36, 0, 18, Math.PI)
  jewel(c, -40, 0, 5.2)
  jewel(c, -79, 0, 3.8)
  glint(c, 55, -2, 22, 0, bright)
  c.restore()
}

export function cut(c: Pen, length: number, angle: number, bend: number, color = violet) {
  c.save()
  c.rotate(angle)
  c.beginPath()
  c.moveTo(-length, -bend)
  c.quadraticCurveTo(0, bend, length, -bend)
  beam(c, color, 3.3)
  c.quadraticCurveTo(0, bend - length * .18, -length, -bend)
  c.fillStyle = wash(c, -bend, bend || 1, color + '19', color + 'db', pearl)
  c.fill()
  glint(c, 0, 0, length * .73, 0, color)
  c.restore()
}
