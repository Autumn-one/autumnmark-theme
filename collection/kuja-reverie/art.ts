import type { Pen } from './api'

export const tau = Math.PI * 2
export const rose = '#ff367f'
export const gold = '#ffba54'
export const ice = '#8cefe5'
export const light = '#fff4ce'
export const clamp = (t: number) => Math.max(0, Math.min(1, t))
export const step = (t: number, start: number, end: number) => clamp((t - start) / (end - start))
export const ease = (t: number) => 1 - (1 - clamp(t)) ** 3
export const pulse = (t: number) => Math.sin(Math.PI * clamp(t))

// Particle placement stays stable across frames, including when scrubbing a replay backwards.
export const noise = (i: number) => {
  const n = Math.sin(137.483 * i + 8.4) * 2753.07
  return n - Math.floor(n)
}

const contour = new Path2D('M0 95 C-10 75 -99 20 -99 -34 C-99 -93 -38 -111 0 -62 C38 -111 99 -93 99 -34 C99 20 10 75 0 95Z')
const shine = new Path2D('M-83 -36 Q-80 -78 -39 -74 Q-65 -64 -83 -36 M38 -73 Q62 -83 79 -53 Q60 -70 38 -73')
const facet = new Path2D('M-91 -35 L-42 -69 L0 -38 L43 -71 L92 -34 L49 -11 L0 77 L-47 -9 Z')
const spark = new Path2D('M0 -1 Q.09 -.14 .7 0 Q.09 .14 0 1 Q-.09 .14 -.7 0 Q-.09 -.14 0 -1')
const leaf = new Path2D('M0 9 Q-12 -3 -4 -9 L0 -6 Q10 -10 6 -2 Q4 5 0 9')
const fold = new Path2D('M0 9 Q-4 1 -4 -9 L0 -6Z')
const crack = new Path2D('M-99 -47 L-53 -13 L-57 -33 L-9 -2 L-26 -37 L-9 -45 L-27 -88 M-9 -2 L27 -16 L17 -9 L30 6 L89 -2 M31 6 L13 21 L14 49 L-2 57 L0 93 M14 49 L40 37 M-57 -33 L-69 -59 M27 -16 L47 -47 L41 -65 L57 -90')
const rock = new Path2D('M-9 -6 L-2 -13 L10 -5 L7 6 L-5 12 Z')
const rockEdge = new Path2D('M-9 -6 L-2 -13 L10 -5 L0 0Z')
const rockShade = new Path2D('M0 0 L10 -5 L7 6 L-5 12 Z')

export function glow(c: Pen, x: number, y: number, r: number, tint: string, alpha = 1) {
  if (r <= 0 || alpha <= 0) return
  const gradient = c.createRadialGradient(x, y, 0, x, y, r)
  gradient.addColorStop(0, tint)
  gradient.addColorStop(.38, tint + '65')
  gradient.addColorStop(1, tint + '00')
  const opacity = c.globalAlpha
  c.globalAlpha *= clamp(alpha)
  c.fillStyle = gradient
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
  c.globalAlpha = opacity
}

export function stroke(c: Pen, path: Path2D, tint: string, width: number) {
  c.strokeStyle = tint
  c.lineWidth = width
  c.stroke(path)
}

export function beam(c: Pen, path: Path2D, color: string, width: number) {
  stroke(c, path, color + '27', width * 4)
  stroke(c, path, color + '70', width * 2)
  stroke(c, path, color, width)
  stroke(c, path, '#fff4f7', width * .36)
}

export function star(c: Pen, x: number, y: number, r: number, tint = light, angle = 0) {
  if (r <= 0) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r, r)
  c.fillStyle = tint
  c.fill(spark)
  c.restore()
}

export function petal(c: Pen, x: number, y: number, angle: number, size: number, tint = '#ff739e') {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  c.fillStyle = tint
  c.fill(leaf)
  c.fillStyle = '#fff0dcaa'
  c.fill(fold)
  c.restore()
}

export function heart(c: Pen, x: number, y: number, r: number, angle = 0, tint = rose, solid = false) {
  if (r < .2) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r / 100, r / 100)
  if (solid) {
    const ruby = c.createLinearGradient(0, -96, 26, 86)
    ruby.addColorStop(0, '#fff3d2')
    ruby.addColorStop(.18, tint)
    ruby.addColorStop(.62, '#ce044a')
    ruby.addColorStop(1, '#ff93c1')
    c.fillStyle = ruby
    c.fill(contour)
    c.fillStyle = '#ffb8cb60'
    c.fill(facet)
    c.fillStyle = '#fff8ef'
    c.fill(shine)
    stroke(c, contour, '#fff7cd', 3)
  } else {
    c.fillStyle = tint + '15'
    c.fill(contour)
    beam(c, contour, tint, 5)
  }
  c.restore()
}

// The hard diagonal edge makes the petrification legible even before the rock splits.
export function petrify(c: Pen, r: number, amount: number) {
  if (r <= 0) return
  heart(c, 0, 0, r, 0, rose, true)
  if (!amount) return
  c.save()
  c.scale(r / 100, r / 100)
  c.clip(contour)
  const edge = 149 - amount * 298
  const area = new Path2D()
  area.moveTo(edge - 42, -100)
  area.lineTo(edge + 42, 100)
  area.lineTo(120, 100)
  area.lineTo(120, -100)
  area.closePath()
  const marble = c.createLinearGradient(-40, -90, 20, 72)
  marble.addColorStop(0, '#f9f3e8')
  marble.addColorStop(.4, '#b8c2d1')
  marble.addColorStop(1, '#45455b')
  c.fillStyle = marble
  c.fill(area)
  beam(c, area, ice, 6)
  c.clip(area)
  c.fillStyle = '#53557360'
  c.fill(facet)
  stroke(c, crack, '#fafffa', 4)
  stroke(c, crack, '#3f4357', 2.8)
  c.fillStyle = '#ffffff9e'
  c.fill(shine)
  c.restore()
}

export function fragments(c: Pen, t: number, count: number, radius: number) {
  if (t <= 0 || t >= 1) return
  for (let i = 0; i < count; i++) {
    const angle = i * 2.4
    const d = radius * (.22 + ease(t) * (.4 + noise(i)))
    const scale = (.15 + noise(i + 43)) * (1 - t ** 2) * radius / 140
    c.save()
    c.translate(d * Math.cos(angle), d * Math.sin(angle) * .77 + radius * t ** 2 * .72)
    c.rotate(angle + t * (i % 2 ? 5 : -4))
    c.scale(scale, scale)
    c.fillStyle = '#abb4c6'
    c.fill(rock)
    c.fillStyle = '#f3fbfd'
    c.fill(rockEdge)
    c.fillStyle = '#595b73'
    c.fill(rockShade)
    stroke(c, rock, i % 3 ? '#29263c' : '#ff719b', .8)
    c.restore()
  }
}

export function arrow(c: Pen, x: number, y: number, angle: number, length: number, r: number, tint = rose) {
  if (r < .3) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  const shaft = c.createLinearGradient(-length, 0, 0, 0)
  shaft.addColorStop(0, tint + '00')
  shaft.addColorStop(.8, tint)
  shaft.addColorStop(1, '#ffffff')
  c.fillStyle = shaft
  c.beginPath()
  c.moveTo(-length, 0)
  c.lineTo(0, -.42 * r)
  c.lineTo(0, .42 * r)
  c.fill()
  c.fillStyle = '#fff9ef'
  c.fillRect(-length * .77, -.075 * r, length * .78, .15 * r)
  glow(c, 0, 0, r * 3, tint, .85)
  heart(c, 0, 0, r, -Math.PI / 2, tint, true)
  c.restore()
}

export function glitter(c: Pen, t: number, count: number, reach: number, tint = gold) {
  if (t <= 0 || t >= 1) return
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + t * .18
    const d = (.16 + noise(i)) * reach * ease(t)
    const r = (3 + noise(i + 17) * 10) * pulse(t) * (.65 + .35 * Math.sin(i + t * 14))
    star(c, d * Math.cos(a), d * Math.sin(a), r, i % 3 ? tint : light, a + t)
  }
}

export function arc(c: Pen, r: number, start: number, span: number, tint: string, width: number) {
  if (r < 1) return
  const path = new Path2D()
  path.arc(0, 0, r, start, start + span, span < 0)
  beam(c, path, tint, width)
}

const head = new Path2D('M-13 4 Q-13 -14 1 -15 Q16 -14 19 -2 Q21 6 12 7 L1 10 Q-9 13 -13 4Z')
const smile = new Path2D('M1 3 Q9 7 18 2')

// Gilded coils follow the drawing direction. The head is tangent to the final scale.
export function serpent(c: Pen, radius: number, angle: number, span: number, width: number) {
  if (radius < 1 || width < .1 || Math.abs(span) < .025) return
  const path = new Path2D()
  path.arc(0, 0, radius, angle - span, angle, span < 0)
  stroke(c, path, '#672a1b', width + 2)
  stroke(c, path, '#ae5319', width)
  stroke(c, path, '#ffa52b', width * .78)
  stroke(c, path, '#ffdf74', width * .45)
  const ridge = new Path2D()
  ridge.arc(0, 0, radius + width * .17, angle - span, angle, span < 0)
  stroke(c, ridge, '#fffad8', width * .12)
  c.save()
  c.rotate(angle)
  for (let i = 1; i < Math.abs(span) * radius / width; i++) {
    c.rotate(-Math.sign(span) * width / radius)
    const scale = new Path2D()
    scale.moveTo(radius - width * .45, 0)
    scale.quadraticCurveTo(radius, -width * .35, radius + width * .45, 0)
    stroke(c, scale, '#99411696', 1)
  }
  c.restore()
  c.save()
  c.rotate(angle)
  c.translate(radius, 0)
  c.rotate(Math.sign(span) * Math.PI / 2)
  c.scale(width / 16, width / 16)
  c.fillStyle = '#ffc045'
  c.fill(head)
  stroke(c, head, '#ffea97', 2)
  stroke(c, smile, '#66252a', 1.5)
  c.fillStyle = '#49142d'
  c.beginPath()
  c.ellipse(5, -6, 3, 4, 0, 0, tau)
  c.fill()
  star(c, 6, -7, 2)
  c.restore()
}
