import { clamp, ease, noise, tau, type Pen } from './api'
import {
  at, bronze, cinnabar, dot, flame, glow, gold, ink, jade, light, mala, pearl, plum,
  ramp, ring, ripple, scatter, shape, star
} from './ink'

export function halo(c: Pen, r: number, a: number, count: number, color = bronze) {
  at(c, 0, 0, r / 100, a, () => {
    ring(c, 93, color, .9)
    ring(c, 97, '#f3a838', 1.85)
    ring(c, 98.5, light, .8)
    for (let i = 0; i < count; i++) {
      c.rotate(tau / count)
      shape(c, 'M-9-100Q0-102 0-110Q0-102 9-100L0-103Z', gold, color, .64)
      shape(c, 'M0-106V-113M-4-93L0-86L4-93', null, color, .88)
      dot(c, 0, -97, 2.45, i % 2 ? cinnabar : jade)
      star(c, .2, -97, 2.2)
      if (i % 3 === 0) star(c, 0, -117, 5.2, color)
    }
  })
}

export function rays(c: Pen, t: number, count: number, color: string) {
  const beam = c.createLinearGradient(0, -18, 0, -137)
  beam.addColorStop(0, '#fffcd4cc')
  beam.addColorStop(.45, color + '73')
  beam.addColorStop(1, color + '00')
  for (let i = 0; i < count; i++) {
    const a = i * tau / count + t * .5 + .085 * noise(i)
    at(c, 0, 0, .64 + .31 * noise(i + 9) + .12 * Math.sin(t * 22 + i), a, () => {
      shape(c, 'M-1-12L-8-140H6L1-12Z', beam)
    })
  }
}

const bell = new Path2D('M-48 35C-33 13-47-26-27-44Q0-62 27-44C47-26 33 13 48 35L54 42L54 48Q0 63-54 48V42Z')
const metal = ['#7e3823','#ce7926','#fff6ad','#ffc452','#a45122','#f6ad3a','#81321f']

export function bronzeBell(c: Pen, t: number) {
  const swing = Math.sin(7 * Math.PI * t) * (1 - t)
  c.translate(0, -60)
  c.rotate(-.19 * swing)
  c.translate(0, 60)
  const gilding = ramp(c, 48, -9, metal)
  shape(c, 'M-11-49Q-29-67-6-65L0-57L6-65Q29-67 11-49L0-43Z', gilding, bronze, 1.6)
  shape(c, bell, gilding, '#713322', 1.6)
  shape(c, 'M-51 47Q0 34 51 47Q0 61-51 47Z', '#5e2520', light, 1.06)
  at(c, swing * 21, 51, 1, 0, () => {
    shape(c, 'M-6-5Q0-9 6-5L5 5Q0 11-5 5Z', gilding, bronze, 1.4)
  })
  for (const [y, w] of [[-33, 33], [-13, 38], [20, 41], [34, 46]]) {
    at(c, 0, y, w / 38, 0, () => {
      shape(c, 'M-38 0Q0-8 38 0', null, bronze, 4.2)
      shape(c, 'M-38-1Q0-9 38-1', null, '#ffe49a', 1.9)
    })
  }
  for (let i = -4; i <= 4; i++) {
    const x = 7.3 * i
    pearl(c, x, -25 + i * i * .19, 2.38, i % 2 ? cinnabar : ink)
    shape(c, new Path2D(`M${x - 4} 21q1 6 4 8q3-2 4-8q-4 4-8 0`), bronze, '#ffe38f', .68)
  }
  for (const s of [1, -1]) {
    c.save()
    c.scale(s, 1)
    shape(c, 'M14 12Q16-10 31-6Q39-2 32 5Q24 10 22 2Q23-3 29 0M18 13Q26 11 32 6', null, bronze, 1.62)
    shape(c, 'M7-38L12-44L22-40M18 11Q22-7 32-3', null, light, .92)
    c.restore()
  }
  glow(c, 0, 0, 21)
  flame(c, 0, 2, 11)
  star(c, -20, -37, 9)
  star(c, 31, 30, 5)
}

export function prajna(c: Pen, t: number, origin: number) {
  const grow = ease(t * 4.6)
  const strike = ease((t - .23) * 5)
  const turn = origin + t * 2.2 + grow * 1.7
  glow(c, 0, 0, 139 * grow, '#ffb124')
  at(c, 0, 0, grow, 0, () => {
    rays(c, t, 32, '#ffb623')
    halo(c, 89 + 7 * strike, turn, 24)
    for (let i = 0; i < 6; i++) {
      const a = turn + i * tau / 6
      ring(c, 83, '#ab4526', 1.7, a, .84)
      ring(c, 81, light, 1, a, .82)
      glow(c, Math.cos(a) * 83, Math.sin(a) * 83, 9)
      star(c, Math.cos(a) * 83, Math.sin(a) * 83, 8)
    }
    mala(c, turn, 73, 36)
    at(c, 0, 34 * (1 - grow) - 3, .95 + .08 * Math.sin(7 * Math.PI * t), 0, () => bronzeBell(c, t))
    for (let i = 0; i < 3; i++) {
      const u = clamp((t - .19 - i * .2) * 2.7)
      if (u > 0 && u < 1) {
        c.save()
        c.globalAlpha *= 1 - u
        ring(c, 48 + 92 * ease(u), gold, 4.6 - 4 * u)
        ring(c, 51 + 92 * ease(u), light, 2)
        c.restore()
      }
    }
    ripple(c, 0, 54, 137, t, bronze)
  })
  scatter(c, (t - .15) * 1.17, 61, bronze, 141)
}

function iris(c: Pen, a: number) {
  const pupil = c.createRadialGradient(0, 0, 1, 0, 0, 31)
  for (const [i, value] of ['#fffbe2','#ffc328','#ff8427','#a82325','#431333'].entries()) pupil.addColorStop(i / 4, value)
  dot(c, 0, 0, 31, pupil)
  at(c, 0, 0, 1, a, () => {
    for (let i = 0; i < 24; i++) {
      c.rotate(tau / 24)
      shape(c, 'M0-24L-2-16L0-10L2-16Z', i % 2 ? '#ffca48' : '#fff49f')
      dot(c, 0, -25.4, .9, gold)
    }
  })
  dot(c, 0, 0, 10.6, plum)
  flame(c, 0, 1, 6, '#f78e31')
  dot(c, -9, -12, 4.2, '#fffbe8cc')
  star(c, -10, -12, 8)
}

export function demonEye(c: Pen, t: number) {
  const open = ease(t * 4.4) * (1 - clamp((t - .66) * 3.2) ** 2)
  glow(c, 0, 0, 107, '#f74d46')
  at(c, 0, 0, 1, 0, () => {
    c.scale(1, .06 + open * .94)
    const eye = new Path2D('M-96 6Q-11-68 96-11Q30 59-38 25Z')
    shape(c, eye, ramp(c, 0, 34, [plum, '#f7b590', '#fffade', '#fff9ce', '#8a262b']), plum, 2.9)
    c.save()
    c.clip(eye)
    iris(c, -4 * t)
    c.restore()
    shape(c, 'M-114-12Q-92 4-68-14Q5-64 85-16L119-33Q103-8 81-7Q11-55-87 6Z', ramp(c, 93, 0, [cinnabar, plum, ink, cinnabar]))
    shape(c, 'M-82-19Q-7-80 88-29L106-43Q82-42 60-52Q-35-71-82-19Z', cinnabar)
    shape(c, 'M-74 16Q-25 54 57 21L85 9', null, bronze, 1.8)
    flame(c, 0, -70, 17)
    for (const s of [-1, 1]) {
      star(c, 92 * s, -10 * s, 12, gold)
      pearl(c, 51 * s, 37, 3.2)
    }
  })
  scatter(c, t, 25, cinnabar)
}

const sash = new Path2D('M0-10C-42-53-28-88 6-98C44-109 48-69 80-73Q59-61 39-78C16-97-29-74 0-10Z')
const seam = new Path2D('M-3-18Q-39-70 4-92Q25-101 47-80')
export function dance(c: Pen, t: number, origin: number) {
  const reveal = ease(t * 4)
  const close = clamp((t - .56) * 2.62) ** 2
  const turn = origin - 2.8 * reveal - 3.65 * t - 2.25 * close
  glow(c, 0, 0, 148 * reveal, '#aa2b67')
  at(c, 0, 0, reveal * (1 - .93 * close), turn, () => {
    const shadow = ramp(c, -10, 90, [plum, '#af143f', '#f0434e', light])
    const silk = ramp(c, 0, 94, ['#58355f', '#b55079', '#ffd49c', '#fffaf5'])
    for (let i = 0; i < 8; i++) {
      c.rotate(-tau / 8)
      at(c, 0, 0, .96 + .1 * Math.sin(14 * t + i * Math.PI / 2), .04 * Math.cos(i + t * 11), () => {
        shape(c, sash, i % 2 ? silk : shadow, i % 2 ? plum : cinnabar, .96)
        shape(c, seam, null, '#ffe29d', 1.3)
        shape(c, 'M-13-14Q-46-95 14-108Q17-108 23-112Q-44-109-13-14Z', i % 2 ? plum : bronze)
        pearl(c, 5, -97, 5, cinnabar)
        star(c, 8, -99, 8)
        flame(c, 29, -113, 9, i % 2 ? plum : cinnabar)
      })
    }
  })
  at(c, 0, 0, reveal * (.41 + .51 * close), 0, () => demonEye(c, .22 + .46 * t))
  scatter(c, t, 76, cinnabar, 142)
  glow(c, 0, 0, 59 * close, '#ff6744')
}
