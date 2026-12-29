import { clamp, ease, noise, tau, type Pen } from './api'
import { disc, flare, glow, gull, light, path, polygon, ramp, ripple } from './paint'

function thread(c: Pen, line: Path2D, w: number) {
  path(c, line, '#4dacff54', w * 4)
  path(c, line, '#8aeaffb0', w * 2)
  path(c, line, '#ffecb0', w + .6)
  path(c, line, '#ffffff', w * .64)
}

function branch(c: Pen, x: number, y: number, angle: number, length: number, depth: number, seed: number, time: number) {
  if (time <= 0) return
  const h = length * ease(time)
  const endX = x + Math.sin(angle) * h
  const endY = y - Math.cos(angle) * h
  const line = new Path2D()
  line.moveTo(x, y)
  line.bezierCurveTo(x, y - h * .44, endX - h * Math.cos(angle) * .16, endY + h * .36, endX, endY)
  thread(c, line, .57 + depth * .54)
  if (depth === 0) {
    flare(c, endX, endY, 2.8 + 5 * noise(seed), '#64d7ff')
    return
  }
  for (const side of [-1, 1]) {
    const id = seed * 2 + side
    const a = angle * .73 + side * (.27 + noise(id) * .73)
    branch(c, endX, endY, a, length * (.59 + .27 * noise(id + 9)), depth - 1, id, time - .56)
  }
}

export function memory(c: Pen, x: number, y: number, d: number, a: number, sun: boolean) {
  if (d < 1) return
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(d / 55, d / 55)
  const shard = new Path2D('M-28 -20L8 -33L32 -11L17 25L-19 30Z')
  path(c, shard, '#266988', 5)
  path(c, shard, '#fffdd6', 3)
  c.clip(shard)
  c.fillStyle = ramp(c, 0, -32, 0, 31, ...(sun ? ['#dd6426', '#ffdb8b', '#a84b26'] : ['#164869', '#8be9f9', '#117485']))
  c.fillRect(-31, -35, 66, 69)
  disc(c, 4, 3, 11, light)
  polygon(c, sun ? '#73343b' : '#137a8e', -34, 11, -10, 3, 8, 10, 31, 6, 22, 34, -39, 34)
  gull(c, -8, -6, 30, -1)
  polygon(c, '#fff9df70', -30, -26, 18, -32, -15, 31)
  c.restore()
}

export function paths(c: Pen, t: number) {
  const rise = ease(3.7 * t)
  const reach = ease(t * 2.5)
  glow(c, 0, 0, 234 * rise, '#164783', '#102448')
  disc(c, 0, 0, 152 * rise, ramp(c, 0, -161, 0, 155, '#171f51', '#235094', '#4fa6ce', '#e3f9ff'))
  for (let i = 0; i < 158; i++) {
    const a = tau * noise(i) - .18 * t
    const r = 172 * Math.sqrt(noise(i + 11)) * rise
    const x = r * Math.cos(a)
    const y = r * Math.sin(a)
    const s = 1.05 + Math.cos(i + t * 11) * .87
    if (i % 12) disc(c, x, y, s, '#eefeff')
    else flare(c, x, y, s * 4, '#54d3fe')
  }
  c.save()
  c.translate(0, 80 * rise)
  for (let i = 0; i < 5; i++) {
    const r = (42 + 27 * i) * rise
    ripple(c, 0, i * 4, r, r * .17, i % 2 ? '#ffe6aa' : '#b5f3ff', 1.7)
  }
  for (let i = -8; i <= 8; i++) {
    const root = new Path2D()
    root.moveTo(0, 0)
    root.bezierCurveTo(i * 5, 17, 13 * i, 6, i * 21 * reach, 28 + Math.cos(i * 3) * 18)
    thread(c, root, 1.4)
  }
  for (let i = -4; i <= 4; i++) {
    const d = i * 7
    const height = 108 * rise - Math.abs(d)
    const trunk = new Path2D()
    trunk.moveTo(d * 1.28, 8)
    trunk.bezierCurveTo(-d * .6, -42, 12 * Math.sin(t * 6 + i), -height * .78, d, -height)
    thread(c, trunk, 3.7)
    branch(c, d, -height, i * .37, 42 + 15 * noise(i), 3, i + 15, t * 9 - .5 - .1 * Math.abs(i))
  }
  flare(c, 0, 0, 55 * rise, '#61cbf6')
  c.restore()
  for (let i = 0; i < 9; i++) {
    const f = clamp((t - .04 * i) * 1.53)
    const a = tau * i / 9 - 3 * t
    const r = (172 + 11 * Math.sin(i + t * 6)) * (1 - f ** 4)
    memory(c, r * Math.cos(a), r * Math.sin(a), (27 + 17 * noise(i)) * rise * (1 - f ** 3), a * .35, i % 2 === 1)
  }
  flare(c, 0, 0, 31 + 8 * Math.sin(t * 13), '#60c9ff')
}

export function rewind(c: Pen, t: number) {
  glow(c, 0, 0, 211 * Math.sin(t * Math.PI), '#155c96', '#14204d')
  for (let i = 0; i < 16; i++) {
    const a = tau * i / 16 - t * 2.3
    const r = (205 - 166 * t) * (.8 + .18 * Math.sin(i * 4))
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    const line = new Path2D()
    line.moveTo(0, 0)
    line.quadraticCurveTo(x + y * .45, y - x * .45, x, y)
    thread(c, line, 1.3)
    memory(c, x, y, (35 + 42 * noise(i)) * Math.sin(Math.PI * t), Math.sin(a), i % 3 === 1)
  }
  flare(c, 0, 0, 57 * ease(t * 3), '#44b7f9')
}
