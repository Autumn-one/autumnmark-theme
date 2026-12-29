import { reflection } from '../../src/themeInteraction/reflection'
import { clamp, ease, noise, type Pen } from './api'
import { brass, disc, feather, flare, glow, light, path, polygon, ramp, ripple, sparks, teal } from './paint'

export function cable(c: Pen, x: number, y: number, t: number, side: number) {
  c.save()
  c.translate(x, y)
  c.scale(side, 1)
  const f = ease(t * 3.8) * (1 - ease((t - .75) * 4))
  const u = 164 * f
  const v = -114 * f
  const wire = new Path2D()
  wire.moveTo(0, 0)
  wire.quadraticCurveTo(u * .45, v * .45 + Math.sin(t * 17) * 82 * (1 - f) + 13, u, v)
  path(c, wire, '#132d39', 4)
  path(c, wire, '#f2faed', 1.6)
  c.translate(u, v)
  c.rotate(-.65)
  if (f > .92) {
    const r = (t * 4) % 1
    ripple(c, 0, 0, 49 * r, 49 * r, '#138596a8', 3 * (1 - r))
    flare(c, 0, 0, 42 * (1 - r))
  }
  const head = new Path2D('M-26 -4L-7 -4L-3 -9L-13 -16L9 -11L28 0L9 11L-13 16L-3 9L-7 4H-26Z')
  c.fillStyle = ramp(c, 0, -16, 0, 16, '#122730', '#e1fcff', '#426577', '#172530')
  c.fill(head)
  path(c, head, '#0a2c3b', 2)
  polygon(c, light, -1, -6, 25, 0, -8, 0)
  c.fillStyle = brass
  c.fillRect(-23, -5, 7, 10)
  c.restore()
}

export function blade(c: Pen, t: number, angle: number) {
  c.save()
  c.rotate(angle)
  const f = ease(t * 2.2)
  const x = -175 + 344 * f
  const cut = new Path2D()
  cut.moveTo(-207, 60)
  cut.quadraticCurveTo(-25, -76, x, -35)
  cut.quadraticCurveTo(-68, -9, -207, 60)
  c.fillStyle = ramp(c, -207, 0, x, 0, '#148eb900', '#00b7d5bc', '#f7fffc', '#145e6c')
  c.fill(cut)
  c.translate(x, -29)
  c.rotate(-.06)
  const steel = new Path2D('M-159 -7H21L-2 7H-159Z')
  c.fillStyle = ramp(c, 0, -7, 0, 7, '#41617b', '#d4fbff', '#57959f', '#113651', '#77b0b8', '#ffffff')
  c.fill(steel)
  reflection(c, steel, [-159, 0], [18, 0], .17 + .66 * f, '#0e304c9f', '#e0ffffde')
  path(c, steel, '#103b49', 1.8)
  path(c, new Path2D('M-157 5H-3L15 -5'), '#f4ffff', 1.56)
  for (let i = 1; i < 8; i++) {
    const j = -20 * i
    polygon(c, '#244353', j + 5, -7, j - 3, 7, j - 5, 7)
    polygon(c, '#fafef9', j + 6, -6, j - 2, 6, j - 3, 6)
  }
  c.fillStyle = ramp(c, -167, -9, -162, 8, '#17273c', '#7d9898', '#203b42', '#364f69')
  c.fillRect(-187, -5, 29, 10)
  c.fillRect(-162, -12, 6, 24)
  c.fillStyle = brass
  c.fillRect(-154, -7, 4, 14)
  flare(c, 15, -6, 24 * Math.sin(Math.PI * t), '#12a6c2')
  c.restore()
}

export function gear(c: Pen, t: number) {
  glow(c, 0, 0, 148, '#43bec9', light)
  for (let i = 0; i < 35; i++) {
    const u = (noise(i) + t * 2) % 1
    const d = (i % 2 ? -1 : 1) * (42 + 92 * noise(i + 11))
    glow(c, u * d, u * (85 + 49 * noise(i)), 47 * Math.sin(u * Math.PI), '#95c7ce', '#ffffff')
  }
  for (const side of [-1, 1]) {
    cable(c, 0, 0, t, side)
    c.save()
    c.scale(side, 1)
    c.translate(-30, 20)
    blade(c, t, .85 - 1.52 * ease(t * 2))
    c.restore()
  }
  flare(c, 0, 0, 58 * (1 - t), '#0da9c5')
  sparks(c, t, 42, 181, true)
}

export function key(c: Pen, t: number) {
  const f = ease(4 * t)
  c.rotate(-.64 - .5 * (1 - f))
  c.scale(f, f)
  glow(c, 0, 0, 162, '#dea341', '#fff1ab')
  const gold = ramp(c, 0, -35, 0, 36, '#a95f23', '#fff3ae', '#d99631', '#754315')
  const shape = new Path2D('M-47 -12H130V33H113V20H97V33H78V12H-47ZM-141 -5L-116 -39H-78L-50 -15V15L-78 39H-116L-141 5ZM-122 0L-106 20H-83L-69 9V-9L-83 -20H-106Z')
  c.fillStyle = gold
  c.fill(shape, 'evenodd')
  path(c, shape, '#713815', 4)
  for (const x of [-56, -42, 54]) {
    c.fillRect(x, -19, 9, 38)
    c.strokeStyle = '#904a1d'
    c.lineWidth = 2
    c.strokeRect(x, -19, 9, 38)
  }
  flare(c, -128 + t * 252, -10, 29)
  sparks(c, t, 19, 169)
}

export function wings(c: Pen, t: number) {
  const open = ease(t * 3.5)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side * open, open)
    for (let i = 0; i < 9; i++) {
      const angle = -1.22 + i * .19 + .13 * Math.sin(t * 7 + i * .29)
      const span = 196 - i * 9
      feather(c, 26 + span * Math.cos(angle) * .46, 12 + i * 5 + span * Math.sin(angle) * .5, angle, span, side < 0)
    }
    c.restore()
  }
  crest(c, open * .49)
  sparks(c, t, 37, 197, true)
}

export function crest(c: Pen, size: number) {
  c.save()
  c.scale(size, size)
  const shield = new Path2D('M-102 -104Q0 -84 102 -104V19Q100 75 0 127Q-100 75 -102 19Z')
  c.fillStyle = ramp(c, -100, 0, 100, 0, '#102e45', '#326677', '#11354c')
  c.fill(shield)
  path(c, shield, '#a8642e', 12)
  path(c, shield, '#ffdb87', 5)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let i = 0; i < 6; i++) {
      const y = -57 + i * 22
      feather(c, 55 - i * 4, y, -.97 + i * .08, 142 - i * 11, side === 1)
    }
    c.restore()
  }
  disc(c, 0, 83, 12, teal)
  flare(c, 0, 83, 26)
  c.restore()
}

export function salute(c: Pen, t: number) {
  c.rotate(-.13 + .24 * ease(t * 3))
  crest(c, 1.42 - .46 * ease(t * 6))
  flare(c, -119 + 227 * clamp(t * 1.4), -77, 43)
}
