import type { Point } from '../canvas'
import { amber, cream, fade, filament, flare, frost, halo, jade, leaf, out, sparks, type Pen } from './ink'
import { charge, feather, moonWings, slash, strike, thunderSeal } from './rituals'
import { cauldron, guard, milk, passage, peaks, quake, stele } from './village'

export const duration = {
  circle: 2860, reverseCircle: 2760, click: 580, context: 1290, charge: 1100, release: 1090,
  middle: 1830, combo: 2060, double: 760, arrival: 1510, departure: 1060, open: 1820, leave: 1070,
  hover: 465, wheel: 1130, dwell: 1560, flick: 730, stroke: 590, selection: 1100, type: 425,
  reward: 1130, save: 1170
}

export type Technique = keyof typeof duration
export const covers: Technique[] = ['dwell', 'circle', 'reverseCircle', 'middle', 'combo']

export interface Stage extends Point {
  width: number
  height: number
  full: boolean
  angle?: number
  power?: number
  clock?: number
  path?: Point[]
  flow?: number
  rows?: number[][]
  radius?: number
}

function trail(c: Pen, points: Point[], ribbon: boolean, t: number) {
  if (points.length < 2) return
  for (let i = 1; i < points.length; i++) {
    const p = points[i - 1]
    const q = points[i]
    const a = Math.atan2(q.y - p.y, q.x - p.x)
    const taper = i / points.length
    const arc = new Path2D()
    arc.moveTo(p.x, p.y)
    arc.lineTo(q.x, q.y)
    c.save()
    c.globalAlpha *= taper
    if (ribbon) {
      c.strokeStyle = '#d4281f'
      c.lineWidth = 10 * taper
      c.stroke(arc)
      filament(c, arc, 1.1, amber)
    } else {
      filament(c, arc, 1.7 * taper, jade, 0.83)
      if (i % 4 === 0) leaf(c, q.x, q.y + 18 * t, 14 * taper, a + t * 2, jade)
    }
    c.restore()
  }
  const end = points[points.length - 1]
  halo(c, end.x, end.y, 17, ribbon ? amber : jade)
}

function selection(c: Pen, rows: number[][]) {
  for (const [x, y, width, height] of rows) {
    if (width < 1) continue
    const line = new Path2D()
    line.moveTo(x, y + height)
    line.lineTo(x + width, y + height)
    filament(c, line, 1, jade)
    leaf(c, x, y + height, 13, -2.57, jade)
    leaf(c, x + width, y + height, 13, -0.88, amber)
  }
}

export function draw(c: Pen, kind: Technique, t: number, stage: Stage) {
  const { x, y, width, height, full, angle = -0.35 } = stage
  const size = Math.min(height, width * 0.74, 850) * (full ? 1 : 0.74)
  const r = Math.min(size * 0.37, width * 0.26)
  const large = kind === 'circle' || kind === 'reverseCircle' || kind === 'middle' || kind === 'combo'
  const offset = large ? out(t * 4) : 0
  c.save()
  c.lineCap = c.lineJoin = 'round'
  c.globalCompositeOperation = 'screen'
  c.globalAlpha *= (full ? 1 : 0.8) * (kind === 'charge' ? 1 : fade(t, 0.047, 0.74))
  if (kind === 'arrival' || kind === 'departure' || kind === 'open' || kind === 'leave') {
    passage(c, t, width, height, kind)
  } else if (kind === 'hover' || kind === 'stroke') {
    trail(c, stage.path ?? [], kind === 'stroke', t)
  } else if (kind === 'selection') {
    selection(c, stage.rows ?? [])
  } else if (kind === 'wheel') {
    const flow = stage.flow ?? 1
    const shift = Math.sin(flow * 0.05) * 0.35 + Math.sign(flow) * t * 0.53
    c.translate(0, height * 0.36)
    peaks(c, width, height * 0.64, shift)
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4 + shift
      leaf(c, width * (0.5 + Math.cos(a) * 0.48), height * (0.32 + Math.sin(a) * 0.32), 21, a, jade)
    }
  } else if (kind === 'save') {
    const path = new Path2D()
    path.moveTo(0, 10)
    path.lineTo(width * out(t), 10)
    filament(c, path, 1.8, amber)
    flare(c, width * out(t), 10, 62, cream)
    for (let i = 0; i < 18 * out(t); i++) leaf(c, width * (i / 18), 10, 18, 0.74, jade)
  } else {
    const margin = r * (kind === 'circle' ? 1.76 : 1.29)
    const cx = Math.max(margin, Math.min(width - margin, x))
    const cy = Math.max(1.18 * r, Math.min(height - 1.18 * r, y))
    c.translate(x + (cx - x) * offset, y + (cy - y) * offset)
    switch (kind) {
      case 'circle':
      case 'reverseCircle': {
        const start = Math.min(r, stage.radius ?? r * 0.47)
        const radius = start + (r - start) * out(t * 4.4)
        if (kind === 'circle') moonWings(c, t, radius, angle)
        else thunderSeal(c, t, radius, angle)
        break
      }
      case 'charge':
        charge(c, t, Math.min(122, r * 0.76), stage.clock ?? t)
        break
      case 'release':
        if (y < height * 0.4) c.scale(1, -1)
        strike(c, t, r, stage.power ?? 1)
        break
      case 'click':
        slash(c, Math.min(112, r * 0.59) * (0.27 + out(t * 1.6)), -0.65 + t * 0.55)
        sparks(c, t, Math.min(126, r), 19, frost)
        break
      case 'double':
        quake(c, t, r * 0.7)
        break
      case 'middle':
        cauldron(c, t, r * 0.78)
        break
      case 'context':
        guard(c, t, r * 0.78)
        break
      case 'dwell':
      case 'reward':
        milk(c, t, Math.min(75, r * 0.37), kind === 'reward')
        break
      case 'combo':
        stele(c, t, r * 0.96)
        break
      case 'type':
        leaf(c, 0, 0, 13, -1.05 + t, jade)
        sparks(c, t, 29, 7, amber)
        break
      case 'flick':
        c.rotate(angle)
        c.translate((out(t * 1.6) - 1.02) * r * 2, 0)
        feather(c, -100, 19, 118, 0.08)
        flare(c, 0, 0, 28, frost)
        break
    }
  }
  c.restore()
}

export const youngHaoPreviews = (Object.keys(duration) as Technique[]).map(kind => ({
  label: 'experience.youngHaoEffects.' + kind,
  duration: Math.max(duration[kind], 1050),
  paint(c: Pen, t: number) {
    const stage: Stage = { x: 480, y: 230, width: 960, height: 460, full: true }
    if (kind === 'stroke' || kind === 'hover') {
      stage.path = Array.from({ length: 42 }, (_, i) => ({
        x: 146 + 702 * t + (i - 41) * 8, y: 228 + 68 * Math.sin(i * 0.13 + t * 6)
      }))
    }
    if (kind === 'selection') stage.rows = [[231, 158, 441, 46], [231, 237, 370, 46]]
    if (kind === 'save') c.translate(0, 200)
    c.translate(-480, -230)
    draw(c, kind, t, stage)
  }
}))
