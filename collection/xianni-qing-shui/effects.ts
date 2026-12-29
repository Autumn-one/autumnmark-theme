import type { Pen } from './api'
import type { Art } from './arts'
import { blue, bolt, burst, clamp, disk, glint, gold, ice, ink, line, mist, noise, out, pearl, pulse, ramp, red, ring, script, seal, shape, tau, tint } from './ink'
import { current, gale, shelter, singleDragon } from './wind'
import { drop, frozenBolt, icefall, shower } from './rain'
import { mountains, scroll } from './mountains'
import { army, orb } from './souls'

type TrailPoint = { x: number; y: number; opacity: number }

export function trail(c: Pen, lightning: boolean, points: TrailPoint[]) {
  const hue = lightning ? red : blue
  const head = points.at(-1)
  if (!head) return
  c.lineJoin = c.lineCap = 'round'
  for (let i = 1; i < points.length; i++) {
    const p = points[i]
    const prev = points[i - 1]
    const length = Math.hypot(p.x - prev.x, p.y - prev.y)
    const wave = Math.sin((i + p.opacity) * .67) * (1 - p.opacity) * 6
    const d = p.opacity
    if (lightning && length > 18) bolt(c, prev.x, prev.y, p.x, p.y, i, red, 2 * d)
    else {
      line(c, tint(hue, .78 * d), 3.2 * d, prev.x, prev.y, p.x, p.y)
      line(c, tint(lightning ? gold : ice, d), 1.2 * d, prev.x, prev.y + wave, p.x, p.y + wave)
    }
    if (i % 3 === 0) {
      const x = p.x + 9 * Math.sin(i) * (1 - d)
      const y = p.y + (1 - d) ** 2 * 38
      if (lightning) glint(c, x, y, d * 4, gold)
      else drop(c, x, y, d * 3.4)
    }
  }
  c.globalAlpha *= head.opacity
  mist(c, head.x, head.y, 11, hue, .56)
  glint(c, head.x, head.y, 4.5)
}

export function underline(c: Pen, x: number, y: number, width: number, t: number) {
  const end = x + out(t * 1.5) * width
  line(c, blue, 1.5, x, y, end, y)
  line(c, gold, 1, x, y + 2, (x + end) / 2, y + 2)
  drop(c, end, y - 4, pulse(t) * 4.2)
}

function lightning(c: Pen, t: number, art: 'click' | 'double' | 'combo' | 'lightning') {
  const inward = art === 'double'
  const count = art === 'click' ? 6 : art === 'combo' ? 3 : inward ? 8 : 13
  const extent = inward ? 1 - t : out(t * 2.7)
  const phase = Math.floor(t * 12)
  mist(c, 0, 0, 180, red, .34)
  if (art === 'lightning') {
    disk(c, 0, 0, 83 * extent, '#8a0e25')
    seal(c, 124 * extent, t * 2.6, red)
  } else if (inward) {
    for (let i = 0; i < 7; i++) current(c, extent * (81 + 16 * i), t * 8 + i, i % 2 ? red : ink, 2, 21)
  }
  for (let i = 0; i < count; i++) {
    c.save()
    c.rotate(tau * i / count + (art === 'combo' ? .45 : 0))
    const distance = (i % 3 ? 147 : 209) * extent
    const from = art === 'lightning' ? 73 * extent : 0
    bolt(c, from, 0, distance, noise(i) * 30 - 15, i + phase, i % 3 === 1 && art !== 'click' ? ink : red, count < 7 ? 5 : 3)
    if (art === 'combo') {
      mist(c, distance, 0, 50, red, .66)
      glint(c, distance, 0, 21)
    }
    c.restore()
  }
  burst(c, t, red, 34)
  if (art === 'lightning') script(c, '极境', extent * 63, pearl, ink)
  else {
    mist(c, 0, 0, 52, red, .94)
    glint(c, 0, 0, 33 * pulse(t))
    ring(c, 106 * extent, red, 2)
  }
}

function wheel(c: Pen, t: number, direction: number) {
  c.rotate(direction < 0 ? Math.PI : 0)
  c.translate(0, t * 219 - 110)
  for (let i = 0; i < 5; i++) {
    c.save()
    c.translate(0, i * 17 - 30)
    c.scale(1, .34)
    const a = 7 * t + i * .68
    const d = 135 + 15 * Math.cos(i)
    current(c, d, a, i % 2 ? blue : ink, 3.7, 13)
    ring(c, d - 5, gold, 1.6, 1, a + .25, 2.2)
    c.restore()
    drop(c, Math.cos(a) * d, Math.sin(a) * d * .34 + i * 17 - 30, pulse(t) * 8)
  }
}

function imprint(c: Pen, t: number) {
  c.rotate(-.15)
  const w = 128 + 41 * (1 - out(6 * t))
  c.fillStyle = '#b72434'
  c.fillRect(-w / 2, -w * .72, w, w * 1.44)
  c.strokeStyle = '#ffe5bb'
  c.lineWidth = 3
  c.strokeRect(-w / 2 + 5, -w * .72 + 5, w - 10, w * 1.44 - 10)
  script(c, '清水', 76, pearl, red)
  burst(c, t, gold, 32)
}

function legacy(c: Pen, t: number) {
  c.save()
  c.scale(.9, .9)
  scroll(c, t * .58)
  c.restore()
  const grow = out(t * 3)
  seal(c, 180 * grow, -t, '#b67c30')
  for (let i = 0; i < 4; i++) {
    c.save()
    const a = i * tau / 4 - 1.57 + (1 - grow) * 3
    c.translate(Math.cos(a) * 148 * grow, Math.sin(a) * 148 * grow)
    disk(c, 0, 0, 39 * grow, ink)
    ring(c, 36 * grow, gold, 1.6)
    script(c, ['风', '雨', '兵', '山'][i], 46 * grow, pearl, ink)
    c.restore()
  }
  burst(c, ramp(t, .08, .81), gold)
}

export function draw(c: Pen, art: Art, t: number, power = 1, angle = 0) {
  c.lineJoin = c.lineCap = 'round'
  c.globalAlpha *= clamp(t * 15) * (art === 'charge' ? 1 : clamp((1 - t) * 4.8))
  switch (art) {
    case 'clockwise':
      gale(c, t, angle)
      break
    case 'counterclockwise':
      icefall(c, t, angle)
      break
    case 'charge':
    case 'release':
    case 'crags':
      mountains(c, t, art, power)
      break
    case 'click':
    case 'double':
    case 'combo':
    case 'lightning':
      lightning(c, t, art)
      break
    case 'middle':
    case 'pearls':
      army(c, t, art === 'middle')
      break
    case 'context':
      shower(c, t)
      break
    case 'arrival':
      shelter(c, t)
      break
    case 'departure':
      scroll(c, t)
      break
    case 'dragon':
    case 'flick':
      if (art === 'flick') c.rotate(angle)
      singleDragon(c, t, art === 'flick')
      break
    case 'wheel':
      wheel(c, t, angle)
      break
    case 'dwell':
      mist(c, 0, 0, 163, blue, .24)
      drop(c, 0, 6 + 16 * Math.cos(t * tau), 54 * out(4 * t))
      c.translate(0, 99)
      ring(c, 145 * out(t), blue, 3, .22)
      ring(c, 106 * out(t), gold, 2, .21)
      break
    case 'save':
      imprint(c, t)
      break
    case 'reward':
      for (const sign of [-1, 1]) {
        const x = sign * (41 + 101 * (1 - out(t * 1.75)))
        orb(c, x, 0, 46, sign > 0 ? blue : gold)
        current(c, 116, t * 6 + sign * Math.PI / 2, sign > 0 ? blue : gold, 2.68, 12)
      }
      burst(c, t, gold)
      break
    case 'all':
      legacy(c, t)
      break
    case 'drop':
      frozenBolt(c, t)
      break
    case 'selection':
      for (let i = -1; i <= 1; i++) {
        const width = i === 1 ? 183 : 292
        for (let j = 0; j < width / 16; j++) {
          const x = -146 + j * 16
          const y = i * 54
          shape(c, '#43688a88', x, y, x + 11, y, x + 11, y - 16, x, y - 16)
        }
        underline(c, -146, i * 54 + 3, width, t)
      }
      break
    case 'hover':
    case 'stroke': {
      c.scale(2.4, 2.4)
      const points = Array.from({ length: 48 }, (_, i) => {
        const u = t * 2 - 1 + i / 48
        return { x: u * 110 - 66, y: 18 * Math.sin(u * 7), opacity: (i + 1) / 48 }
      })
      trail(c, art === 'stroke', points)
      break
    }
  }
}
