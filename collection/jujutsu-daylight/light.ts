import { clamp, ease, noise, type Pen, tau } from './api'

export const ink = '#090e24'
export const blue = '#0667ff'
export const cyan = '#59efff'
export const red = '#f0123f'
export const violet = '#8240fd'
export const gold = '#ffba57'
export const jade = '#23e0ce'
export const flash = (t: number) => Math.sin(Math.PI * clamp(t))

export function fill(c: Pen, color: string, shape: Path2D) {
  c.fillStyle = color
  c.fill(shape)
}

export function line(c: Pen, color: string, width = 1, shape?: Path2D) {
  c.strokeStyle = color
  c.lineWidth = width
  if (shape) c.stroke(shape)
  else c.stroke()
}

export function disc(c: Pen, x: number, y: number, r: number, color: string | CanvasGradient) {
  if (r <= 0) return
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fill()
}

export function glow(c: Pen, x: number, y: number, r: number, color: string) {
  if (r <= .01) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(.35, color + 'a0')
  g.addColorStop(.7, color + '33')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

export function arc(c: Pen, r: number, color: string, width: number, start = 0, length = tau) {
  if (r <= 0 || width <= 0) return
  c.beginPath()
  c.arc(0, 0, r, start, start + length)
  line(c, color, width)
}

const glint = new Path2D('M0 -1Q.05 -.09 .14 -.07L1 0Q.08 .02 .07 .14L0 1Q-.05 .09 -.14 .07L-1 0Q-.08 -.02 -.07 -.14Z')

export function star(c: Pen, x: number, y: number, size: number, color = '#ffffff', angle = 0, stretch = 1) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size * stretch, size)
  fill(c, color, glint)
  c.restore()
}

export function flare(c: Pen, x: number, y: number, r: number, color: string, a = 0) {
  glow(c, x, y, r * 1.65, color)
  star(c, x, y, r, '#ffffff', a, 3.1)
  disc(c, x, y, r * .13, '#ffffff')
}

export function debris(c: Pen, t: number, color: string, count = 45, reach = 240, inward = false) {
  c.save()
  const opacity = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const q = clamp((t - noise(i + 12) * .18) * 1.35)
    if (!q || q === 1) continue
    const u = inward ? 1 - q ** 2 : ease(q)
    const r = (noise(i + 6) * .77 + .32) * u * reach
    const a = noise(i * 7) * tau + u * .42
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    const s = 1.8 + noise(i + 4) ** 3 * 10
    c.globalAlpha = opacity * flash(q) ** .46
    if (i % 3 === 0) {
      star(c, x, y, s, color, a, 2.5)
    } else {
      c.save()
      c.translate(x, y)
      c.rotate(a + q * 1.9)
      c.beginPath()
      c.moveTo(-s, 0)
      c.lineTo(s * .2, -s * .48)
      c.lineTo(s * 1.6, -s * .4)
      c.lineTo(s * .17, s * .4)
      c.closePath()
      c.fillStyle = i % 4 ? color : ink
      c.fill()
      line(c, '#ffffff9a', .7)
      c.restore()
    }
  }
  c.restore()
}

export function vortex(c: Pen, t: number, r: number, color: string, spin = 1) {
  c.save()
  c.scale(spin, 1)
  for (let i = 0; i < 12; i++) {
    const a = tau * i / 12 + t * (i % 2 ? 2 : 3)
    const size = r * (.68 + .4 * noise(i + 7))
    c.save()
    c.rotate(a)
    c.beginPath()
    c.moveTo(size, 0)
    c.bezierCurveTo(size, size * .6, size * .23, size, -size * .5, size * .39)
    c.quadraticCurveTo(size * .7, size * .96, size, 0)
    c.fillStyle = i % 3 ? color : '#fff'
    c.fill()
    c.restore()
  }
  c.restore()
}

export function core(c: Pen, x: number, y: number, r: number, t: number, color: string, spin = 1) {
  if (r < .05) return
  c.save()
  c.translate(x, y)
  glow(c, 0, 0, r * 2.6, color)
  const g = c.createRadialGradient(-r * .18, -r * .22, 0, 0, 0, r)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(.23, '#ffffff')
  g.addColorStop(.56, color)
  g.addColorStop(.83, '#101449')
  g.addColorStop(.91, color)
  g.addColorStop(1, '#ffffff')
  disc(c, 0, 0, r, g)
  vortex(c, t * 2, r * 1.58, color, spin)
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + t * spin * 4.1
    arc(c, r * (1.16 + .25 * Math.sin(t * 5 + i)), '#ffffffdf', r * .023, a, .93)
  }
  star(c, 0, 0, r * .77, '#ffffff', -.18, 2.5)
  c.restore()
}
