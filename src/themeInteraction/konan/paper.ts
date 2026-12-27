export type Pen = CanvasRenderingContext2D
export const tau = 2 * Math.PI
export const ice = '#a7ecff'
export const white = '#f9fcff'
export const violet = '#beb3ff'
export const gold = '#ffcf83'
export const scarlet = '#ff6348'
export const clamp = (value: number) => Math.max(0, Math.min(1, value))
export const ease = (t: number) => 1 - (1 - clamp(t)) ** 3
export const pulse = (t: number) => Math.sin(Math.PI * clamp(t))
export const fade = (t: number, start = 0.77) => 1 - clamp((t - start) / (1 - start))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export function seed(i: number) {
  const n = Math.sin(i * 78.233 + 3.41) * 43758.5453
  return n - Math.floor(n)
}

export function face(c: Pen, color: string, ...xy: number[]) {
  c.fillStyle = color
  c.beginPath()
  c.moveTo(xy[0], xy[1])
  for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1])
  c.closePath()
  c.fill()
}

export function line(c: Pen, color: string, thickness: number, ...xy: number[]) {
  c.beginPath()
  c.moveTo(xy[0], xy[1])
  for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1])
  c.strokeStyle = color
  c.lineWidth = thickness
  c.stroke()
}

export function arc(c: Pen, r: number, color: string, thickness: number, start = 0, span = tau, ratio = 1) {
  c.beginPath()
  c.ellipse(0, 0, r, r * ratio, 0, start, start + span)
  c.lineWidth = thickness
  c.strokeStyle = color
  c.stroke()
}

export function glow(c: Pen, x: number, y: number, r: number, color: string, alpha = 1) {
  if (r <= 0 || alpha <= 0) return
  const gradient = c.createRadialGradient(x, y, 0, x, y, r)
  gradient.addColorStop(0, color)
  gradient.addColorStop(0.32, color + '80')
  gradient.addColorStop(1, color + '00')
  c.save()
  c.globalAlpha *= alpha
  c.fillStyle = gradient
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
  c.restore()
}

export function glint(c: Pen, x: number, y: number, size: number, color: string) {
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  face(c, color, -1, 0, -0.09, -0.09, 0, -1.4, 0.09, -0.09, 1, 0, 0.09, 0.09, 0, 1.4, -0.09, 0.09)
  c.restore()
}

// Only the width foreshortens as a loose sheet turns about its long crease.
export function sheet(c: Pen, x: number, y: number, r: number, angle: number, fold: number, tint = '#a3b9ef') {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r, r * (0.06 + 0.59 * Math.abs(Math.cos(fold))))
  const bend = Math.sin(fold) * 0.46
  face(c, Math.cos(fold) > 0 ? white : '#d9e2ff', -1, -1, 1, -1 + bend, 0.84, 1 + bend, -1, 1)
  face(c, tint, -1, 1, 0.84, 1 + bend, 1, -1 + bend, 0.76, -0.18 + bend)
  c.restore()
}

export function butterfly(c: Pen, x: number, y: number, r: number, angle: number, phase: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r, r)
  const span = 0.62 + 0.38 * Math.cos(phase)
  const lift = -0.32 * Math.sin(phase)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side * span, 1)
    face(c, '#96aae3', 0, 0.29, 0.66, 0.7 + lift, 0.56, -0.11, 0, 0)
    face(c, ice, 0, 0.25, 0.66, 0.7 + lift, 0.32, 0.05)
    face(c, white, 0, 0.18, 0.41, -0.48, 1.12, -0.93 + lift, 0.66, -0.02 + lift)
    face(c, '#bbcdf9', 0, 0.18, 1.12, -0.93 + lift, 0.66, -0.02 + lift)
    line(c, '#dffaff', 0.035, 0, -0.14, 0.19, -0.57)
    c.restore()
  }
  face(c, '#7389c0', 0, -0.27, 0.068, 0.1, 0, 0.47, -0.068, 0.1)
  c.restore()
}

export function rose(c: Pen, r: number, open: number, red = false) {
  const light = red ? '#ffbe98' : white
  const mid = red ? '#ef5149' : '#cad7ff'
  const shade = red ? '#94203e' : '#8796cf'
  c.save()
  c.scale(r, r)
  for (let layer = 0; layer < 5; layer++) {
    const spread = 0.32 + 0.68 * ease(open * 1.55 + layer * 0.1 - 0.39)
    c.rotate(0.56 + (1 - spread) * 0.41)
    for (let side = 0; side < 4; side++) {
      c.rotate(tau / 4)
      c.save()
      c.scale(1, spread)
      face(c, shade, -0.75, -0.42, -0.25, -1.04, 0.77, -0.62, 0.37, 0.04, -0.17, 0.31)
      face(c, mid, -0.72, -0.44, -0.25, -1.0, 0.68, -0.62, -0.02, -0.25)
      face(c, light, -0.25, -1, 0.74, -0.62, 0.26, -0.54, -0.62, -0.54)
      face(c, shade, -0.24, -0.93, -0.22, -0.54, -0.61, -0.54)
      c.restore()
    }
    c.scale(0.66, 0.66)
  }
  c.restore()
}

export function tag(c: Pen, x: number, y: number, size: number, angle: number, burning: boolean) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size / 20, size / 20)
  if (burning) {
    glow(c, 0, -16, 32, scarlet, 0.79)
    face(c, '#ff6829', -10, -16, -7, -32, -3, -27, 4, -44, 4, -28, 10, -32, 8, -15)
    face(c, '#fff4a7', -7, -16, -1, -31, 5, -13)
  }
  c.fillStyle = '#842433'
  c.fillRect(-10, -18, 20, 36)
  c.fillStyle = burning ? '#ffcf89' : '#ffedc8'
  c.fillRect(-8.6, -16.6, 17.2, 33.2)
  const ink = '#30172c'
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, sign)
    line(c, ink, 1.1, -7, -14, -4, -14, -4, -10, 1, -10, 1, -14, 4, -14, 4, -9, 7, -9)
    line(c, ink, 1, -6, -8, -6, -6, 6, -6)
    c.restore()
  }
  if (size > 11) {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 13px KaiTi, serif'
    c.fillStyle = ink
    c.fillText('爆', 0, 0.7)
  }
  c.restore()
}

export function ripple(c: Pen, x: number, y: number, radius: number, t: number) {
  c.save()
  c.translate(x, y)
  for (let i = 0; i < 3; i++) {
    const p = clamp(t * 1.4 - i * 0.2)
    c.save()
    c.globalAlpha *= pulse(p)
    arc(c, radius * ease(p), '#94ddff94', 1.2, 0, tau, 0.24)
    arc(c, radius * ease(p), white, 1, i + p, 0.81, 0.24)
    c.restore()
  }
  c.restore()
}
