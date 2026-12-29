import { dot, trace, turn, unit, wash, type Pen } from '../arcs/ink'

const { cos, sin } = Math

export const ember = '#ff574f'
export const rain = '#93dfff'
const soot = '#0d0b1b'

// Only fixed outlines are cached. Pose, lighting and scale belong to each bird.
const outlines = new Map<string, Path2D>()
function outline(data: string) {
  let path = outlines.get(data)
  if (!path) {
    path = new Path2D(data)
    outlines.set(data, path)
  }
  return path
}

function fill(c: Pen, color: string, data: string) {
  c.fillStyle = color
  c.fill(outline(data))
}

function stroke(c: Pen, color: string, width: number, data: string) {
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke(outline(data))
}

export function fade(t: number, start: number, end: number) {
  const p = unit((t - start) / (end - start))
  return p * p * (3 - 2 * p)
}

export function feather(c: Pen, x: number, y: number, length: number, angle: number, light = ember) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(length / 48, length / 48)
  const vane = 'M-17 0Q-16 -6 -8 -8L-12 -4L-5 -9Q3 -12 15 -7L12 -6L17 -6L25 -2Q15 -2 8 3L2 4L6 2L-1 5L-7 5L-4 3Q-12 6 -17 0Z'
  fill(c, '#1a162b', vane)
  stroke(c, light + 'aa', 1, vane)
  stroke(c, light, 1.3, 'M-24 4Q0 -9 23 -2M-9 -2L-3 -7M0 -4L6 0')
  stroke(c, '#fff1de', 0.8, 'M-24 4Q-18 0 -10 -1')
  c.restore()
}

const flightFeathers = 'M-7 -1Q6 -10 22 -10Q42 -15 59 -33Q55 -23 42 -14Q52 -18 60 -25Q56 -15 41 -7Q52 -10 58 -14Q52 -5 36 0Q44 0 52 -4Q47 3 30 6L43 5Q36 11 24 12L34 12Q25 18 15 16L21 18Q16 21 6 19L0 18L-9 8Z'
const coverts = 'M-6 0Q7 -9 25 -11L16 -6L29 -9L18 -2L27 -4L15 2L23 2L10 6L15 7L2 10Z'

// The wrist lags behind the shoulder through each downstroke.
function wing(c: Pen, phase: number, light: string, side: number, bank: number) {
  const lift = sin(phase)
  const tip = sin(phase - 0.76)
  c.save()
  c.scale(side * (1 + side * bank * 0.25), 1)
  c.rotate(0.02 - 0.54 * lift + side * bank * 0.2)
  c.translate(36, -14)
  c.save()
  c.rotate(0.14 - 0.52 * tip)
  c.scale(0.88 + 0.12 * cos(phase), 0.85 + 0.13 * tip)
  fill(c, soot, flightFeathers)
  stroke(c, light + 'c9', 1.15, flightFeathers)
  fill(c, '#2e2943', coverts)
  stroke(c, light + 'bc', 1.2, 'M-2 -4Q31 -9 57 -31M7 2L41 -13M10 6L41 -6')
  stroke(c, '#5a5379', 0.85, 'M5 9L35 1M4 13L27 8M3 16L18 15')
  c.restore()
  c.translate(-36, 14)
  fill(c, soot, 'M0 2Q8 -9 19 -12Q30 -19 38 -17L44 -3Q40 6 33 6L35 8Q31 10 26 9L29 11L20 12L21 14Q17 16 12 13L12 16L2 11Z')
  fill(c, '#322940', 'M0 2Q22 -18 40 -16L29 -10L35 -10L22 -4L25 -4L13 1L16 2L6 6Z')
  stroke(c, light, 1.35, 'M1 1Q22 -16 36 -17')
  stroke(c, light + '75', 0.9, 'M15 4L26 -2M21 5L32 -2M28 4L36 -2')
  c.restore()
}

export function raven(c: Pen, x: number, y: number, span: number, phase: number, bank: number, light = ember) {
  c.save()
  c.translate(x, y)
  c.rotate(bank)
  c.scale(span / 182, span / 182)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.translate(0, 3 * sin(phase - 0.35))
  const tail = 'M-5 12L-17 33L-12 33L-13 36L-6 36L-5 39L4 39L6 36L13 36L12 33L17 33L5 12Z'
  fill(c, soot, tail)
  stroke(c, light + '90', 1, tail)
  stroke(c, '#514767', 1, 'M-3 18L-9 33M2 17L5 35M0 18V36')
  wing(c, phase, light, -1, bank)
  wing(c, phase, light, 1, bank)
  const body = 'M-20 -8Q-17 -13 -11 -14C-7 -21 3 -19 6 -13L9 -2Q15 10 6 21L6 25L0 22L-3 25L-7 20Q-14 11 -8 -4L-9 -9Z'
  fill(c, '#090917', body)
  stroke(c, light, 1.3, 'M-20 -8Q-17 -13 -11 -14C-7 -21 3 -19 6 -13L9 -2')
  fill(c, '#39354b', 'M-20 -8L-12 -12L-8 -11ZM-5 -17Q3 -19 5 -12L0 -14ZM6 -9L8 1L4 -3L7 4L2 0Z')
  stroke(c, '#635572', 1, 'M-7 -4L-4 0L-2 -3M1 15L5 10M-5 3L-2 7')
  wash(c, -6, -12, 7, '#ff284db0')
  dot(c, -6, -12, 1.9, '#ff3541')
  dot(c, -6.4, -12.4, 0.85, '#fff4dd')
  c.restore()
}

let lunarSurface: OffscreenCanvas | undefined

// Build the mottled surface once so the same marks stay on the moon as it rises.
function moonTexture() {
  const texture = new OffscreenCanvas(448, 448)
  const g = texture.getContext('2d')
  if (!g) return
  const r = texture.width / 2
  g.translate(r, r)
  g.beginPath()
  g.arc(0, 0, r, 0, turn)
  g.clip()
  const color = g.createRadialGradient(-74, -110, 5, -52, -74, 325)
  color.addColorStop(0, '#ffb17a')
  color.addColorStop(0.43, '#ff674f')
  color.addColorStop(0.76, '#e72d46')
  color.addColorStop(1, '#7b123c')
  g.fillStyle = color
  g.fillRect(-r, -r, 2 * r, 2 * r)
  let seed = 19
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (let i = 0; i < 2900; i++) {
    const x = random() * 448 - r
    const y = random() * 448 - r
    const size = 0.7 + 26 * random() ** 5
    const shade = sin(x / 32 + cos(y / 23)) + cos(y / 30 + sin(x / 21)) + sin((x + y) / 13)
    g.fillStyle = shade > 0.35 ? '#700f3519' : '#fff2bd12'
    g.beginPath()
    g.ellipse(x, y, size, size * (0.28 + random() * 0.7), -0.48, 0, turn)
    g.fill()
  }
  return texture
}

export function bloodMoon(c: Pen, x: number, y: number, r: number) {
  if (r < 0.5) return
  lunarSurface ??= moonTexture()
  wash(c, x, y, r * 1.92, '#fa133aa6')
  if (lunarSurface) c.drawImage(lunarSurface, x - r, y - r, r * 2, r * 2)
  else dot(c, x, y, r, ember)
  c.beginPath()
  c.arc(x, y, r, -3.6, 0.26)
  trace(c, '#ffcc99', r * 0.019)
  c.beginPath()
  c.arc(x, y, r * 1.045, 0.5, 2.9)
  trace(c, ember, r * 0.013)
}

export function ripple(c: Pen, x: number, y: number, r: number, angle: number) {
  if (r < 1) return
  c.save()
  c.translate(x, y)
  c.scale(1, 0.23)
  for (let i = 0; i < 3; i++) {
    const a = angle + i * turn / 3
    c.beginPath()
    c.arc(0, 0, r, a, a + 1.88)
    trace(c, '#437fff65', 7)
    trace(c, '#bdedff', 2)
    c.beginPath()
    c.arc(0, 0, r * 0.91, a + 0.6, a + 1.97)
    trace(c, '#9dd5ffc7', 1.5)
  }
  c.restore()
}
