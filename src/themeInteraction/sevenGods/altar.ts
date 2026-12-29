import { polish } from '../steel'
import type { Pen } from '../arcs/ink'
import { artwork } from './art'
import {
  TAU,
  arc,
  bolt,
  burst,
  chip,
  cream,
  gate,
  glow,
  gold,
  hash,
  ice,
  polygon,
  ring,
  rise,
  scope,
  smooth,
  star,
  washRing
} from './particles'

const { cos, sin } = Math

const thunderEdge = new Path2D('M-136 0L18 -14L49 0L18 14Z')

export function thunderSwords(g: Pen, t: number) {
  const violet = '#9963ff'
  const impact = t - 1.68
  const spread = rise(t, 0, 0.64)
  const strike = smooth(t, 1.28, 1.68)
  const radius = (94 + 182 * spread) * (1 - strike)
  const spin = -2.2 * spread - t * 0.95 - 1.2 * strike
  const phase = Math.floor(t * 16)
  scope(g, gate(t, 0, 0.24, 1.66, 2.13), () => {
    glow(g, 0, 0, 476, 476, violet, 0.78)
    ring(g, spin, radius, 1, 0, violet, 19)
    ring(g, spin * 1.4, radius * 0.54, 1, 0, gold, 12)
    star(g, 0, 0, 46 + 83 * strike, cream, 1)
    for (let i = 0; i < 7; i++) {
      const angle = spin + (i * TAU) / 7
      const next = angle + (3 * TAU) / 7
      const x = radius * cos(angle)
      const y = radius * sin(angle)
      scope(g, gate(t, 0.04 * i, 0.23 + 0.06 * i, 1.48, 1.7), () => {
        polygon(g, [x, y, radius * cos(next), radius * sin(next)], null, '#dabfffcc', 1.6)
        if (t > 0.8) bolt(g, x, y, 0, 0, 31, i * 87 + phase, violet, 1.3)
      })
      scope(g, gate(t, i * 0.04, 0.34 + i * 0.04, 1.62, 1.82), () => {
        g.translate(x, y)
        g.rotate(angle)
        g.scale(spread, spread)
        glow(g, 0, 0, 179, 68, violet, 0.85)
        polish(g, thunderEdge, {
          root: [32, 0], tip: [-136, 0], halfWidth: 14,
          shadow: '#351774', tint: '#8855f3', light: '#fff6ff'
        })
        polygon(g, [23, -48, 50, -14, 116, 0, 50, 14, 23, 48, 32, 0], gold, cream, 2)
        polygon(g, [30, -30, 49, -7, 99, 0, 49, 7, 30, 30, 42, 0], '#4b1987')
        polygon(g, [29, 0, 41, -10, 65, 0, 41, 10], gold, cream, 1.6)
        star(g, 41, 0, 24, cream, 0.84)
      })
    }
  })
  if (impact < 0) return
  scope(g, 1 - smooth(impact, 0.1, 0.81), () => {
    glow(g, 0, 0, 192, 793, violet)
    star(g, 0, 0, 211, cream, 1)
    for (let i = 0; i < 7; i++) {
      const a = i * TAU / 7 - 0.42
      bolt(g, 0, 0, 570 * cos(a), 570 * sin(a), 64, phase + 12 * i, violet, 2)
    }
  })
  washRing(g, impact / 1.22, 648, 0, 0.63, violet)
  burst(g, impact / 1.49, 0, 0, gold, 218, 566, 71, 1, 95)
}

function orbiters(g: Pen, t: number, spin: number) {
  const frame = Math.floor(t * 26),
    rot = spin * (0.66 * t + 0.87 * smooth(t, 1.11, 1.8))
  for (let j = 0; j < 3; j++) {
    const angle = rot + (j * TAU) / 3 - 0.5
    const d = 258 + 139 * (1 - rise(t, 0.28 + j * 0.14, 1.26)) - 244 * smooth(t, 1.36, 1.69)
    const x = cos(angle) * d,
      y = sin(angle) * d * 0.87
    scope(g, gate(t, 0.24 + j * 0.12, 0.5 + j * 0.12, 1.67, 1.79), () => {
      for (let i = 0; i < 30; i++) {
        const z = i / 30,
          h = angle - spin * z * 0.81,
          r = d + z * z * (62 + sin(t * 8) * 38)
        glow(g, cos(h) * r, sin(h) * r * 0.87, 32 - 23 * z, 27 - 21 * z, '#ff7223', 0.6 * (1 - z))
      }
      star(g, x, y, 42, gold, 0.71)
      glow(g, x, y, 26, 52, '#ff7c12', 0.48)
      scope(g, 1, () => {
        g.translate(x, y)
        g.rotate(angle)
        polygon(g, [-36, 0, 4, -10, 25, 0, 5, 10], cream, '#fff7a8', 2)
        polygon(g, [-24, 0, 2, -7, 21, 0, 2, 7], '#ff6520')
        polygon(g, [-15, 0, 2, -3, 16, 0, 2, 3], '#fffcc6')
      })
      if (t > 0.86)
        scope(g, smooth(t, 0.83, 1.07), () => {
          bolt(g, x, y, x * 0.095, y * 0.095, 19, frame + 8 * j, ice, 1.15)
          bolt(g, x, y, x * 0.09, y * 0.09, 10, frame + 111 * j, gold, 0.58)
        })
    })
  }
}

export function altar(g: Pen, t: number, spin: number) {
  const pulse = sin(t * 17),
    frame = Math.floor(t * 14),
    h = t - 1.68
  const size =
    0.48 +
    0.5 * rise(t, 0, 0.69) -
    0.09 * smooth(t, 1.36, 1.66) +
    0.16 * rise(t, 1.68, 1.99) +
    0.14 * smooth(t, 2.1, 3.05)
  const rot =
    spin * (0.84 * rise(t, 0, 1.34) + 0.65 * smooth(t, 0.8, 1.68) + 0.92 * rise(h, 0, 1.52))
  scope(g, gate(t, 0, 0.32, 2.1, 3.08), () => {
    g.scale(size, size)
    glow(g, 0, 0, 610, 301, '#0cfdc8', 0.37)
    scope(g, 0.98, () => {
      g.beginPath()
      g.rect(-512, -226, 1024, 464)
      g.arc(0, 0, 221, 0, TAU, true)
      g.clip('evenodd')
      if (artwork) g.drawImage(artwork.altar, -512, -226)
    })
    scope(g, 1, () => {
      g.rotate(rot)
      if (artwork) g.drawImage(artwork.halo, -241, -226)
    })
    scope(g, smooth(t, 0.06, 0.49), () => {
      g.beginPath()
      g.arc(0, 0, 170, 0, TAU)
      g.arc(0, 0, 75, 0, TAU, true)
      g.clip()
      g.rotate(-rot * 1.77)
      if (artwork) g.drawImage(artwork.inner, -174, -174)
    })
    scope(g, 1, () => {
      g.rotate(rot * 0.4)
      for (let i = 0; i < 72; i++) {
        g.rotate(TAU / 72)
        g.fillStyle = i % 6 ? ice + '99' : cream
        g.fillRect(-0.64, -255, 1.3, i % 6 ? 5 : 16)
        if (i % 6 === 0) polygon(g, [0, -276, 5, -263, 0, -251, -5, -263], gold + '37', cream, 0.9)
      }
    })
    arc(g, 0, 0, 247, 0, TAU, ice + 'b2', 1.1)
    arc(g, 0, 0, 260, 0, TAU, gold + '71', 1)
    ring(g, spin * t * 1.16, 230, 1, 0, ice, 19)
    ring(g, -spin * t * 0.82, 103, 1, 0, gold, 13)
    ring(g, -spin * t, 375, 0.264, -0.32, ice, 15, 52)
    ring(g, spin * t, 413, 0.21, 0.22, ice, 12, 32)
    for (let i = 0; i < 33; i++) {
      const k = i * 3.7,
        a = k + rot * 0.29,
        r = (284 + hash(k + 1) * 205) * (1 + rise(h, 0, 1.4))
      chip(
        g,
        r * cos(a),
        r * sin(a) * 0.67,
        hash(k + 2) * 14 + 2,
        k + t * 0.37,
        t * 1.52 + i,
        i,
        '#75d6be'
      )
    }
    glow(g, 0, 0, 85, 130, gold, 0.12 + pulse * 0.06)
    scope(g, 1, () => {
      g.globalCompositeOperation = 'source-over'
      if (artwork) g.drawImage(artwork.core, -34, -106)
    })
    star(g, 0, 0, 31 + 8 * pulse, cream, 0.36)
  })
  orbiters(g, t, spin)
  if (h >= 0) {
    scope(g, 1 - smooth(h, 0.04, 0.62), () => {
      glow(g, 0, 0, 440, 320, ice, 0.81)
      star(g, 0, 0, 265, cream, 1)
      glow(g, 0, 0, 38, 900, cream, 0.93)
      for (let j = 0; j < 3; j++) {
        const a = (j * TAU) / 3 + spin * 0.82
        bolt(g, 0, 0, 510 * cos(a), 510 * sin(a), 36, j + frame, ice, 2.83)
      }
    })
    washRing(g, h / 0.92, 665, 0, 0.89, ice, 2)
    washRing(g, (h - 0.08) / 1.28, 827, 0, 0.31, cream)
    burst(g, h / 1.4, 0, 0, ice, 203, 661, 44, 1, 82)
    burst(g, h / 1.43, 0, 0, gold, 124, 533, 563, 0.64, 112)
  }
}
