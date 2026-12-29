import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'
import type { Kind } from './arts'
import { planet, pressure, returnLights, vortex } from './gravity'
import { clamp, disk, facet, flower, glint, glow, iris, out, paperBird, ring, seed, stroke, tau, type Pen } from './ink'

export interface Cast extends Point {
  angle?: number
  power?: number
  size?: number
  path?: Point[]
  rows?: Rect[]
}

const { sin, cos } = Math

function receiver(c: Pen, length: number, width: number) {
  facet(c, '#282039', 0, 0, -length * .14, -width, -length, -width, -length, width, -length * .14, width)
  facet(c, '#79668a', 0, 0, -length * .14, -width, -length, -width, -length, -width * .55)
  stroke(c, '#bf9b74', 1.5, -length * .86, -width, -length * .86, width)
}

function receivers(c: Pen, t: number, barrage: boolean) {
  const impact = out((t - .25) * 2)
  for (let i = 0; i < 6; i++) {
    const f = out((t - .048 * i) * 3.1)
    const a = tau * i / 6 + .32
    const r = barrage ? f * 176 : 54 + (1 - f) * 210
    c.save()
    c.rotate(a)
    c.translate(r, 0)
    if (barrage) {
      glow(c, 0, 0, 56, '#ea7438')
      facet(c, '#983747', 20, 0, 0, -10, -12, 0, 0, 10)
      facet(c, '#fff3ba', 2, 0, -14, -6, -r, 0, -14, 6)
      stroke(c, '#93354a', 1.6, -25, 6, -r, 0, -25, -6)
    } else {
      c.rotate(Math.PI + .23)
      if (f > .94) {
        glow(c, 0, 0, 32, '#b565eb')
        for (let j = 0; j < 5; j++) {
          const v = seed(i * 5 + j) - .5
          stroke(c, '#53356c', 1.5, 0, 0, v * 40, v * 26, v * 37 + 10, v * 57, v * 70, v * 95)
        }
      }
      receiver(c, 108, 5.4)
    }
    c.restore()
  }
  for (let i = 0; i < 3; ++i) ring(c, 0, 0, (54 + i * 7) * impact, '#654498', 1.9)
  iris(c, 24 * impact)
}

function sight(c: Pen, t: number, all: boolean) {
  const size = (all ? 185 : 88) * out(t * 3)
  const nodes: number[] = []
  for (let i = 0; i < 6; i++) {
    const a = tau * i / 6 + t * 1.28
    const x = cos(a) * size
    const y = sin(a) * size * .85
    nodes.push(x, y)
    stroke(c, '#664095a6', 1.8, 0, 0, x, y)
    c.save()
    c.translate(x, y)
    glow(c, 0, 0, 37, '#ab8bea')
    iris(c, 16)
    c.restore()
  }
  stroke(c, '#955578', 1.4, ...nodes, nodes[0], nodes[1])
  glow(c, 0, 0, 84, '#ad72d5')
  iris(c, 30 * out(t * 2))
}

function rain(c: Pen, t: number, kind: Kind, small: boolean) {
  const ripple = kind !== 'wheel'
  const width = ripple ? 222 : 118
  for (let i = 0; i < (small ? 32 : 62); i++) {
    const u = (seed(i) + t * (1 + seed(i + 24))) % 1
    const x = (seed(i + 3) - .5) * 2 * width + (1 - u) * 48
    const y = (u - .7) * 335
    const w = 1 + seed(i + 10) * 2
    stroke(c, i % 2 ? '#5592be97' : '#7561ae9d', w, x + w * 2, y - w * 15, x, y)
    disk(c, x, y, w, '#5484b0')
    disk(c, x, y - 1, w * .67, '#fff')
    if (ripple && u > .75) ring(c, x, y, 60 * (u - .75), '#4a85b2', 1, 15 * (u - .75))
  }
  if (!ripple) return
  const radius = 185 * out(t)
  for (let i = 0; i < 6; i++) {
    const r = radius * (1 - i * .149)
    ring(c, 0, 24, r, '#6d5ba8', 2, r * .25)
    ring(c, 0, 26, r, '#fff', 1.5, r * .25)
  }
  if (kind === 'rain') {
    c.translate(0, -31 * sin(t * Math.PI))
    iris(c, 28 * out(t * 4))
  } else {
    for (let i = -1; i <= 1; i += 2) {
      const x = i * radius
      const g = c.createLinearGradient(x, -144, x, 44)
      g.addColorStop(0, '#beadf700')
      g.addColorStop(.7, '#91a7edd6')
      g.addColorStop(1, '#fefeff')
      facet(c, g, x, 26, x - 10 * i, -144, x + 45 * i, -144, x + 7 * i, 26)
      glint(c, x, 25, 26, '#9683de')
    }
  }
}

function sunlight(c: Pen, t: number, kind: Kind) {
  const ease = out(t * 1.4)
  const r = 72 * ease
  glow(c, 0, 0, r * 3 + 1, '#ffb759')
  for (let i = 0; i < 24; i++) {
    const a = tau * i / 24 + t * .4
    const ray = r * (1 + 1.5 * seed(i))
    facet(c, i % 2 ? '#ffbf6077' : '#fffde889', 0, 0, cos(a) * ray, sin(a) * ray,
      cos(a + .07) * ray, sin(a + .07) * ray)
  }
  if (kind === 'rebirth' || kind === 'task') {
    flower(c, 0, 0, r, -.8 * t)
    for (let i = 0; i < 14; ++i) {
      const a = i * 2.4 + t
      const d = r * (1.4 + seed(i))
      const x = d * cos(a)
      const y = d * sin(a) - 48 * t
      if (i % 3) glint(c, x, y, 6 + seed(i) * 12)
      else flower(c, x, y, 18, 2 * t + i)
    }
  } else {
    disk(c, 0, 0, r * .78, '#fff9e4')
    ring(c, 0, 0, r, '#bf713c', 1.3)
    for (let j = -1; j <= 1; ++j) {
      paperBird(c, (t - .45) * 231 + j * 87, 30 - t * 107 + Math.abs(j) * 36, j ? 39 : 66, -.24, sin(t * 6 + j))
    }
  }
}

function imprint(c: Pen, t: number) {
  const f = out(t * 4)
  c.rotate(-.14)
  c.scale(f, f)
  glow(c, 0, 0, 86, '#fead77')
  ring(c, 0, 0, 41, '#952d4b', 3)
  ring(c, 0, 0, 46, '#952d4b', 1)
  for (let i = -1.5; i < 2; ++i) {
    const x = i * 11
    facet(c, '#952d4b', x - 2, -16, x + 2, -21, x + 2, 16, x - 2, 21)
  }
  glint(c, 32, -31, 17)
}

function trail(c: Pen, path: Point[], t: number, chain: boolean) {
  const first = Math.floor(t * (path.length - 1))
  for (let i = first + 1; i < path.length; i++) {
    const a = path[i - 1]
    const b = path[i]
    const d = Math.hypot(b.y - a.y, b.x - a.x)
    const w = 1 + i / path.length * 4
    if (chain) {
      const angle = Math.atan2(b.y - a.y, b.x - a.x)
      const steps = Math.max(1, Math.min(32, Math.ceil(d / 17)))
      for (let j = 0; j < steps; j++) {
        const x = a.x + (b.x - a.x) * (j + .5) / steps
        const y = a.y + (b.y - a.y) * (j + .5) / steps
        const r = d / steps * .68
        ring(c, x, y, r, '#352447', 4, (i + j) % 2 ? 4 : 2, angle)
        ring(c, x, y, r, '#dbc4ff', 1.2, (i + j) % 2 ? 4 : 2, angle)
      }
    } else {
      stroke(c, '#4d6dadb5', w, a.x, a.y, b.x, b.y)
      stroke(c, '#d6f8ff', w * .5, a.x, a.y, b.x, b.y)
      const y = a.y + t * 32 * seed(i)
      disk(c, a.x, y, w * .64, '#658dc4')
      disk(c, a.x, y - .7, w * .38, '#f2fdff')
    }
  }
  const end = path.at(-1)
  if (end) glow(c, end.x, end.y, 12, '#a07cdd')
}

export function paint(c: Pen, kind: Kind, t: number, cast: Cast, scale: number, gentle: boolean) {
  c.save()
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.globalAlpha = (gentle ? .76 : 1) * (kind === 'charge' ? 1 : clamp((1 - t) * 3.8))
  if (cast.path) {
    trail(c, cast.path, t, kind === 'stroke')
  } else if (cast.rows) {
    const k = out(t * 1.6)
    for (const [x, y, w, h] of cast.rows) {
      stroke(c, '#825cb8', 1.5, x, y + h, x + k * w, y + h)
      glint(c, x + k * w, y + h, 7)
    }
  } else {
    c.translate(cast.x, cast.y)
    c.rotate(cast.angle ?? 0)
    const size = scale * (cast.size ?? 1)
    c.scale(size, size)
    switch (kind) {
      case 'clockwise':
      case 'gravity':
        planet(c, t, gentle)
        break
      case 'counterclockwise':
        returnLights(c, t, gentle)
        break
      case 'release':
      case 'click':
      case 'repulsion': {
        const power = .62 + .48 * (cast.power ?? .8)
        c.scale(power, power)
        pressure(c, t, kind !== 'click', kind === 'repulsion', gentle)
        break
      }
      case 'dwell':
      case 'charge':
      case 'context':
        vortex(c, t, kind === 'charge', kind === 'dwell')
        break
      case 'middle':
      case 'combo':
        receivers(c, t, kind === 'combo')
        break
      case 'all':
      case 'double':
        sight(c, t, kind === 'all')
        break
      case 'rain':
      case 'arrival':
      case 'wheel':
        rain(c, t, kind, gentle)
        break
      case 'flick':
        c.translate(98 * t - 40, 0)
        facet(c, '#a080e6ac', 0, -11, 34, 0, 0, 11, -285, 0)
        receiver(c, 168, 5)
        glint(c, 0, 0, 26, '#c683f5')
        break
      case 'departure':
        for (let i = 0; i < 19; i++) {
          const x = (seed(i) - .5) * 267 * t
          const y = 60 - (82 + seed(i + 26) * 122) * t
          facet(c, i % 2 ? '#9f91c4' : '#e3b574', x, y, x + 14, y - 4, x + 5, y + 5)
        }
        paperBird(c, 88 * t - 48, 48 - 132 * t, 68, -.36, sin(9 * t))
        break
      case 'task':
      case 'dawn':
      case 'milestone':
      case 'rebirth':
        sunlight(c, t, kind)
        break
      case 'save':
        imprint(c, t)
        break
      case 'input':
        ring(c, 0, 3, 18 * out(t), '#8d6bc1', 1.4, 6 * out(t))
        disk(c, 0, 3 - sin(Math.PI * t) * 11, 2, '#6978b5')
        break
    }
  }
  c.restore()
}
