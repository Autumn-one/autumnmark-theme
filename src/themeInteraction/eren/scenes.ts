import { dot, ease, trace, unit, wash, type Frame, type Pen } from '../arcs/ink'
import { bird, fire, flare, gold, haze, ice, noise, sparks, water, white } from './ink'
import { bolt, strike } from './impact'
import { gate, key, memory, wings } from './keepsakes'
import { coordinate } from './tree'
import { tide } from './wind'

const { sin, cos, PI } = Math

export function writeEmbers(c: Pen, width: number, height: number, t: number) {
  c.translate(width / 2 + 2, height / 2 - 5)
  haze(c, 0, 0, 8 * (1 - t), 2, '#ffb963ab')
  for (let i = 0; i < 6; i++) {
    const x = t * (noise(i) * 19 - 8) + 2 * sin(i + t * 4)
    const y = -ease(t) * (4 + noise(i + 4) * 17) + 5 * t * t
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x - 2 * (1 - t), y + (1 - t) * 3)
    trace(c, i % 3 ? gold : fire, 0.65 + noise(i + 3) * (1 - t))
  }
}

function leaves(c: Pen, time: number, count: number) {
  const opacity = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const u = (noise(i + 17) + time * (0.14 + noise(i) * 0.08)) % 1
    const x = 52 - 108 * u
    const y = (noise(i + 4) - 0.54) * 47 + u * 19 + 5 * sin(11 * u + i)
    c.globalAlpha = opacity * sin(PI * u)
    c.beginPath()
    c.ellipse(x, y, 0.43 + noise(i + 21) * 1.57, 0.61 * Math.abs(sin(i + 19 * u)), 3 * u + i, 0, 2 * PI)
    c.fillStyle = i % 2 ? '#de9b4e' : '#feea98'
    c.fill()
  }
  c.globalAlpha = opacity
}

function chapter(c: Pen, slot: number, t: number, span: number) {
  const x = [0.52, 0.59, 0.46, 0.76, 0.62][slot - 1] ?? 0.52
  c.translate(span * x, 50)
  switch (slot) {
    case 2:
      tide(c, t)
      break
    case 3:
      c.translate(0, 2)
      strike(c, t, 1)
      break
    case 4:
      coordinate(c, t)
      break
    case 5:
      leaves(c, t * 3.8, 29)
      for (let i = 0; i < 5; i++) {
        bird(c, 32 + 15 * i - 132 * t, -23 * t + 18 * sin(i * 1.9), 0.43 - i * 0.052, t * 10 + 2.3 * i, '#2a262a')
      }
      break
    default:
      haze(c, 10, 12, 56, 33, '#ffbb5f69')
      for (let i = 0; i < 7; i++) {
        bird(c, -66 + t * 116 - 9 * i, 28 - 57 * t + 20 * noise(i), 0.21 + noise(i + 12) * 0.26,
          t * 11 + i, '#25242a')
      }
      sparks(c, t, 35, 50)
  }
}

export function paths(c: Pen, frame: Frame) {
  const { width, height, t, kind, slot } = frame
  const scale = height / 100
  c.scale(scale, scale)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  if (kind === 'scene') {
    chapter(c, slot, t, width / scale)
    return
  }
  if (kind === 'save') {
    c.translate(width / scale * t, 52 - 16 * sin(PI * t))
    for (let i = 0; i < 3; i++) {
      bird(c, -i * 53, i * 6 + 7 * sin(i + t * 4), 1.29 - i * 0.29, 10 * t + i * 0.8)
    }
    return
  }
  c.translate(width / scale / 2, 50)
  switch (kind) {
    case 'context':
      key(c, t)
      break
    case 'double':
      memory(c, t)
      break
    case 'reward':
      wings(c, t)
      break
    case 'hover':
      flare(c, 0, 0, 8 * (1 - t), ice)
      break
    case 'click':
      c.save()
      c.globalAlpha *= unit(1.33 - 2.3 * t)
      bolt(c, -32, 18, 32, -18, 7, 0.54, t * 9)
      bolt(c, 0, 0, 23, -36, 22, 0.84, t * 9 - 0.64)
      flare(c, 0, 0, 12 * (1 - t))
      c.restore()
      sparks(c, t, 28, 44)
  }
}

export function turnPage(c: Pen, opening: boolean, width: number, height: number, t: number) {
  c.translate(width / 2, height / 2)
  c.scale(width / 144, height / 74)
  if (opening) {
    gate(c, t)
    return
  }
  water(c, t * 2.6, 8, ice, 1 - t ** 3)
  haze(c, 0, 8, 48, 11, '#71dcff47')
  for (let i = 0; i < 88; i++) {
    const u = unit(1.48 * t - noise(i) * 0.48)
    const x = (noise(i + 4) - 0.5) * 94 + u * u * 17
    const y = 8 - u * (11 + 31 * noise(i + 5)) + 2 * sin(i + u * 7)
    dot(c, x, y, sin(u * PI) * (0.22 + noise(i + 7) * 0.31), i % 4 ? ice : white)
  }
}

export function drawHorizon(c: Pen, slot: number, time: number, full: boolean, width: number, height: number, text: DOMRect) {
  c.clearRect(0, 0, width, height)
  c.save()
  // Covers crop at different widths. Keep the light sources tied to the horizon and the title clear.
  c.beginPath()
  c.rect(0, 0, width, height)
  c.rect(text.left - 7, text.top - 12, text.width + 14, text.height + 24)
  c.clip('evenodd')
  c.scale(width / 300, height / 100)
  const x = [172, 181, 135, 228, 235][slot - 1] ?? 172
  const y = [61, 55, 70, 76, 41][slot - 1] ?? 61
  const color = slot === 2 || slot === 4 ? ice : gold
  c.globalAlpha = 0.31 + 0.12 * sin(time * 1.6)
  flare(c, x, y, slot === 3 ? 18 : 9, color)
  if (slot === 2) {
    c.translate(x, y)
    c.globalAlpha = full ? 0.78 : 0.46
    c.scale(1.15, 1.84)
    water(c, time * 0.64, 0, '#fffde7')
  } else if (slot === 5) {
    c.translate(190, 36)
    c.globalAlpha = 0.62
    leaves(c, time * 0.62, full ? 14 : 7)
  } else {
    const count = full ? 32 : 15
    for (let i = 0; i < count; i++) {
      const u = (noise(i) + time * (0.051 + 0.072 * noise(i + 9))) % 1
      c.globalAlpha = sin(u * PI) * (0.58 + 0.21 * cos(i + time * 2.7))
      if (slot === 4) {
        const fork = Math.max(0, u - 0.54) ** 1.6
        const px = x + (noise(i + 8) - 0.5) * (5 + 460 * fork)
        const py = y - 77 * u + 3 * sin(i + 8 * u)
        wash(c, px, py, 2.2, ice + '96')
        dot(c, px, py, 0.4, white)
      } else {
        const px = noise(i + 5) * 181 + 19 * u + 2 * sin(time + i)
        const py = 94 - u * (slot === 3 ? 75 : 47)
        c.beginPath()
        c.moveTo(px, py)
        c.lineTo(px - 0.62, py + noise(i + 7) * 1.94)
        trace(c, i % 2 ? fire : gold, 0.33 + noise(i + 3) * 0.51)
      }
    }
    if (slot === 1) {
      for (let i = 0; i < 4; i++) {
        const flight = time * 0.064 % 1
        c.globalAlpha = sin(PI * flight) * 0.69
        bird(c, 72 + flight * 103 + i * 7, 59 - flight * 33 + i * 2, 0.13, time * 3.5 + i, '#1e2022')
      }
    }
  }
  c.restore()
}
