import { cachedPack } from '../../util/featuredPacks'
import { ease, trace, unit, type Pen } from '../arcs/ink'
import { gleam, noise, polygon, pulse } from './ice'

const { abs, cos, sin, PI } = Math
const rim = [-3, -112, 48, -84, 50, 78, 9, 111, -44, 83, -48, -79]
const facets = ['#91cddf', '#428caf', '#409abc', '#9fe9f6', '#84c5d9', '#a7e0ed']
const border = polygon(rim)
const face = polygon([-2, -102, 41, -80, 42, 74, 7, 102, -38, 78, -41, -75])
const frost = new Path2D()
for (let i = 0; i < 42; i++) {
  const x = i % 2 ? 44 : -43
  const y = noise(i) * 151 - 75
  const d = (i % 2 ? -1 : 1) * (3 + noise(i + 61) * 18)
  frost.moveTo(x, y)
  frost.lineTo(x + d * 0.43, y - 6)
  frost.lineTo(x + d * 0.33, y - 9)
  frost.lineTo(x + d, y - abs(d))
}

let cover: HTMLImageElement | undefined
let clearIce: HTMLCanvasElement | undefined
let silverIce: HTMLCanvasElement | undefined

// The two slanted panes in cover 3 already contain the watercolor grain and the reflected mask.
// Straighten each once, in the same 600 × 200 coordinates as the cover's weather layer.
function texture(reflected: boolean) {
  const tile = document.createElement('canvas')
  tile.width = 256
  tile.height = 512
  const c = tile.getContext('2d')
  if (!c) return
  c.setTransform(2, 0, 0, 2, 128, 256)
  c.clip(border)
  const edge = c.createLinearGradient(-48, -85, 51, 94)
  edge.addColorStop(0, '#edffff')
  edge.addColorStop(0.17, '#a3dced')
  edge.addColorStop(0.37, '#ffffff')
  edge.addColorStop(0.59, '#489abb')
  edge.addColorStop(0.78, '#b8faff')
  edge.addColorStop(1, '#ffffff')
  c.fillStyle = edge
  c.fillRect(-52, -112, 104, 224)
  c.strokeStyle = '#327b9f'
  c.lineWidth = 2
  c.stroke(border)
  c.save()
  c.clip(face)
  const body = c.createLinearGradient(-27, -101, 26, 99)
  body.addColorStop(0, '#1f87a7')
  body.addColorStop(0.42, '#0f5a76')
  body.addColorStop(0.68, '#5cbcd3')
  body.addColorStop(1, '#e4ffff')
  c.fillStyle = body
  c.fillRect(-50, -110, 100, 220)
  if (cover?.naturalWidth) {
    c.save()
    const scale = cover.naturalWidth / 600
    c.globalAlpha = reflected ? 0.92 : 0.82
    c.transform(1, 0, reflected ? 0.18 : 0.21, 1, 0, 0)
    const [x, y, w, h] = reflected ? [488, 18, 52, 81] : [288, 9, 59, 67]
    c.drawImage(cover, x * scale, y * scale, w * scale, h * scale, -73, -110, 146, 220)
    c.restore()
  }
  const depth = c.createLinearGradient(-42, 0, 42, 0)
  depth.addColorStop(0, '#064968ce')
  depth.addColorStop(0.11, '#0d8f9c40')
  depth.addColorStop(0.34, '#a7ffff12')
  depth.addColorStop(0.86, '#147ca033')
  depth.addColorStop(1, '#113e639c')
  c.fillStyle = depth
  c.fillRect(-46, -110, 92, 220)
  c.fillStyle = '#c0f9ff55'
  c.fill(polygon([-41, -75, -33, 21, -18, -17, -40, 78]))
  c.fill(polygon([44, -86, 27, 48, 39, 33, 6, 110, 43, 80]))
  c.fillStyle = '#d4ffff69'
  c.fill(polygon([-40, 38, -34, 81, 12, 109, -9, 46, -6, 78]))
  c.strokeStyle = '#e7ffffa1'
  c.lineWidth = 0.81
  c.stroke(frost)
  for (let i = 0; i < 85; i++) {
    const x = (noise(i + 77) - 0.5) * 90
    const y = (noise(i + 12) - 0.5) * 192
    c.fillStyle = i % 3 ? '#edffffa8' : '#0a5b7942'
    c.fillRect(x, y, 0.38 + noise(i) * 1.35, 0.84 + noise(i + 19) * 1.31)
  }
  c.restore()
  c.strokeStyle = '#f3ffff'
  c.lineWidth = 1.55
  c.stroke(face)
  return tile
}

function prepareIce() {
  if (!cover) {
    cover = new Image()
    const url = cachedPack().media['themeCovers/art/haku-3.webp']
    if (typeof url === 'string') {
      cover.onload = () => {
        clearIce = texture(false)
        silverIce = texture(true)
      }
      cover.src = url
    }
  }
  if (!clearIce) clearIce = texture(false)
}

// Ripples shear the reflected base in narrow strips. Their amplitude grows away from the foot.
export function reflectionOnWater(c: Pen, x: number, y: number, width: number, t: number) {
  if (!clearIce) return
  const alpha = c.globalAlpha
  c.save()
  c.translate(x, y)
  c.scale(width / 256, -width / 580)
  for (let i = 0; i < 9; i++) {
    const depth = i * 21
    const dx = (3 + i * 2.6) * sin(i * 1.7 + 19 * t)
    c.globalAlpha = alpha * 0.43 * (1 - i / 9) ** 2
    c.drawImage(clearIce, 0, 408 - depth, 256, 17, dx - 128, -depth - 17, 256, 17)
  }
  c.restore()
}

// Use the same adjoining cells before and after the impact so the cracks become the shard edges.
function fractureCells() {
  const points: { x: number; y: number; mx: number; my: number }[] = []
  for (let i = 0; i < rim.length; i += 2) {
    const x = rim[i]
    const y = rim[i + 1]
    const dx = rim[(i + 2) % rim.length] - x
    const dy = rim[(i + 3) % rim.length] - y
    const divisions = abs(dy) > 100 ? 5 : 2
    for (let j = 0; j < divisions; j++) {
      const f = j ? (j + 0.61 * (noise(i + j) - 0.5)) / divisions : 0
      const u = x + f * dx
      const v = y + f * dy
      const k = 0.26 + 0.36 * noise(i * 7 + j)
      const bend = (noise(points.length + 21) - 0.5) * 0.17
      points.push({ x: u, y: v, mx: 7 + (u - 7) * k + v * bend, my: 3 + (v - 3) * k - u * bend })
    }
  }
  return points.flatMap((a, i) => {
    const b = points[(i + 1) % points.length]
    const joint = [(a.mx + b.mx) / 2 + 3 * cos(i), (a.my + b.my) / 2 + 3 * sin(i)]
    return [
      { path: polygon([7, 3, a.mx, a.my, ...joint, b.mx, b.my]), x: a.mx * 0.6, y: a.my * 0.6 },
      { path: polygon([a.mx, a.my, ...joint, b.mx, b.my, b.x, b.y, a.x, a.y]), x: a.x, y: a.y }
    ]
  })
}
const cells = fractureCells()

function fracture(c: Pen, crack: number, flight: number) {
  const alpha = c.globalAlpha
  if (flight === 0) {
    c.save()
    c.beginPath()
    c.arc(7, 3, 126 * crack, 0, PI * 2)
    c.clip()
    for (const cell of cells) {
      c.lineWidth = 1.7
      c.strokeStyle = '#165c7c99'
      c.stroke(cell.path)
      c.lineWidth = 0.73
      c.strokeStyle = '#dcffff'
      c.stroke(cell.path)
    }
    c.restore()
    gleam(c, 7, 3, 23 * pulse(crack))
    return
  }
  const tile = silverIce ?? clearIce
  if (!tile) return
  for (const [i, { x, y, path }] of cells.entries()) {
    const t = unit((flight - 0.055 * noise(i)) * (1.1 + 0.25 * noise(i + 43)))
    if (t === 1) continue
    const v = t * (1.35 - 0.35 * t)
    const dx = (x * 1.72 + 72 * cos(i * 16)) * v
    const dy = (y * 0.68 - 90 * noise(i) + 24 * sin(i)) * v + 196 * t * t
    c.save()
    c.globalAlpha = alpha * (1 - t ** 2)
    c.translate(x + dx, y + dy)
    c.rotate((noise(i + 82) - 0.5) * v * 6)
    c.scale(cos(t * (1 + noise(i) * 7)), 1 - t * 0.36)
    c.translate(-x, -y)
    c.fillStyle = '#318eaa'
    c.fill(path)
    c.clip(path)
    c.drawImage(tile, -64, -128, 128, 256)
    c.strokeStyle = '#efffff'
    c.lineWidth = 2.5
    c.stroke(path)
    c.restore()
  }
}

interface Mirror {
  x: number
  y: number
  height: number
  yaw: number
  tilt?: number
  rise?: number
  light: number
  reflection?: number
  crack?: number
  flight?: number
}

export function mirror(c: Pen, {
  x, y, height, yaw, tilt = 0, rise = 1, light, reflection = 0, crack = 0, flight = 0
}: Mirror) {
  if (rise <= 0 || height <= 0 || flight >= 1) return
  prepareIce()
  if (!clearIce) return
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  const k = height / 224
  const skew = sin(yaw)
  c.transform(k * cos(yaw), -0.14 * k * skew, 0, k, 0, 0)
  if (flight > 0) {
    fracture(c, 1, flight)
    c.restore()
    return
  }
  const front = 116 - 248 * ease(rise)
  if (rise < 1) {
    c.clip(polygon([-72, 120, -72, front - 13, -20, front + 2, 1, front - 16, 21, front + 3, 72, front - 12, 72, 120]))
  }
  const side = -14 * Math.tan(yaw)
  for (let i = 0; i < rim.length; i += 2) {
    const ax = rim[i]
    const ay = rim[i + 1]
    const bx = rim[(i + 2) % rim.length]
    const by = rim[(i + 3) % rim.length]
    if ((by - ay) * side + (bx - ax) * 6 < 0) continue
    const facet = c.createLinearGradient(ax, ay, bx, by)
    facet.addColorStop(0, facets[i / 2])
    facet.addColorStop(0.42, '#d2faff')
    facet.addColorStop(0.43, '#b7e5f3')
    facet.addColorStop(1, facets[(i / 2 + 1) % facets.length])
    c.fillStyle = facet
    c.fill(polygon([ax, ay, ax + side, ay - 6, bx + side, by - 6, bx, by]))
    c.beginPath()
    c.moveTo(ax, ay)
    c.lineTo(ax + side, ay - 6)
    c.lineTo(bx + side, by - 6)
    c.lineTo(bx, by)
    trace(c, '#4087a9', 1.1)
  }
  c.drawImage(clearIce, -64, -128, 128, 256)
  c.save()
  c.clip(face)
  if (silverIce && reflection > 0) {
    c.save()
    c.globalAlpha *= unit(reflection)
    c.drawImage(silverIce, skew * 6 - 64, -128, 128, 256)
    c.restore()
  }
  const shift = -130 + unit(light) * 260
  const shine = c.createLinearGradient(shift - 35, 0, shift + 35, 21)
  shine.addColorStop(0, '#d0ffff00')
  shine.addColorStop(0.32, '#a5faff19')
  shine.addColorStop(0.49, '#ffffff9e')
  shine.addColorStop(0.55, '#faffff1a')
  shine.addColorStop(0.67, '#d0ffff66')
  shine.addColorStop(1, '#d0ffff00')
  c.fillStyle = shine
  c.fillRect(-55, -115, 110, 230)
  c.restore()
  if (crack > 0) fracture(c, crack, 0)
  gleam(c, -43, 84 - unit(light) * 164, pulse(light) * 16)
  if (rise < 1) gleam(c, 4, front, 17 * pulse(rise))
  c.restore()
}
