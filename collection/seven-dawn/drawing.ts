export type Pen = CanvasRenderingContext2D
export const tau = 2 * Math.PI
export const clamp = (n: number) => Math.min(1, Math.max(n, 0))
export const rise = (n: number) => 1 - (1 - clamp(n)) ** 3
export const noise = (k: number) => Math.sin(k * 753.13 + 4.27) * .5 + .5
export const gold = '#f6ad33'
export const ivory = '#fff3bd'
export const ocean = '#008d99'
export const fire = '#ea4522'

export function line(c: Pen, path: Path2D, color: string, w: number) {
  c.strokeStyle = color
  c.lineWidth = w
  c.stroke(path)
}

export function glow(c: Pen, x: number, y: number, r: number, color: string) {
  const light = c.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, '#fffdeb')
  light.addColorStop(.12, color + 'db')
  light.addColorStop(.43, color + '60')
  light.addColorStop(1, color + '00')
  c.fillStyle = light
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

const spark = new Path2D('M0-1Q.036-.08.58 0Q.04.06 0 1Q-.046.05-.58 0Q-.05-.05 0-1')

export function star(c: Pen, x: number, y: number, size: number, tint: string) {
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  c.fillStyle = tint
  c.fill(spark)
  c.restore()
}

export function arc(c: Pen, radius: number, tint: string, width: number, start = 0, span = tau) {
  c.beginPath()
  c.arc(0, 0, radius, start, start + span)
  c.lineWidth = width
  c.strokeStyle = tint
  c.stroke()
}

const quill = new Path2D('M0 0Q12-9 38-12L32-8L51-12Q68-13 100 0Q77 1 58 6L48 5L51 8Q25 14 0 0')
const barbs = new Path2D('M0 0Q53-5 97 0M21-2L34-10M34-2L49-10M45-2L60-9M57-2L68-7M21-2L38 8M41-2L55 5M56-2L68 3')

export function feather(c: Pen, x: number, y: number, angle: number, length: number, blue = false, width = 1) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(length / 100, width * length / 100)
  const silk = c.createLinearGradient(0, 8, 76, -8)
  silk.addColorStop(0, blue ? '#003c52' : '#a22914')
  silk.addColorStop(.45, blue ? '#017c84' : '#f49519')
  silk.addColorStop(.81, blue ? '#4cd9d3' : '#fff598')
  silk.addColorStop(1, blue ? '#d2fff6' : '#fff8c9')
  c.fillStyle = silk
  c.fill(quill)
  line(c, quill, blue ? '#bf8433' : '#bb561c', .85)
  line(c, barbs, blue ? '#ffd979' : ivory, .86)
  c.restore()
}

const leaf = new Path2D('M0 0Q7-10 27-4Q12 5 0 0')
export function willowLeaf(c: Pen, x: number, y: number, angle: number, size: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  c.fillStyle = '#129370'
  c.fill(leaf)
  line(c, leaf, '#94bf45', .63)
  c.strokeStyle = '#f9ec8c'
  c.lineWidth = .68
  c.beginPath()
  c.moveTo(0, 0)
  c.quadraticCurveTo(9, -3, 24, -4)
  c.stroke()
  c.restore()
}

const marks = [
  new Path2D('M0-9L5-3L0 2L-5-3ZM0 2V9M-4 5H4'),
  new Path2D('M-5-5L0-9L5-5L0-1L-5-5M-5 0L0 5L5 0M0-1V9'),
  new Path2D('M0-9V8M-5-5L0-1L5-5M-5 9V3H5V9'),
  new Path2D('M0-9L5-1L0 1L-5-1ZM-5 4H5M0 1V9')
]

// Each ring moves independently so the scales and bone inscriptions never share a single rigid rotation.
export function dial(c: Pen, t: number, r: number, count: number, blue = false) {
  const metal = blue ? ocean : '#dc701c'
  c.save()
  c.rotate(t)
  c.scale(r / 100, r / 100)
  arc(c, 90, blue ? '#055e69cb' : '#9b4419c4', 19)
  arc(c, 100, metal, 2.6)
  arc(c, 99, ivory, 1.4)
  arc(c, 80, gold, 2.2)
  arc(c, 77, metal, .9)
  c.setLineDash([.85, 3.67])
  arc(c, 107, metal, 5)
  c.setLineDash([])
  for (let i = 0; i < count; i++) {
    c.rotate(tau / count)
    c.save()
    c.translate(0, -89.5)
    line(c, marks[i % 4], ivory, 1.56)
    c.restore()
    if (i % 2 === 0) {
      star(c, 0, -106, 7, ivory)
      arc(c, 72, gold, 1.2, -1.5, 1.65 * tau / count)
    }
  }
  c.rotate(-2.4 * t)
  for (let i = 0; i < 7; i++) {
    c.rotate(tau / 7)
    c.beginPath()
    c.moveTo(0, -67)
    c.quadraticCurveTo(28, -34, 0, -12)
    c.quadraticCurveTo(-28, -34, 0, -67)
    c.fillStyle = blue ? '#009ea135' : '#ff990033'
    c.fill()
    c.lineWidth = 1.3
    c.strokeStyle = metal
    c.stroke()
    glow(c, 0, -68, 9, gold)
  }
  arc(c, 31, metal, 1.5)
  arc(c, 27, gold, 2)
  c.restore()
}

export function spray(c: Pen, t: number, count: number, color: string, scale = 100) {
  c.save()
  c.globalAlpha *= 1 - clamp(t) ** 2
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + .24 * t
    const r = (rise(t * 1.25) + .22 * t) * scale * (.26 + .9 * noise(i + 42))
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r + 18 * t * t
    if (i % 6 === 0) {
      glow(c, x, y, 7, color)
      star(c, x, y, 6, ivory)
    } else {
      c.save()
      c.translate(x, y)
      c.rotate(a + t)
      c.fillStyle = i % 3 === 0 ? '#ffdb72' : color
      c.fillRect(0, 0, 2 + noise(i) * 10 * (1 - t), 1.5)
      c.restore()
    }
  }
  c.restore()
}

export function vortex(c: Pen, t: number, r: number, color: string, spin: number) {
  c.save()
  c.rotate(spin * t * 4.5)
  c.scale(r / 100, r / 100 * spin)
  for (let i = 0; i < 12; i++) {
    c.rotate(tau / 12)
    c.beginPath()
    c.moveTo(0, -100)
    c.bezierCurveTo(-42, -92, -108, -64, -43, 5)
    c.bezierCurveTo(-86, -56, -42, -90, 0, -100)
    c.fillStyle = i % 3 === 0 ? ivory : color
    c.fill()
    arc(c, 105 + i % 3 * 3, i % 2 ? gold : color, 1.1, .2, .6)
  }
  c.restore()
}
