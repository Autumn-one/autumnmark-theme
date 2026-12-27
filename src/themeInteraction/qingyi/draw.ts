import type { Point } from '../canvas'
import type { Loop, Sample } from '../pointerPath'
import { clamp, crescent, ease, embers, flare, gold, haze, ice, jade, lilac, petal, ripples, rose, seed, silk, smooth, star, tau, type Pen } from './ink'
import { fire, ignite, orb, rewind } from './moon'
import { charge, cleave, gate, mantle, rain } from './spells'

export const duration = {
  circle: 3250, reverseCircle: 3440, middle: 2800, charge: 1100, release: 1420,
  click: 700, context: 1560, double: 1350, combo: 1740, hover: 680, stroke: 840, flick: 680,
  arrival: 1850, departure: 1540, wheel: 1260, dwell: 2060, selection: 1150, type: 510,
  scene: 1560, reward: 1250
}

export type Kind = keyof typeof duration
export interface Cast extends Point {
  kind: Kind
  start: number
  power?: number
  angle?: number
  loop?: Loop
  rows?: number[][]
}

function mirror(c: Pen, t: number) {
  const d = 105 * Math.sin(Math.PI * t) ** 0.7
  for (const side of [-1, 1]) {
    c.save()
    c.rotate(t * 1.1 - 0.61)
    c.translate(side * d, 0)
    orb(c, 0, 0, 47)
    crescent(c, 0, 0, 73, -side * Math.PI / 2, side > 0 ? gold : ice)
    c.restore()
  }
  silk(c, 233, 16, t * 8, lilac)
  embers(c, t, 206, ice, 42, -1)
}

function seal(c: Pen, t: number) {
  const swell = ease(t * 3.4)
  haze(c, 0, 0, 94, '#1383ad', 0.84)
  const r = 30 * swell
  fire(c, r * 1.3, t * 2.25, 42 * (1 - t), 14)
  c.beginPath()
  c.moveTo(0, -r * 1.2)
  for (const side of [1, -1]) {
    c.quadraticCurveTo(side * r * 0.19, -side * r * 0.36, side * r, 0)
    c.quadraticCurveTo(side * r * 0.19, side * r * 0.36, 0, side * r * 1.2)
  }
  c.fillStyle = '#8be6ff'
  c.fill()
  c.strokeStyle = ice
  c.lineWidth = 1.4
  c.stroke()
  flare(c, 0, 0, 13 * (1 - t), jade)
  ripples(c, 36, 101, t * 0.53, jade)
  embers(c, t, 115, gold, 27)
}

function lotus(c: Pen, t: number) {
  const bloom = ease(t * 2)
  haze(c, 0, 0, 141, '#277ba3')
  for (let layer = 0; layer < 2; layer++) {
    for (let i = -4; i <= 4; i++) {
      c.save()
      c.translate(0, 30)
      c.rotate(i * (0.23 + layer * 0.18) * bloom)
      const h = (93 - layer * 20) * bloom
      const g = c.createLinearGradient(0, -h, 0, 1)
      g.addColorStop(0, '#f2ffff')
      g.addColorStop(0.42, layer ? '#a59cefa6' : '#5fccf194')
      g.addColorStop(1, '#0d6a767c')
      c.beginPath()
      c.moveTo(0, -h)
      c.bezierCurveTo(20, -h * 0.74, 28, -19, 0, 0)
      c.bezierCurveTo(-28, -19, -20, -h * 0.74, 0, -h)
      c.fillStyle = g
      c.fill()
      c.strokeStyle = ice
      c.lineWidth = 0.8
      c.stroke()
      c.restore()
    }
  }
  flare(c, 0, 23, 13, gold)
  ripples(c, 36, 148, t * 0.81, jade)
  embers(c, t, 157, rose, 26, 0.75)
}

function flute(c: Pen, t: number, wheel: number) {
  if (!wheel) {
    c.save()
    c.rotate(-0.32)
    c.translate(-101, 19 - 44 * t)
    const g = c.createLinearGradient(0, -7, 0, 7)
    g.addColorStop(0, '#317e77')
    g.addColorStop(0.32, '#ebffff')
    g.addColorStop(1, '#56baa5')
    c.fillStyle = g
    c.fillRect(0, -7, 201, 14)
    for (let i = 0; i < 7; i++) {
      c.fillStyle = '#155057'
      c.beginPath()
      c.arc(41 + i * 15, -2, 2.8, 0, tau)
      c.fill()
    }
    c.fillStyle = gold
    for (const x of [3, 10, 162, 168, 193]) c.fillRect(x, -8, 4, 16)
    c.translate(164, 8)
    c.rotate(0.35 + 0.16 * Math.sin(t * 8))
    c.fillRect(-1, 0, 2, 26)
    star(c, 0, 28, 9, gold)
    for (let i = -3; i <= 3; i++) c.fillRect(i * 1.8, 32, 1, 38 + 4 * Math.sin(i))
    flare(c, 0, 28, 5, gold)
    c.restore()
  }
  c.translate(0, wheel * (87 - t * 208))
  silk(c, wheel ? 407 : 231, 37, t * 8, rose)
  for (let i = 0; i < 36; i++) {
    const a = i * 2.4 + t * 3
    const x = (seed(i + 74) - 0.5) * (wheel ? 641 : 341) + 62 * Math.sin(a)
    const y = (seed(i) - 0.5) * 65 + 45 * Math.cos(a + x / 61)
    if (i % 3) petal(c, x, y, 3 + seed(i + 63) * 7, a + t * 4, i % 2 ? rose : ice)
    else star(c, x, y, 4 + Math.cos(a) * 2, gold)
  }
}

function boundary(c: Pen, w: number, h: number, t: number, cast: Cast) {
  const enter = cast.kind === 'arrival'
  const u = enter ? t : 1 - t
  const radius = Math.min(w * 0.15, h * 0.255, 184)
  const cx = w * 0.5
  const base = h - radius * 0.49
  c.save()
  c.translate(cx, base)
  if (enter) {
    const r = radius * 0.45 * ease(t * 4)
    const rise = ease(t * 1.46)
    orb(c, 0, -rise * radius, r)
    crescent(c, 0, -rise * radius, r * 1.53, 0, gold)
    ripples(c, 0, w * 0.48, t, jade)
    haze(c, 0, 0, w * 0.6, '#208aa7', 0.64, 0.09)
  }
  silk(c, w * 0.59, radius * 0.21, t * 4, enter ? jade : gold)
  c.restore()
  const dx = clamp(cast.x, 12, w - 12)
  const dy = clamp(cast.y, 12, h - 12)
  for (let i = 0; i < 74; i++) {
    const p = smooth(u * 1.26 - seed(i) * 0.24)
    const x = dx + (seed(i + 1) * w - dx) * p
    const y = dy + ((0.33 + seed(i + 77) * 0.64) * h - dy) * p + Math.sin(i + t * 4) * radius * p
    if (enter) star(c, x, y, 1 + p * 5 * seed(i + 53), i % 4 ? ice : gold)
    else petal(c, x, y, 3 + p * 7 * seed(i + 47), t * 5 + i, i % 2 ? lilac : gold)
  }
  if (!enter) {
    const r = 14 + u * 39
    crescent(c, dx, dy, r, 1.2 - t, gold)
    flare(c, dx, dy, 20 * smooth(1.4 * t), lilac)
  }
}

export function trail(c: Pen, path: Sample[], now: number, stroke: boolean) {
  if (!path.length) return
  const life = stroke ? duration.stroke : duration.hover
  c.save()
  c.lineCap = 'round'
  const opacity = c.globalAlpha
  for (let i = 0; i < path.length; i++) {
    const point = path[i]
    const t = clamp((now - point.time) / life)
    const { x, y } = point
    c.globalAlpha = opacity * (1 - t) ** 1.65
    if (i) {
      const prev = path[i - 1]
      for (let j = 0; j < 3; j++) {
        c.beginPath()
        const f = j === 2 ? 8 : 0
        c.moveTo(prev.x + f * Math.sin(prev.time / 94), prev.y + f * Math.cos(prev.time / 72))
        c.lineTo(x + f * Math.sin(point.time / 94), y + f * Math.cos(point.time / 72))
        c.lineWidth = j ? j === 1 ? 1.4 : 0.75 : stroke ? 9 : 5
        c.strokeStyle = j ? j === 1 ? ice : gold : stroke ? '#47caff88' : '#34ddcf55'
        c.stroke()
      }
    }
    const k = Math.floor(point.time / 25)
    if (i % 3 === 0) star(c, x + 24 * t * Math.sin(k), y - t * 42, 1 + seed(k) * 4, jade)
    if (i % 10 === 0) petal(c, x + 12 * t, y + t * 34, 4 * t + 1, t * 4 + k, stroke ? jade : lilac)
  }
  const last = path[path.length - 1]
  haze(c, last.x, last.y, stroke ? 26 : 12, jade, 0.6)
  c.restore()
}

function traceLoop(c: Pen, loop: Loop, t: number) {
  if (t > 0.27 || !loop.trace?.length) return
  c.save()
  c.globalAlpha *= 1 - t / 0.27
  c.strokeStyle = loop.spin > 0 ? jade : gold
  c.lineWidth = 3.4
  c.shadowColor = c.strokeStyle
  c.shadowBlur = 12
  c.beginPath()
  for (const point of loop.trace) c.lineTo(point.x, point.y)
  c.closePath()
  c.stroke()
  c.restore()
}

export function draw(c: Pen, cast: Cast, now: number, w: number, h: number, full: boolean) {
  const { kind, loop } = cast
  const age = now - cast.start
  if (age < 0) return
  const t = clamp(age / duration[kind])
  c.save()
  c.globalAlpha *= smooth(age / 88) * (kind === 'charge' ? 1 : 1 - smooth((t - 0.69) / 0.31))
  if (!full) c.globalAlpha *= 0.79
  if (kind === 'arrival' || kind === 'departure') {
    boundary(c, w, h, t, cast)
  } else if (kind === 'selection') {
    for (const [x, y, width, height] of cast.rows ?? []) {
      c.save()
      c.translate(x + width / 2, y + height - 1)
      silk(c, width / 2, 2.7, t * 8, jade, 3)
      star(c, (t - 0.5) * width, -2, 4, gold)
      c.restore()
    }
  } else {
    const circle = kind === 'circle' || kind === 'reverseCircle'
    const large = circle || kind === 'middle'
    const size = Math.min(w, h, 850) * (full ? 1 : 0.81)
    const unit = large ? size / 555 : Math.min(1.35, size / 480)
    const radius = large ? 223 * unit : 0
    const move = ease(t * 4.7)
    const x = cast.x + (clamp(cast.x, radius, w - radius) - cast.x) * move
    const y = cast.y + (clamp(cast.y, radius, h - radius) - cast.y) * move
    const initial = loop ? clamp(loop.radius / 152, 0.17, unit) : unit * 0.57
    const scale = large ? initial + (unit - initial) * move : unit
    if (loop) traceLoop(c, loop, t)
    c.translate(x, y)
    c.scale(scale, scale)
    switch (kind) {
      case 'circle':
        ignite(c, t)
        break
      case 'reverseCircle':
        rewind(c, t)
        break
      case 'charge':
        charge(c, t, age / 1000)
        break
      case 'release':
        cleave(c, t, cast.power ?? 1, -0.47)
        break
      case 'flick':
        cleave(c, t, 0.18, cast.angle ?? -0.2)
        break
      case 'middle':
        gate(c, t)
        break
      case 'context':
        mantle(c, t)
        break
      case 'combo':
        rain(c, t)
        break
      case 'double':
        mirror(c, t)
        break
      case 'scene':
      case 'reward':
        lotus(c, t)
        break
      case 'dwell':
        flute(c, t, 0)
        break
      case 'wheel':
        flute(c, t, cast.power ?? 1)
        break
      case 'click':
        seal(c, t)
        break
      case 'type':
        crescent(c, 0, -14 * t, 7 * (1 - t), 0.66)
        embers(c, t, 31, jade, 12)
        break
      case 'stroke':
      case 'hover': {
        const path = Array.from({ length: 52 }, (_, i) => {
          const f = (i / 52 + t - 1) * Math.PI
          return { x: f * 87 + 96, y: Math.sin(f * 2.5) * 48, time: now - (52 - i) * 9 }
        })
        trail(c, path, now, kind === 'stroke')
        break
      }
    }
  }
  c.restore()
}
