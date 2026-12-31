import { clamp, ease, noise, tau, type Pen, type Rect } from './api'
import { at, bolt, burst, flare, glint, glow, ice, ink, jade, line, mint, path, rain, ring, ripple, shard, stroke } from './ink'
import { detonate, eclipse, forge, lance, throwLance, wings } from './release'
import { ashes, beam, gate, moon, palace, vista } from './realm'
import type { Action, Cast } from './techniques'
import { trace } from './trail'

export function underline(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, width, height] of rows) {
    const end = x + width * ease(t * 1.4)
    const base = y + height + 1
    line(c, x, base, end, base, jade, 1.6)
    line(c, x, base + 1, end, base + 1, mint, 1.1)
    shard(c, x, base, 4, Math.PI / 2)
    glint(c, end, base, 8, jade, -.13)
  }
}

function four(c: Pen, t: number, seal: boolean) {
  const e = ease(t * 2.6)
  if (seal) {
    at(c, 0, 0, Math.PI / 4, 1, () => {
      const r = 48 * e
      c.strokeStyle = jade
      c.lineWidth = 3.4
      c.strokeRect(-r, -r, r * 2, r * 2)
      c.fillStyle = ink
      c.fillRect(4 - r, 4 - r, r * 2 - 8, r * 2 - 8)
    })
  } else {
    glow(c, 0, 0, 83)
    ring(c, 67, ink, 3, -1.3, e * tau)
    ring(c, 73, jade, 1.6, 2 + t * 3, 4.8)
    burst(c, t, 32, 118, true)
  }
  at(c, 0, 0, 0, e, () => {
    path(c, 'M4-46H21L16 4H33L28 13H15L12 31 23 38H-13L-3 31 0 13H-36ZM2 4 8-33-24 4Z', seal ? mint : ink, seal ? ice : mint, 1)
    glint(c, 16, 7, 26, ice, -.21)
  })
}

function cut(c: Pen, t: number, a: number, tail: boolean) {
  at(c, 0, 0, a, 1, () => {
    const p = ease(t * 1.65)
    if (tail) {
      const y = -72 * Math.sin(t * Math.PI)
      c.beginPath()
      c.moveTo(-105, 0)
      c.bezierCurveTo(-45, y, 44, -y, p * 199 - 100, 0)
      stroke(c, ink, 6)
      stroke(c, jade, 1.1)
      shard(c, p * 199 - 100, 0, 24, -.3, ink)
      glint(c, p * 199 - 83, -6, 15, mint)
    } else {
      for (let i = 0; i < 5; i++) {
        const y = (i - 2) * 8
        shard(c, (p - .6) * 91, y, p * (109 - Math.abs(y) * 2), -.04, i % 2 ? jade : ink)
      }
      line(c, -106, 4, p * 221 - 106, -4, mint, 2.7)
      glint(c, p * 202 - 103, -4, 24, ice, .2)
    }
  })
}

export function draw(c: Pen, kind: Action, t: number, cast: Cast) {
  const a = cast.angle ?? 0
  const p = ease(t * 2.9)
  switch (kind) {
    case 'clockwise': eclipse(c, t, a); break
    case 'counterclockwise': detonate(c, t, a); break
    case 'click':
      burst(c, t, 33, 110)
      ripple(c, t, 86, .88)
      flare(c, t, 21 * Math.sin(Math.PI * t) + 6)
      break
    case 'context': beam(c, t, cast.angle ?? -2.83); break
    case 'middle': vista(c, t); break
    case 'charge': forge(c, t); break
    case 'release': throwLance(c, t); break
    case 'arrival': gate(c, t); break
    case 'departure': ashes(c, t); break
    case 'move': {
      const samples = Array.from({ length: 54 }, (_, i) => {
        const v = (i - 53) / 53
        return { x: -75 + t * 175 + v * 103, y: Math.sin((t * 2 + v) * 3.3) * 42, time: v, beat: i }
      })
      trace(c, samples, 0, 1, 2.5)
      break
    }
    case 'double':
      for (let i = 0; i < 8; i++) {
        const v = i * tau / 8 + (1 - p) * 2
        const d = 19 + (1 - ease(t * 1.56)) * 97
        at(c, Math.cos(v) * d, Math.sin(v) * d, v, 1, () => path(c, 'M-11 0 19-15 31-3 20 16Z', '#d4fff4', jade, 2))
      }
      burst(c, t, 47, 120, true)
      flare(c, t, 11 * p)
      break
    case 'combo':
      for (let i = 0; i < 3; i++) {
        const v = ease((t - .13 * i) * 1.52)
        const x = v * 124 - 58
        const y = (i - 1) * 38
        line(c, x - 58, y + 18, x, y, jade, 3)
        at(c, x, y, 0, .9, () => flare(c, t + i, 15))
      }
      break
    case 'cascade':
      for (let i = -2; i <= 2; i++) {
        const v = clamp((t - noise(i + 7) * .34) * 1.5)
        at(c, i * 35 - 37 + v * 71, -83 + v * 145, 0, 1, () => lance(c, t + i, 1.16, .38))
      }
      break
    case 'flick': cut(c, t, a, false); break
    case 'stroke': cut(c, t, a, true); break
    case 'wheel':
      at(c, 0, 0, a, 1, () => {
        rain(c, t, 44, 91)
        for (let i = 0; i < 3; i++) at(c, -46 + i * 46, 53 + i % 2 * 23, 0, 1, () => ripple(c, t - i * .09, 42, .21))
      })
      break
    case 'dwell': {
      const drop = clamp(t * 1.56) ** 2
      at(c, 0, -55 + 92 * drop, 0, 1 - ease((t - .61) * 5), () => {
        glow(c, 0, 0, 42)
        path(c, 'M0-46Q-3-24-15-3A16 16 0 1 0 15-3Q3-24 0-46Z', jade, ink, 2)
        glint(c, -7, 0, 12, ice, 1.9)
      })
      at(c, 0, 47, 0, 1, () => ripple(c, (t - .54) * 2.2, 87, .26))
      break
    }
    case 'heading':
      at(c, 0, 0, 0, p, () => {
        path(c, 'M-111 0 -39-4 -36-8 -26-2 114-2 Q98 5-26 4L-36 8-38 4Z', ice, ink, 1.6)
        line(c, -23, 2, 103, 0, mint, 2.3)
        glint(c, -58 + t * 163, 0, 28, jade, -.12)
      })
      break
    case 'selection': underline(c, [[-94, -46, 185, 24], [-94, -10, 161, 24], [-94, 26, 119, 24]], t); break
    case 'all':
      for (let i = 0; i < 7; i++) ring(c, 35 + 12 * i * p, i % 2 ? '#165151ab' : jade, 2, t * 3 + i, p * 4.36, .76)
      burst(c, t, 84, 136, true)
      flare(c, t, 24, true)
      break
    case 'input':
      for (let i = 0; i < 10; i++) shard(c, p * (6 + noise(i) * 85), -p * 63 * noise(i + 43) + 50 * t, (1 - t) * 12, i + t, i % 2 ? jade : ink)
      break
    case 'task':
      at(c, 0, 0, 0, p, () => {
        path(c, 'M0 -53 42 -25 42 23 0 52 -42 23 -42 -25Z', '#133d49', mint, 4)
        path(c, 'M-28-1-18-8-5 6 23-22 30-15-6 24Z', ice)
        glint(c, 20, -21, 26, mint)
      })
      ripple(c, t, 81, 1)
      break
    case 'save': four(c, t, true); break
    case 'milestone': palace(c, t); burst(c, t, 46, 134); break
    case 'focus':
      ring(c, 82, jade, 1.8, -1.3, tau * p)
      moon(c, 62 * p, .23 - t)
      at(c, 0, 59, 0, 1, () => ripple(c, t, 87, .12))
      break
    case 'cuatro': four(c, t, false); break
    case 'cero': beam(c, t, 2.94, false); burst(c, t, 46, 98); break
    case 'murcielago':
      moon(c, 71 * p, .26)
      wings(c, t, .79)
      rain(c, t, 59, 114)
      break
    case 'lanza':
      for (let i = 0; i < 8; i++) {
        const v = i * tau / 8 + t * 2
        bolt(c, 0, 0, 113 * Math.cos(v), 108 * Math.sin(v), .9, Math.floor(t * 13) + i)
      }
      lance(c, t, -.65 + .2 * t, p)
      break
    case 'corazon': ashes(c, t, true); break
  }
}
