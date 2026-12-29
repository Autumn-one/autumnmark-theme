export type Pen = CanvasRenderingContext2D
export const tau = Math.PI * 2
export const clamp = (t: number) => Math.min(1, Math.max(0, t))
export const ramp = (t: number, start: number, end: number) => clamp((t - start) / (end - start))
export const ease = (t: number) => 1 - (1 - clamp(t)) ** 3
export const smooth = (t: number) => t * t * (3 - 2 * t)
export const noise = (i: number) => {
  const n = Math.sin(i * 77.384 + 6.87) * 9372.23
  return n - Math.floor(n)
}

export function polygon(c: Pen, fill: string, points: number[], edge?: string, line = 1) {
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.closePath()
  c.fillStyle = fill
  c.fill()
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = line
    c.stroke()
  }
}

export function glow(c: Pen, x: number, y: number, r: number, color: string, core = '#fffffff5') {
  if (r <= 0) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, core)
  g.addColorStop(0.32, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

export function star(c: Pen, x: number, y: number, r: number, color = '#fffbe3') {
  if (r < 0.4) return
  c.fillStyle = color
  c.beginPath()
  c.moveTo(x, y - r * 1.4)
  c.quadraticCurveTo(x + 0.09 * r, y - 0.09 * r, x + r, y)
  c.quadraticCurveTo(x + 0.09 * r, y + 0.09 * r, x, y + r * 1.4)
  c.quadraticCurveTo(x - 0.09 * r, y + 0.09 * r, x - r, y)
  c.quadraticCurveTo(x - 0.09 * r, y - 0.09 * r, x, y - r * 1.4)
  c.fill()
}

export function ring(
  c: Pen,
  x: number,
  y: number,
  r: number,
  squash: number,
  color: string,
  line = 1,
  angle = 0,
  span = tau
) {
  if (r <= 0) return
  c.beginPath()
  c.ellipse(x, y, r, r * squash, 0, angle, angle + span)
  c.strokeStyle = color
  c.lineWidth = line
  c.stroke()
}

// Local paper coordinates keep the crease on the same edge while a sheet turns over.
export function sheet(
  c: Pen,
  x: number,
  y: number,
  size: number,
  angle: number,
  turn: number,
  seal = false,
  red = false
) {
  if (size < 0.7) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size / 22, size / 22)
  const face = Math.sin(turn)
  const w = (seal ? 5 : 7) * (0.15 + 0.85 * Math.abs(face))
  const bend = Math.cos(turn) * 4
  const front = red ? '#d9484f' : seal ? '#fff6db' : '#fffefe'
  const back = red ? '#9a3446' : seal ? '#ffbd88' : '#afc3ef'
  polygon(
    c,
    face > 0 ? front : back,
    [-w, -11, w, -11 + bend, w + bend, 11, -w + bend, 11 - bend],
    seal ? '#a43646' : '#52649ad9',
    Math.min(2, 14 / size)
  )
  polygon(c, face > 0 ? back : front, [-w, -11, w + bend, 11, -w + bend, 11 - bend])
  if (seal && w > 1.7) {
    c.transform(w / 5, 0, bend / 22, 1, bend / 2, 0)
    c.fillStyle = '#fff2d5'
    c.fillRect(-4.3, -9.5, 8.6, 19)
    c.strokeStyle = '#c02d34'
    c.lineWidth = 0.65
    c.strokeRect(-3.5, -8.7, 7, 17.4)
    c.fillStyle = '#4d2432'
    c.fillRect(-0.5, -8, 1, 16)
    c.fillRect(-2.5, -6, 5, 1.2)
    c.fillRect(-2.5, 5, 5, 1.2)
    c.fillStyle = '#fff4cc'
    c.fillRect(-3, -4, 6, 8)
    if (size > 21) {
      c.fillStyle = '#422138'
      c.font = 'bold 7px serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText('爆', 0, 0.3)
    } else {
      c.fillStyle = '#bd3541'
      c.fillRect(-2, -2, 4, 4)
    }
  }
  c.restore()
}

export function butterfly(c: Pen, x: number, y: number, size: number, angle: number, phase: number, pink = false) {
  if (size < 0.8) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  const flap = 0.2 + 0.8 * Math.abs(Math.cos(phase))
  c.scale(size / 50, size / 50)
  const edge = pink ? '#a3526b' : '#485a9f'
  const shade = pink ? '#f0929b' : '#8b94db'
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side * flap, 1)
    const tip = -29 - 12 * Math.sin(phase)
    polygon(c, pink ? '#ffe8df' : '#e0eeff', [0, 4, 24, 4, 35, 29, 10, 22], edge, 1.4)
    polygon(c, shade, [0, 4, 24, 4, 35, 29])
    polygon(c, '#fff', [0, 8, 15, -18, 49, tip, 30, 4], edge, 1.5)
    polygon(c, shade, [0, 8, 49, tip, 30, 4])
    polygon(c, pink ? '#ffcad1' : '#bde8ff', [0, 8, 49, tip, 27, -3])
    c.restore()
  }
  polygon(c, '#ffd18d', [-3, 2, 0, -12, 3, 2, 0, 20], edge, 1.1)
  c.restore()
}

export function rose(c: Pen, x: number, y: number, size: number, open: number, angle: number, pink = false) {
  if (size < 0.5) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size / 45, size / 45)
  for (let row = 0; row < 3; row++) {
    const turn = ease(ramp(open, 0.22 - row * 0.11, 1 - row * 0.2))
    const h = 14 + 28 * turn
    c.save()
    c.rotate(0.74 * row - turn * 0.5)
    for (let i = 0; i < 5; i++) {
      c.rotate(tau / 5)
      const shade = pink ? '#cb647a' : '#676eb3'
      const mid = pink ? '#ffa9a7' : '#a2b6ed'
      polygon(
        c,
        (row + i) % 2 ? '#fff' : pink ? '#ffeddd' : '#e8edff',
        [0, 0, -28, -21, 1, -h, 27, -h + 5, 11, -11],
        shade,
        1.2
      )
      polygon(c, shade, [0, 0, -28, -21, 11, -11])
      polygon(c, mid, [11, -11, 27, -h + 5, 24, -14, 0, 0])
      polygon(c, '#fff9f3', [-28, -21, 1, -h, -12, -23])
    }
    c.restore()
    c.scale(0.61, 0.61)
  }
  c.restore()
}

export function shuriken(c: Pen, x: number, y: number, r: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r / 40, r / 40)
  for (let i = 0; i < 4; i++) {
    c.rotate(tau / 4)
    polygon(c, '#ffffff', [0, 0, -15, -16, 0, -41, 15, -16], '#3d4e87')
    polygon(c, '#7488ca', [0, 0, 0, -41, 15, -16])
    polygon(c, '#b1e1fa', [0, 0, 0, -41, 5, -16])
    polygon(c, '#5366a6', [0, 0, -15, -16, 0, -12])
  }
  ring(c, 0, 0, 4, 1, '#e79a51', 2)
  c.restore()
}
