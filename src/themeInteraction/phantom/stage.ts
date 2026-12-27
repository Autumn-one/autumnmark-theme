import { ease, fill, glint, oval, stroke, trace, turn, unit, wash, type Pen } from '../arcs/ink'
import type { Point } from '../canvas'
import type { Sample } from '../pointerPath'
import { soul, thunder } from './circles'
import { both, burst, butterfly, cos, flare, gold, jade, knight, lock, noise, petal, phase, PI, plate, ruby, sin } from './symbols'
import { cannon, chain, fire, glass, shield } from './weapons'

export const duration = {
  circle: 2450, reverseCircle: 2200, click: 1030, context: 1280, middle: 1320,
  release: 1240, arrival: 1570, departure: 1450, double: 1110, combo: 1470, flick: 810,
  wheel: 940, dwell: 2030, save: 1170, reward: 1090, type: 590
}
export type Spell = keyof typeof duration
export const covers: Spell[] = ['circle', 'context', 'click', 'reverseCircle', 'dwell']
export const chargeTime = 1180

function board(c: Pen, t: number) {
  const warp = ease(t * 2.1)
  for (let row = 0; row < 6; row++) {
    const h = 7 + row * 3
    const y = 48 + row * (8.5 + row * 1.5)
    const w = 25 + row * 9
    for (let i = -5; i < 5; i++) {
      const z = ease((t - (5 - row) * 0.03 - Math.abs(i) * 0.027) * 4)
      if (z <= 0) continue
      const dy = y + (1 - z) * 59
      c.save()
      c.globalAlpha *= z * (1 - Math.abs(i + 0.5) * 0.14)
      c.beginPath()
      c.moveTo(i * w, dy)
      c.lineTo((i + 1) * w, dy)
      c.lineTo((i + 1) * (w + 9), dy + h)
      c.lineTo(i * (w + 9), dy + h)
      c.closePath()
      c.fillStyle = (row + i) % 2 ? '#d89db7' : '#301844'
      c.fill()
      trace(c, '#ffeeb660', 0.85)
      c.restore()
    }
  }
  c.translate(0, 43 - 54 * warp)
  wash(c, 0, 0, 163 * warp, '#8d4affcc')
  both(c, () => {
    for (let i = 0; i < 5; i++) {
      const x = 69 + 24 * i
      butterfly(c, x * warp, 43 - 162 * ((t * 0.9 + i * 0.23) % 1), 15, t * 22 + i, i * 0.4)
    }
  })
  c.scale(warp * 1.35, warp * 1.35)
  knight(c)
  flare(c, 0, 72, 79 * sin(t * PI), gold)
}

function farewell(c: Pen, t: number) {
  const open = ease(4 * t)
  const release = phase(t, 0.53, 1)
  c.save()
  c.globalAlpha *= (1 - release)
  c.scale(open, open)
  lock(c, -t * 1.6)
  c.rotate(-PI / 4)
  c.translate(113 * (1 - ease(phase(t, 0.1, 0.49))), 0)
  c.scale(1, 1 - 0.74 * sin(PI * phase(t, 0.46, 0.7)))
  stroke(c, '#8d4685', 11, 'M0 0H113M13 -3V-20M28 0V-15')
  stroke(c, '#ffe3a4', 6, 'M0 0H113M13 -3V-20M28 0V-15')
  oval(c, 132, 0, 20, 20, gold, 7)
  oval(c, 132, 0, 13, 13, '#ffecb1', 1)
  c.restore()
  flare(c, 0, 0, 94 * sin(PI * phase(t, 0.35, 0.78)), '#ffe99c')
  for (let i = 0; i < 30; i++) {
    const a = i * 2.4 + release
    const d = (63 + 160 * ease(release)) * (1 + noise(i) * 0.38)
    petal(c, d * cos(a), d * sin(a) + 70 * release ** 2, 0.9 * ease(release * 4), t * 9 + i)
  }
}

function curse(c: Pen, t: number) {
  const s = ease(2 * t)
  c.scale(s, s)
  wash(c, 0, 0, 158, '#b40f46aa')
  for (let i = 0; i < 6; i++) {
    c.rotate(turn / 6)
    c.save()
    c.setLineDash([325 * s, 380])
    const vine = 'M0 0C-10 -52 88 -82 34 -118C-10 -136 -27 -91 -3 -82Q32 -80 13 -105M41 -49Q84 -85 100 -72M41 -49Q24 -65 16 -51'
    stroke(c, '#560825', 9, vine)
    stroke(c, '#ff3b68', 4, vine)
    stroke(c, '#ffa87a', 1, vine)
    c.restore()
  }
  c.scale(0.62, 0.62)
  lock(c, -t)
}

function seals(c: Pen, t: number, count: number) {
  for (let i = 0; i < count; i++) {
    const s = ease((t - i * 0.07) * 4)
    const a = (i - (count - 1) / 2) * (count === 3 ? 0.91 : 0.69)
    const x = 171 * sin(a) * s
    const y = 67 - 173 * cos(a) * s
    c.save()
    c.translate(x, y)
    c.scale(0.61 * s, 0.61 * s)
    lock(c, i + t)
    c.restore()
    const link = ease(phase(t, 0.4, 0.81))
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x * (1 - link), y * (1 - link) + 85 * link)
    trace(c, '#ff3378', 2)
  }
  flare(c, 0, 85, 110 * ease(phase(t, 0.55, 1)), ruby)
}

function rose(c: Pen, t: number) {
  const p = ease(t * 1.8)
  wash(c, 0, 0, 166 * p, '#d80040a6')
  for (let i = 0; i < 15; i++) {
    const a = t * 1.7 + i * 2.4
    const r = p * (135 + 48 * sin(i * 38))
    petal(c, r * cos(a), r * sin(a) * 0.74, 0.86, a + t * 6)
  }
  for (let i = 25; i >= 0; i--) {
    const a = i * 2.4 + t * 0.77
    const r = (i * 3.1 + 3) * p
    petal(c, cos(a) * r, sin(a) * r, (1.7 + i * 0.13) * p, a + 1.7)
  }
  butterfly(c, 71 * p, -90 + sin(t * 12) * 15, 29, t * 19, -0.52)
}

export function paint(c: Pen, kind: Spell, t: number, power = 1, angle = 0) {
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.globalAlpha *= 1 - phase(t, 0.74, 1)
  switch (kind) {
    case 'circle': soul(c, t, angle); break
    case 'reverseCircle': thunder(c, t, angle); break
    case 'click': fire(c, t); break
    case 'context': glass(c, t); break
    case 'middle': shield(c, t); break
    case 'arrival': board(c, t); break
    case 'departure': farewell(c, t); break
    case 'double': curse(c, t); break
    case 'dwell': rose(c, t); break
    case 'combo': seals(c, t, power === 1 ? 5 : 3); break
    case 'release':
      c.rotate(angle)
      cannon(c, t, power, false)
      break
    case 'flick':
      c.rotate(angle)
      for (let i = -2; i <= 2; i++) {
        c.save()
        c.rotate(i * 0.2)
        const x = 356 * ease(t * 1.25 - Math.abs(i) * 0.08) - 210
        fill(c, '#57fac975', 'M' + (x - 220) + ' 0l215 -11v22Z')
        plate(c, x, 0, 0.87)
        flare(c, x, 0, 28, jade)
        c.restore()
      }
      break
    case 'wheel':
      c.scale(1, power)
      for (let i = 0; i < 17; i++) {
        const a = i * 0.57 + t * 5
        const y = 400 * ((i / 17 + t) % 1) - 200
        c.save()
        c.globalAlpha *= 1 - (y / 200) ** 4
        c.translate(sin(a) * 73, y)
        c.rotate(sin(a) * 0.85)
        c.scale(1, cos(a))
        if (i % 4 === 0) butterfly(c, 0, 0, 28, t * 13 + i)
        else {
          c.fillStyle = i % 2 ? '#231638' : '#d9b3db'
          c.fillRect(-14, -14, 28, 28)
          c.strokeStyle = '#ffc877'
          c.lineWidth = 1.2
          c.strokeRect(-14, -14, 28, 28)
        }
        c.restore()
      }
      break
    case 'type':
      butterfly(c, 35 * t, -82 * ease(t), 49 * (1 - t * 0.6), t * 15, t)
      break
    case 'save':
      lock(c, -turn * ease(t))
      burst(c, phase(t, 0.34, 1), 152, gold)
      break
    case 'reward':
      plate(c, 0, 0, 3.9 * ease(t * 3))
      c.setLineDash([140 * ease(t * 2), 190])
      stroke(c, '#fff6cd', 12, 'M-37 -5L-8 28 44 -35')
      burst(c, t, 159, jade)
      break
  }
}

export function trail(c: Pen, samples: Sample[], now: number, dragging: boolean) {
  const life = dragging ? 740 : 490
  let last = -Infinity
  for (let i = 1; i < samples.length; i++) {
    const { x, y, time } = samples[i]
    const from = samples[i - 1]
    const age = unit((now - time) / life)
    if (age >= 1 || time - from.time > 140) continue
    c.save()
    c.globalAlpha *= (1 - age) ** 1.3
    const angle = Math.atan2(y - from.y, x - from.x)
    if (dragging) {
      const steps = Math.min(32, Math.ceil(Math.hypot(x - from.x, y - from.y) / 16))
      for (let k = 0; k < steps; k++) {
        chain(c, x - (x - from.x) * k / steps, y - (y - from.y) * k / steps, angle, i + k)
      }
    } else {
      c.beginPath()
      c.moveTo(from.x, from.y)
      c.lineTo(x, y)
      trace(c, '#ff19583e', 7)
      trace(c, '#ff7696', 1.5)
      if (time - last > 54) {
        last = time
        butterfly(c, x + sin(6 * age + i) * 9, y - age * 37, 9 + i % 7, age * 12, angle + PI / 2)
      }
    }
    c.restore()
  }
}

export function selection(c: Pen, { x, y }: Point, width: number, height: number) {
  c.fillStyle = '#c5325f3d'
  c.fillRect(x, y, width, height)
  c.fillStyle = gold
  c.fillRect(x, y + height - 1, width, 1)
  for (let i = 0; i < width; i += 16) glint(c, x + i, y + height, 2.7, '#fff2bc')
  butterfly(c, x + width, y + height, Math.min(13, height * 0.64), 1)
}
