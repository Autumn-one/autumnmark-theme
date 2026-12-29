import { noise, tau, type Pen } from './api'

export const rose = '#cc336d'
export const plum = '#703a86'
export const blue = '#246cbb'
export const jade = '#147961'
export const gold = '#df9735'
export const light = '#ffffef'
export const mint = '#6cfae6'

type Paint = string | CanvasGradient
const paths = new Map<string, Path2D>()

export function at(c: Pen, x: number, y: number, size: number, angle: number, draw: () => void) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  draw()
  c.restore()
}

export function ink(c: Pen, d: string, fill: Paint, line?: string, width = 1) {
  let path = paths.get(d)
  if (!path) {
    path = new Path2D(d)
    paths.set(d, path)
  }
  c.fillStyle = fill
  c.fill(path)
  if (line) {
    c.lineWidth = width
    c.strokeStyle = line
    c.stroke(path)
  }
}

export function stroke(c: Pen, color: Paint, width: number) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

export function arc(c: Pen, radius: number, color: Paint, width: number, a = 0, span = tau) {
  c.beginPath()
  c.arc(0, 0, radius, a, a + span)
  stroke(c, color, width)
}

export function dot(c: Pen, x: number, y: number, r: number, color: Paint) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fillStyle = color
  c.fill()
}

export function glow(c: Pen, x: number, y: number, r: number, color: string) {
  if (r <= 0) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, '#fffffff2')
  g.addColorStop(.23, color + 'a8')
  g.addColorStop(.63, color + '46')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

export function shine(c: Pen, x: number, y: number, r: number, color = light) {
  at(c, x, y, r, 0, () => {
    ink(c, 'M0 -1 Q.05 -.07 .7 0 Q.05 .07 0 1 Q-.05 .07 -.7 0 Q-.05 -.07 0 -1', color)
  })
}

export function shard(c: Pen, x: number, y: number, length: number, angle: number, cold = false) {
  at(c, x, y, length / 16, angle, () => {
    ink(c, 'M2 -9 4 2 -2 8 -4 0Z', cold ? '#8de8ff' : '#ff97ca', cold ? '#287aaf' : '#a82661', .7)
    ink(c, 'M2 -9 0 2 -4 0Z', '#fff9ff')
    ink(c, 'M0 2 4 2 -2 8Z', cold ? '#4577e2' : '#ce448b')
    ink(c, 'M2 -9 1 1 4 2Z', '#fffb')
  })
}

export function petal(c: Pen, x: number, y: number, size: number, a: number) {
  at(c, x, y, size / 11, a, () => {
    c.scale(.64 + .36 * Math.cos(a * 2), 1)
    ink(c, 'M0 6 Q-8 0 -3 -6 L0 -3 2 -6 Q8 -1 0 6Z', '#ffb7c7', '#d94c72', .56)
    ink(c, 'M0 5 Q-5 0 -3 -4 L0 -2Z', '#fff5e6')
  })
}

export function jewel(c: Pen, x: number, y: number, radius: number, t: number, tainted = false) {
  at(c, x, y, radius / 32, 0, () => {
    const g = c.createRadialGradient(-11, -15, 1, 0, 0, 32)
    g.addColorStop(0, light)
    g.addColorStop(.3, tainted ? '#bc9cdf' : '#ffdafa')
    g.addColorStop(.66, tainted ? '#724599' : '#eb78bc')
    g.addColorStop(.9, tainted ? '#241536' : '#a52366')
    g.addColorStop(1, '#ffcee5')
    dot(c, 0, 0, 32, g)
    arc(c, 32, plum, .85)
    arc(c, 30, '#fffc', 1.7, -2.9, 2.27)
    arc(c, 27, '#ffb5f9', 2.5, .37, 1.3)
    at(c, 0, 0, .96, t * 2.2, () => {
      for (let i = 0; i < 4; i++) {
        c.rotate(tau / 4)
        ink(c, 'M0 0 C-26 -3 -10 -27 9 -24 C-4 -19 16 -10 0 0Z', i % 2 ? '#fff5ffc2' : '#8b346e80')
      }
    })
    at(c, -15, -18, 1, -.7, () => {
      c.scale(1, .42)
      dot(c, 0, 0, 9, '#fffffff5')
    })
    dot(c, -22, -8, 2.2, light)
    shine(c, 17, 16, 9 + 4 * Math.sin(t * 11))
    glow(c, 2, -1, 12, '#ffc3ea')
  })
}

// The arrow tip is the origin so the impact lands exactly on the pointer.
export function arrow(c: Pen, x: number, y: number, scale: number, angle: number) {
  at(c, x, y, scale, angle, () => {
    ink(c, 'M-14 -1.4H-106V1.4H-14Z', '#ffd07c', '#693850', .85)
    ink(c, 'M-103 -9H-76L-64 -1H-94ZM-103 9H-76L-64 1H-94Z', '#fffcec', '#674257', .9)
    ink(c, 'M-96 -8H-91L-80 -1H-85ZM-96 8H-91L-80 1H-85ZM-62 -2H-57V2H-62Z', rose)
    ink(c, 'M0 0 -20 -6 -16 0 -20 6Z', '#655382', '#412849', .8)
    ink(c, 'M-1 0 -18 -5 -15 0Z', '#e0ffff')
    ink(c, 'M-24 -2H-17V2H-24Z', gold)
    glow(c, -1, 0, 9, '#ff91d2')
    shine(c, 0, 0, 6)
  })
}

export function gate(c: Pen, scale: number) {
  at(c, 0, 0, scale, 0, () => {
    ink(c, 'M-28 -24 -22 -24 -25 37H-33ZM28 -24 22 -24 25 37H33Z', '#c43736', '#81353a')
    ink(c, 'M-41 -31Q0 -24 41 -31L37 -24Q0 -17 -37 -24ZM-36 -15H36V-10H-36Z', '#ea5940', '#993641')
    ink(c, 'M-45 -35Q0 -28 45 -35L43 -30Q0 -22 -43 -30ZM-34 30H-24V38H-34ZM24 30H34V38H24Z', '#263a49')
    ink(c, 'M-4 -23H4V-13H-4Z', '#27564b', gold)
    c.beginPath()
    c.moveTo(-25, -6)
    c.quadraticCurveTo(0, 8, 25, -6)
    stroke(c, '#c88028', 2)
    for (const side of [-1, 1]) {
      at(c, side * 12, -1, 1, -.1, () => {
        ink(c, 'M-2 0H2L0 5 3 5 -1 12 -3 11 0 7 -3 7Z', light, '#bf985b', .6)
      })
    }
  })
}

export function scatter(c: Pen, t: number, count: number, distance: number, mode: 'petal' | 'light' | 'shard') {
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + noise(i) * .33
    const r = distance * (.32 + noise(i + 23) * .67) * (1 - (1 - t) ** 3)
    const x = r * Math.cos(a)
    const y = r * Math.sin(a) + 36 * t * t
    const size = 5 + noise(63 + i) * 10
    if (mode === 'petal') petal(c, x, y, size, i + t * 7)
    else if (mode === 'shard') shard(c, x, y, size, i + t * 6)
    else shine(c, x, y, size * (.5 + .4 * Math.sin(i + t * 15)), i % 3 ? gold : rose)
  }
}
