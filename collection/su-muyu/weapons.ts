import { tau, type Pen } from './api'
import { arc, at, bamboo, dot, gold, ink, line, pearl, ribs, sector, silver, star, stroke, vermilion } from './ink'

const edge = new Path2D('M0 0 6 -3 41 -2.4 57 0 41 2.4 6 3Z')
const bevel = new Path2D('M2 0 6 -3 41 -2.4 57 0Z')
const guard = new Path2D('M-3 0 -6 -13 -2 -16 -2 -12 4 -6 4 6 -2 12 -2 16 -6 13Z')
const trim = new Path2D('M0 0 Q19 -10 37 -4 L56 0 40 -2 Q16 -4 0 3Z')

function lacquer(c: Pen, path: Path2D, color: string | CanvasGradient, border: string, width: number) {
  c.fillStyle = color
  c.fill(path)
  c.strokeStyle = border
  c.lineWidth = width
  c.stroke(path)
}

// Each rib ends at x = 57 in blade space. The thread ties to the eye at the local origin.
export function blade(c: Pen, x: number, y: number, length: number, angle: number, main = false) {
  at(c, x, y, length / 57, angle, () => {
    if (main) {
      line(c, -20, 0, 0, 0, ink, 5)
      for (let i = -19; i < -4; i += 3) line(c, i, -1.8, i + 2, 1.8, '#d9a258', .9)
      dot(c, -21, 0, 3.3, ink)
      dot(c, -21, 0, 2, gold)
      lacquer(c, guard, '#cb8a3b', '#543123', .87)
      line(c, -3, -11, -1, -7, pearl, 1.3)
      line(c, -3, 11, -1, 7, pearl, 1.3)
      line(c, -20, 0, -31, 8, vermilion, 1.4)
      for (let k = 0; k < 4; k++) line(c, -31, 8, -41 + k * 1.6, 7 + k, vermilion, 1.4)
      dot(c, -31, 8, 1.82, gold)
    }
    const g = c.createLinearGradient(0, 0, 55, 0)
    g.addColorStop(0, '#154659')
    g.addColorStop(.4, '#338692')
    g.addColorStop(.64, silver)
    g.addColorStop(.8, '#4c959d')
    g.addColorStop(1, pearl)
    lacquer(c, edge, g, ink, main ? .68 : 1.04)
    c.fillStyle = '#ebffff'
    c.fill(bevel)
    line(c, 7, 0, 54, 0, '#466877', .5)
    line(c, 8, -2.33, 41, -1.95, '#ffffff', .8)
    if (main) {
      line(c, 4, 0, 11, -1.9, '#d79d3d', .92)
      line(c, 4, 0, 11, 1.9, '#d79d3d', .92)
    }
    dot(c, 0, 0, 3.7, ink)
    dot(c, 0, 0, 2.94, gold)
    dot(c, 0, 0, 1.96, vermilion)
    dot(c, -.5, -.5, .81, pearl)
  })
}

export function thread(c: Pen, x: number, y: number, endX: number, endY: number, curve: number) {
  const cx = (x + endX) * .5 - (endY - y) * curve
  const cy = (y + endY) * .5 + (endX - x) * curve
  c.beginPath()
  c.moveTo(x, y)
  c.quadraticCurveTo(cx, cy, endX, endY)
  stroke(c, '#8c1d3999', 1.3)
  stroke(c, '#ff6860', .5)
}

function silkPanel(c: Pen, i: number, light: number) {
  const x = 100 * Math.cos(sector)
  const y = 100 * Math.sin(sector)
  const shade = c.createLinearGradient(0, 0, 100, y)
  shade.addColorStop(0, '#470d24')
  shade.addColorStop(.4, light > 0 ? '#cd242a' : '#8e1630')
  shade.addColorStop(.82, light > 0 ? '#fb5840' : '#bd2233')
  shade.addColorStop(.96, '#82152d')
  shade.addColorStop(1, '#5d1524')
  c.beginPath()
  c.moveTo(0, 0)
  c.lineTo(100, 0)
  c.quadraticCurveTo(91, 16, x, y)
  c.closePath()
  c.fillStyle = shade
  c.fill()
  stroke(c, '#521725', 1.3)
  line(c, 7, 0, 100, 0, '#e8a454', 1.12)
  line(c, 18, .95, 93, .95, '#ffd7a8', .51)
  dot(c, 100, 0, 1.66, '#422329')
  dot(c, 100, -.36, .88, gold)
  arc(c, 88, 0, sector, '#f6c67d', .85)
  arc(c, 86, 0, sector, '#ffc57e75', .64)
  c.save()
  c.rotate(sector / 2)
  c.translate(24, 0)
  c.scale(.92, .6)
  c.fillStyle = i % 2 ? '#ffe4958a' : '#4b152773'
  c.fill(trim)
  c.restore()
  line(c, 16, 0, 31 * Math.cos(sector), 31 * Math.sin(sector), '#ffd178', .72)
  line(c, 31, 0, 16 * Math.cos(sector), 16 * Math.sin(sector), '#ffd178', .72)
}

export function parasol(c: Pen, radius: number, rotation: number, tilt = 1, handle = false) {
  if (radius < .5) return
  at(c, 0, 0, radius / 100, 0, () => {
    if (handle) {
      line(c, 0, 0, 0, 122, ink, 5.4)
      line(c, -1, 0, -1, 122, '#f7bd53', 1)
      line(c, 0, 93, 0, 119, '#5c251c', 7.7)
      for (const y of [94, 98, 115, 120]) line(c, -3, y, 3, y, gold, 1.6)
      thread(c, 0, 96, 12, 124, -.16)
      dot(c, 12, 124, 3.2, vermilion)
      for (let j = 0; j < 4; j++) line(c, 12, 124, 11 + j * 2, 141 - j, vermilion, 1.65)
    }
    c.scale(1, tilt)
    c.rotate(rotation)
    for (let i = 0; i < ribs; i++) {
      silkPanel(c, i, Math.cos(rotation + i * sector + 2))
      c.rotate(sector)
    }
    for (const a of [.7, 3.65]) {
      at(c, 0, 0, 1, a, () => {
        c.beginPath()
        c.moveTo(46, 66)
        c.quadraticCurveTo(48, 15, 75, -20)
        stroke(c, '#371325', 1.5)
        for (let i = 0; i < 6; i++) {
          const y = 47 - 10 * i
          bamboo(c, 49 + i * i * .72, y, 18 + i, i % 2 ? -1.04 : -2.38)
        }
      })
    }
    dot(c, 0, 0, 14, '#461225')
    for (const r of [5, 10, 13]) arc(c, r, 0, tau, '#e1a354', 1.2)
    dot(c, 0, 0, 7.2, ink)
    star(c, -2, -3, 4.6)
    star(c, 87 * Math.cos(rotation), 87 * Math.sin(rotation), 4.8)
  })
}

export function folded(c: Pen, opening: number) {
  line(c, 0, -72, 0, 75, ink, 4)
  line(c, 0, 41, 0, 73, '#613526', 7)
  for (const y of [42, 47, 64, 71]) line(c, -3, y, 3, y, gold, 1.7)
  for (let i = -4; i < 4; i++) {
    const x = (3.4 + 16 * opening) * i
    c.beginPath()
    c.moveTo(0, -65)
    c.lineTo(x, 31 - Math.abs(i))
    c.lineTo(x + 3.7 + 16 * opening, 32 - Math.abs(i))
    c.closePath()
    c.fillStyle = i % 2 ? vermilion : '#fc4d36'
    c.fill()
    stroke(c, '#712234', .62)
  }
  line(c, -7, -18, 7, -20, gold, 2.6)
  thread(c, 0, 41, 13, 65, -.24)
  line(c, 13, 65, 19, 82, vermilion, 3)
  dot(c, 13, 65, 2.6, gold)
}
