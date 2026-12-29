import { gilt, polish } from '../../src/themeInteraction/steel'
import { clamp, noise, tau, type Pen } from './api'

export const ink = '#401127'
export const red = '#bd1620'
export const orange = '#ff5814'
export const gold = '#ffb735'
export const light = '#fff5b4'
export const blue = '#114668'
export const jade = '#10b1ce'
export const ice = '#d3ffff'
type Color = string | CanvasGradient

export function fill(c: Pen, color: Color) {
  c.fillStyle = color
  c.fill()
}

export function stroke(c: Pen, color: Color, width: number) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function path(c: Pen, d: string, color: Color, line?: Color, width = .55) {
  const shape = new Path2D(d)
  c.fillStyle = color
  c.fill(shape)
  if (line) {
    c.lineWidth = width
    c.strokeStyle = line
    c.stroke(shape)
  }
}

export function disc(c: Pen, x: number, y: number, r: number, color: Color) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  fill(c, color)
}

export function ring(c: Pen, r: number, color: Color, width = .7, end = tau, start = 0) {
  c.beginPath()
  c.arc(0, 0, r, start, end)
  stroke(c, color, width)
}

export function haze(c: Pen, x: number, y: number, size: number, color = '#ff4216', center = '#fff3a3') {
  if (size < .1) return
  const g = c.createRadialGradient(x, y, 0, x, y, size)
  g.addColorStop(0, center)
  g.addColorStop(.27, color + 'ad')
  g.addColorStop(.62, color + '46')
  g.addColorStop(1, color + '00')
  disc(c, x, y, size, g)
}

export function spark(c: Pen, x: number, y: number, size: number, cool = false) {
  c.save()
  c.translate(x, y)
  c.scale(size / 10, size / 10)
  path(c, 'M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12', cool ? ice : light, cool ? jade : orange, .85)
  c.restore()
}

export function fuse(c: Pen, cold = false, width = 1) {
  stroke(c, cold ? '#0f487e86' : '#b11a1985', 6 * width)
  stroke(c, cold ? jade : orange, 3 * width)
  stroke(c, cold ? '#e8ffff' : light, width)
}

export function flame(c: Pen, x: number, y: number, h: number, t: number, cold = false) {
  c.save()
  c.translate(x, y)
  c.scale(h / 100, h / 100)
  const curl = Math.sin(t * 9) * 13
  const tip = Math.sin(t * 12 + .8) * 12
  const paint = c.createLinearGradient(0, 0, 0, -96)
  paint.addColorStop(0, cold ? blue : ink)
  paint.addColorStop(.36, cold ? '#087aaf' : '#dc1c10')
  paint.addColorStop(.75, cold ? jade : '#ff7a0e')
  paint.addColorStop(1, cold ? ice : gold)
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(-35, -16, -33, -35, -22 + curl, -65)
  c.quadraticCurveTo(-24 + curl, -43, -11, -41)
  c.bezierCurveTo(-18 + curl, -67, 17 + tip, -72, tip, -100)
  c.bezierCurveTo(26 + tip, -80, 3 - curl, -58, 14, -48)
  c.quadraticCurveTo(24, -55, 24 + curl, -71)
  c.bezierCurveTo(39 + curl, -38, 25, -11, 0, 0)
  fill(c, paint)
  stroke(c, cold ? ice : gold, 1.45)
  path(c, 'M0 -5C-14 -16 -23 -25 -19 -45Q-14 -33 -7 -33C-12 -53 6 -57 5 -73C15 -56 -2 -47 7 -31Q18 -38 21 -50Q23 -17 0 -5', cold ? '#62e9ff' : '#ffad17')
  path(c, 'M0 -8Q-14 -22 1 -41Q14 -24 0 -8', '#fffde1')
  c.restore()
}

const flameBlade = new Path2D('M-2 -5C26 -18 63 1 100 -10Q75 7 7 6L0 12Z')

// The hilt sits at the origin. The point is one length along the positive x-axis.
export function pin(c: Pen, x: number, y: number, angle: number, length: number, sword = false) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(length / 100, length / 100)
  if (sword) {
    polish(c, flameBlade, {
      root: [0, 0], tip: [100, -4], halfWidth: 8, shadow: '#450e32', tint: red, light: '#ffe89c'
    })
    path(c, 'M4 -5Q42 -26 64 -10Q40 -15 23 -7L52 -9L32 -4Z', orange, light)
    path(c, 'M4 3C35 -1 72 5 100 -10Q85 5 4 5Z', light)
  } else {
    const edge = c.createLinearGradient(0, -8, 0, 7)
    for (const [n, col] of [[0, ink], [.26, red], [.45, orange], [.5, light], [.59, gold], [.66, '#981520'], [1, ink]] as const) edge.addColorStop(n, col)
    path(c, 'M-3 -4L60 -1.8L100 0L60 1.8L-3 4Z', edge, orange, .9)
  }
  path(c, 'M-33 0L-22 -5L-23 -2L0 -2V2H-23L-22 5Z', ink, gold, .9)
  const rim = sword ? gilt(c, -12, -13, 5, 14) : gold
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(1, sign)
    path(c, 'M-11 0Q-12 12 -27 15Q-14 15 -5 8Q-13 18 -5 22Q-7 10 10 5L22 6L9 1Z', '#8a1123', rim, .85)
    path(c, 'M-5 9Q1 2 11 4L-5 2Z', orange)
    c.restore()
  }
  path(c, 'M-13 0L-4 -5L8 0L-4 5Z', blue, light, .9)
  disc(c, -4, 0, 2, ice)
  c.restore()
}

// A tapered, curling brush mark has a dark outside edge so it stays visible on cream paper.
export function crescent(c: Pen, r: number, a: number, span: number, thick: number, cold = false) {
  c.save()
  c.rotate(a)
  const step = span / 32
  const start = r - thick * .85
  const g = c.createRadialGradient(0, 0, Math.max(0, r - thick), 0, 0, r + thick * .35)
  g.addColorStop(0, cold ? blue : ink)
  g.addColorStop(.46, cold ? '#106aa2' : red)
  g.addColorStop(.68, cold ? '#39e3ff' : orange)
  g.addColorStop(.83, cold ? ice : light)
  g.addColorStop(1, cold ? jade : '#ee3014')
  c.beginPath()
  for (let i = 0; i <= 32; i++) {
    const d = start + thick * (Math.sin(i * Math.PI / 32) * .69 + i / 48)
    c.lineTo(d * Math.cos(step * i), d * Math.sin(step * i))
  }
  for (let i = 32; i >= 0; i--) {
    const d = start + thick * (i / 48 - Math.sin(i * Math.PI / 32) * .43)
    c.lineTo(d * Math.cos(step * i), d * Math.sin(step * i))
  }
  fill(c, g)
  stroke(c, cold ? '#1b9abb' : '#e57219', .5)
  ring(c, r + thick * .4, cold ? jade : gold, .58, span * .99, span * .14)
  c.restore()
}

export function shower(c: Pen, t: number, count: number, radius: number, cold = false, spiral = 0) {
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const u = clamp((t - noise(i + 431) * .34) * 1.53)
    if (!u || u === 1) continue
    const angle = noise(i) * tau + spiral * u
    const d = radius * (.38 + noise(i + 99) * .62) * (1 - (1 - u) ** 2)
    const x = d * Math.cos(angle)
    const y = d * Math.sin(angle) + (cold ? 25 : -25) * u * u
    c.globalAlpha = alpha * Math.sin(u * Math.PI) ** .65
    if (i % 6 === 0) spark(c, x, y, 2 + noise(i + 16) * 6, cold)
    else {
      const streak = (.3 + noise(i + 72)) * (1 - u) * 18
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x - Math.cos(angle) * streak, y - Math.sin(angle) * streak)
      stroke(c, cold ? (i % 2 ? jade : blue) : (i % 2 ? gold : orange), .48 + noise(i + 12) * 1.35)
    }
  }
  c.restore()
}

export function wake(c: Pen, turn: number, radius: number, t: number, cold = false) {
  c.save()
  const opacity = c.globalAlpha
  for (let k = 0; k < 3; k++) {
    c.rotate(tau / 3)
    for (let j = 0; j < 7; j++) {
      const phase = (noise(j + k * 11) + t * 1.28) % 1
      const r = radius * (.92 + phase * .45)
      const sweep = turn + phase * (cold ? 1 : -1) * 1.84
      c.globalAlpha = opacity * Math.sin(phase * Math.PI) * .8
      c.beginPath()
      for (let n = 0; n < 19; n++) {
        const v = n / 18
        const a = sweep + v * (cold ? 1 : -1) * (.31 + phase * .73)
        const curl = Math.sin(v * 6 + t * 17 + j) * 2.7 * v
        const d = r + 13 * v * v + curl
        c.lineTo(d * Math.cos(a), d * Math.sin(a))
      }
      stroke(c, cold ? jade : orange, 1.44 - phase)
      stroke(c, cold ? ice : light, .42)
      const x = r * Math.cos(sweep)
      const y = r * Math.sin(sweep)
      haze(c, x, y, 5 - phase * 3, cold ? jade : orange, cold ? ice : light)
    }
  }
  c.restore()
}

export function glint(c: Pen, radius: number, cold = false) {
  c.save()
  c.scale(1, .085)
  haze(c, 0, 0, radius, cold ? jade : orange, cold ? ice : light)
  c.restore()
  spark(c, 0, 0, radius * .12, cold)
}
