import { clamp, crystal, ease, ember, glow, gold, ice, jade, line, noise, pagoda, phase, ring, spray, star, sword, tau, tint, wake, white, type Pen } from './art'

export const durations = {
  click: 710, context: 1590, double: 1070, charge: 1300, release: 1810, middle: 1770,
  clockwise: 2600, counterclockwise: 2900, hover: 1200, stroke: 1300, flick: 880, wheel: 990,
  arrival: 1700, departure: 1640, dwell: 1350, combo: 1590, selection: 960,
  save: 1200, reward: 1480
}
export type Effect = keyof typeof durations
export const chapters: Effect[] = ['arrival', 'counterclockwise', 'release', 'clockwise', 'middle']

export interface Cast {
  angle?: number
  power?: number
  trace?: { x: number; y: number }[]
}

function wave(c: Pen, t: number, color: string) {
  if (t <= 0 || t >= 1) return
  c.save()
  c.globalAlpha *= 1 - t
  for (let i = 0; i < 4; i++) {
    const r = 218 * ease(t) * (1 - i * .15)
    const a = t * (i % 2 ? 4 : -4) + i * 2
    ring(c, r, a, tint(color, .32), 4, 4, .28)
    ring(c, r - 1, a, i % 2 ? color : white, 1.15, 5, .28)
  }
  glow(c, 0, 0, 172, color, .75, .09)
  c.restore()
}

function strike(c: Pen, t: number, angle: number, color: string) {
  if (t <= 0 || t >= 1) return
  c.save()
  c.rotate(angle)
  const u = ease(t * 2.5)
  c.translate(115 * (u - 1) + 52 * t, 0)
  for (let i = 0; i < 4; i++) {
    wake(c, i === 2 ? gold : color, 22 - i * 4,
      p => [-220 + 372 * p, (p - .54) ** 2 * (120 - i * 23) - i * 4 + 6 * Math.sin(p * 4 + t * 5)])
  }
  glow(c, 0, 0, 178, color, .72, .14)
  sword(c, 17, -4, -.02, 198, color, Math.sin(t * 13) * 12)
  star(c, 121, -5, 17, color)
  c.restore()
}

function rain(c: Pen, t: number, direction: number) {
  const color = direction > 0 ? ice : gold
  for (let i = 0; i < 17; i++) {
    const u = phase(t, .42 * noise(i), .64 + .36 * noise(i))
    if (u <= 0 || u >= 1) continue
    const x = 345 * (noise(i + 11) - .5)
    const y = 205 * (noise(i + 23) - .5)
    c.save()
    c.translate(x, y)
    if (u < .67) {
      const d = (1 - (u / .67) ** 2) * 200
      c.translate(d * .24 * direction, -d * direction)
      line(c, tint(color, .4), 1, 0, 0, 29 * direction, -120 * direction)
      if (i % 3 === 0) sword(c, 0, 0, 1.81 + (direction < 0 ? Math.PI : 0), 64 + noise(i) * 48, color, 8)
      else crystal(c, 0, 0, .24, 13, color)
    } else {
      const impact = phase(u, .67, 1)
      c.globalAlpha *= 1 - impact
      ring(c, 45 * ease(impact), 0, color, 1, tau, .28)
      star(c, 0, 0, 21, color)
    }
    c.restore()
  }
}

function vortex(c: Pen, turn: number, radius: number, spin: number) {
  const color = spin > 0 ? ice : gold
  c.save()
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 108; i++) {
    const depth = noise(i + 17)
    const a = i * 2.39996 + turn * (.44 + .49 * depth)
    const d = radius + (noise(i) - .45) * 114 + 12 * Math.cos(a * 4 - turn)
    const x = d * Math.cos(a)
    const y = d * Math.sin(a)
    const u = a - spin * (.02 + .18 * depth ** 4)
    const alpha = .28 + .38 * Math.sin(a * 3 + i) ** 2
    line(c, tint(i % 5 ? color : white, alpha), .5 + depth,
      x, y, (d + 6) * Math.cos(u), (d + 6) * Math.sin(u))
    if (i % 9 === 0) glow(c, x, y, 8 + depth * 11, color, alpha)
  }
  for (let i = 0; i < 8; i++) {
    const a = turn + i * tau / 8
    const r = radius + 16 * Math.sin(a * 3 - turn)
    c.save()
    c.rotate(a)
    glow(c, r, 0, 24, spin === 1 ? '#0b7bfb' : ember, .5, 2.8)
    c.restore()
  }
  c.restore()
}

function convergence(c: Pen, t: number, angle: number) {
  const collapse = phase(t, .39, .61) ** 2
  const radius = (121 + 18 * Math.sin(t * 9)) * (1 - collapse)
  const turn = angle + 9 * t + 5 * t ** 2
  if (collapse < 1) {
    c.save()
    c.globalAlpha *= 1 - collapse
    glow(c, 0, 0, 200, '#098fcd', .54)
    vortex(c, turn, radius, 1)
    for (let i = 0; i < 8; i++) {
      const a = turn * .6 + i * tau / 8
      wake(c, i % 2 ? jade : ice, 3, v => {
        const r = (radius - 26) * v
        return [r * Math.cos(a + 2 * v), r * Math.sin(a + 2 * v)]
      })
    }
    for (let i = 0; i < 4; i++) {
      const a = turn + i * tau / 4
      const color = i % 2 ? jade : ice
      const x = radius * Math.cos(a)
      const y = radius * Math.sin(a)
      wake(c, color, 21, u => {
        const r = radius + (1 - u) * (36 + collapse * 100)
        return [r * Math.cos(a - 1.73 * (1 - u)), r * Math.sin(a - 1.73 * (1 - u))]
      })
      ring(c, radius + 37, a - 1.43, color, .95, 1.12)
      sword(c, x, y, a + 1.65 + 1.45 * phase(t, .31, .49), 123, color, -12)
      star(c, x, y, 12, color)
    }
    for (let i = 0; i < 48; i++) {
      c.rotate(tau / 48)
      line(c, i % 4 ? '#8fddd8ac' : gold, 1, 0, radius + 49, 0, radius + (i % 4 ? 54 : 62))
    }
    c.restore()
  }
  const fall = phase(t, .44, .64)
  if (fall) {
    const y = 66 - 225 * (1 - fall ** 2)
    glow(c, 0, y - 61, 36, ice, 1, 5)
    sword(c, 0, y - 93, tau / 4, 248, ice, -12 + 18 * t)
    c.save()
    c.translate(0, 89)
    wave(c, phase(t, .6, 1), ice)
    spray(c, phase(t, .58, 1), ice, 94, 227, -62)
    c.restore()
    star(c, 0, y + 31, 32, white)
  } else {
    crystal(c, 0, 0, 0, 23 + 6 * Math.sin(t * 18), gold)
    star(c, 0, 0, 23, ice)
  }
}

function sanctuary(c: Pen, t: number, grand: boolean, origin: number) {
  const progress = phase(t, 0, grand ? .63 : .39)
  if (grand) {
    for (let i = 0; i < 72; i++) {
      const u = (t * 1.42 + noise(i)) % 1
      const a = origin + i * 2.39996 - 5.8 * u
      const radius = 192 * (1 - u) + 5
      const color = i % 3 ? gold : ember
      const x = radius * Math.cos(a)
      const y = radius * Math.sin(a)
      crystal(c, x, y, a - 1, 6 * Math.sin(u * Math.PI), color)
      if (i % 6 === 0) glow(c, x, y, 14, color)
    }
    glow(c, 0, 0, 206, ember, .46)
    vortex(c, origin - 7 * t, 149 - progress * 35, -1)
  }
  const r = 172 - 51 * ease(progress)
  for (let i = 0; i < (grand ? 6 : 3); i++) {
    const a = origin - 7 * t + i * tau / (grand ? 6 : 3)
    const color = grand ? (i % 2 ? ember : gold) : ice
    wake(c, color, grand ? 20 : 9, u => {
      const distance = r + 48 * (1 - u) + 12 * Math.sin(u * 5 - t * 11)
      return [distance * Math.cos(a - u), distance * Math.sin(a - u)]
    })
  }
  c.save()
  c.globalAlpha *= ease(t * 5)
  pagoda(c, progress, t)
  if (grand && progress === 1) {
    const seal = phase(t, .59, .79)
    ring(c, 113, -.5 * Math.PI, gold, 1.4, tau * seal)
    ring(c, 104, Math.PI * (1.5 - 2 * seal), tint(white, .66), .7, tau * seal)
    for (let i = 0; i < 8; i++) {
      c.rotate(tau / 8)
      crystal(c, 0, 112, 0, 11 * seal, i % 2 ? gold : ember)
    }
  }
  c.translate(0, 66)
  wave(c, phase(t, .36, 1), grand ? gold : ice)
  c.restore()
}

function soulfire(c: Pen, t: number, power: number, holding: boolean) {
  const color = power < .42 ? jade : power < .82 ? gold : ember
  const u = holding ? power : 1 - ease(t * 1.34)
  glow(c, 0, 0, 100 + 56 * u, color, .74)
  for (let i = 0; i < 5; i++) {
    const a = tau * i / 5 + t * 3.2
    const radius = holding ? 110 - u * 44 : 65 + 117 * (1 - u)
    const x = radius * Math.cos(a)
    const y = radius * Math.sin(a)
    ring(c, radius + 14, a, color, 2, 1)
    crystal(c, x, y, a + tau / 4, 13, gold)
    wake(c, i % 2 ? color : gold, 10, v => {
      const r = radius + (1 - v) ** 2 * 51
      return [r * Math.cos(a + v - 1), r * Math.sin(a + v - 1)]
    })
  }
  if (!holding) {
    const rise = ease(phase(t, 0, .32))
    glow(c, 0, -38, 118, ember, .72, 1.54)
    for (let i = 0; i < 16; i++) {
      const x = (i - 7.5) * 7
      const height = (125 + 145 * noise(i)) * rise
      wake(c, i % 3 ? ember : gold, 9 + 16 * noise(i + 2), v => [
        x * (1 + v) + 21 * Math.sin(x + t * 14 + v * 9) * v + 6 * Math.cos(t * 23 + v * 21),
        64 - v * height,
      ])
    }
    for (let i = 0; i < 74; i++) {
      const age = (t * (1 + noise(i)) + noise(i + 3)) % 1
      const x = (noise(i + 7) - .5) * (100 + 224 * age)
      const y = 92 - age * 294
      line(c, tint(gold, Math.sin(age * Math.PI)), 1, x, y, x * .93, y + 3 + noise(i) * 21)
      if (i % 7 === 0) glow(c, x, y, 9, ember)
    }
    glow(c, 0, 0, 71, gold, .86, 3.6)
    wave(c, phase(t, .04, .8), gold)
    spray(c, t, color, 107, 224, -80)
  }
  crystal(c, 0, 0, 0, 22 + u * 26 + (holding ? 0 : 39), gold)
  star(c, 0, 0, 12 + 22 * u, white)
}

export function draw(c: Pen, kind: Effect, t: number, { angle = 0, power = 1, trace }: Cast = {}) {
  c.save()
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.globalAlpha *= kind === 'charge' ? 1 : clamp(t * 16) * phase(t, 1, .7)
  if (trace && t < .31 && trace.length > 1) {
    const points = trace.flatMap(p => [p.x, p.y])
    const color = kind === 'clockwise' ? ice : gold
    line(c, tint(color, .3 - t), 8, ...points)
    line(c, tint(white, 1 - 3.2 * t), 1.4, ...points)
  }
  switch (kind) {
    case 'clockwise':
      convergence(c, t, angle)
      break
    case 'counterclockwise':
    case 'context':
      sanctuary(c, t, kind === 'counterclockwise', angle)
      break
    case 'charge':
    case 'release':
      soulfire(c, t, power, kind === 'charge')
      break
    case 'middle':
      c.rotate(-.53)
      for (let i = 0; i < 7; i++) {
        const u = (t * 2 + i / 7) % 1
        c.save()
        c.translate(160 - 314 * u, 0)
        c.rotate(Math.PI / 2)
        ring(c, 48 + 104 * u, 0, tint(ice, .58 * Math.sin(u * Math.PI)), 1.4, tau, .22)
        c.restore()
      }
      for (let i = 0; i < 75; i++) {
        const x = 430 * ((noise(i) + t * 1.45) % 1 - .5)
        const y = 270 * (noise(i + 18) - .5)
        line(c, tint(i % 3 ? ice : gold, noise(i + 13) * .62), 1, x - 70 * noise(i), y, x, y)
      }
      for (let i = -7; i <= 7; i++) {
        const x = 408 * ease(t * 1.32) - 265 - Math.abs(i) * 12
        const y = i * (7 + t * 12)
        line(c, tint(i % 3 ? ice : gold, .45), .8, x - 132, y, x + 28, y)
        sword(c, x, y, i * .025, 74 + noise(i) * 60, ice, i)
      }
      glow(c, 0, 0, 245, ice, .91, .28)
      sword(c, -155 + 212 * ease(t * 2.4), 0, 0, 318, gold, -13)
      spray(c, phase(t, .22, 1), ice, 62)
      break
    case 'combo':
      for (const color of [gold, jade, ice, ember, '#dd98ff']) {
        c.rotate(tau / 5)
        line(c, tint(color, .55), 1.7, 0, -128, 75.2, 103.55)
        sword(c, 0, -171 + 119 * ease(t * 2), Math.PI / 2, 104, color, 9)
        crystal(c, 0, -128, 0, 12, color)
      }
      star(c, 0, 0, 66, gold)
      spray(c, phase(t, .24, 1), gold, 51)
      break
    case 'wheel':
      rain(c, t, angle)
      break
    case 'arrival':
      rain(c, t, 1)
      wave(c, t, ice)
      sword(c, 0, -170 + 148 * ease(t * 1.9), Math.PI / 2, 181, ice, 8)
      break
    case 'departure':
      for (let i = 0; i < 9; i++) {
        wake(c, i % 2 ? gold : ember, 8, v => [
          (i - 4) * 44 * (1 - v) ** 2 + Math.sin(5 * v + i) * 9, 92 - v * (127 + t * 150),
        ])
      }
      sword(c, 0, -156 * t ** 2, -Math.PI / 2, 154, gold, Math.sin(t * 12) * 11)
      spray(c, t, gold, 54, 95, -113)
      break
    case 'dwell':
    case 'reward':
    case 'save':
      for (let i = 0; i < 3; i++) {
        c.rotate(tau / 3)
        ring(c, 98 + 10 * Math.sin(t * 5), tau * t, i === 1 ? ice : gold, 2, 4.9, .4)
      }
      crystal(c, 0, 0, 0, 76 * ease(4 * t), kind === 'save' ? ice : gold)
      star(c, 0, 0, 30, gold)
      if (kind === 'reward') spray(c, t, gold, 50)
      if (kind === 'save') wave(c, t, ice)
      break
    case 'selection':
      for (const y of [-29, 29]) {
        line(c, jade, 1.6, -153, y, 153, y)
        star(c, 310 * t - 155, y, 18, gold)
      }
      break
    case 'stroke':
    case 'hover':
      wake(c, kind === 'stroke' ? gold : ice, 11, u => [u * 342 - 170, 47 * Math.sin(u * 6 - t * 5)])
      sword(c, 112, 47 * Math.sin(5 - t * 5), .7 * Math.cos(5 - t * 5), 101, ice, 6)
      break
    case 'double':
      strike(c, t, -.64, ice)
      strike(c, phase(t, .1, 1), .64, ember)
      spray(c, phase(t, .12, 1), gold, 63)
      break
    case 'click':
    case 'flick':
      strike(c, t, kind === 'click' ? -.7 : angle, ice)
      if (kind === 'click') wave(c, t, ice)
      spray(c, t, ice, 42)
      break
  }
  c.restore()
}
