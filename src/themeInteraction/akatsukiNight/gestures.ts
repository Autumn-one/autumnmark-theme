import { dot, ease, fill, glint, stroke, trace, turn, unit, wash, type Pen } from '../arcs/ink'
import type { Design, Shape } from '../designs/motion'
import { circle } from './circles'
import { bloodMoon, ember, fade, feather, rain, raven, ripple } from './ink'

const { cos, sin } = Math

const charge: Shape = (c, { a, t }) => {
  wash(c, 0, 0, 36, '#ff24496e')
  for (let i = 0; i < 10; i++) {
    const p = (a * 0.21 + i * 0.31) % 1
    const angle = a * 0.77 + i * 2.4 + p * 1.8
    const r = 45 - 36 * p
    c.save()
    c.globalAlpha *= sin(p * Math.PI)
    feather(c, r * cos(angle), r * sin(angle), 9 + 14 * p, angle + 1.93)
    c.restore()
  }
  c.rotate(a * 0.7)
  for (let i = 0; i < 2; i++) {
    c.rotate(Math.PI)
    c.beginPath()
    c.arc(0, 0, 14 + 1.6 * sin(a * 4), 0, Math.PI * (0.12 + 0.85 * t))
    trace(c, '#ff976b', 0.81)
  }
  glint(c, 0, 0, 4 + 6 * t, '#ffe5b6')
}

const release: Shape = (c, { t, power }) => {
  const flight = ease(t)
  const count = 3 + Math.round(power * 4)
  wash(c, 0, 0, 44 * flight, '#ff623e92')
  for (let i = 0; i < count; i++) {
    const angle = i * turn / count + flight * 0.82
    const r = (26 + 7 * sin(i * 7)) * flight
    raven(c, r * cos(angle), r * sin(angle) - flight * 8, 18 + (i % 4) * 5, 16 * t + i, cos(angle) * 0.8)
  }
  for (let i = 0; i < 18; i++) {
    const angle = i * 2.4 + t * 1.6
    const r = (42 + 8 * sin(i * 8)) * ease(t * 1.3) - 15 * t
    feather(c, r * cos(angle), r * sin(angle) + 12 * t * t, 11 + i % 5, angle + 4 * t)
  }
  glint(c, 0, 0, 16 * (1 - flight), '#fff7db')
}

const middle: Shape = (c, { t }) => {
  const strike = fade(t, 0.08, 0.2) * (1 - fade(t, 0.29, 0.59))
  for (let i = 0; i < 3; i++) {
    const p = (1.2 * t + i / 3) % 1
    c.save()
    c.globalAlpha *= sin(p * Math.PI)
    ripple(c, 0, 20, 6 + 40 * p, -10 * t + i)
    c.restore()
  }
  c.save()
  c.globalAlpha *= strike
  wash(c, 0, 5, 47, '#637fffde')
  const bolt = 'M12 -49L9 -40L11 -39L5 -34L6 -32L1 -29L3 -28L-6 -14L0 -16L-2 -10L-1 -8L-9 0L-5 -1L-6 4L-2 10L-3 13L0 20'
  const forks = 'M-4 -17L-10 -19L-13 -25L-16 -24L-20 -31L-29 -36M-13 -25L-12 -30L-16 -36M4 -32L15 -31L17 -34L21 -33L30 -41M-6 -1L5 -4L9 -10L13 -10L18 -16L27 -17M9 -10L8 -16L12 -20M-5 7L-10 5L-18 9L-26 6'
  stroke(c, '#456bff3f', 4.3, bolt)
  stroke(c, '#649aff9e', 1.4, bolt)
  stroke(c, '#f1faff', 0.46, bolt)
  stroke(c, '#90b8ff', 0.25, forks)
  wash(c, 0, 19, 13, '#c4fbff')
  glint(c, 0, 19, 7, '#ffffff')
  c.restore()
  const flight = ease((t - 0.16) / 0.77)
  for (let i = 0; i < 14; i++) {
    const angle = i * 2.4
    const x = cos(angle) * 44 * flight
    const y = 20 - (30 + 28 * sin(angle)) * flight + 12 * t * t
    feather(c, x, y, 14 * flight, angle + 6 * t, rain)
  }
  raven(c, -7 * flight, 20 - 36 * flight, 74 * flight, 13 * t, -0.21, rain)
}

const combo: Shape = (c, { t, power }) => {
  const open = ease(3.6 * t)
  bloodMoon(c, 0, -5, (12 + power * 6) * open)
  for (let i = -3; i <= 3; i++) {
    const angle = i * 0.41 * open + Math.PI / 2
    feather(c, 28 * cos(angle), 31 * sin(angle) - 6, 26 * open, angle)
  }
  raven(c, 0, -4, 63 * open, 12 * t, 0.2 * sin(t * turn))
}

const wheel: Shape = (c, { a, power }) => {
  for (let i = 0; i < 12; i++) {
    const p = (i * 0.618 + a * 0.09) % 1
    const y = 38 * sin(i * 7) + 5 * sin(8 * p + i)
    c.save()
    c.globalAlpha *= sin(p * Math.PI)
    c.translate(94 * p - 47, y)
    c.rotate(0.33 * cos(8 * p + i))
    if (i % 3 === 0) feather(c, 0, 0, 16 + power * 7, a * 0.18 + i)
    else stroke(c, i % 2 ? '#ff929fb5' : '#b8d7ffbd', 0.52, 'M-12 0H3')
    c.restore()
  }
}

const flick: Shape = (c, { t }) => {
  const x = -36 + 76 * t
  c.translate(x, 0)
  wash(c, -2, 0, 25, '#e7355c85')
  stroke(c, ember, 1.2, 'M-86 0Q-42 -6 1 0')
  stroke(c, '#ffcc97', 0.66, 'M-60 6L0 0')
  for (let i = 0; i < 5; i++) {
    feather(c, -i * 12, 12 * sin(i + t * 5), 12, i + t * 3)
  }
  raven(c, 0, 0, 54, 9 * t, 1.19)
}

function crossing(enter: boolean): Shape {
  return (c, { t }) => {
    for (let i = 0; i < 5; i++) {
      const p = unit(t * 1.32 - i * 0.08)
      const x = (enter ? p : 1 - p) * 96 - 48
      const y = sin(i * 7 + p * 2) * (18 + i * 5)
      c.save()
      c.globalAlpha *= sin(Math.PI * p)
      if (enter) raven(c, x, y, 18 + 5 * i, i * 3 + t * 14, 0.92 + 0.23 * cos(i))
      else feather(c, x, y, 24 + 3 * i, -p * 4 + i, rain)
      c.restore()
    }
  }
}

function watch(c: Pen, a: number) {
  wash(c, 0, -9, 37, '#fe2b4b6b')
  fill(c, '#fa4e56', 'M-19 -20A21 21 0 1 0 13 -26A18 18 0 1 1 -19 -20Z')
  stroke(c, '#db7387', 0.64, 'M-45 20L-13 13L10 14L29 8L41 -1M17 12L24 1L24 -6M29 8L38 7')
  fill(c, '#110f22', 'M-45 20L-13 13L10 14L29 8L41 -1L30 10L11 17L-16 16Z')
  c.save()
  c.translate(0, 12)
  c.scale(1, 1 + 0.035 * sin(1.8 * a))
  const body = 'M-9 -22Q-17 -9 -7 -3L-8 0H-5L-4 -3L-1 -2L1 0H4L2 -3L21 9L16 1L21 4L9 -10Q5 -22 -2 -23Z'
  fill(c, '#0b0a17', body)
  stroke(c, '#ae7792', 0.67, body)
  stroke(c, '#52506b', 1.1, 'M-3 -14Q1 -16 8 -8M-4 -12L10 -4M-4 -9L6 -4')
  c.translate(-6, -21)
  c.rotate(0.22 * sin(a * 1.1))
  const head = 'M-12 0L-5 -4Q-1 -11 5 -6L8 2L-3 5L-5 0Z'
  fill(c, '#0b0a17', head)
  stroke(c, '#ff9d99', 0.7, 'M-12 0L-5 -4Q-1 -11 5 -6')
  wash(c, -1, -3, 4, '#ff1429')
  dot(c, -1, -3, 1.1, '#ffe6d6')
  c.restore()
}

export const nightGestures: Omit<Design, 'selection'> = {
  charge, release, circle, middle, combo, wheel, flick,
  stroke(c, { i, a }) {
    stroke(c, '#ff667a96', 0.7, 'M-16 0Q-4 3 16 0')
    feather(c, 0, 2 * sin(i + a), 25, 0.52 * sin(i * 7 + a), i % 4 === 0 ? rain : ember)
  },
  arrival: crossing(true),
  departure: crossing(false),
  dwell(c, { a, t }) {
    c.translate(10, -6 * ease(t * 4))
    c.scale(0.8, 0.8)
    watch(c, a)
  }
}
