import { amber, bomb, disk, ease, gather, glow, ice, leaf, nineFlames, noise, rasengan,
  seal, shock, shuriken, spiral, spray, tau, unit, type Pen } from './chakra'
import { responseCanvas, type Point } from '../canvas'
import type { Sample } from '../pointerPath'

const { sin, cos, PI } = Math

// Milliseconds and drawing radius in CSS pixels, before scaling to the pane.
export const timings = {
  click: [680, 126], double: [1100, 192], context: [1380, 194], middle: [1750, 305],
  charge: [Infinity, 238], release: [1090, 315], circle: [2070, 380], arrival: [1570, 258],
  departure: [1150, 223], wheel: [1040, 244], dwell: [1450, 152], flick: [540, 196],
  combo: [1190, 260], save: [900, 114], reward: [1040, 165], scene: [1320, 236]
} as const

export type Move = keyof typeof timings
export type Cast = { spin?: number; power?: number; angle?: number; radius?: number; slot?: number }
type Layer = Move | 'hover' | 'stroke' | 'selection'

function leaves(c: Pen, t: number, n: number, r: number, inward = false) {
  const p = inward ? 1 - t : t
  for (let i = 0; i < n; i++) {
    const a = 2.4 * i + t * 3.7
    const d = r * ease(p) * (0.38 + noise(i) * 0.55)
    leaf(c, d * cos(a), d * sin(a) + t * 9, 3 + 9 * noise(i + 2), a + t * 7, i % 2 ? '#eb6232' : '#ffc363')
  }
}

function wind(c: Pen, t: number, spin: number) {
  c.save()
  c.scale(1, spin)
  for (let i = 0; i < 12; i++) {
    const p = unit((t - noise(i) * 0.2) * 1.25)
    const a = 8 * p + i * 1.34
    const d = 55 + 117 * noise(i + 1)
    const x = sin(a) * d
    const y = (p - 0.5) * 346 + 34 * cos(a)
    c.save()
    c.globalAlpha *= sin(p * PI) ** 0.5
    c.beginPath()
    for (let j = 0; j <= 18; j++) {
      const f = j * 0.07
      c.lineTo(sin(a - f) * d, y - 44 * f + 33 * (cos(a - f) - cos(a)))
    }
    c.strokeStyle = i % 3 ? '#7adfff66' : '#fff3cda6'
    c.lineWidth = 1.3
    c.stroke()
    leaf(c, x, y, 5 + 10 * noise(i), a * 1.52, i % 3 ? '#ffaf42' : '#ef6033')
    c.restore()
  }
  c.restore()
}

function draft(c: Pen, t: number, angle: number) {
  c.save()
  c.rotate(angle)
  c.translate(-155 + ease(t) * 207, 0)
  for (let i = 0; i < 13; i++) {
    const length = 50 + 146 * noise(i)
    const y = (noise(i + 2) - 0.5) * 67
    c.beginPath()
    c.moveTo(-length, y)
    c.quadraticCurveTo(-75, y * 0.48, 88, y * 0.1)
    c.quadraticCurveTo(-75, y * 0.5 + 7 * sin(t * PI), -length, y)
    c.fillStyle = i % 4 ? '#8bdfff94' : '#fafdff'
    c.fill()
  }
  leaf(c, 67, -10, 11, 7 * t, amber)
  c.restore()
}

function smoke(c: Pen, p: number, scale: number) {
  c.save()
  c.scale(scale, scale)
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4
    const d = (18 + noise(i) * 68) * ease(p * 2)
    const x = cos(a) * d
    const y = sin(a) * d - p * p * 47
    const r = (14 + 17 * noise(i + 1)) * sin(Math.PI * p) ** 0.5
    disk(c, x, y, r, '#b3cdf2ba')
    disk(c, x - 3, y - 5, r * 0.86, '#f2f6fddd')
  }
  c.restore()
}

function split(c: Pen, t: number, count: number) {
  for (let i = 0; i < count; i++) {
    const p = unit((t - i * 0.035) * 1.25)
    const a = i * tau / count + ease(p) * 0.9
    const d = (count === 3 ? 101 : 161) * ease(p * 1.6)
    c.save()
    c.translate(d * cos(a), d * sin(a) * 0.68)
    smoke(c, unit(p * 1.6), 0.57)
    rasengan(c, 23 * sin(p * PI), p)
    c.restore()
  }
  shock(c, t, 146, ice)
}

function sunrise(c: Pen, t: number) {
  const r = ease(t * 3)
  const angle = -1.3 * (1 - r)
  glow(c, 156 * r + 1, '#ffdf96b3', '#ef690739', '#ff6f0000')
  c.save()
  c.rotate(angle)
  spiral(c, 48 * r, '#ffde92', true)
  c.restore()
  leaves(c, t, 16, 196)
  shock(c, t, 209, amber)
}

function paint(c: Pen, name: Move, ms: number, cast: Cast) {
  const t = unit(ms / timings[name][0])
  const sec = ms / 1000
  const { angle = 0, spin = 1, power = 1, slot = 1 } = cast
  switch (name) {
    case 'click':
      rasengan(c, 35 * ease(t * 5) * (1 - ease((t - 0.42) * 1.8)), sec * 2)
      shock(c, t, 107, ice)
      spray(c, t, 116, ice, 20, 1.4)
      break
    case 'charge':
      gather(c, sec, ease(ms / 1190))
      break
    case 'release': {
      const scale = 0.55 + 0.45 * power
      c.scale(scale, scale)
      rasengan(c, (45 + 87 * ease(t * 2.5)) * (1 - ease((t - 0.39) * 3)), sec * 2)
      shock(c, t, 213, ice)
      shock(c, (t - 0.31) * 1.5, 289, '#dcffff')
      spray(c, t, 305, ice, 77, 1.75)
      break
    }
    case 'circle':
      if (spin > 0) shuriken(c, t, angle)
      else nineFlames(c, t, angle)
      break
    case 'context':
      seal(c, (20 + 110 * ease(t * 3.8)) * (1 - 0.86 * ease((t - 0.73) * 4)), 3.4 * (1 - ease(t * 2.3)) - t * 0.6)
      spray(c, 1 - t, 189, '#ffc362', 41, -1.8)
      shock(c, (t - 0.23) * 1.7, 175, '#ff9150')
      break
    case 'middle':
      bomb(c, t)
      break
    case 'double':
    case 'combo':
      split(c, t, name === 'double' ? 3 : 6)
      break
    case 'arrival':
      sunrise(c, t)
      break
    case 'departure':
      leaves(c, t, 14, 179, true)
      smoke(c, t, 1.08)
      spiral(c, 46 * (1 - t), '#ff9a31', true)
      break
    case 'wheel':
      wind(c, t, spin)
      break
    case 'flick':
      draft(c, t, angle)
      break
    case 'dwell':
      leaves(c, t, 9, 135, true)
      glow(c, 68, '#ffe152a1', '#ffa64327', '#ff5b0000')
      disk(c, 0, 0, 12 + ease(t) * 5, '#ffc144')
      c.fillStyle = '#612216'
      c.fillRect(-14, -3, 28, 6)
      break
    case 'save':
    case 'reward':
      spiral(c, 26 + 18 * (1 - ease(t * 5)), '#ffb35c', true)
      shock(c, t, 95, amber)
      if (name === 'reward') leaves(c, t, 9, 134)
      break
    case 'scene':
      if (slot === 1) split(c, t, 3)
      if (slot === 2) {
        c.scale(0.62, 0.62)
        shuriken(c, t, angle)
      }
      if (slot === 3) {
        leaves(c, t, 24, 187, true)
        shock(c, 1 - t, 186, amber)
      }
      if (slot === 4) {
        c.scale(0.62, 0.62)
        nineFlames(c, t, angle)
      }
      if (slot === 5) sunrise(c, t)
      break
  }
}

type Draw = (c: Pen, ms: number) => void

// Separate surfaces let an entrance finish while a fast pointer is already drawing another gesture.
export function stage(parent: HTMLElement, full: boolean) {
  const layers = new Map<Layer, { c: Pen; start: number; life: number; draw: Draw }>()
  let frame = 0
  function stop(name: Layer) {
    layers.get(name)?.c.canvas.remove()
    layers.delete(name)
  }
  function clear() {
    cancelAnimationFrame(frame)
    frame = 0
    for (const key of layers.keys()) stop(key)
  }
  function run(time: number) {
    frame = 0
    for (const [key, { c, start, life, draw }] of layers) {
      const elapsed = Math.max(0, time - start)
      if (elapsed >= life) {
        stop(key)
        continue
      }
      c.clearRect(0, 0, c.canvas.width, c.canvas.height)
      c.save()
      c.globalAlpha = Math.min(unit((elapsed + 24) / 85), unit((life - elapsed) / Math.min(life / 3, 320)))
      draw(c, elapsed)
      c.restore()
    }
    if (layers.size) frame = requestAnimationFrame(run)
  }

  function add(name: Layer, w: number, h: number, life: number, draw: Draw) {
    stop(name)
    const oldest = layers.keys().next().value
    if (layers.size >= 6 && oldest) stop(oldest)
    const c = responseCanvas(w, h, name, full ? 1_600_000 : 840_000, parent)
    if (!c) return
    c.canvas.style.position = 'absolute'
    layers.set(name, { c, start: performance.now(), life, draw })
    if (!frame) frame = requestAnimationFrame(run)
    return c
  }

  function play(name: Move, at: Point, cast: Cast = {}) {
    const [life, radius] = timings[name]
    const reach = cast.radius ? Math.min(1.42, Math.max(0.85, cast.radius / 90)) : 1
    const scale = Math.min((full ? 1 : 0.77) * reach, 0.7 * Math.min(parent.clientWidth, parent.clientHeight) / radius)
    if (scale <= 0) return
    const size = Math.ceil(radius * scale * 2)
    const c = add(name, size, size, life, (pen, ms) => {
      pen.translate(size / 2, size / 2)
      pen.scale(scale, scale)
      paint(pen, name, ms, cast)
    })
    if (!c) return
    c.canvas.style.left = at.x - size / 2 + 'px'
    c.canvas.style.top = at.y - size / 2 + 'px'
    if (name === 'circle') c.canvas.dataset.spin = cast.spin === -1 ? 'counterclockwise' : 'clockwise'
  }

  function trail(name: 'hover' | 'stroke', sample: Sample) {
    const life = name === 'stroke' ? 630 : 365
    const color = name === 'stroke' ? amber : ice
    const layer = layers.get(name)
    if (layer) layer.start = sample.time
    else {
      points[name].length = 0
      add(name, parent.clientWidth, parent.clientHeight, life, c => {
        const path = points[name]
        const now = performance.now()
        for (let i = 1; i < path.length; i++) {
          const p = path[i]
          const f = unit(1 - (now - p.time) / life)
          if (!f) continue
          c.save()
          c.globalAlpha *= f * 0.86
          c.beginPath()
          c.moveTo(path[i - 1].x, path[i - 1].y)
          c.lineTo(p.x, p.y)
          c.lineWidth = 6 * f
          c.lineCap = 'round'
          c.strokeStyle = color + '52'
          c.stroke()
          c.strokeStyle = color
          c.lineWidth = 1.8 * f
          c.stroke()
          if (i % 6 === 0) leaf(c, p.x + (1 - f) * 17, p.y - 22 * (1 - f), 7 * f, p.time / 80 + 3 * f, amber)
          c.restore()
        }
      })
    }
    points[name].push(sample)
    if (points[name].length > 72) points[name].shift()
  }
  const points: Record<'hover' | 'stroke', Sample[]> = { hover: [], stroke: [] }
  function highlight(rows: number[][]) {
    add('selection', parent.clientWidth, parent.clientHeight, 710, (c, ms) => {
      const p = ease(ms / 610)
      for (const [x, y, w, h] of rows.slice(0, 48)) {
        if (!w || !h) continue
        c.fillStyle = '#61dfffad'
        c.fillRect(x, y + h - 1, w * p, 1.5)
        leaf(c, x + w * p, y + h, 6, 5 * p, '#ffc768')
      }
    })
  }
  return { play, stop, clear, trail, highlight }
}
