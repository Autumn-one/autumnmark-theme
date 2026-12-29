import { coordinates, dot, ease, fill, glint, stroke, turn, wash, type Frame, type Pen } from '../arcs/ink'
import { bloodMoon, ember, feather, rain, raven, ripple } from './ink'

const { cos, sin } = Math

function cloud(c: Pen, t: number) {
  const open = ease(t * 3.2)
  c.translate(0, 13 - 20 * open)
  c.scale(open, open)
  wash(c, 0, 0, 44, '#d7244580')
  const bank = 'M-42 11Q-24 10 -29 4C-36 -6 -19 -16 -12 -8C-10 -29 22 -29 21 -7C37 -10 38 10 25 10Z'
  fill(c, '#a51839', bank)
  stroke(c, '#ffccaf', 1.3, bank)
  fill(c, '#e03648', 'M-11 -6Q2 -30 16 -11Q8 -15 5 -8C1 3 21 4 21 -7Q23 8 0 6L-25 7Q-8 5 -11 -6')
  stroke(c, '#ffb8a1', 1.1, 'M21 -7C23 5 3 4 6 -6Q7 -10 12 -8M-12 -8Q-8 2 -20 2')
  for (let i = 0; i < 7; i++) {
    const x = i * 8 - 26
    const y = 13 + (i * 13 + 53 * t) % 23
    c.fillStyle = '#ff9d94'
    c.fillRect(x, y, 0.83, 5)
  }
}

export function rainFlight(distantFlock: (c: Pen, frame: Frame) => void) {
  return (c: Pen, frame: Frame) => {
    if (frame.kind === 'scene') {
      c.save()
      c.globalAlpha *= 0.34
      distantFlock(c, frame)
      c.restore()
    }
    drawRavens(c, frame)
  }
}

function drawRavens(c: Pen, frame: Frame) {
  const { kind, t, width, height, full } = frame
  const origin = coordinates(c, frame)
  const flight = ease(t)
  if (kind === 'scene') {
    const count = full ? 9 : 5
    for (let i = 0; i < count; i++) {
      const p = ease(t * 1.08 - 0.025 * i)
      const x = origin.x + (width / height * (i % 3 === 0 ? 28 : -73) - origin.x * 0.09) * p
      const y = origin.y + (49 + 32 * sin(5 * i + 2 * t) - origin.y) * p
      raven(c, x, y, (20 + 6 * i) * p, t * 24 + 2.6 * i, i % 3 ? -0.49 : 0.44)
    }
    return
  }
  if (kind === 'context') {
    cloud(c, t)
    return
  }
  if (kind === 'hover') {
    feather(c, 2 * sin(t * 5), t * 12, 27 * (1 - t), -0.97 + t * 2)
    return
  }
  if (kind === 'double') {
    bloodMoon(c, 0, -5, 21 * ease(4 * t))
    for (const side of [-1, 1]) {
      raven(c, side * (t * 86 - 43), 8 * side - 8 * sin(t * 4), 42, 22 * t + side, side * 0.4)
    }
    return
  }
  if (kind === 'save' || kind === 'reward') {
    ripple(c, 0, 16, 43 * flight, -8 * t)
    raven(c, 0, 13 - 23 * flight, 62 * flight, 16 * t, -0.23, rain)
    return
  }
  c.translate(0, 8 - 19 * flight)
  wash(c, 0, 0, 31, '#fa334e70')
  for (let i = 0; i < 9; i++) {
    const angle = turn * i / 9 + t
    const r = flight * (26 + 11 * sin(i * 4))
    dot(c, r * cos(angle), r * sin(angle) + 14 * t * t, 0.86, i % 3 ? ember : '#ffd096')
  }
  feather(c, 4 * sin(t * 6), 5 * t, 48 * ease(5 * t), -0.72 + 0.43 * sin(t * 6))
  glint(c, -9, 8, 6 * (1 - t), '#fff3c7')
}
