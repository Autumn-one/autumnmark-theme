import { clamp, ease, noise, tau, type Pen, type Rect } from './api'
import { arc, crane, deep, dot, flame, gold, halo, ink, ivory, jade, leaf, line, motes, night, pose, red, rock, sea, silk, star } from './ink'
import { bagua, crack, ghostGate, peak, penglai, taiji } from './seals'
import type { Action, Cast } from './techniques'

const { cos, sin, PI } = Math
const thunder = '#5365df'

function ripple(c: Pen, t: number, tint: string, count = 3) {
  c.save()
  c.scale(1, .32)
  for (let i = 0; i < count; i++) {
    const u = (t + i / count) % 1
    const r = 98 * u
    const thick = 4 * (1 - u) + .4
    arc(c, r, tint, thick, u * 4 + i * 3, 5.3)
    arc(c, r + 3, gold, thick * .66, u * 4 + i * 3 + 3, 2.4)
  }
  c.restore()
}

function heal(c: Pen, t: number) {
  const r = ease(t * 2)
  halo(c, 0, 0, 51 * r, '#ffaf36', ivory)
  arc(c, 32 * r, '#c46f1b', 2, t * 5, 5.9)
  arc(c, 44 * r, gold, 1.2, -t * 6, 4)
  star(c, 0, 0, 29 * sin(PI * clamp(t)), ivory)
  motes(c, t, 29, gold, 84)
}

function storm(c: Pen, seconds: number) {
  const power = clamp(seconds / 1.4)
  const a = seconds * (2 + power)
  const r = 23 + 19 * power + 2 * sin(a * 4)
  halo(c, 0, 0, 105, thunder, deep)
  bagua(c, .52 + .49 * power, a)
  for (let i = 0; i < 5; i++) {
    const b = -a + i * tau / 5
    crack(c, 0, 0, (r + 19) * cos(b), (r + 19) * sin(b), Math.floor(seconds * 11) + i, sea, 1.18)
  }
  halo(c, 0, 0, r, '#60dfff', ivory)
  star(c, 0, 0, r * .65, ivory)
  motes(c, seconds * 1.35, 48, sea, 101, true)
}

function discharge(c: Pen, t: number, count: number) {
  const impact = ease(t * 5)
  const r = 106 * ease(t * 1.6)
  halo(c, 0, -9, 110 * impact, '#414999', deep)
  pose(c, 0, 20, 1, 0, () => {
    ripple(c, t * 1.7, sea, 6)
    for (let i = 0; i < 16; i++) {
      const a = i * PI / 8
      rock(c, r * cos(a), r * .63 * sin(a) - 24 * sin(t * PI), (3 + 6 * noise(i)) * (1 - t), t * 11 + i)
    }
  })
  c.save()
  c.globalAlpha *= 1 - clamp((t - .42) * 3.4)
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * 31
    const seed = i * 13 + Math.floor(t * 15)
    crack(c, x * 1.2 + 24 * sin(seed), -137, x, -137 + 154 * impact, seed, '#469cff', count === 1 ? 2.1 : 1.38)
    if (count === 1) {
      crack(c, -102, -89, 0, 17, seed + 2, thunder, 1.24)
      crack(c, 96, -119, 0, 17, seed + 4, thunder, 1.4)
    }
    halo(c, x, 17, 40 * impact, sea, ivory)
    star(c, x, 17, 25 * impact, ivory)
  }
  c.restore()
  motes(c, t * 2, 73, gold, 127)
}

function floating(c: Pen, t: number, align: boolean) {
  const open = ease(t * 3.7)
  const r = (align ? 71 : 88) * open
  const spin = align ? ease(t * 2) * tau : tau * t
  halo(c, 0, 0, r + 15, jade, deep)
  pose(c, 0, 0, 1, -.36, () => {
    c.scale(1, align ? 1 : .49)
    for (let i = 0; i < 3; i++) arc(c, r + 5 * i, i ? gold : sea, 1.5, spin + i * 2.09, 4.4)
  })
  if (align) bagua(c, .56 * open, spin)
  else taiji(c, 24 * open, -spin)
  for (let i = 0; i < 8; i++) {
    const a = spin + i * PI / 4
    const x = r * cos(a)
    const y = r * (align ? 1 : .51) * sin(a) - (align ? 0 : .34 * x)
    if (align) line(c, x, y, -r * sin(a), r * cos(a), '#f4c567ba', 1)
    rock(c, x, y, (13 + sin(a) * 6) * open, i - spin)
    rock(c, x * 1.25 - 7, 1.3 * y - 2, 4 * open, spin * 2)
  }
  motes(c, t, 44, ivory, 99, align)
}

function breeze(c: Pen, t: number, count: number) {
  silk(c, t, jade)
  for (let i = 0; i < count; i++) {
    const u = (noise(i + 3) + t * .9) % 1
    const x = (u - .5) * 218
    const y = sin(u * 7 + i * .8) * (10 + 28 * noise(i))
    leaf(c, x, y, (4 + 8 * noise(i + 5)) * sin(PI * u), i + 7 * u, i % 4 ? jade : '#bc823e')
  }
}

export function underline(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, w, h] of rows) {
    const end = x + w * ease(t * 1.46)
    const base = y + h - 1
    line(c, x, base, end, base, jade, 1.6)
    line(c, x, base + 2, end, base + 2, gold)
    halo(c, end, base, 10, gold)
    star(c, end, base, 5, ivory)
  }
}

export function draw(c: Pen, kind: Action, t: number, cast: Cast) {
  const open = ease(t * 3.6)
  const a = t * tau
  const angle = cast.angle ?? 0
  switch (kind) {
    case 'clockwise':
      penglai(c, t, angle)
      break
    case 'counterclockwise':
      ghostGate(c, t, angle)
      break
    case 'click':
      heal(c, t)
      break
    case 'context':
      pose(c, 0, 0, open, -.3, () => {
        c.scale(.78 + .22 * open, .71 + .28 * sin(t * PI))
        halo(c, 0, 0, 107, deep, jade)
        bagua(c, .93, open * 2 + t * 1.1)
        taiji(c, 39, -a)
        motes(c, t, 36, sea, 110)
      })
      break
    case 'middle':
    case 'stone':
      floating(c, t, kind === 'stone')
      break
    case 'charge':
      storm(c, t)
      break
    case 'release':
    case 'cascade':
      discharge(c, t, kind === 'release' ? 1 : 5)
      break
    case 'arrival':
      pose(c, 0, 42 * (1 - open), 1.32 * open, 0, () => peak(c, t))
      crane(c, 196 * t - 98, -50 + 24 * cos(a), 25, t)
      motes(c, t, 38, gold, 116)
      break
    case 'departure':
      pose(c, 0, 0, 1, -.34, () => breeze(c, t, 21))
      crane(c, t * 160 - 71, 20 - t * 69, 54 * (1 - t), t)
      break
    case 'enter':
      pose(c, 0, 0, .78, -.5, () => breeze(c, t, 5))
      break
    case 'leave':
      ripple(c, 1 - t, jade)
      leaf(c, -60 + t * 118, 25 * t - 10, 12, a)
      break
    case 'double':
      for (const side of [-1, 1]) {
        pose(c, 0, 0, 1, a + side * PI / 2, () => {
          arc(c, 63 * open, side === 1 ? gold : jade, 8 * (1 - t), 0, PI * .9)
          star(c, 63 * open, 0, 12)
        })
      }
      taiji(c, 47 * open, -a)
      break
    case 'combo':
      for (let i = 0; i < 3; i++) {
        pose(c, 0, 32 - 31 * i * open, 1 - i * .17, 0, () => ripple(c, t + i * .22, i === 1 ? deep : jade))
      }
      motes(c, t, 26, gold)
      break
    case 'flick':
    case 'stroke':
      pose(c, 0, 0, 1, angle, () => {
        silk(c, t, deep)
        if (kind === 'flick') {
          for (let i = 0; i < 7; i++) rock(c, 170 * open - 72 - 13 * i, 16 * sin(i * 8) * open, 8 - i, a)
        } else pose(c, 0, 0, 1, PI, () => silk(c, t, jade, 97, 42))
      })
      break
    case 'wheel':
      pose(c, 0, 36 * t - 18, .87, angle, () => {
        ripple(c, t, jade)
        for (let i = 0; i < 9; i++) dot(c, 53 * sin(i * 7), -45 * sin(PI * t) * noise(i), 2.2, deep)
      })
      break
    case 'dwell':
      leaf(c, 17 * sin(a), 81 * t - 56, 27, a * .6)
      pose(c, 0, 28, open, 0, () => ripple(c, t, jade, 2))
      break
    case 'selection':
      underline(c, [[-76, -46, 152, 31], [-76, -9, 119, 31]], t)
      break
    case 'all':
      bagua(c, 1 - t * .56, -a)
      motes(c, t, 85, jade, 123, true)
      heal(c, t)
      break
    case 'input':
      for (let i = 0; i < 6; i++) dot(c, 30 * sin(i * 13) * open, -58 * t * noise(i), 7 * (1 - t), jade)
      star(c, 0, -16 * t, 12, gold)
      break
    case 'task':
      pose(c, 0, 0, open, 0, () => {
        arc(c, 49, gold, 3, -1.57, tau * open)
        ink(c, 'M-27 -3L-8 11L34 -23L-8 26Z', jade, deep)
      })
      motes(c, t, 32, gold)
      break
    case 'save':
      pose(c, 0, 0, 1.34 - .55 * open, -.16, () => {
        ink(c, 'M-49 -55H49V55H-49Z', red, gold, 3)
        ink(c, 'M-40 -46H40V46H-40Z', red, ivory, 1.5)
        ink(c, 'M-32 -22L-6 17L17 -38L6 15L32 3L2 32L-8 28Z', ivory)
      })
      motes(c, t, 24, red, 91)
      break
    case 'milestone':
      pose(c, 0, 40, 1, 0, () => ripple(c, t, jade, 5))
      for (let i = 0; i < 7; i++) {
        crane(c, -112 + 207 * t + 32 * sin(i * 4), 19 - i * 14 - 20 * sin(PI * t), 32 - 3 * i, t * 2 + i)
      }
      motes(c, t, 38, gold)
      break
    case 'focus':
      halo(c, 0, 0, 83, jade)
      for (let i = 0; i < 4; i++) arc(c, (62 + i * 9) * open, i % 2 ? gold : deep, 1.3, a + i, 4.1)
      taiji(c, 43 * open, a * .6)
      motes(c, t * .8, 51, sea, 96, true)
      break
    case 'lake':
      halo(c, 0, -14, 66, '#78c6c1', ivory)
      dot(c, 0, -19, 32 * open, ivory)
      pose(c, 0, 26, 1, 0, () => ripple(c, t, deep, 6))
      crane(c, 130 * t - 65, -13 - 28 * sin(PI * t), 32, t)
      break
    case 'wind':
      pose(c, 0, 0, 1, -.31, () => breeze(c, t, 26))
      pose(c, 0, 29, .81, -.43, () => silk(c, t, red))
      break
    case 'night':
      halo(c, 0, 0, 96, '#263e77', night)
      dot(c, 0, -6, 45 * open, ivory)
      dot(c, 17 * open, -16, 42 * open, '#233861')
      leaf(c, 18 * sin(a), 7 + t * 31, 18, t * 3)
      motes(c, t * .56, 42, gold)
      break
    case 'gate':
      halo(c, 0, 0, 95, red, night)
      taiji(c, 42 * open, -a)
      for (let i = 0; i < 8; i++) {
        pose(c, 0, 0, open, i * PI / 4 - t * 3, () => {
          rock(c, 78, 0, 10, a, true)
          crack(c, 92, -28, 40, 8, i + Math.floor(t * 12), flame, 1)
        })
      }
      break
    case 'meridian':
      for (let i = -2; i <= 2; i++) {
        pose(c, 0, 0, .99, i * .44, () => silk(c, t, '#c58531', 99, 29))
      }
      heal(c, t)
      break
    case 'move':
      breeze(c, t, 9)
  }
}
