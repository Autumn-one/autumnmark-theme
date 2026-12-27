import { ease, fill, glint, oval, stroke, trace, turn, wash, type Pen } from '../arcs/ink'
import type { Loop } from '../pointerPath'
import { amethyst, both, burst, butterfly, cos, flare, gold, noise, phase, PI, ruby, sin } from './symbols'

// The drawn loop is in CSS pixels. Keep its actual shape until the summoning circle takes over.
export function outline(c: Pen, loop: Loop, t: number, scale: number) {
  if (!loop.trace || t >= 0.38) return
  const color = loop.spin > 0 ? ruby : amethyst
  c.save()
  c.globalAlpha *= 1 - phase(t, 0.18, 0.38)
  const blend = ease(t / 0.34)
  c.beginPath()
  for (const point of loop.trace) {
    const x = point.x - loop.x
    const y = point.y - loop.y
    const r = (1 - blend) / scale + 145 * blend / Math.max(1, Math.hypot(x, y))
    c.lineTo(x * r, y * r)
  }
  c.closePath()
  trace(c, color + '49', 13)
  trace(c, color, 4.5)
  trace(c, '#ffe9fa', 1.3)
  c.restore()
}

export function soul(c: Pen, t: number, origin: number) {
  const absorb = phase(t, 0, 0.63)
  const shock = phase(t, 0.6, 1)
  const core = ease(t * 3) * (1 - shock ** 3)
  wash(c, 0, 0, 208, '#450523bc')
  for (let i = 0; i < 3; i++) {
    const r = 145 - 90 * absorb ** 2 + 118 * ease(shock) + i * 7
    c.save()
    c.rotate(origin + t * 3 + i * 0.5)
    c.setLineDash(i === 0 ? [1, 6] : i === 1 ? [25, 12, 2, 12] : [100, 17])
    oval(c, 0, 0, r, r, i === 1 ? '#ffbb7d' : '#ff356294', i ? 1.8 : 3.5)
    c.restore()
  }
  for (let i = 0; i < 13; i++) {
    const p = phase(t, i * 0.008, 0.5 + (i % 4) * 0.04)
    if (p >= 1) continue
    c.save()
    c.globalAlpha *= 1 - p ** 5
    const a = origin + i * turn / 13
    const spiral = (v: number) => {
      const angle = a + 4.8 * v ** 1.4
      const d = (149 + 17 * sin(i * 13 + v * 7)) * (1 - v ** 2)
      return [cos(angle) * d, sin(angle) * d] as const
    }
    c.beginPath()
    for (let k = 0; k <= 24; k++) c.lineTo(...spiral(Math.max(0, p - k / 110)))
    trace(c, '#ff1b4846', 8)
    trace(c, i % 3 ? '#ff607b' : '#ffdd9d', 1.4)
    butterfly(c, ...spiral(p), 12 + i % 4 * 4, t * 35 + i, a + p * 5 + PI)
    c.restore()
  }
  const spread = ease(phase(t, 0.47, 0.74))
  soulLight(c, t, (18 * core + 105 * spread) * (1 - shock ** 5))
  if (shock > 0) {
    burst(c, shock, 264, ruby, 64)
    flare(c, 0, 0, 118 * (1 - shock) ** 3, gold)
    oval(c, 0, 0, 230 * ease(shock), 36 * ease(shock), '#ff6784aa', 4 - 3.5 * shock)
  }
}

function soulLight(c: Pen, t: number, radius: number) {
  wash(c, 0, 0, radius * 1.7, '#ff084cb8')
  butterfly(c, 0, 0, radius, t * 20 - 0.8)
  glint(c, 0, 0, radius * 0.42, '#fff4c5')
}

function discharge(c: Pen, x: number, y: number, endX: number, endY: number, seed: number, power: number) {
  const dx = endX - x
  const dy = endY - y
  const length = Math.hypot(dx, dy)
  c.beginPath()
  c.moveTo(x, y)
  for (let i = 1; i <= 18; i++) {
    const a = i / 18
    const wave = sin(PI * a) * noise(i + seed * 13) * 0.13
    const px = x + dx * a - dy * wave
    const py = y + dy * a + dx * wave
    c.lineTo(px, py)
    if (i % 5 === 0) {
      const d = length * noise(seed + i) * 0.16
      c.lineTo(px + dx / 12 + d, py + dy / 10)
      c.lineTo(px + dx / 8 + d, py + dy / 6 + d)
      c.moveTo(px, py)
    }
  }
  trace(c, '#9a2aff4c', 18 * power)
  trace(c, '#b453ffb5', 6 * power)
  trace(c, '#fcf4ff', 2.1 * power)
}

export function thunder(c: Pen, t: number, origin: number) {
  const rise = ease(t * 3.2)
  const strike = phase(t, 0.39, 1)
  const step = Math.floor(t * 25)
  wash(c, 0, 0, 232 * rise, '#450892cc')
  for (let i = 0; i < 10; i++) {
    const a = origin - i * turn / 10 - 1.4 * rise - t
    const r = 146 + 22 * sin(6 * t)
    c.beginPath()
    c.arc(0, 0, r, a - 0.54, a)
    trace(c, '#9e43ff65', 11)
    trace(c, '#e4bdff', 1.7)
    if (i % 2 === 0) discharge(c, cos(a) * r, sin(a) * r, 0, 0, i + step, 0.45)
  }
  c.save()
  c.translate(0, 70 * (1 - rise) + 15)
  c.scale(rise, rise)
  both(c, () => {
    const horn = 'M23 48C77 13 148 -44 98 -168Q203 -61 124 34L54 80Z'
    fill(c, '#160d2a', horn)
    fill(c, '#54247d', 'M98 -168Q202 -46 73 49Q169 -56 98 -168')
    stroke(c, '#d998ff', 2.4, horn)
    stroke(c, amethyst, 2, 'M40 56 95 15 79 14 116 -24 98 -16 132 -62 115 -48 132 -93')
    for (let i = 0; i < 4; i++) {
      const p = i / 4
      c.save()
      c.translate(101 + 36 * sin(p * PI), 20 - p * 166)
      c.rotate(0.96 - p * 1.55)
      stroke(c, '#9952d6', 1.5, 'M-22 -5L-5 2 0 -2 20 4')
      c.restore()
    }
    flare(c, 98, -168, 34 + 12 * sin(23 * t), amethyst)
  })
  if (t > 0.21) discharge(c, -98, -168, 98, -168, step, 1.2)
  c.restore()
  if (strike > 0) {
    const y = -153 + 304 * ease(strike * 4)
    for (const side of [-1, 1]) {
      discharge(c, side * 98, -153, 0, y, step + side, 2.7 - strike * 2)
      discharge(c, side * 98, -153, side * (200 + noise(step) * 74), y * 0.85, step - side, 0.82)
    }
    flare(c, 0, y, 80 * (1 - strike) + 18, amethyst)
    oval(c, 0, y, 232 * ease(strike), 37 * ease(strike), '#dfaeff', 3 - strike * 2.5)
    burst(c, phase(strike, 0.12, 1), 211, amethyst)
  }
}
