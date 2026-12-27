import { dot, ease, fill, glint, oval, stroke, turn, wash, type Pen } from '../arcs/ink'
import { both, burst, cos, flare, gold, ice, jade, noise, phase, PI, plate, ruby, shard, sin } from './symbols'

export function chain(c: Pen, x: number, y: number, angle: number, i: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  const w = i % 2 ? 2.3 : 5.1
  oval(c, 0, 0, 10, w, '#231934', 5)
  oval(c, 0, 0, 10, w, '#bc8597', 2.8)
  oval(c, 0, -0.8, 10, w, '#ffeab9', 1)
  c.restore()
}

export function fire(c: Pen, t: number) {
  const wind = ease(t * 3.75)
  const impact = phase(t, 0.38, 1)
  const x = -106 * (1 - wind)
  const y = -66 * (1 - wind) + sin(wind * PI) * 32
  c.save()
  c.globalAlpha *= 1 - ease(impact * 2)
  for (let i = 0; i < 13; i++) {
    const a = -0.55 - 2 * (1 - wind) + i * 0.09
    chain(c, x + cos(a) * i * 15, y + sin(a) * i * 15, a + i * 0.09, i)
  }
  c.translate(x, y)
  c.rotate((wind - 1) * 1.4)
  const size = 0.3 + wind * 0.65 + impact
  c.scale(size, size)
  wash(c, 0, 0, 154, '#ff4b029b')
  both(c, () => {
    c.rotate(sin(t * 14) * 0.13)
    const wing = 'M40 -26Q83 -96 149 -76Q114 -61 137 -14Q106 -33 95 7Q62 -18 54 23Z'
    fill(c, '#5b196a', wing)
    stroke(c, '#ffb568', 3.4, wing)
    stroke(c, '#e6669f', 2.4, 'M47 -22Q87 -70 149 -76M94 7Q95 -52 149 -76M137 -14Q107 -58 149 -76')
  })
  dot(c, 0, 0, 56, '#ff3d0a')
  for (let i = 0; i < 9; i++) {
    c.save()
    c.rotate(i * turn / 9 + t * 8)
    fill(c, i % 2 ? '#ff9025' : '#ffdd65', 'M0 0Q-65 -22 0 -54Q-23 -33 10 -21Z')
    c.restore()
  }
  wash(c, 0, 0, 60, '#fffce6')
  oval(c, 0, 0, 55, 55, '#4e1843', 8)
  oval(c, 0, 0, 59, 59, '#ffce85', 2)
  for (let i = 0; i < 4; i++) {
    c.rotate(PI / 2)
    fill(c, '#3d153d', 'M-16 0Q0 -39 -20 -51L0 -67 20 -51Q-2 -35 16 0Z')
  }
  fill(c, ruby, 'M0 -18 12 0 0 18 -12 0Z')
  stroke(c, gold, 2, 'M0 -18 12 0 0 18 -12 0Z')
  c.restore()
  if (impact > 0) {
    const radius = 50 + 129 * ease(impact)
    c.save()
    c.globalAlpha *= 1 - impact
    wash(c, 0, 0, radius * 1.25, '#ff380d')
    for (let i = 0; i < 24; i++) {
      c.rotate(turn / 24)
      c.save()
      c.translate(radius * (0.64 + noise(i) * 0.21), 0)
      c.scale(0.5 + 0.5 * sin(i) ** 2, 1 - impact)
      fill(c, '#ff5104', 'M-55 0Q21 45 77 -8Q28 7 7 -7L44 -21Q-4 -11 -55 0')
      fill(c, '#fff19b', 'M-39 0Q11 20 44 3Q20 6 0 -4Z')
      c.restore()
    }
    flare(c, 0, 0, 126 * (1 - impact), gold)
    burst(c, impact, 245, gold)
    c.restore()
  }
}

export function glass(c: Pen, t: number) {
  const open = ease(t * 4)
  const split = phase(t, 0.39, 1)
  const shatter = ease(split)
  c.save()
  c.scale(open, 0.4 + open * 0.6)
  wash(c, 0, 0, 186, '#31a1de65')
  c.save()
  c.globalAlpha *= 1 - shatter
  const pane = c.createLinearGradient(-60, -110, 60, 110)
  pane.addColorStop(0, '#10497ac4')
  pane.addColorStop(0.31, '#60b7ccc2')
  pane.addColorStop(0.32, '#cefffcdd')
  pane.addColorStop(0.4, '#4878a1ba')
  pane.addColorStop(0.7, '#1c296ab0')
  pane.addColorStop(1, '#47c0cbda')
  c.beginPath()
  c.ellipse(0, 0, 79, 116, 0, 0, turn)
  c.fillStyle = pane
  c.fill()
  oval(c, 0, 0, 85, 122, '#c7b3f7', 5)
  oval(c, 0, 0, 79, 116, '#b4fbff', 2)
  both(c, () => {
    stroke(c, '#ffe3b4', 3, 'M0 -147Q28 -100 47 -126C80 -98 51 -69 40 -91Q66 -82 43 -115L0 -132M-5 130Q46 95 50 115Q4 120 0 148')
    glint(c, 82, -8, 30, '#f5ffff')
  })
  c.restore()
  for (let i = 0; i < 14; i++) {
    const a = i * turn / 14
    const d = (87 + noise(i) * 54) * shatter
    const x = cos(a) * d
    const y = sin(a) * d + 52 * split ** 2
    c.save()
    c.translate(x, y)
    c.scale(0.68, 1)
    c.rotate(a + split * (i % 2 ? 1.6 : -2.3))
    if (t > 0.21 + i * 0.011) {
      const wedge = 'M0 0 40 -2 54 6 113 0 104 49 46 30 35 18Z'
      fill(c, i % 3 === 0 ? '#9eefff96' : '#497aca64', wedge)
      stroke(c, ice, 1.6, wedge)
      stroke(c, '#fff8fa', 1.4, 'M54 6 80 22 88 20 103 38')
    }
    if (split > 0) shard(c, -14, 14, 0.85, a * 5 + split * 4)
    c.restore()
  }
  flare(c, 0, 0, 66 * sin(PI * phase(t, 0.27, 0.69)), ice)
  c.restore()
}

export function shield(c: Pen, t: number) {
  const impact = phase(t, 0.42, 1)
  wash(c, 0, 0, 190, '#0cffae54')
  for (let q = -3; q <= 3; q++) {
    for (let r = -3; r <= 3; r++) {
      const n = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r))
      if (n > 3) continue
      const p = ease((t - n * 0.055) * 4)
      const lift = 1 + 0.45 * (1 - p) + impact ** 3
      c.save()
      c.translate(40 * (q + r / 2) * lift, 34.64 * r * lift)
      c.rotate((1 - p) * PI + impact ** 3 * PI)
      c.scale(1, p)
      plate(c, 0, 0, 0.98)
      const hit = sin(PI * phase(t, 0.38 + n * 0.067, 0.6 + n * 0.067))
      wash(c, 0, 0, 25, '#c2ffde' + Math.round(hit * 240).toString(16).padStart(2, '0'))
      c.restore()
    }
  }
  flare(c, 0, 0, 102 * (1 - impact) * sin(t * PI), jade)
  burst(c, impact, 217, jade)
}

export function cannon(c: Pen, t: number, power: number, holding: boolean) {
  const radius = (32 + 51 * power) * (holding ? 1 : (1 - t ** 3))
  const rotation = holding ? t * 5 : t * 2
  wash(c, 0, 0, radius * 2.2, '#fc002b95')
  for (let i = 0; i < 3; i++) {
    const r = radius * (0.9 + i * 0.24)
    c.save()
    c.rotate(PI * i / 3 + rotation * (i % 2 ? -1 : 1))
    oval(c, 0, 0, r * 1.4, r * 0.59, '#ff8d83', 1.6)
    c.setLineDash([8, 5, 1, 5])
    oval(c, 0, 0, r, r, i % 2 ? '#fff0c2' : ruby, 2.5)
    c.restore()
  }
  if (holding) {
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4 + rotation * 0.26
      const d = radius * (1.96 - 1.9 * ((t * 1.75 + i / 26) % 1))
      glint(c, d * cos(a), d * sin(a), 3 + i % 6, '#ffe3aa')
    }
    flare(c, 0, 0, radius * (0.93 + sin(t * 18) * 0.07), ruby)
    return
  }
  const length = 1150 * ease(t * 5.5)
  const w = (28 + 56 * power) * (1 - t ** 2)
  for (const [scale, color] of [[1.6, '#ff003352'], [1, '#fc0535aa'], [0.62, '#ff5b4a'], [0.32, '#fff8c6']] as const) {
    c.beginPath()
    c.moveTo(-8, 0)
    c.quadraticCurveTo(65, -w * 1.6 * scale, length, -w * 0.37 * scale)
    c.lineTo(length, w * 0.37 * scale)
    c.quadraticCurveTo(65, w * 1.6 * scale, -8, 0)
    c.fillStyle = color
    c.fill()
  }
  for (let i = 0; i < 9; i++) {
    const p = ((i / 9 + t * 1.7) % 1)
    oval(c, p * length, 0, w * 0.28, w * (1.55 - p), '#ffdad992', 2.5)
  }
  burst(c, t, 240, ruby)
  flare(c, 0, 0, w * 1.8, '#fff0ab')
}
