import type { Pen } from './api'
import {
  carmine, drift, elements, flare, frost, gilt, glint, halo, ice, line, noise, phase, pulse,
  ramp, ring, rise, rose, seal, spirits, splinter, sword, tau
} from './art'

export function shock(c: Pen, r: number, t: number, color: string) {
  if (t <= 0 || t >= 1) return
  c.save()
  const s = rise(t)
  c.globalAlpha *= (1 - t) ** 1.4
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r * s)
  g.addColorStop(0, color + '54')
  g.addColorStop(.7, color + '00')
  g.addColorStop(.97, color + '72')
  g.addColorStop(1, '#fff')
  c.fillStyle = g
  c.beginPath()
  c.arc(0, 0, r * s, 0, tau)
  c.fill()
  ring(c, r * s, color, 2.4 - 2 * t)
  ring(c, r * s * .94, '#fff', 2)
  c.restore()
}

export function burst(c: Pen, r: number, t: number, count: number, red = false) {
  if (t <= 0 || t >= 1) return
  for (let i = 0; i < count; i++) {
    const u = phase(t, .13 * noise(8 * i), .7 + noise(i + 31) * .3)
    if (u <= 0 || u >= 1) continue
    const a = i * 2.4 + .5 * u
    const length = r * (.4 + noise(i + 6) * .9) * (1 - (1 - u) ** 2)
    const x = length * Math.cos(a)
    const y = length * Math.sin(a) + r * .34 * u * u
    const size = (.022 + .065 * noise(i)) * r * (1 - u ** 3)
    if (i % 4 === 1) splinter(c, x, y, size * 1.6, a + 1.57 + u * 2)
    else if (i % 4 === 2) {
      halo(c, x, y, size, red ? carmine : ice)
      glint(c, x, y, size * .9, '#fff', a)
    } else drift(c, x, y, size, a + u * 5, red)
  }
}

function rays(c: Pen, r: number, t: number, color: string) {
  c.save()
  for (let i = 0; i < 72; i++) {
    c.rotate(tau / 72)
    const f = pulse(phase(t, 0, .48 + .52 * noise(i)))
    if (!f) continue
    const d = r * (.44 + noise(i * 4) * .98)
    const light = i % 4 === 0 ? '#ffffff' : color
    const g = ramp(c.createLinearGradient(0, 0, 0, d), light + '00', light + '99', light + '00')
    c.fillStyle = g
    c.beginPath()
    c.moveTo(-r * .015 * f, r * .1)
    c.lineTo(0, d * Math.sqrt(f))
    c.lineTo(r * .015 * f, r * .1)
    c.fill()
  }
  c.restore()
}

function sparks(c: Pen, r: number, t: number, color: string) {
  for (let i = 0; i < 54; i++) {
    const age = (t * 1.77 + noise(i)) % 1
    const a = i * 2.4 + age * .52
    const len = r * (.58 + .42 * age + noise(i + 9) * .26)
    const x = Math.cos(a) * len
    const y = Math.sin(a) * len
    const size = r * (.009 + .037 * noise(i + 23)) * pulse(age)
    glint(c, x, y, size, color, a)
    glint(c, x, y, size * .68)
  }
}

export function fiveSpirits(c: Pen, r: number, t: number) {
  const open = rise(t * 4)
  const collapse = phase(t, .63, .79) ** 2
  const flash = phase(t, .735, 1)
  const radius = r * (.25 + .49 * open) * (1 - collapse)
  const turn = (1 - (1 - t) ** 3) * 4.5 - 5.95 + t * .65 + collapse * 2
  halo(c, 0, 0, r * 1.27, '#5089ef', .69 * open)
  sparks(c, r * open, t, gilt)
  seal(c, 0, 0, open * r * (1 + flash * .35), -t * .54)
  for (let i = 0; i < 5; i++) {
    c.save()
    c.rotate(turn + i * tau / 5)
    const paint = elements[i]
    const arc = ramp(c.createLinearGradient(0, -radius, radius, 0), paint + '00', paint + '88', paint)
    for (let k = 0; k < 9; k++) {
      const w = (k + 1) / 10
      c.beginPath()
      c.moveTo(radius, 0)
      c.bezierCurveTo(radius * .94, radius * (.72 + .4 * w), -radius * (.84 + .25 * w),
        -radius * (.35 + w * .56), radius * .26, -radius * .98)
      line(c, paint + (k % 3 ? '3f' : 'aa'), k % 3 ? .65 : 1.35)
    }
    for (let j = 0; j < 8; j++) {
      const end = -1.21 - noise(j) * .88
      const d = radius * (.89 + j * .031)
      ring(c, d, j === 4 ? '#ffffdf' : arc, j === 3 ? .048 * r : 1.3, end, 0)
      glint(c, Math.cos(end) * d, Math.sin(end) * d, r * .02, paint)
    }
    const p = rise(phase(t, .08 + .045 * i, .36 + .045 * i))
    const x = radius * Math.cos(tau * .4)
    const y = radius * Math.sin(tau * .4)
    c.beginPath()
    c.moveTo(radius, 0)
    c.lineTo(radius + (x - radius) * p, y * p)
    line(c, '#955526a8', 3)
    line(c, '#fff2bc', 1.4)
    glint(c, radius + (x - radius) * p, y * p, r * .065, '#fff')
    c.restore()
  }
  for (let i = 0; i < 5; i++) {
    const a = turn + i * tau / 5
    const x = radius * Math.cos(a)
    const y = radius * Math.sin(a)
    halo(c, x, y, r * .39, elements[i], .87 * open)
    spirits[i](c, x, y, r * (.16 + .025 * Math.sin(t * 17 + i)) * open * (1 - collapse))
  }
  rays(c, r, flash, gilt)
  shock(c, r * 1.31, flash, gilt)
  burst(c, r * 1.1, flash, 48)
  rose(c, r * (.32 + rise(flash * 2) * .38) * open, open, t * 1.2)
  flare(c, 0, 0, .9 * r * pulse(flash * 2), '#ffc247', -.14)
}

export function fourSpirits(c: Pen, r: number, t: number) {
  const turn = rise(t * 1.5) * 2.3 + t
  const open = rise(t * 3)
  const close = phase(t, .4, .68) ** 2
  const flash = phase(t, .58, 1)
  c.save()
  c.rotate(turn)
  const d = r * open * (.73 - close * .61)
  halo(c, 0, 0, r, carmine, .7)
  seal(c, 0, 0, r * open, -turn * 2)
  sparks(c, r * open, t, carmine)
  for (let i = 0; i < 4; i++) {
    c.rotate(tau / 4)
    c.beginPath()
    c.moveTo(0, -d)
    c.quadraticCurveTo(0, 0, d, 0)
    line(c, elements[i], 4)
    line(c, '#fff8ee', 1)
    c.beginPath()
    c.moveTo(0, -d)
    c.lineTo(d, 0)
    line(c, gilt, 2)
    halo(c, 0, -d, d * .54, elements[i])
    splinter(c, 0, -d * .56, d * .42, 0)
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      c.beginPath()
      c.moveTo(0, -d)
      c.bezierCurveTo(.64 * d, -d, .83 * d, -.77 * d, d, 0)
      line(c, elements[i] + 'a2', 3.4)
      line(c, '#fff7db', 1)
      c.restore()
    }
    spirits[i](c, 0, -d, r * .21 * (1 - close) * open, -turn - (i + 1) * tau / 4)
  }
  c.restore()
  frost(c, 0, 0, r * open * .28, -turn)
  shock(c, r * 1.12, flash, carmine)
  burst(c, r, flash, 38, true)
  flare(c, 0, 0, r * pulse(flash * 1.6), '#ffad48', -.3)
}

export function slash(c: Pen, r: number, t: number, angle: number) {
  c.save()
  c.rotate(angle)
  const x = r * (-1 + 2 * rise(t * 1.3))
  const g = ramp(c.createLinearGradient(-r, 0, x, 0), '#1654d100', '#35deff', '#fffce5', '#2d71d0')
  c.beginPath()
  c.moveTo(-r, 0)
  c.quadraticCurveTo(x * .46, r * pulse(t) * .08, x, 0)
  c.quadraticCurveTo(0, -r * pulse(t) * .04, -r, 0)
  c.fillStyle = g
  c.fill()
  line(c, '#155daa80', 1.4)
  halo(c, x, 0, r * .25, '#28b6ff')
  flare(c, x, 0, r * .27 * pulse(t), '#8bf6ff')
  c.restore()
}

// A common cut plane lets both ends of every silk thread recoil from the passing sword.
export function sever(c: Pen, r: number, t: number) {
  const open = rise(t * 4)
  const strike = phase(t, .36, .56)
  const recoil = phase(t, .49, 1)
  const a = -1.01
  c.save()
  c.rotate(a)
  halo(c, 0, 0, r * 1.25, '#ce1e4c', open * .78)
  sparks(c, r * open, -t + 2, gilt)
  for (let i = 0; i < 9; i++) {
    const height = r * (.14 * (i - 4) + Math.sin(5 * i + t * 8) * .083)
    const loose = rise(phase(t, .426 + i * .011, .87))
    const curl = Math.cos(4 * i + 8 * t)
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      const x = loose * r * (.38 + noise(i) * .52)
      const y = height + loose * r * curl * .64
      const end = r * (1.05 + .42 * noise(i))
      const thread = ramp(c.createLinearGradient(0, 0, end, 0), '#a30837', '#f93150', '#bc103b', '#fd2d4500')
      c.beginPath()
      c.moveTo(x, y)
      c.bezierCurveTo(x + r * .47, height - side * r * curl * .7, .55 * r, -height * side * 1.85, end, -height * 2)
      line(c, thread, i % 3 === 0 ? r * .042 : 1.7)
      if (i % 3 === 0) {
        line(c, '#fc687da2', r * .022)
        line(c, '#fff1c288', .93)
      }
      glint(c, x, y, r * .07 * (1 - loose) + 3, '#ffffe9')
      drift(c, x, y, r * loose * .09, i + 3 * recoil, true)
      c.restore()
    }
  }
  for (let i = 0; i < 12; i++) {
    c.save()
    c.rotate(i * tau / 12 - t * 3.9)
    ring(c, r * open * (.72 + .16 * recoil), '#a21440', 1.6, 0, .4)
    splinter(c, r * .75 * open, 0, r * (.11 + recoil * .17), -2.2 + recoil)
    c.restore()
  }
  c.scale(1, -1)
  const swing = (1 - strike) ** 2 * 1.04
  const y = r * (1.15 - strike * 1.24)
  if (strike > 0 && recoil < .6) {
    c.save()
    for (let i = 1; i < 7; i++) {
      const tail = phase(t - i * .014, .36, .56)
      c.save()
      c.globalAlpha *= .26 * (1 - i / 7) * (1 - recoil)
      c.rotate((1 - tail) ** 2 * 1.04)
      sword(c, 0, r * (1.15 - tail * 1.24), r * open * .98)
      c.restore()
    }
    c.restore()
  }
  c.rotate(swing)
  halo(c, 0, y, r * .65, ice, .88)
  sword(c, 0, y, r * open * (1 - .5 * recoil), 0)
  c.restore()
  if (t > .41) slash(c, r * 1.62, phase(t, .41, .84), a + Math.PI / 2)
  shock(c, r * 1.24, recoil, '#d8244f')
  burst(c, r * 1.34, recoil, 58, true)
  flare(c, 0, 0, r * pulse(recoil * 2.4), '#9df3ff', a + Math.PI / 2)
}

export function gather(c: Pen, r: number, t: number) {
  const p = rise(t)
  const orbit = t * tau
  halo(c, 0, 0, r * .89, ice, .82)
  seal(c, 0, 0, r * (.45 + .5 * p), -.38 * orbit)
  for (let i = 0; i < 32; i++) {
    const angle = i * 2.4 + orbit
    const life = (noise(i) + t * 1.8) % 1
    const len = r * (1 - life * .91)
    const x = Math.cos(angle) * len
    const y = Math.sin(angle) * len
    drift(c, x, y, r * .086 * pulse(life), angle + .8, i % 4 === 1)
  }
  rose(c, r * (.21 + .44 * p), 1 - p * .62, orbit * .23)
  for (const i of [1, -1]) {
    const x = Math.cos(orbit) * r * .23 * i
    const y = Math.sin(orbit) * r * .23 * i
    halo(c, x, y, r * .26, '#ffc11e')
    glint(c, x, y, r * .16)
  }
}

export function bloom(c: Pen, r: number, t: number) {
  const open = rise(phase(t, 0, .36))
  const blow = phase(t, .29, 1)
  const turn = open * 1.21 + t * .8
  halo(c, 0, 0, r * 1.36, ice, .92)
  rays(c, r, phase(t, .08, .97), '#327bef')
  for (let i = 0; i < 18; i++) {
    c.save()
    c.rotate(i * tau / 18 - turn * .5)
    const d = r * open * (.58 + noise(i) * .34)
    splinter(c, 0, -d, d * (.3 + .21 * noise(i + 6)), 0)
    glint(c, 0, -d * 1.3, r * .077 * pulse(t), '#fff')
    c.restore()
  }
  shock(c, r * 1.53, phase(t, .18, .84), ice)
  seal(c, 0, 0, open * r, turn * .53)
  rose(c, r * (.19 + open * .64) * (1 - blow ** 3), open, turn)
  burst(c, r * 1.4, blow, 82)
  flare(c, 0, 0, r * .72 * pulse(blow * 2.7), '#c1faff', -.1)
  sparks(c, r * open, t, ice)
}

export function avalanche(c: Pen, r: number, t: number) {
  const start = rise(t * 4)
  const split = phase(t, .41, 1)
  c.save()
  c.scale(1, .33)
  shock(c, r * 1.72, t, ice)
  c.restore()
  halo(c, 0, 0, r, '#1573d4', .79)
  sparks(c, r * start, t, ice)
  for (let i = -6; i <= 6; i++) {
    const p = rise(phase(t, .035 * Math.abs(i), .25 + .038 * Math.abs(i)))
    const d = r * (.45 + .54 * noise(i))
    const h = d * (.69 - Math.abs(i) * .05) * p
    const x = r * i * (.14 + .082 * split)
    const y = r * (.29 + .3 * split ** 2) - h * .69
    splinter(c, x, y, h * (1 - split), i * .12 + Math.sin(i) * split, 1.16)
    glint(c, x, y - h, r * .089 * pulse(p))
  }
  frost(c, 0, 0, r * start * .58 * (1 - split), -.75 * t)
  burst(c, r * 1.25, split, 54)
  shock(c, r, split, '#26adf1')
}
