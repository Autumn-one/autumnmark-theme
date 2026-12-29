import { ease, fill, trace, unit, wash, type Pen } from '../arcs/ink'
import { fire, flare, gold, haze, ice, noise, sparks, white } from './ink'

const { sin, cos, PI } = Math

// Hold each channel in place for the lifetime of a discharge. Only the leader advances.
export function bolt(c: Pen, x: number, y: number, dx: number, dy: number,
  seed: number, thickness: number, progress = 1) {
  const n = 22
  const end = n * unit(progress)
  if (end <= 0) return
  const point = (i: number) => {
    const u = i / n
    const offset = sin(u * PI) * (0.075 * sin(10 * u + seed) + 0.083 * (noise(seed + i) - 0.5) +
      0.089 * (noise(seed + Math.floor(i / 3) + 47) - 0.5))
    return { x: x + dx * u + dy * offset, y: y + dy * u - dx * offset }
  }
  c.beginPath()
  c.moveTo(x, y)
  for (let i = 1; i <= Math.ceil(end); i++) {
    const b = point(i)
    if (i > end) {
      const a = point(i - 1)
      c.lineTo(b.x + (a.x - b.x) * (i - end), b.y + (a.y - b.y) * (i - end))
    } else c.lineTo(b.x, b.y)
  }
  trace(c, '#ff802617', thickness * 3.2)
  trace(c, '#ffa13d69', thickness * 1.57)
  trace(c, '#fff9da', thickness * 0.64)
  if (thickness > 0.46) {
    for (let i = 1; i <= end; i++) {
      const p = point(i)
      wash(c, p.x, p.y, thickness * (2.7 + 2 * noise(i)), '#ff9a382b')
    }
    const head = point(Math.floor(end))
    wash(c, head.x, head.y, thickness * 2.5, '#ffedaca6')
  }
  for (let i = 3; i < end - 1; i += 5) {
    const p = point(i)
    const reach = unit((end - i) / 5) * (0.1 + noise(seed - i) * 0.21)
    c.beginPath()
    c.moveTo(p.x, p.y)
    for (let j = 1; j <= 7; j++) {
      const u = j / 7
      const bend = (i % 2 ? 1 : -1) * (0.7 * u ** 0.65 + 0.23 * noise(i * j))
      c.lineTo(p.x + (u * dx + dy * bend) * reach, p.y + (u * dy - dx * bend) * reach)
    }
    trace(c, '#ff9e404b', thickness * 0.8)
    trace(c, white, 0.085 + thickness * 0.21)
  }
}

function rubble(c: Pen, i: number, x: number, y: number, size: number, spin: number) {
  c.save()
  c.translate(x, y)
  c.rotate(spin + i)
  c.scale(size, size * (0.5 + noise(i)))
  fill(c, '#362a28', 'M-1 -0.6L0 -1 0.91 -0.4 0.7 0.57 -0.67 1Z')
  fill(c, '#945132', 'M-1 -0.6L0 -1 0.91 -0.4 0.12 0.2 -0.67 1Z')
  fill(c, gold, 'M-1 -0.6L0 -1 0.91 -0.4 0 -0.74Z')
  c.restore()
}

export function steam(c: Pen, time: number, width: number, height: number, count: number, tint: string) {
  const opacity = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const u = unit((time - 0.25 * noise(i + 11)) * (1 + 0.37 * noise(i)))
    if (u === 0 || u === 1) continue
    const side = i % 2 ? -1 : 1
    const reach = width * (0.24 + 0.68 * noise(i + 23))
    const x = side * (reach * ease(u * 1.8) + width * 0.08 * sin(9 * u + i))
    const y = height * (u ** 1.6 * (0.28 + 0.73 * noise(i + 12)) + 0.09 * sin(12 * u + i))
    const r = width * (0.08 + u * (0.12 + noise(i + 31) * 0.26))
    c.globalAlpha = opacity * Math.min(1, u * 9) * (1 - u) ** 1.6
    wash(c, x, y, r, tint)
    wash(c, x - r * 0.37, y + r * 0.34, r * 0.68, '#fff8e870')
  }
  c.globalAlpha = opacity
}

export function charge(c: Pen, t: number, a: number) {
  const opacity = c.globalAlpha
  const heat = 0.57 + t * 0.35 + 0.08 * sin(a * 11)
  haze(c, 0, 0, 24, 33, '#e9561f74')
  for (let i = 0; i < 22; i++) {
    const u = (noise(i + 13) + a * (0.13 + noise(i) * 0.22)) % 1
    const angle = i * 2.41 + u * 1.4
    const distance = (1 - u ** 2) * (26 + noise(i + 4) * 23)
    const x = distance * cos(angle)
    const y = distance * sin(angle)
    c.globalAlpha = opacity * sin(PI * u) ** 0.54
    if (i % 3 === 0) {
      rubble(c, i, x, y, 0.81 + 1.28 * noise(i + 5), u * 5)
    } else {
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + y * 0.092 + x * 0.08, y - x * 0.092 + y * 0.08)
      trace(c, i % 2 ? fire : gold, 0.46)
    }
    if (i % 4 === 0 && u > 0.27 && u < 0.69) {
      c.globalAlpha *= sin((u - 0.27) / 0.42 * PI)
      bolt(c, x, y, -x, -y, i + 26, 0.21 + 0.32 * t)
    }
  }
  c.globalAlpha = opacity * heat
  wash(c, 0, 0, 9 + t * 13, fire)
  flare(c, 0, 0, 4 + t * 9)
}

export function strike(c: Pen, t: number, power: number) {
  const opacity = c.globalAlpha
  const u = unit((t - 0.12) / 0.88)
  const contact = Math.exp(-(((t - 0.16) * 13) ** 2))
  const echo = Math.exp(-(((t - 0.32) * 18) ** 2))
  c.save()
  c.scale(0.79 + power * 0.21, 0.83 + power * 0.17)
  haze(c, 0, -9, 47, 52, '#d9521c55')
  c.globalAlpha = opacity * (0.46 + 0.54 * contact)
  haze(c, 0, 1, 46, 14, '#ff762faf')
  for (let i = 0; i < 8; i++) {
    const x = (i % 2 ? 1 : -1) * (16 + 32 * noise(i))
    const y = -6 + 17 * noise(i + 31)
    c.globalAlpha = opacity * (1 - u) ** 2
    bolt(c, 0, 0, x, y, i + 2, 0.19 + noise(i + 4) * 0.32, u * 5)
  }
  c.globalAlpha = opacity * unit(1.18 - 1.98 * t + echo)
  bolt(c, 9, -52, -9, 52, 32, 0.46 + power * (contact * 0.47 + 0.35), t * 8.6)
  if (echo > 0.01) {
    c.globalAlpha = opacity * echo
    bolt(c, -21, -46, 21, 46, 41, 0.86)
  }
  c.globalAlpha = opacity
  if (t > 0.12) {
    steam(c, u, 42, -42, 43, '#d39e7876')
    sparks(c, u, 64, 49)
    for (let i = 0; i < 17; i++) {
      const x = (i % 2 ? 1 : -1) * (11 + noise(i) * 37) * ease(u)
      const y = 72 * u * u - (33 + noise(i + 3) * 76) * u
      c.globalAlpha = opacity * unit(2 - 2.6 * u)
      rubble(c, i, x, y, 0.38 + 1.05 * noise(i + 4), u * 12)
    }
    c.globalAlpha = opacity * (1 - u)
    flare(c, 0, 0, 8 + 19 * contact + 8 * echo)
  }
  c.restore()
}

export function harden(c: Pen, t: number, full: boolean) {
  const opacity = c.globalAlpha
  const count = full ? 13 : 7
  const crystal = new Path2D('M-4 4L-6 -16 -1 -36 5 -22 5 -4 1 3Z')
  haze(c, 0, 10, 44, 29, '#4baddf69')
  for (let i = count - 1; i >= 0; i--) {
    const side = i % 2 ? -1 : 1
    const reach = (i + 0.2) / count
    const u = unit((t - reach * 0.2) * 2.9)
    if (!u) continue
    const split = unit((t - 0.6 - noise(i) * 0.13) * 3.2)
    c.save()
    c.translate(side * (reach * 19 + 14 * split), 10 + noise(i + 11) * 6 - 8 * split + 29 * split ** 2)
    c.rotate(side * (0.04 + reach * 0.67 + 0.14 * noise(i + 5) + 0.56 * split))
    c.scale(0.82 + 0.35 * noise(i), ease(u) * (1.23 - 0.64 * reach + noise(i + 4) * 0.22))
    const crystalLight = c.createLinearGradient(0, -34, 2, 2)
    crystalLight.addColorStop(0, '#e1fdff')
    crystalLight.addColorStop(0.3, '#77ccebc4')
    crystalLight.addColorStop(1, '#18394dbb')
    c.fillStyle = crystalLight
    c.fill(crystal)
    fill(c, '#ecffff73', 'M-1 -36L-2 -13 -6 -16Z')
    fill(c, '#123f6896', 'M-1 -36L5 -22 5 -4 -2 -13Z')
    fill(c, '#94deff89', 'M-6 -16L-2 -13 1 3Z')
    c.strokeStyle = '#b6eeffd6'
    c.lineWidth = 0.36
    c.stroke(crystal)
    c.clip(crystal)
    c.globalAlpha *= 0.64 * sin(u * PI)
    c.rotate(-0.44)
    const gleam = c.createLinearGradient(0, -42 * u - 3, 0, -42 * u + 3)
    gleam.addColorStop(0, '#ffffff00')
    gleam.addColorStop(0.53, '#ffffff')
    gleam.addColorStop(1, '#ffffff00')
    c.fillStyle = gleam
    c.fillRect(-18, -42 * u - 3, 38, 6)
    c.restore()
  }
  c.globalAlpha = opacity * (1 - t)
  flare(c, 0, 9, 11, ice)
  c.globalAlpha = opacity
  sparks(c, t, full ? 48 : 26, 48, ice)
}
