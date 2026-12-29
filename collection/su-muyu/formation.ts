import { clamp, ease, noise, tau, type Pen } from './api'
import { arc, at, drop, gold, haze, ink, jade, line, pearl, ribs, ripple, sector, silver, spray, star, stroke, sweep, vermilion } from './ink'
import { blade, folded, parasol, thread } from './weapons'

function wake(c: Pen, r: number, a: number, spin: number, hot: boolean) {
  if (r <= 1) return
  const color = hot ? '#e13331cc' : '#147989bb'
  sweep(c, r, a - spin * .72, spin * .72, 3, color)
  arc(c, r + 2, a - spin * .47, spin * .47, hot ? gold : silver, .7)
}

function bladeLight(c: Pen, x: number, y: number, length: number, angle: number, warm: boolean) {
  at(c, x, y, 1, angle, () => {
    c.scale(1, .16)
    haze(c, length * .49, 0, length * .86, warm ? '#ff9b5ad4' : '#92fffade')
  })
}

function shockwave(c: Pen, t: number, turn: number, hot: boolean) {
  const k = clamp(t)
  if (!k || k === 1) return
  c.save()
  c.globalAlpha *= Math.sin(Math.PI * k) * .84
  const radius = 26 + ease(k) * 102
  const tint = hot ? '#c2152f' : '#058ca4'
  for (let i = 0; i < 64; i++) {
    const a = i * tau / 64 + turn + noise(i) * .21
    const d = radius * (.79 + .28 * noise(i + 23))
    const length = (8 + 32 * noise(i + 3)) * (1 - k * .66)
    const x = Math.cos(a)
    const y = Math.sin(a)
    line(c, x * d, y * d, x * (d + length), y * (d + length), i % 3 ? tint : ink, .36 + noise(i) * .84)
    line(c, x * d, y * d, x * (d + length * .7), y * (d + length * .7), pearl, .42)
    if (i % 4 === 1) drop(c, x * d, y * d, 1.76, a - Math.PI * .5)
  }
  c.beginPath()
  for (let i = 0; i <= 148; i++) {
    const a = i * tau / 148 + turn
    const jitter = (noise(i % 148 + 73) - .5) * 12 + Math.sin(a * 7 + k * 18) * 3
    const r = radius + jitter
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  c.closePath()
  stroke(c, tint + '28', 5)
  stroke(c, tint + 'b8', 1.55)
  stroke(c, pearl, .84)
  c.restore()
}

export function deploy(c: Pen, t: number, origin: number) {
  const open = ease(t / .24)
  const launch = ease((t - .17) / .28)
  const burst = clamp((t - .68) / .32) ** 1.7
  const turn = origin + 1.9 * open + launch * 1.58 + t * t * 4
  const radius = 74 * launch + 46 * burst
  haze(c, 0, 0, 143 * open, '#103c4de0')
  haze(c, 0, 0, 106 * launch, '#2ababae3')
  shockwave(c, (t - .18) / .53, turn * .33, false)
  for (let j = 0; j < 3; j++) {
    const a = turn * 1.43 + tau * j / 3
    sweep(c, 101 * open + 15 * burst, a, 1.92, 6, '#164350c7')
    sweep(c, 108 * open + 15 * burst, a + .24, 1.58, 2.4, '#da8b4c')
    arc(c, 113 * open, a, 1.8, '#086571', .48)
  }
  parasol(c, open * (84 - launch * 54) * (1 - burst), turn)
  if (!launch) return
  const hiltY = -34 * ease((t - .25) / .21) + burst * 50
  for (let i = 0; i < ribs; i++) {
    const a = turn + i * sector
    const r = radius * (.96 + .09 * Math.sin(3 * a - t * 8))
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    thread(c, 0, hiltY, x, y, .39 * (1 - launch) + .08 * Math.sin(t * 12))
    const b = a + sector * 7
    line(c, x, y, radius * Math.cos(b), radius * Math.sin(b), '#bffff885', .45)
    wake(c, r, a, 1, i % 3 === 1)
    const length = launch * (34 + Math.sin(a + t * 12) * 5)
    const direction = a + (1 - burst) * .52
    bladeLight(c, x, y, length, direction, i % 4 === 0)
    blade(c, x, y, length, direction)
    star(c, x, y, 2.6 + 1.4 * Math.cos(t * 28 + a * 4), gold)
  }
  const strike = ease((t - .28) / .22)
  haze(c, 0, hiltY, 29, '#ffb746c0')
  blade(c, 0, hiltY, 93 * strike, Math.PI / 2, true)
  star(c, 0, hiltY + 93 * strike, 12 * strike, silver)
  spray(c, clamp((t - .26) / .8), 42, 128, true)
}

// Depth order is relative to the centre of the rising column, not the order of the ribs.
export function recall(c: Pen, t: number, origin: number) {
  const pull = ease((t - .29) / .6)
  const fold = ease((t - .62) / .26)
  const turn = origin - t * 5.6 - pull * 3.7
  const w = (1 - clamp((t - .31) / .54) ** 1.5) * ease(t / .21)
  const y = 64 - pull * 39
  haze(c, 0, 0, 119, '#03546984')
  ripple(c, 0, y + 19, 121, t)
  at(c, 0, y + 18, 1, -.08, () => {
    c.scale(1, .27)
    for (let j = 0; j < 3; j++) {
      const a = turn + j * tau / 3
      sweep(c, 116 * w, a + 1.81, -1.81, 14, '#0d5768c9')
      arc(c, 117 * w, a + 1.46, -1.46, silver, 2.8)
    }
  })
  for (let i = 0; i < 38; i++) {
    const k = (t * 1.4 + noise(i)) % 1
    const a = turn - k * 3 + 27 * noise(i + 6)
    const r = 94 * (1 - k * .58) * (1 - fold)
    drop(c, r * Math.cos(a), 80 - 176 * k + 21 * Math.sin(a), 1.7 * Math.sin(k * Math.PI), Math.PI + Math.cos(a))
  }
  at(c, 0, 0, 1, -.13, () => {
    const blades = Array.from({ length: ribs }, (_, i) => {
      const a = turn + sector * i * 2
      const k = i / (ribs - 1)
      const r = (89 - 38 * k) * w
      return { a, r, k, depth: Math.sin(a), height: y - (k * 140 + 5) * (1 - fold) }
    }).sort((a, b) => a.depth - b.depth)
    for (const front of [false, true]) {
      if (front) {
        haze(c, 0, 0, 72, '#a4faff')
        if (fold < 1) parasol(c, 47 * (1 - fold) * ease(t / .26), turn, .4, true)
        if (fold > 0) at(c, 0, 0, fold, 0, () => folded(c, 1 - fold))
      }
      if (fold === 1) continue
      for (const { a, r, depth, height, k } of blades) {
        if ((depth >= 0) !== front) continue
        const x = Math.cos(a) * r
        const py = height + depth * r * .32
        c.save()
        c.globalAlpha *= front ? 1 : .61
        c.beginPath()
        c.moveTo(x, py)
        c.bezierCurveTo(x + r * .96 * depth, py + 41, 13, py + 21, 0, 39 - k * 89)
        stroke(c, front ? vermilion : jade, .81)
        at(c, 0, height, 1, 0, () => {
          c.scale(1, .32)
          sweep(c, r, a + 2.5, -2.5, 13, front ? '#027986cc' : '#0d394fbd')
          arc(c, r + 2, a + 2, -2, silver, 1.6)
        })
        const length = (29 + depth * 7) * (1 - fold)
        const direction = Math.PI * 1.5 + depth * (1 - pull)
        bladeLight(c, x, py, length, direction, false)
        blade(c, x, py, length, direction)
        star(c, x, py, 3.8, silver)
        c.restore()
      }
    }
  })
  if (fold > 0) {
    star(c, -4, -18, 18 * (1 - fold), gold)
    spray(c, (t - .62) / .38, 31, 91, true)
  }
}

export function gather(c: Pen, seconds: number) {
  const power = clamp(seconds / 1.4)
  const turn = seconds * 1.46 + power * power
  const breath = Math.sin(seconds * 6)
  haze(c, 0, 0, 99, '#194a54bd')
  for (let i = 0; i < ribs; i++) {
    const a = turn + i * sector
    const d = 80 + breath * 4 - power * 18
    const x = d * Math.cos(a)
    const y = d * Math.sin(a)
    thread(c, 0, 0, x, y, .5 * (1 - power))
    const lit = (i + .25) / ribs <= power
    blade(c, x, y, lit ? 37 : 19, a + .6 * (1 - power))
    if (lit) star(c, x, y, 4 + breath, gold)
    arc(c, 108, a, sector * .8, lit ? '#d13531' : ink, lit ? 3.2 : .74)
  }
  parasol(c, 28 + power * 20, -turn * .7)
  star(c, 0, 0, 7 + 14 * power + breath * 3, gold)
}

export function release(c: Pen, t: number, power: number) {
  const snap = ease(t / .38)
  const kick = ease((t - .22) / .44)
  const spin = Math.PI * 1.52 + snap
  const r = 18 + snap * 54 + t * 36
  haze(c, 0, 0, 135 * snap, '#811129bd')
  shockwave(c, t * 1.33, spin, true)
  for (let i = 0; i < ribs; i++) {
    const a = i * sector + spin
    const d = r * (.74 + noise(i) * .26)
    const x = Math.cos(a) * d
    const y = Math.sin(a) * d
    line(c, 0, 0, x, y, i % 2 ? vermilion : gold, .8)
    line(c, x * .48, y * .48, x, y, pearl, 1.4)
    bladeLight(c, x, y, 30 + power * 14, a, true)
    blade(c, x, y, 23 + power * 14, a)
    wake(c, d, a, 1, false)
  }
  parasol(c, 56 * (1 - snap), spin)
  at(c, 0, 0, 1, -.76, () => {
    const x = (kick - .5) * 232
    haze(c, x, 0, 53, '#ffc070')
    line(c, -137, 0, x, 0, gold, 7 * (1 - t))
    line(c, -137, 0, x, 0, pearl, 2.6)
    blade(c, x - 41, 0, 86 * snap, 0, true)
    star(c, x + 37, 0, 14)
  })
  spray(c, t, 28 + power * 44, 133, true)
  for (let i = 0; i < 3; i++) sweep(c, 109 * snap, spin + i * tau / 3, 1.88, 7, vermilion)
}

export function storm(c: Pen, t: number) {
  haze(c, 0, 0, 138, '#174a60c9')
  const lift = ease(t / .32) * (1 - ease((t - .74) / .3))
  for (let i = 0; i < ribs; i++) {
    const k = clamp(t * 1.68 - noise(i + 4) * .64)
    if (!k) continue
    const x = (i - 8) * 12
    const y = 46 + 24 * Math.cos(i * 1.41)
    const a = Math.PI / 2 + .23
    const u = clamp(k / .67) ** 1.6
    if (u < 1) {
      const px = x + (1 - u) * 34
      const py = y - (1 - u) * 150
      line(c, px + 11, py - 48, px, py, '#b4ffffd8', 1.1)
      bladeLight(c, px + 9, py - 38, 43, a, false)
      blade(c, px + 9, py - 38, 39, a)
    } else {
      const v = (k - .67) / .33
      ripple(c, x, y, 41, v)
      star(c, x, y, 11 * (1 - v), silver)
      for (let j = -1; j <= 1; j++) {
        drop(c, x + j * v * 18, y - 77 * v * (1 - v), 1.7 * (1 - v), Math.PI * (1 - v) + .61 * j)
      }
    }
  }
  at(c, -10, -57 + 63 * (1 - lift), lift, -.32, () => parasol(c, 83, t * 5, .42, true))
  for (let i = 0; i < 49; i++) {
    const u = (t * 2 + noise(i)) % 1
    const x = 210 * (noise(i + 30) - .5) - 50 * u + 25
    line(c, x, u * 196 - 110, x - 4, u * 196 - 92, i % 2 ? '#b8feffbd' : '#16576c94', .72)
  }
  if (t > .36) spray(c, (t - .36) * 1.56, 41, 96)
}
