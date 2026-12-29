import { clamp, ease, noise, tau, type Pen, type Rect } from './api'
import { call, cleave, gather, heart, pavilion, seal, sunset, swordRain } from './choreography'
import { arcCut, breaker, dominion, eastward } from './currents'
import { aqua, butterfly, gold, iris, jade, line, loop, pearl, pulse, ripples, spray, star, swallow, sword, tint } from './ink'
import { drawTrail } from './trail'
import type { Action, Cast } from './techniques'

export function underline(c: Pen, rows: Rect[], t: number) {
  for (const [x, y, width, height] of rows) {
    const baseline = y + height - 1
    const end = x + width * ease(t * 1.88)
    line(c, x, baseline, end, baseline, iris, 1.3)
    line(c, x, baseline + 2, end, baseline + 2, gold, .67)
    star(c, end, baseline, 6 * pulse(t))
  }
}

export function draw(c: Pen, kind: Action, t: number, cast: Cast) {
  const angle = cast.angle ?? -.31
  const k = ease(t * 2.44)
  switch (kind) {
    case 'clockwise':
      eastward(c, t, angle)
      break
    case 'counterclockwise':
      dominion(c, t, angle)
      break
    case 'click':
      ripples(c, 0, 0, 89, t)
      sword(c, -34, -78 + 37 * k, 94 * k, .88, true)
      star(c, 0, 0, 26 * pulse(t), iris)
      spray(c, t, 25, 75, 67)
      break
    case 'context':
      call(c, t, true)
      break
    case 'charge':
      gather(c, t)
      break
    case 'release':
      cleave(c, t, cast.power ?? 1)
      break
    case 'middle':
      swordRain(c, t)
      break
    case 'move': {
      const points = Array.from({ length: 49 }, (_, index) => ({
        x: index * 5 - 127, y: 42 * Math.sin(index * .12 + t * 4), time: index * 10, index
      }))
      drawTrail(c, points, 480, 620)
      break
    }
    case 'arrival':
      pavilion(c, t)
      for (let i = 0; i < 6; i++) {
        const a = i * 2.4
        swallow(c, Math.cos(a) * 110 * t, -21 + Math.sin(a) * 95 * t, 27 * t + 2, a, 29 * t + i)
      }
      break
    case 'departure': {
      const fold = 1 - t ** 1.4
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4 - t * 3
        const r = (50 + 67 * noise(i)) * fold
        butterfly(c, r * Math.cos(a), r * Math.sin(a), 23 * fold + 4, a - 1.5, i + 17 * t)
      }
      butterfly(c, 0, 0, 77 * fold, .25, t * Math.PI / 2)
      ripples(c, 0, 17, 81, t, iris)
      star(c, 0, 0, t * 33, gold)
      break
    }
    case 'double':
      arcCut(c, 0, 0, 92, -.72, t)
      arcCut(c, 0, 0, 92, -2.42, clamp((t - .15) * 1.17), jade)
      spray(c, t, 34, 85, 55, gold)
      break
    case 'combo':
      for (let i = 0; i < 3; i++) {
        const phase = clamp(1.4 * t - i * .19)
        breaker(c, i * tau / 3 + phase * 3.4, 41 + phase * 43, 22, ease(phase * 3) * 2.5, i === 1)
        arcCut(c, 0, 0, 98, i * tau / 3, phase, i === 2 ? gold : iris)
      }
      break
    case 'cascade':
      for (let i = 0; i < 5; i++) {
        const a = i * tau / 5 + k * 1.1 + t
        const x = Math.cos(a) * k
        const y = Math.sin(a) * k
        loop(c, 51 * x, 51 * y, 51 * k, 24 * k, i % 2 ? iris : jade, 1.8, a)
        sword(c, x * 42, y * 42, 99 * k, a)
        butterfly(c, 110 * x, 110 * y, 26 * k, a, t * 12)
      }
      spray(c, t, 52, 94, 74, gold)
      break
    case 'flick':
      arcCut(c, 0, 0, 102, angle, t, jade)
      c.rotate(angle)
      sword(c, 178 * ease(1.56 * t) - 96, -1, 74, 0)
      break
    case 'stroke':
      c.rotate(angle)
      for (let i = 0; i < 5; i++) {
        arcCut(c, 0, 10 * Math.sin(i + t * 5), 107, .12 * (i - 2), clamp(1.26 * t - i * .063), i % 2 ? jade : iris)
      }
      butterfly(c, k * 178 - 90, -11, 35, 1.25, t * 9)
      break
    case 'wheel':
      breaker(c, t * 3.4 - .66, 66, 26, k * 2.98)
      ripples(c, 0, 54, 64, t)
      spray(c, t, 23, 66, 43)
      break
    case 'upstream':
      breaker(c, 1.54 - t * 4, 61, 18, k * 2.78, true)
      for (let i = 0; i < 3; i++) swallow(c, 34 * Math.sin(t * 6 + i), 81 - t * 170 - 16 * i, 25, -1.2, 16 * t + i)
      break
    case 'dwell':
      ripples(c, 0, 38, 73, t, iris)
      for (let i = 0; i < 5; i++) {
        const a = i * tau / 5 + .2 * t
        loop(c, Math.cos(a) * 19, 21 + Math.sin(a) * 14, 24, 11, gold, 1.2, a)
      }
      butterfly(c, 6 + 34 * (1 - k), -64 + 51 * k, 49 + 23 * k, -.38, 6 * t)
      break
    case 'selection':
      underline(c, [[-103, -39, 203, 21], [-103, 0, 145, 21]], t)
      break
    case 'all':
      heart(c, t, false)
      break
    case 'input':
      ripples(c, 0, 0, 47, t)
      star(c, 0, -43 * k, 16 * pulse(t), iris)
      break
    case 'task':
    case 'save':
      seal(c, t, kind === 'save')
      break
    case 'uncheck':
      for (const side of [-1, 1]) {
        breaker(c, side * Math.PI / 2 + t * 2.54, 33 + 41 * t, 12, 2.8 * (1 - t), true)
        butterfly(c, side * k * 49, -23 * k, 37, side * t, t * 9)
      }
      break
    case 'milestone':
      sunset(c, t, true)
      spray(c, t, 55, 97, 77, gold)
      break
    case 'focus':
      ripples(c, 0, 25, 123, t)
      loop(c, 0, -10, 66 * k, 66 * k, jade, 1)
      tint(c, 0, 0, 64 * k, '#bef5ff')
      sword(c, 0, -25, 106 * k, Math.PI / 2, true)
      break
    case 'guard':
      breaker(c, 4.9 * t, 78, 13, k * 4.6, true)
      arcCut(c, 0, 0, 113, -.37, t, iris)
      sword(c, 4, -4, 153 * k, -.37, true)
      star(c, 88, -36, 21 * pulse(t), aqua)
      spray(c, t, 37, 108, 75, gold)
      break
    case 'academy':
      pavilion(c, t)
      for (let i = 0; i < 26; i++) {
        const p = (t + noise(i)) % 1
        butterfly(c, Math.cos(i * 4 + .88 * p) * 103, 166 * p - 91, 9 + 11 * noise(i + 2), i, t * 9 + i)
      }
      break
    case 'resolve':
      heart(c, t, true)
      break
    case 'river':
      for (let i = 0; i < 3; i++) breaker(c, (2 + i * .46) * t, (69 + i * 13) * k, 17 + 5 * i, k * 3.8, i === 0)
      sword(c, 0, -6, 173 * k, 2.64, true)
      spray(c, t, 62)
      break
    case 'curtain':
      sunset(c, t, false)
      for (const side of [-1, 1]) {
        for (let i = 0; i < 28; i++) {
          const a = side * (.12 + .031 * i + t * 1.16)
          line(c, side * 71, -96, side * (k * 59 + 49 * Math.sin(a * side)), 73, i % 6 ? '#9c32636d' : gold, 1.84)
        }
      }
      star(c, 19, -21, 14 * pulse(t), pearl)
      break
    case 'wings':
      call(c, t, false)
  }
}
