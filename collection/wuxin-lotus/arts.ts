import { clamp, ease, noise, tau, type Pen, type Rect } from './api'
import { at, bronze, cinnabar, dot, flame, glow, gold, ink, jade, leaf, light, lotus, mala, pearl, ramp, ring, ripple, scatter, shape, star } from './ink'
import { ferry, flakes, lantern, moon, scroll, snowfallBell, temple } from './journey'
import { casket, gather, stillSwords, strike } from './seals'
import type { Action, Cast } from './techniques'
import { dance, demonEye, halo, prajna } from './visions'

export function underline(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, width, height] of rows) {
    if (width < 3 || height < 4 || height > 120) continue
    const end = x + width * ease(t * 2.75)
    const line = y + height - 1
    c.fillStyle = bronze
    c.fillRect(x, line, end - x, 1.3)
    for (let i = 0; i * 15 < end - x; i++) pearl(c, x + i * 15, line, 2.2, i % 6 ? ink : cinnabar)
    leaf(c, end, line, 9, .93)
  }
}

function sleeve(c: Pen, t: number, a: number, split: boolean) {
  at(c, 0, 0, ease(t * 6), a, () => {
    for (const side of split ? [1, -1] : [1]) {
      c.save()
      c.scale(1, side)
      c.translate(0, split ? 7 + 27 * ease(t * 1.5) : 0)
      shape(c, 'M-105-3C-9-62 1 35 111-7Q64 41-2 8Q-48-21-105-3Z',
        ramp(c, 70, 3, ['#fff6de00', split ? '#86cdbd' : light, '#fff9df', split ? jade : gold]), bronze, 1.2)
      shape(c, 'M-92-3C-3-42-4 43 109-6', null, split ? jade : cinnabar, 1.5)
      const u = ease(t * 1.37)
      glow(c, 205 * u - 100, 13 * Math.sin(t * tau), 26)
      star(c, 205 * u - 100, 13 * Math.sin(t * tau), 16, gold)
      c.restore()
    }
  })
}

function blessing(c: Pen, t: number) {
  for (let i = 0; i < 19; i++) {
    const u = clamp(t * 1.46 - .46 * noise(i))
    const x = (noise(i + 4) - .5) * 207 + 8 * Math.sin(i + t * 4)
    lantern(c, x, 109 - u * (167 + noise(i + 36) * 68), (.15 + .29 * noise(i + 19)) * Math.sin(u * Math.PI), t)
  }
  lantern(c, 0, 65 - t * 130, 1.14 * ease(t * 4), t)
  scatter(c, t, 43, gold)
}

function hearing(c: Pen, t: number) {
  for (const s of [-1, 1]) {
    c.save()
    c.scale(s, 1)
    for (let i = 0; i < 5; i++) {
      const radius = 39 + i * 10 + ease(t) * 28
      const span = 1.82 - i * .23
      ring(c, radius, i % 2 ? jade : gold, 2.9 - i * .37, -span / 2, span)
      star(c, radius, 0, 6, light)
    }
    c.restore()
  }
  lotus(c, 0, 18, 50, t * 3)
  flame(c, 0, -35, 15)
}

function journey(c: Pen, t: number) {
  const u = ease(t * 2.8)
  for (let i = 0; i < 3; i++) {
    const a = tau * i / 3 + u * 2.7 + t * 1.5
    const color = [jade, cinnabar, bronze][i]
    ring(c, 68 * u, color, 3, a - 1.8, 1.78)
    ring(c, 62 * u, gold, .88, a - 1.97, 1.72)
    const x = 68 * u * Math.cos(a)
    const y = 68 * u * Math.sin(a)
    glow(c, x, y, 21)
    lotus(c, x, y + 11, 26, u, color)
  }
  flame(c, 0, 0, 22)
}

function wind(c: Pen, t: number, up: boolean) {
  if (up) flakes(c, t, true, 35)
  for (let i = 0; i < (up ? 4 : 7); i++) {
    const y = (clamp(t * 1.42 - i * .062) - .5) * (up ? -198 : 198)
    const x = Math.cos(t * 5 + i) * 21 + (i - (up ? 1.5 : 3)) * 21
    if (up) leaf(c, x, y, 29, 2 * t + i, jade)
    else {
      c.fillStyle = ramp(c, 0, 98, ['#ffd96d00', gold, '#ffecb900'])
      c.fillRect(x, y - 63, 1.1, 66)
      pearl(c, x, y, 5.4, i % 3 ? ink : cinnabar)
      star(c, x, y - 1, 3.8)
      if (i % 3 === 0) flame(c, x, y + 18, 8)
    }
  }
}

export function draw(c: Pen, kind: Action, t: number, cast: Cast) {
  const a = cast.angle ?? 0
  switch (kind) {
    case 'clockwise': return prajna(c, t, a)
    case 'counterclockwise': return dance(c, t, a)
    case 'context': return demonEye(c, t)
    case 'middle': return casket(c, t, true)
    case 'charge': return gather(c, t)
    case 'release': return strike(c, t)
    case 'click':
      ripple(c, 0, 19, 98, t)
      glow(c, 0, -5, 50)
      lotus(c, 0, 18, 23 + 44 * ease(t * 2.8), t * 2.4)
      scatter(c, t, 21, cinnabar, 84)
      return
    case 'move':
      for (let i = 0; i < 4; i++) {
        const u = clamp(t * 1.46 - i * .17)
        if (u === 0 || u === 1) continue
        const x = i * 54 - 83
        const y = Math.cos(i * 2.5) * 26
        ripple(c, x, y, 56, u)
        lotus(c, x, y, 29, u * 3, jade)
      }
      return
    case 'arrival': return temple(c, t, true)
    case 'departure': return ferry(c, t)
    case 'double': return hearing(c, t)
    case 'combo': return journey(c, t)
    case 'cascade': return stillSwords(c, t, false)
    case 'flick': return sleeve(c, t, a, false)
    case 'stroke': return sleeve(c, t, a, true)
    case 'wheel': return wind(c, t, false)
    case 'rise': return wind(c, t, true)
    case 'dwell': return snowfallBell(c, t)
    case 'selection':
      at(c, 0, 0, 1, -.18, () => {
        mala(c, t, 87, 36, .36)
        lotus(c, 0, 26, 49, t * 2.7)
      })
      return
    case 'all': return scroll(c, t, false)
    case 'input':
      dot(c, 0, 0, 6 * (1 - t), cinnabar)
      leaf(c, 5, -8 * t, 27, ease(t) * 1.3)
      star(c, -7, 3 - 33 * t, 9, gold)
      return
    case 'task':
      lantern(c, 0, 32 - 74 * t, 1.29 * ease(4 * t), t)
      ripple(c, 0, 41, 66, t, gold)
      return
    case 'save': return scroll(c, t, true)
    case 'milestone': return blessing(c, t)
    case 'focus': return moon(c, t)
    case 'temple': return temple(c, t, false)
    case 'coffin': return casket(c, t, false)
    case 'mirror':
      halo(c, 88 * ease(t * 4), t * 1.4, 15, cinnabar)
      at(c, 0, 0, .68, 0, () => demonEye(c, t))
      return
    case 'mudra': return stillSwords(c, t, true)
    case 'vow':
      at(c, 0, 0, ease(3 * t), .34 * Math.cos(t * tau), () => {
        mala(c, 3 * t, 97, 42, .5)
        for (let i = 0; i < 5; i++) {
          const x = i * 27 - 54
          const y = 35 - 89 * t + 16 * Math.cos(i + 3 * t)
          leaf(c, x, y, 35, i + t * 3)
        }
        flame(c, 0, 0, 19)
      })
      return
    case 'return':
      flakes(c, t, false, 59)
      at(c, 0, -12, ease(t * 3), 0, () => {
        dot(c, 0, 0, 59, '#fff3d8da')
        ring(c, 59, gold, 2)
        shape(c, 'M-112 54L-70 2L-42 18L-12-35L16 3L36-16L116 54Z', ramp(c, 0, 47, [ink, jade, '#ecfaf2']))
        shape(c, 'M-35 6L-12-35L16 3L-7-12L-14 0L-17-12Z', light)
        lotus(c, 0, 74, 47, t * 2)
      })
  }
}
