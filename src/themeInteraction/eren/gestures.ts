import { dot, ease, fill, stroke, trace, turn, type Pen } from '../arcs/ink'
import type { Design } from '../designs/motion'
import { bird, fire, flare, gold, haze, ice, noise, white } from './ink'
import { charge, harden, steam, strike } from './impact'
import { coordinate } from './tree'
import { anchors, scarf, tide } from './wind'

export { pathTrail } from './wind'

const { sin, cos, PI } = Math

function rumble(c: Pen, a: number, impulse: number) {
  c.scale(0.58, 0.58)
  c.translate(0, 3 * impulse * sin(a * 6))
  haze(c, 0, 1, 50, 21, '#ff6c3884')
  for (let i = -4; i <= 4; i++) {
    const h = 4 + 4 * noise(i)
    const x = i * 9
    c.save()
    c.translate(x, 8)
    const step = (a / turn + noise(i + 7)) % 1
    const slip = step ** 4
    c.rotate(slip * 0.32 * Math.sign(i))
    c.translate(0, h * slip)
    const stone = c.createLinearGradient(0, -h, 0, 4)
    stone.addColorStop(0, '#bd7045')
    stone.addColorStop(0.46, '#663c32')
    stone.addColorStop(1, '#322c2c00')
    c.fillStyle = stone
    c.fillRect(-4.5, -h, 9, h + 4)
    c.fillStyle = '#ffda8e'
    c.fillRect(-4.5, -h, 9, 0.57)
    stroke(c, '#312e2e', 0.83, 'M-1 -6L0 -3 -2 -2 -1 1')
    c.globalAlpha *= sin(step * PI)
    c.translate(-4.5, -h)
    flare(c, 0, 0, 4, fire)
    steam(c, step, 6.3, -31, 9, '#ffe1ba79')
    c.restore()
  }
  for (let i = 0; i < 38; i++) {
    const u = (a / turn + noise(i)) % 1
    dot(c, (noise(i + 8) - 0.5) * 73 + 5 * sin(a + i), 3 - 32 * u, 0.42 * sin(PI * u), i % 2 ? fire : gold)
  }
}

export const eren: Design = {
  charge(c, { t, a }) {
    charge(c, t, a)
  },
  release(c, { t, power }) {
    strike(c, t, power)
  },
  middle(c, { t }) {
    anchors(c, t)
  },
  combo(c, { t, power }) {
    harden(c, t, power === 1)
  },
  circle(c, { t, i, path }) {
    coordinate(c, t, i < 0, path)
  },
  dwell(c, { t }) {
    tide(c, t)
  },
  flick(c, { t }) {
    const x = -18 + 58 * ease(t * 1.9)
    const reflection = c.createLinearGradient(-57, 0, x, 0)
    reflection.addColorStop(0, '#5e8aaa00')
    reflection.addColorStop(0.78, '#8bb9cead')
    reflection.addColorStop(1, '#faffff')
    c.fillStyle = reflection
    c.beginPath()
    c.moveTo(-57, 8)
    c.quadraticCurveTo(x - 40, -6, x, 0)
    c.quadraticCurveTo(x - 31, 1, -57, 8)
    c.fill()
    for (let i = 0; i < 9; i++) {
      const y = (noise(i) - 0.5) * 18 * (1 + t)
      c.beginPath()
      c.moveTo(x - 72 * noise(i + 5), y)
      c.quadraticCurveTo(x - 15, y - 4, x, y * 0.55)
      trace(c, i % 2 ? '#a5e3ff84' : '#f2ffffac', 0.19 + noise(i + 6) * 0.31)
    }
    flare(c, x, 0, 5, ice)
  },
  stroke(c, { a, t, path, power }) {
    if (path) scarf(c, path, a, t, power)
  },
  wheel(c, { a, power }) {
    rumble(c, a, power)
  },
  arrival(c, { t }) {
    const x = -52 + t * 105
    haze(c, x, 2, 31, 12, '#ffcb8546')
    for (let i = 0; i < 6; i++) {
      const px = x - i * 8
      const py = 18 * cos(t * 2.9 + i * 0.4) + 19 * (noise(i) - 0.5)
      bird(c, px, py, 0.61 - 0.07 * i, t * 11 + i * 2.7, i % 3 ? '#c8d4d3' : white)
    }
  },
  departure(c, { t }) {
    const x = 34 - 88 * t
    const points = Array.from({ length: 33 }, (_, i) => ({
      x: x + 52 - i * 1.65,
      y: sin(i * 0.21 + t * 6) * (7 - i * 0.12) + 14 - i * 0.37
    }))
    scarf(c, points, 7 * t, 0, 0.84)
    bird(c, x - 3, -3 - t * 12, 0.71, t * 9)
  },
  selection(c, { t, firstInRow, lastInRow }) {
    const light = c.createLinearGradient(0, -10, 0, 10)
    light.addColorStop(0, '#34606a99')
    light.addColorStop(0.78, '#4e9087e6')
    light.addColorStop(1, '#77c2afbd')
    c.fillStyle = light
    c.fillRect(-20, -10, 40, 20)
    stroke(c, '#b4efe6a8', 0.52, 'M-20 8Q-10 6.4 0 8T20 8')
    if (firstInRow) {
      fill(c, gold, 'M-19 -9L-13 -9 -19 -5Z')
      flare(c, -18 + t * 9, -8, 2.8 * (1 - t))
    }
    if (lastInRow) fill(c, gold, 'M19 9L13 9 19 5Z')
  }
}
