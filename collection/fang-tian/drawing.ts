export type Pen = CanvasRenderingContext2D
export const tau = Math.PI * 2
export const gold = '#efb853'
export const ice = '#65e4ff'
export const blue = '#0561a8'
export const ink = '#0a2b55'
export const ivory = '#fff7d4'
export const clamp = (t: number) => Math.max(0, Math.min(1, t))
export const rise = (t: number) => 1 - (1 - clamp(t)) ** 3
export const noise = (i: number) => {
  const v = Math.sin(i * 253.63 + 4) * 13597.51
  return v - Math.floor(v)
}

export function ramp(g: CanvasGradient, ...stops: string[]) {
  stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color))
  return g
}

export function glow(c: Pen, x: number, y: number, r: number, color: string, alpha = 1) {
  if (r <= 0 || alpha <= 0) return
  c.save()
  c.globalAlpha *= clamp(alpha)
  c.fillStyle = ramp(c.createRadialGradient(x, y, 0, x, y, r), color, color + '78', color + '24', color + '00')
  c.fillRect(x - r, y - r, r * 2, r * 2)
  c.restore()
}

export function star(c: Pen, x: number, y: number, r: number, color = ivory) {
  c.beginPath()
  c.moveTo(x, y - r)
  c.quadraticCurveTo(x + r * .07, y - r * .09, x + r * .76, y)
  c.quadraticCurveTo(x + r * .07, y + r * .09, x, y + r)
  c.quadraticCurveTo(x - r * .07, y + r * .09, x - r * .76, y)
  c.quadraticCurveTo(x - r * .07, y - r * .09, x, y - r)
  c.fillStyle = color
  c.fill()
}

export function arc(c: Pen, r: number, color: string, width: number, a = 0, length = tau) {
  if (r <= 0 || length <= 0) return
  c.beginPath()
  c.arc(0, 0, r, a, a + length)
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

export function shard(c: Pen, x: number, y: number, a: number, size: number) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(size, size)
  c.fillStyle = '#237ec3'
  c.fill(crystal)
  c.fillStyle = '#86eeff'
  c.fill(facet)
  c.strokeStyle = '#efffff'
  c.lineWidth = .043
  c.stroke(crystal)
  c.restore()
}

const crystal = new Path2D('M0 -1L.34 -.1 .13 .7 0 1 -.28 .25Z')
const facet = new Path2D('M0 -1L.34 -.1 .13 .7 0 1 -.04 -.06Z')
const blade = new Path2D('M0 -84L4.7 -61 6 35 0 45 -6 35 -4.7 -61Z')
const wave = new Path2D('M0 51C13 49 15 37 24 34Q13 31 8 37C20 24 7 22 7 28 7 31 10 31 10 29Q9 36 0 33Q-9 36 -10 29C-10 31 -7 31 -7 28 -7 22 -20 24 -8 37Q-13 31 -24 34C-15 37 -13 49 0 51Z')
const inlay = new Path2D('M0 15L3 31 0 35 -3 31ZM0 33L9 39 0 49 -9 39ZM0 75L6 78 0 85 -6 78Z')
const filigree = new Path2D('M1 28Q6 23 3 15T3 0M-1 27Q-6 19 -2 10M2 41Q9 40 16 35M-2 41Q-9 40 -16 35')

// Local origin is the midpoint from pommel to point. A zero angle points up.
export function sword(c: Pen, x: number, y: number, size: number, a = 0, gilded = false) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(size / 169, size / 169)
  c.fillStyle = gilded
    ? ramp(c.createLinearGradient(-6, 0, 6, 0), '#ffec9d', '#cc6f21', ivory, '#fffef1', gold)
    : ramp(c.createLinearGradient(-6, 0, 6, 0), ice, '#0a66a5', '#4eafd5', '#f5ffff', '#85e3ff')
  c.fill(blade)
  c.strokeStyle = '#174574'
  c.lineWidth = 1.2
  c.stroke(blade)
  c.strokeStyle = '#ffffff'
  c.beginPath()
  c.moveTo(0, -82)
  c.lineTo(0, 32)
  c.stroke()
  c.fillStyle = ink
  c.fillRect(-3.8, 44, 7.6, 34)
  c.strokeStyle = gold
  for (let i = 0; i < 5; i++) {
    c.beginPath()
    c.moveTo(-3.5, 50 + i * 5)
    c.lineTo(3.5, 54 + i * 5)
    c.stroke()
  }
  c.fill(wave)
  c.strokeStyle = '#efb75e'
  c.lineWidth = 1.65
  c.stroke(wave)
  c.fillStyle = '#17bdda'
  c.fill(inlay)
  c.stroke(inlay)
  c.lineWidth = .95
  c.strokeStyle = '#f5fdff'
  c.stroke(filigree)
  star(c, 0, 40, 6)
  c.restore()
}

export function silk(c: Pen, t: number, length: number, width: number, bend: number, goldSide = false) {
  const edge = (side: number, reverse: boolean) => {
    for (let i = 0; i <= 56; i++) {
      const u = reverse ? 1 - i / 56 : i / 56
      const phase = tau * u + t
      const y = bend * Math.sin(phase) + width * side * Math.sin(Math.PI * u) * Math.cos(phase * .8)
      c.lineTo((u - .5) * length, y)
    }
  }
  c.beginPath()
  edge(1, false)
  edge(-1, true)
  c.closePath()
  const g = c.createLinearGradient(-length / 2, 0, length / 2, 0)
  c.fillStyle = goldSide ? ramp(g, '#b46c1100', '#d2882a', ivory, gold, '#d4932c00')
    : ramp(g, '#2786cd00', '#1670b2', '#8becff', '#269dce', '#124991', '#21bfea00')
  c.fill()
  c.lineWidth = .9
  c.strokeStyle = '#e8bc69'
  c.stroke()
  c.beginPath()
  edge(.53, false)
  c.lineWidth = .64
  c.strokeStyle = '#faffffee'
  c.stroke()
}

// Curved tails keep the direction of rotation legible between widely spaced frames.
export function wakes(c: Pen, time: number, radius: number, count: number, spin: 1 | -1) {
  c.save()
  c.scale(1, spin)
  for (let i = 0; i < count; i++) {
    const a = i * tau / count + time
    const r = radius * (1 + noise(i) * .18)
    const span = .38 + noise(i + 4) * .68
    const endX = Math.cos(a) * r
    const endY = Math.sin(a) * r
    const startX = Math.cos(a - span) * r
    const startY = Math.sin(a - span) * r
    const warm = i % 3 === 0
    const color = warm ? gold : ice
    const edge = c.createLinearGradient(startX, startY, endX, endY)
    c.beginPath()
    c.arc(0, 0, r, a - span, a)
    c.strokeStyle = ramp(edge, color + '00', warm ? '#c5762b80' : '#1b66af73', color)
    c.lineWidth = 2 + noise(i + 6) * 2.5
    c.stroke()
    c.strokeStyle = ramp(c.createLinearGradient(startX, startY, endX, endY), color + '00', ivory)
    c.lineWidth = .75
    c.stroke()
    glow(c, endX, endY, 9, color)
    star(c, endX, endY, 5 + 3 * Math.sin(time + i), '#ffffff')
  }
  c.restore()
}

export function flare(c: Pen, t: number, reach: number) {
  if (t <= 0 || t >= 1) return
  const wave = rise(t * 2)
  c.save()
  c.globalAlpha *= Math.sin(Math.PI * t) ** .65
  for (let i = 0; i < 32; i++) {
    const radius = reach * (.46 + noise(i) * .54) * wave
    c.rotate(2.4)
    const beam = c.createLinearGradient(0, 0, radius, 0)
    c.fillStyle = ramp(beam, '#fffef5', i % 3 ? '#48ceff9c' : '#f8cb6dba', '#fffff000')
    const half = .5 + 2.6 * noise(i + 49)
    c.beginPath()
    c.moveTo(radius * t, -half)
    c.lineTo(radius, 0)
    c.lineTo(radius * t, half)
    c.fill()
  }
  glow(c, 0, 0, 52, '#fffefa', 1 - t)
  c.restore()
}

export function seal(c: Pen, r: number, spin: number, count = 12) {
  c.save()
  c.rotate(spin)
  arc(c, r, '#0c68aa', 1)
  arc(c, r * .96, '#fff4bc', .85)
  arc(c, r * .78, '#148fc7b0', .8)
  for (let i = 0; i < count; i++) {
    c.rotate(tau / count)
    const gap = Math.PI / count
    arc(c, r * .89, i % 2 ? ice : gold, 1.85, .045, gap * 2 - .09)
    c.beginPath()
    c.moveTo(r * .76, 0)
    c.lineTo(r * .91, r * .044)
    c.lineTo(r * 1.04, 0)
    c.lineTo(r * .91, -r * .044)
    c.closePath()
    c.fillStyle = i % 2 ? blue : gold
    c.fill()
    c.strokeStyle = ivory
    c.lineWidth = .5
    c.stroke()
    star(c, r * .92, 0, r * .046)
  }
  c.restore()
}

export function sparks(c: Pen, t: number, reach: number, count: number, inward = false) {
  for (let i = 0; i < count; i++) {
    const age = (t - .2 * noise(i + 6)) * 1.26
    if (age <= 0 || age >= 1) continue
    const k = inward ? 1 - age : age
    const a = i * 2.4 + k * noise(i + 2) * .35
    const d = (.34 + .65 * noise(i + 13)) * rise(k) * reach
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d + k ** 2 * reach * .15
    c.save()
    c.globalAlpha *= Math.sin(Math.PI * age) ** .5
    if (i % 4 === 0) shard(c, x, y, i + t * 4, (4 + 7 * noise(i)) * (1.2 - age))
    else if (i % 3 === 0) star(c, x, y, 2 + 6 * noise(i), i % 2 ? gold : ivory)
    else {
      c.translate(x, y)
      c.rotate(a)
      c.strokeStyle = i % 2 ? gold : ice
      c.lineWidth = .5 + noise(i)
      c.beginPath()
      c.moveTo(-rise(1 - age) * (5 + 12 * noise(i)), 0)
      c.lineTo(0, 0)
      c.stroke()
    }
    c.restore()
  }
}

export function beam(c: Pen, angle: number, length: number, w: number, warm = false) {
  c.save()
  c.rotate(angle)
  const g = c.createLinearGradient(0, -w, 0, w)
  c.fillStyle = warm ? ramp(g, '#ad500000', '#f7ab32b5', ivory, '#e2883c9a', '#ad500000')
    : ramp(g, '#0c66d000', '#0889ebbd', '#b8ffff', '#104c90d1', '#008ce700')
  c.beginPath()
  c.moveTo(-length, 0)
  c.quadraticCurveTo(0, -2 * w, length, 0)
  c.quadraticCurveTo(0, 2 * w, -length, 0)
  c.fill()
  c.beginPath()
  c.moveTo(-length, 0)
  c.lineTo(0, -.12 * w)
  c.lineTo(length, 0)
  c.lineTo(0, .12 * w)
  c.fillStyle = '#ffffff'
  c.fill()
  c.restore()
}
