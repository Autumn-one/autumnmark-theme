import { clamp, ease, noise, tau, type Pen } from './api'
import { coral, disc, glint, gold, halo, ink, ivory, jade, lotus, pearl, petal, red, ribbon, ring, shower, stroke, sweep, teal } from './brush'
import { court, cup, die, knife, lantern } from './objects'
import { chapters } from './techniques'

type Chapter = typeof chapters[number]
export const scenes: Record<Chapter, (c: Pen, t: number) => void> = {
  blade(c, t) {
    const v = ease(1.5 * t)
    const a = v * 4.65 - 5.33
    sweep(c, 87, a, 4 * v, 26)
    for (const d of [51, 62, 73]) ring(c, d, gold, .8, a - 3.6 * v, 3.5 * v)
    halo(c, 0, 0, 81, coral)
    knife(c, 36 * Math.cos(a), 36 * Math.sin(a), a + .28, v * 2.27)
    shower(c, t, 118, 40, false, true)
  },
  meeting(c, t) {
    const v = ease(2 * t)
    ribbon(c, u => [-98 + u * 196, Math.sin(u * Math.PI) * (47 - v * 11) - 78], 9)
    for (const side of [-1, 1]) {
      lantern(c, side * 58, 28 - v * 54, 33 * v, side * .33 * Math.sin(t * tau))
    }
    lotus(c, 0, 40, 50 * v, t)
    for (let j = 0; j < 14; j++) {
      const f = (t + noise(j)) % 1
      glint(c, 182 * (noise(j + 2) - .5), 77 - 145 * f, 7 * Math.sin(Math.PI * f))
    }
  },
  wager(c, t) {
    const a = ease(t * 1.18)
    const y = 24 - 55 * a
    halo(c, 0, y, 84 * a, jade)
    disc(c, 0, y, 57 * a, '#fff7d6ee')
    for (let i = 0; i < 3; i++) {
      c.save()
      c.rotate(-.47 + .44 * i)
      const d = (2 * ease(clamp(t * 1.5 - i * .19)) - 1) * 89
      ribbon(c, u => [d - 118 * (1 - u), 37 * (1 - u) ** 2], 9, i === 1)
      knife(c, d, 0, .1, .96, i === 1)
      c.restore()
    }
    die(c, 0, 50, 18 * a, 7 * a, -4 * a)
    shower(c, t, 112, 37, true)
  },
  petals(c, t) {
    for (let j = 0; j < 4; j++) {
      const b = t * 5 + j * Math.PI / 2
      sweep(c, 115 * ease(t * 2), b, 1.45, 9)
      for (let i = 0; i < 10; i++) {
        const f = (t + i / 10) % 1
        const d = 113 * f
        const a = b - f * 3
        petal(c, d * Math.cos(a), d * Math.sin(a), 23 * Math.sin(f * Math.PI), a + t * 7)
      }
    }
    lotus(c, 0, 0, 37 * ease(t * 3), 2 * t)
  },
  sangu(c, t) {
    const u = ease(t * 2)
    halo(c, 0, -19, 102 * u, gold)
    disc(c, 0, -19, 61 * u, '#fff9d6c9')
    for (let i = -3; i <= 3; i++) {
      const x = i * 29
      const y = (i % 2 === 0 ? 2 : 19) - i * i * 3 - 48 * u
      c.beginPath()
      c.moveTo(x, -103)
      c.lineTo(x, y)
      stroke(c, red, .87)
      lantern(c, x, y, 17, .23 * Math.sin(i + t * 7))
    }
    for (let i = 0; i < 3; i++) {
      ribbon(c, s => [(s - .5) * 210, 23 + i * 22 + 14 * Math.sin(8 * s + t * 6 + i)], 10, i === 1)
    }
    lotus(c, 0, 43, 34 * u, t)
  },
  vow(c, t) {
    const u = ease(1.55 * t)
    for (const side of [-1, 1]) {
      const x = side * (88 - 51 * u)
      const y = -side * 15
      c.save()
      c.translate(x, y)
      ring(c, 57, side > 0 ? teal : red, 1.3, -1.57, tau * u)
      ring(c, 60, gold, .69, -1.57, tau * u)
      lotus(c, 0, 0, u * 48, side * t, side > 0)
      c.restore()
    }
    for (let i = 0; i < 28; i++) {
      const b = i * tau / 28 + t * 2
      pearl(c, 96 * Math.cos(b), 47 * Math.sin(2 * b), 3 * u)
    }
    glint(c, 0, 0, 24 * Math.sin(t * Math.PI))
  },
  guard(c, t) {
    const u = ease(t * 2.6)
    for (const side of [-1, 1]) {
      sweep(c, 94, -Math.PI / 2 + side * (3.5 - u * 4.1), -side * 3, 18, side > 0)
      knife(c, side * (79 - u * 63), 6, side === 1 ? -1.94 : -.63, 1.74 * u, side > 0)
    }
    glint(c, 0, -13, 33 * Math.sin(t * Math.PI))
    lotus(c, 0, 43, 42 * u, -t, true)
    shower(c, t, 124, 42)
  },
  snow(c, t) {
    const u = ease(1.9 * t)
    halo(c, 0, 0, 124 * u, teal)
    disc(c, 36, -30, 53 * u, '#fff3d6e6')
    c.beginPath()
    c.moveTo(-113, 72)
    c.bezierCurveTo(-73, 48, -76, -14, 72, -70)
    stroke(c, ink, 3.6)
    for (let i = 0; i < 6; i++) {
      const x = -89 + i * 28
      const y = -x * .62 - 28 + 10 * Math.cos(i * 1.2)
      lotus(c, x, y, u * (14 + 7 * noise(i + 1)), i, false, 5)
    }
    lantern(c, 30, 19, 36 * u, .22 * Math.sin(t * tau))
    for (let i = 0; i < 46; i++) {
      const f = (noise(i + 14) + t) % 1
      disc(c, (noise(i) - .5) * 219 + Math.cos(9 * f + i) * 11, 200 * f - 100, 2.9 * Math.sin(f * Math.PI), ivory)
    }
  }
}

export function isChapter(name: string): name is Chapter {
  return chapters.some(id => id === name)
}

export function wagerDice(c: Pen, t: number) {
  const u = ease(t * 2.14)
  const bounce = (1 - t) * Math.abs(Math.sin(3 * Math.PI * t))
  c.save()
  c.scale(1, .35)
  court(c, u * 94, t, true)
  disc(c, 0, 0, u * 83, '#0d6966b2')
  c.restore()
  for (const side of [-1, 1]) {
    const x = 31 * side * u
    const y = 11 - 75 * bounce + side * 8
    die(c, x, y, 17 * u, .63 + side * 9 * ease(t), .82 + side * 5 * ease(t))
    glint(c, x, 21, 13 * (1 - bounce))
  }
  cup(c, 4 - 82 * u, 1.13)
  shower(c, t, 106, 23, true)
}
