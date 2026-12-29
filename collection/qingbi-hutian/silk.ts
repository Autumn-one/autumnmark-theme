import { clamp, ease, noise, tau, type Pen } from './api'

export const gold = '#f7ba53'
export const red = '#c92143'
export const blue = '#146374'
export const silk = '#fffae4'
export const aqua = '#65edff'
export const night = '#152844'
export type Ink = string | CanvasGradient

export function gradient(c: Pen, x: number, y: number, dx: number, dy: number, ...colors: string[]) {
  const fill = c.createLinearGradient(x, y, dx, dy)
  colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color))
  return fill
}

export function at(c: Pen, x: number, y: number, scale: number, angle: number, draw: () => void) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(scale, scale)
  draw()
  c.restore()
}

const paths = new Map<string, Path2D>()
export function shape(c: Pen, d: string, fill?: Ink, line?: Ink, width = 1) {
  let path = paths.get(d)
  if (!path) {
    path = new Path2D(d)
    paths.set(d, path)
  }
  if (fill) {
    c.fillStyle = fill
    c.fill(path)
  }
  if (line) {
    c.strokeStyle = line
    c.lineWidth = width
    c.stroke(path)
  }
}

export function stroke(c: Pen, ink: Ink, width = 1) {
  c.strokeStyle = ink
  c.lineWidth = width
  c.stroke()
}

export function orb(c: Pen, x: number, y: number, r: number, color: Ink) {
  c.beginPath()
  c.arc(x, y, Math.max(0, r), 0, tau)
  c.fillStyle = color
  c.fill()
}

export function arc(c: Pen, r: number, color: Ink, width = 1, start = 0, span = tau) {
  c.beginPath()
  c.arc(0, 0, Math.max(0, r), start, start + span)
  stroke(c, color, width)
}

export function glow(c: Pen, x: number, y: number, r: number, color: string) {
  if (r <= .01) return
  const fill = c.createRadialGradient(x, y, 0, x, y, r)
  fill.addColorStop(0, color)
  fill.addColorStop(.32, color + '91')
  fill.addColorStop(1, color + '00')
  c.fillStyle = fill
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

export function glint(c: Pen, x: number, y: number, r: number, color = silk) {
  at(c, x, y, r, 0, () => {
    shape(c, 'M0-1Q.05-.07.75 0Q.05.07 0 1Q-.05.07-.75 0Q-.05-.07 0-1Z', color)
  })
}

export function petal(c: Pen, x: number, y: number, r: number, a: number) {
  at(c, x, y, r / 10, a, () => {
    shape(c, 'M-10 3C-3 3-3-9 10-2C2-5 1 8-10 3', gradient(c, -8, 3, 8, -2, '#8e1638', '#ef3942', '#ff9d7a'))
    shape(c, 'M-7 3Q1 1 4-2', undefined, '#ffb376', .62)
  })
}

// Lycoris has narrow recurved tepals and a fan of stamens longer than the petals.
export function lily(c: Pen, x: number, y: number, size: number, open: number, rotation = 0) {
  at(c, x, y, size / 52, rotation, () => {
    const dye = gradient(c, 0, -39, 0, 7, '#ffba71', '#ff4541', '#c10036', '#790d38')
    for (let i = 0; i < 6; i++) {
      const a = i * tau / 6
      const k = ease(open * 1.4 - i * .07)
      at(c, 13 * Math.cos(a) * k, 11 * Math.sin(a) * k, .67 * k, a + 1.57, () => {
        for (const sign of [-1, 1]) {
          c.save()
          c.scale(sign * (.22 + k * .78), 1)
          shape(c, 'M0 5C-2-17 18-7 14-29C26-4 2-11 0 5M1 2C13-5 27 3 31-19C32 12 9 1 1 2', dye, '#ff805c', .6)
          shape(c, 'M0 0C-5-14 13-28-2-37C17-33 2-10 0 0', dye)
          shape(c, 'M1 0Q30-12 22-42M0 0Q18-23 6-50M2 2Q41-4 39-30', undefined, '#d42a36', 1.16)
          shape(c, 'M20-42l4-1M4-50l4-1M37-30l4-1', undefined, gold, 2.2)
          c.restore()
        }
      })
    }
    glow(c, 0, 0, 18, gold)
    glint(c, 0, 0, 13)
  })
}

export function streamer(c: Pen, time: number, radius: number, color: string, turn = 1, span = 3.6) {
  const n = 42
  c.beginPath()
  for (const side of [1, -1]) {
    for (let j = 0; j <= n; j++) {
      const u = side === 1 ? j / n : 1 - j / n
      const a = time - turn * u * span
      const wave = Math.sin(u * 9 + time * .67)
      const r = radius * (.75 + u * .29 + wave * .13 + side * .069 * Math.sin(u * Math.PI) * Math.cos(u * 8))
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    }
  }
  c.closePath()
  c.fillStyle = gradient(c, -radius, 0, radius, 0, color + '38', color, silk, color, color + '77')
  c.fill()
  stroke(c, color, .83)
}

export function sparks(c: Pen, t: number, radius: number, count: number, color = gold, turn = 1, leaves = false) {
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const u = clamp((t - noise(i + 13) * .25) * 1.45)
    if (!u || u === 1) continue
    const a = i * 2.4 + turn * u * (1.3 + noise(i)) + noise(i + 6)
    const d = radius * (.15 + .85 * ease(u)) * (.26 + .76 * noise(i + 2))
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d + u ** 2 * 15
    c.globalAlpha = alpha * Math.sin(Math.PI * u) ** .58
    const size = 1 + noise(i + 18) * 4
    if (leaves && i % 3 === 0) petal(c, x, y, size * 1.75, a + u * 5)
    else if (i % 4 === 1) glint(c, x, y, size * 1.78, color)
    else orb(c, x, y, size * .44, i % 2 ? silk : color)
  }
  c.restore()
}

export function ripples(c: Pen, t: number, width: number, y: number) {
  at(c, 0, y, 1, 0, () => {
    c.scale(1, .23)
    const ink = gradient(c, -width, 0, width, 0, blue, aqua, silk, gold, blue)
    for (let i = 0; i < 4; i++) {
      const u = clamp(t * 1.37 - .135 * i)
      if (!u || u === 1) continue
      c.save()
      c.globalAlpha *= 1 - u * .9
      arc(c, width * ease(u), ink, 3.2, t * 3 + i, 5.7)
      arc(c, width * ease(u) + 3, blue, 1.4, 2 - t * 4 + i, 3.1)
      c.restore()
    }
  })
}

export function burst(c: Pen, t: number, color: string, count: number) {
  if (t <= 0 || t >= 1) return
  const flare = gradient(c, 0, -153, 0, -54, color + '00', color, silk, color + '00')
  c.save()
  c.globalAlpha *= Math.sin(t * Math.PI) ** 1.3
  for (let i = 0; i < count; i++) {
    const r = (1 - (1 - t) ** 4) * (.65 + .35 * noise(i))
    at(c, 0, 0, r, tau * (i + noise(i + 90) * .7) / count, () => {
      shape(c, 'M0-155L1.1-114L0-57L-.6-112Z', flare)
      if (i % 4 === 0) glint(c, 0, -133, 4, color)
    })
  }
  c.restore()
}

export function seal(c: Pen, r: number, a: number, count: number, color = gold) {
  at(c, 0, 0, r / 100, a, () => {
    arc(c, 96, '#b66731', 2)
    arc(c, 98, silk, 1.2)
    arc(c, 88, color, .85)
    for (let i = 0; i < count; i++) {
      c.rotate(tau / count)
      shape(c, 'M0-105L3-96L0-84L-3-96Z', i % 3 ? color : silk, '#bc762b', .74)
      shape(c, 'M-5-94Q0-68 5-94M-4-101H4', undefined, color, 1)
      arc(c, 91, color, 2, -1.51, tau / count * .56)
    }
  })
}
