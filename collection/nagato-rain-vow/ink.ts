export type Pen = CanvasRenderingContext2D
export const tau = Math.PI * 2
export const clamp = (n: number) => Math.max(0, Math.min(1, n))
export const out = (t: number) => 1 - (1 - clamp(t)) ** 3
export function seed(i: number) {
  const n = Math.sin((i + 3.4) * 571.73) * 10391
  return n - Math.floor(n)
}

export function disk(c: Pen, x: number, y: number, r: number, fill: string | CanvasGradient) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fillStyle = fill
  c.fill()
}

export function ring(c: Pen, x: number, y: number, r: number, color: string, width = 1, height = r, tilt = 0,
  start = 0, end = tau) {
  c.beginPath()
  c.ellipse(x, y, r, height, tilt, start, end)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function glow(c: Pen, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(.17, color + 'd0')
  g.addColorStop(.47, color + '54')
  g.addColorStop(1, color + '00')
  disk(c, x, y, r, g)
}

export function stroke(c: Pen, color: string | CanvasGradient, width: number, ...xy: number[]) {
  c.beginPath()
  for (let i = 0; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1])
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function facet(c: Pen, fill: string | CanvasGradient, ...xy: number[]) {
  c.beginPath()
  for (let i = 0; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1])
  c.closePath()
  c.fillStyle = fill
  c.fill()
}

export function glint(c: Pen, x: number, y: number, size: number, color = '#ffbb62') {
  glow(c, x, y, size * 1.45, color)
  facet(c, '#fffff6', x - size, y, x - 1, y - 1, x, y - size * 1.4, x + 1, y - 1,
    x + size, y, x + 1, y + 1, x, y + size * 1.4, x - 1, y + 1)
}

export function iris(c: Pen, r: number) {
  const shade = c.createLinearGradient(0, -r, 0, r)
  shade.addColorStop(0, '#473776')
  shade.addColorStop(.54, '#b698ef')
  shade.addColorStop(1, '#ede3ff')
  disk(c, 0, 0, r, shade)
  disk(c, 0, 0, r * .13, '#1b112f')
  for (let i = 1; i <= 6; ++i) ring(c, 0, 0, r * i / 6, '#2d1a46', Math.max(.6, r * .036))
}

export function stone(c: Pen, x: number, y: number, r: number, twist: number, lit = false) {
  c.save()
  c.translate(x, y)
  c.rotate(twist)
  c.scale(r, r)
  facet(c, lit ? '#6c658a' : '#352d50', -1, -.23, -.55, -.87, .37, -.65, .97, 0, .6, .78, -.39, .91)
  facet(c, lit ? '#b5afcc' : '#756787', -.99, -.23, -.55, -.87, .37, -.65, .18, .06, -.39, .91)
  facet(c, lit ? '#f8e9d7' : '#b3a3b8', -.55, -.87, .37, -.65, .97, 0, .18, .06)
  facet(c, '#fcf3ff', -.55, -.87, .37, -.65, .62, -.37, .21, -.54)
  c.restore()
}

export function paperBird(c: Pen, x: number, y: number, size: number, tilt: number, wing: number) {
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  c.scale(size / 40, size / 40)
  const h = 12 + wing * 17
  facet(c, '#9081ab', -6, 6, 19, -h, 13, 8, 6, 12)
  facet(c, '#f6f0ff', 1, 6, 19, -h, 7, 4)
  facet(c, '#796990', -39, -7, 9, 1, 26, -16, 37, -12, 27, -12, 15, 9, 0, 15)
  facet(c, '#fffefa', -39, -7, -7, 2, 3, 12)
  facet(c, '#e5e2fb', 0, 15, 9, 1, 26, -16, 15, 9)
  facet(c, '#fffeee', 9, 1, 26, -16, 37, -12, 26, -13, 23, -8)
  facet(c, '#b7b3db', 1, 14, -25, -h, 0, -3, 10, 1)
  facet(c, '#ffffff', 1, 14, -25, -h, -7, -7)
  stroke(c, '#6b648d', .7, -25, -h, 0, -3, 9, 1, 26, -16, 37, -12)
  c.restore()
}

export function flower(c: Pen, x: number, y: number, r: number, spin: number) {
  c.save()
  c.translate(x, y)
  c.rotate(spin)
  glow(c, 0, 0, 1.65 * r, '#ffbb76')
  for (let j = 0; j < 3; ++j) {
    for (let i = 0; i < 6; ++i) {
      c.rotate(tau / 6)
      facet(c, '#b196af', 0, 0, -.54 * r, -.62 * r, .03 * r, -r, .43 * r, -.6 * r)
      facet(c, '#fffffa', 0, 0, -.54 * r, -.62 * r, .03 * r, -r, .26 * r, -.62 * r)
      facet(c, '#e9dfed', 0, 0, -.54 * r, -.62 * r, .13 * r, -.43 * r)
      facet(c, '#fff0d2', -.54 * r, -.62 * r, .03 * r, -r, -.16 * r, -.64 * r)
    }
    c.rotate(.48)
    c.scale(.68, .68)
  }
  glint(c, 0, 0, r / 1.9)
  c.restore()
}
