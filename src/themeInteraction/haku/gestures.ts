import { dot, ease, trace, turn, unit, wash, type Pen } from '../arcs/ink'
import type { Phase, Shape } from '../designs/motion'
import { gleam, noise, pool, pulse, senbon, spindrift, spray, volley } from './ice'
import { mirror, reflectionOnWater } from './mirror'

const { sin, cos } = Math

function ground(c: Pen, t: number, width: number, height: number) {
  c.save()
  c.globalAlpha *= unit(t * 9) * unit((1 - t) * 6)
  pool(c, 0, 0, width, height, t)
  c.restore()
}

// Project the water ring onto the page. The near wall must occlude both the volley and the far wall.
function palace(c: Pen, { t, a: start, power }: Phase) {
  const count = power < 1 ? 10 : 12
  const wall = Array.from({ length: count }, (_, i) => {
    const a = start + i * turn / count + 0.21 * t
    const z = sin(a)
    const k = 1 / (1 - 0.17 * z)
    const x = 161 * cos(a) * k
    const y = 88 * z * k
    const delay = i / count * 0.27
    const rise = unit((t - delay) * 6)
    const shot = (t - 0.29 - i / count * 0.38) / 0.205
    const fall = unit((t - 0.73 - delay * 0.32) * 5.5)
    return { x, y, z, k, a, rise, shot, fall }
  }).sort((a, b) => a.z - b.z)
  c.save()
  c.translate(0, 53)
  ground(c, t, 203, 114)
  c.restore()
  for (let i = -2; i <= 2; i++) {
    const p = (t - 0.15 - i * 0.025) * 6
    const q = unit((t - 0.69) * 4.6)
    const x = i * 53
    const y = -163 + 11 * i * i + 41 * q * q
    c.save()
    c.globalAlpha *= unit(p) * (1 - q)
    mirror(c, {
      x, y, height: 76, yaw: -0.3 * i, tilt: 0.43 * i, rise: unit(p),
      light: (t - 0.22 - i * 0.026) * 3.5, reflection: 0.56
    })
    volley(c, x, y, 0, 0, (t - 0.56 - 0.025 * i) * 4.6, 2)
    c.restore()
  }
  for (const { x, y, z, k, a, rise, shot, fall } of wall) {
    if (!rise || fall === 1) continue
    const h = (114 + 9 * z) * k
    const foot = y + h / 2
    const yaw = -cos(a) * (1.03 - 0.13 * sin(shot * 3))
    c.save()
    c.globalAlpha *= (1 - fall) * unit(rise * 5)
    pool(c, x, foot, 42 * k, 8 * k, rise + t)
    reflectionOnWater(c, x, foot, h * 0.59 * cos(yaw), t + a)
    mirror(c, {
      x, y: y - 22 * fall, height: h, yaw, tilt: 0.06 * cos(a),
      rise, reflection: 0.41 + 0.59 * pulse(shot + 0.32),
      light: shot + 0.35, crack: unit(fall * 3)
    })
    volley(c, x, y, 0, 0, shot, power === 1 ? 3 : 2)
    if (fall) spindrift(c, fall, 54 * k, 9, a)
    c.restore()
  }
  const hit = (t - 0.41) * 1.75
  spindrift(c, hit, 116, power === 1 ? 52 : 30)
  gleam(c, 0, 0, 21 * pulse(hit) * (1 + 0.43 * sin(65 * hit)))
}

// Each drop follows a rising arc, stretches into a needle and retains its own launch time.
function waterNeedles(c: Pen, { t, a: start, power }: Phase) {
  const count = power < 1 ? 28 : 42
  ground(c, t, 172, 76)
  for (let i = 0; i < count; i++) {
    const f = i / count
    const h = noise(i + 12)
    const rise = unit((t - f * 0.32) * 4.8)
    const ice = unit((t - f * 0.32 - 0.095) * 6.8)
    const dart = unit((t - 0.44 - f * 0.32 - h * 0.044) * 7)
    if (!rise || dart === 1) continue
    const angle = start - turn * f - 0.93 * ease(rise) - 0.82 * t + 0.08 * sin(i * 4)
    const d = (96 + 91 * h) * (1 - dart * dart)
    const x = cos(angle) * d
    const y = sin(angle) * d * (0.29 + ease(rise) * 0.64) + (1 - rise) ** 2 * 57
    const rotation = Math.atan2(-y, -x) - 0.53 * (1 - ice)
    c.save()
    c.globalAlpha *= unit(rise * 6)
    if (ice < 1) {
      const foot = 57 + sin(angle) * 0.29 * d
      const bend = x - 63 * sin(angle) * rise
      const w = (4 + h * 8) * (1 - ice)
      const jet = c.createLinearGradient(x, y, x, foot + 1)
      jet.addColorStop(0, '#1c7b9fcc')
      jet.addColorStop(0.38, '#7bdbeb92')
      jet.addColorStop(1, '#0e81a608')
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(bend - w * 0.47, y + 58 * rise, x - w, foot)
      c.quadraticCurveTo(bend + w, y + 58 * rise, x, y)
      c.fillStyle = jet
      c.fill()
      trace(c, '#52aac566', (1 - ice) * 0.74)
      dot(c, x, y, w * 0.56, '#318eb9b5')
      dot(c, x - w * 0.14, y - w * 0.2, w * 0.29, '#ddffff')
      if (i % 2 === 0) spray(c, x, y, rise * 34, angle)
    }
    const length = (39 + 56 * noise(i)) * ice
    const tip = Math.min(d, length * (0.46 + 0.34 * noise(i + 11)))
    senbon(c, x + tip * cos(rotation), y + tip * sin(rotation), rotation,
      Math.min(length, 3 * d), (85 + h * 66) * dart)
    gleam(c, x, y, 14 * pulse(ice))
    c.restore()
  }
  const hit = (t - 0.51) * 2.1
  for (let i = 0; i < 3; i++) {
    const q = unit(hit * 1.6 - i * 0.31)
    if (!q || q === 1) continue
    c.save()
    c.globalAlpha *= 1 - q
    pool(c, 0, 0, 156 * ease(q), 61 * ease(q), q * 3)
    c.restore()
  }
  spindrift(c, hit, 171, power === 1 ? 68 : 34)
  gleam(c, 0, 0, 43 * pulse(hit))
}

const shatter: Shape = (c, { t, power }) => {
  const rise = unit(t * 4.4)
  const split = unit((t - 0.43) * 7.7)
  const flight = unit((t - 0.56) / 0.44)
  const yaw = 0.98 * (1 - ease(t * 2.4)) - 0.12
  const y = 24 * (1 - rise)
  c.save()
  c.translate(0, 143)
  ground(c, t, 138, 28)
  c.globalAlpha *= 1 - flight
  reflectionOnWater(c, 0, 0, 157 * cos(yaw), t)
  spray(c, 0, 0, 68 * pulse(rise), t)
  c.restore()
  wash(c, 0, y, 178, '#37add435')
  mirror(c, {
    x: 0, y, height: 278, yaw, tilt: -0.07, rise,
    light: (t - 0.1) * 2.6, reflection: unit((t - 0.13) * 5), crack: split, flight
  })
  volley(c, -202, 101, 8, 3, (t - 0.29) / 0.21, 1)
  volley(c, 8, 3, 201, -104, (t - 0.54) / 0.26, 4)
  spindrift(c, (t - 0.53) / 0.47, 220, power === 1 ? 79 : 44)
  gleam(c, 8, 3, 49 * pulse((t - 0.52) * 6))
}

const charge: Shape = (c, { t, a }) => {
  pool(c, 0, 30, 32, 7, a * 0.45)
  mirror(c, {
    x: 0, y: 0, height: 62, yaw: 0.51 * sin(a * 0.57), rise: unit(t * 1.65),
    light: (a / 4) % 1, reflection: t
  })
  for (let i = 0; i < 14; i++) {
    const angle = a + i * 2.4
    const r = 43 - 19 * t
    dot(c, r * cos(angle), r * sin(angle), 0.47 + 0.62 * noise(i), '#58c2df')
  }
}

const release: Shape = (c, { t, power }) => {
  const n = 6 + Math.round(power * 9)
  const start = (62 + 62 * power) * 50 / (114 + 73 * power)
  mirror(c, {
    x: 0, y: 0, height: start + 19 * ease(t * 4), yaw: 0, reflection: power,
    light: t * 3, crack: unit(t * 4), flight: unit((t - 0.24) * 1.33)
  })
  for (let i = 0; i < n; i++) {
    const a = i * turn / n
    const q = unit((t - 0.25 - noise(i) * 0.11) * 1.7)
    senbon(c, 47 * ease(q) * cos(a), 47 * ease(q) * sin(a), a, 19 * pulse(q), 24 * pulse(q))
  }
}

const combo: Shape = (c, { t, power }) => {
  const count = power === 1 ? 5 : 3
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? -1 : 1
    const p = (t - i * 0.42 / count) * 3.2
    const y = (i / (count - 1) - 0.5) * 49
    mirror(c, {
      x: side * 25, y, height: 31, rise: unit(p * 2), yaw: -side * 0.64,
      light: p, reflection: 0.87, crack: unit(p - 0.78), flight: unit(p - 1.15)
    })
    c.save()
    c.scale(0.22, 0.22)
    volley(c, side * 112, y / 0.22, -side * 112, -y / 0.22, p - 0.37, 2)
    c.restore()
  }
}

function crossing(leaving: boolean): Shape {
  return (c, { t, a }) => {
    if (a < 0) c.scale(-1, 1)
    for (let i = 0; i < 3; i++) {
      const q = unit((t - (leaving ? 2 - i : i) * 0.1) * 1.25)
      const x = i * 21 - 22
      const y = (i - 1) * 7
      const f = leaving ? unit(q * 1.3) : unit((q - 0.61) * 2.57)
      c.save()
      c.globalAlpha *= 1 - f
      mirror(c, {
        x: x - f * 12, y, height: 54 - 5 * i, yaw: -0.72, tilt: 0.2,
        light: q * 1.6, reflection: pulse(q), rise: leaving ? 1 : unit(q * 2.65),
        crack: leaving ? unit(5 * q) : 0, flight: leaving ? unit((q - 0.19) * 1.5) : 0
      })
      c.restore()
    }
  }
}

const dwell: Shape = (c, { t, a }) => {
  pool(c, 0, 24, 33, 8, a * 0.22)
  mirror(c, {
    x: 0, y: -2 + 1.5 * sin(a / 2), height: 47, yaw: 0.49 * sin(a * 0.33),
    rise: unit(t * 3), light: (a / 10) % 1, reflection: 0.56 + 0.37 * cos(a / 2)
  })
}

const flick: Shape = (c, { t }) => {
  c.scale(0.2, 0.2)
  volley(c, -190, 0, 200, 0, t, 4)
  c.translate(200, 0)
  spindrift(c, unit((t - 0.54) * 2.2), 69, 19)
}

const wheel: Shape = (c, { a, power }) => {
  for (let i = 0; i < 15; i++) {
    const p = (a / turn + noise(i)) % 1
    const x = p * 74 - 37
    const y = 29 * cos(i * 4.7 + p) + 3 * sin(a + i)
    senbon(c, x, y, 0, pulse(p) * (8 + 17 * power), pulse(p) * 14)
  }
}

export const crystals = {
  circle(c, f) {
    if (f.i > 0) palace(c, f)
    else waterNeedles(c, f)
  },
  middle: shatter, charge, release, combo, wheel, flick, dwell,
  arrival: crossing(false), departure: crossing(true)
} satisfies Record<string, Shape>
