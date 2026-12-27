import { arc, clamp, curve, glow, gold, ice, jade, line, mark, out, polar, scales, seal, shape, snake, turn, violet, type Pen } from './ink'
import { eightBranches, rashomon, reanimation } from './summons'

export const durations = {
  click: 720, double: 960, context: 1220, combo: 1270,
  charge: 1050, release: 1320, middle: 1850, clockwise: 2400, counterclockwise: 2550,
  arrival: 1320, departure: 1230, wheel: 860, dwell: 1520, flick: 710,
  hover: 370, stroke: 650, selection: 800, writing: 510, save: 980, task: 780
}

export type Technique = keyof typeof durations
export interface Cast {
  power?: number
  angle?: number
  direction?: number
}

function hands(c: Pen, t: number, count: number) {
  const spring = out(t * 2.65)
  const exit = out((t - 0.66) * 2.94)
  const reach = spring - exit * 0.65
  glow(c, 0, 0, 129, '#8945de', 0.67 * spring)
  seal(c, 56 * spring, t * 2.4, violet)
  for (let i = 0; i < count; i++) {
    c.save()
    c.rotate(i * turn / count + spring * 0.79 + t * 0.38)
    const path = curve(reach, u => ({
      x: (116 - 21 * (i % 2)) * u,
      y: Math.sin(u * 6.8 - t * 3.8 + i) * 21 * u
    }), 24)
    snake(c, path, (count > 4 ? 7 : 8.6) * spring, i % 2 === 1, spring - exit)
    c.restore()
  }
  glow(c, 0, 0, 28, gold, 0.9)
  scales(c, 16, t, 169, violet)
}

const flame = new Path2D('M25 4 C41 -14 57 9 69 -9 Q69 -3 65 2 Q88 1 87 -24 C105 -9 94 5 86 10 Q127 13 140 -17 Q131 26 83 22 Q59 34 49 20 Q61 23 67 15 Q50 -1 25 4Z')

function curse(c: Pen, t: number) {
  const size = out(t * 3.9)
  glow(c, 0, 0, 178 * size, '#9234ce', 0.67)
  c.save()
  c.rotate(size * 0.81)
  c.scale(size, size)
  for (let i = 0; i < 6; i++) {
    c.rotate(turn / 6)
    c.save()
    c.scale(out((t - i * 0.024) * 2.5), 0.7 + Math.sin(t * 9 + i) * 0.21)
    shape(c, flame, '#1c0a28', i % 2 ? '#ff884a' : '#f281ff', 2.8)
    c.scale(0.63, -0.55)
    shape(c, flame, '#491451', '#ffae60', 2.4)
    c.restore()
  }
  glow(c, 0, 0, 64, '#ff6f28', 1)
  glow(c, 0, 0, 43, gold, 1)
  mark(c, 39, '#160a1b', -0.3)
  arc(c, 38, '#ffde82', 1.4)
  c.restore()
  scales(c, 24, t, 175, '#ff966b', 24)
}

const eye = new Path2D('M-157 8 Q-50 -85 54 -48 Q90 -39 157 -54 Q91 52 0 54 Q-67 57 -157 8Z')
const pupil = new Path2D('M0 -62 Q28 -6 0 62 Q-28 -6 0 -62Z')

function gaze(c: Pen, t: number) {
  const open = Math.min(out(t * 4.6), out((1 - t) * 5))
  glow(c, 0, 0, 215, '#7e34cb', open * 0.5)
  c.save()
  c.scale(1, open)
  c.beginPath()
  c.moveTo(-174, -8)
  c.bezierCurveTo(-20, -112, 39, -25, 190, -82)
  c.quadraticCurveTo(135, -21, 137, 79)
  c.quadraticCurveTo(125, -35, 36, -32)
  c.closePath()
  c.fillStyle = '#8342bd'
  c.fill()
  shape(c, eye, '#291239', '#ad60ea', 12)
  shape(c, eye, '#fff2db', '#1d1123', 6)
  c.clip(eye)
  const iris = c.createRadialGradient(0, 0, 6, 0, 0, 64)
  iris.addColorStop(0, '#fff49a')
  iris.addColorStop(0.58, '#ffba28')
  iris.addColorStop(0.9, '#b7631b')
  iris.addColorStop(1, '#2e1428')
  c.beginPath()
  c.arc(0, 0, 65, 0, turn)
  c.fillStyle = iris
  c.fill()
  for (let i = 0; i < 62; i++) {
    const angle = i * turn / 62
    const end = polar(angle, 58)
    const p = polar(angle, 23 + 17 * Math.sin(i * 9))
    c.beginPath()
    c.moveTo(p.x, p.y)
    c.lineTo(end.x, end.y)
    line(c, '#66222b76', 1.2)
  }
  c.scale(1.3 - out(t * 2.3) * 0.64, 1)
  shape(c, pupil, '#100b19')
  glow(c, 17, -27, 18, '#ffffff', 0.97)
  c.restore()
  scales(c, 14, t, 185, gold)
}

function coil(c: Pen, power: number, time: number, shed: boolean) {
  const radius = 63 + 58 * power
  const growth = shed ? 1 - 0.7 * time : 0.18 + 0.82 * power
  const path = curve(growth, u => {
    const p = polar(-1.57 + u * turn * 1.4 + time * 2.2, radius * (0.34 + 0.66 * u))
    return { x: p.x, y: p.y * (shed ? 0.6 : 1) - (shed ? u * 115 : 0) }
  }, 68)
  if (shed) {
    c.translate(0, 69 - 65 * time)
    glow(c, 0, -36, 165, violet, 0.42 * (1 - time))
    c.save()
    c.translate(24 * time, 10 - 84 * time)
    c.rotate(-time * 1.6)
    c.globalAlpha *= (1 - time) * 0.61
    snake(c, path, 12, false, 0, true)
    c.restore()
    scales(c, 52, time, 186, '#dfc4ff', 104)
  } else {
    glow(c, 0, 0, 171, violet, 0.42 + power * 0.4)
    seal(c, radius + 23, -1.57, gold, 1, power)
    mark(c, 24 + 14 * power, '#fffbd5', time * 3.7)
    for (let i = 0; i < 17; i++) {
      const p = polar(i * 2.4 + time, 143 * (1 - (time + i / 17) % 1))
      glow(c, p.x, p.y, 6 + power * 5, gold, 0.88)
    }
  }
  snake(c, path, 8 + power * 8, false, power, shed)
}

function sword(c: Pen, t: number, power: number, flick: boolean) {
  const reach = out(t * 4.3)
  const length = (206 + power * 139) * reach
  const width = 6 + 7 * power
  c.save()
  c.scale(1, 0.23)
  glow(c, 0, 0, length * 1.2, '#5dc9ff', 0.93)
  c.restore()
  if (!flick) {
    const path = curve(1, u => ({ x: -199 + 132 * u, y: Math.sin(u * 6.28) * 28 * (1 - u) }))
    snake(c, path, 14 * reach, false, 1)
    glow(c, -43, 0, 47, ice, 0.9)
  }
  c.save()
  c.translate(flick ? -length / 2 : -47, 2)
  const steel = c.createLinearGradient(0, -width, 0, width)
  steel.addColorStop(0, '#ffffff')
  steel.addColorStop(0.27, '#97d9f5')
  steel.addColorStop(0.47, '#385492')
  steel.addColorStop(0.5, '#e8ffff')
  steel.addColorStop(0.85, '#7eabe2')
  steel.addColorStop(1, '#fffdf6')
  c.beginPath()
  c.moveTo(0, -width)
  c.lineTo(length * 0.82, -width)
  c.lineTo(length, 0)
  c.lineTo(length * 0.82, width)
  c.lineTo(0, width)
  c.closePath()
  c.fillStyle = steel
  c.fill()
  line(c, '#efffff', 1.9)
  glow(c, length, 0, 54, '#b0f9ff', 1)
  c.translate(length, 0)
  for (let i = 0; i < 14; i++) {
    const offset = i * 2.4
    c.save()
    c.rotate(offset)
    c.fillStyle = i % 3 ? '#fefff5' : '#98cfff'
    c.fillRect(0, -0.7, 88 * (1 - t) * (i % 4 ? 0.37 : 1), 1.4)
    c.restore()
  }
  c.restore()
  for (let i = 0; i < 11; i++) {
    const y = (i % 2 ? -1 : 1) * (13 + i * 6) * (t + 0.4)
    c.fillStyle = i % 2 ? '#c5fcffbe' : '#acbcff91'
    c.fillRect(length - 125 - i * 26, y, (50 + i * 11) * reach, i % 4 ? 1.2 : 2.9)
  }
  scales(c, 19, t, 152, ice)
}

function scroll(c: Pen, t: number, direction: number) {
  c.scale(1, direction)
  c.translate(0, (t - 0.5) * 134)
  const path = curve(out(t * 4.6), u => ({
    x: 41 * Math.sin(u * 8 - t * 6),
    y: 115 - u * 237
  }))
  snake(c, path, 9, direction < 0)
  scales(c, 14, t, 89, jade, 61)
}

export function paint(c: Pen, kind: Technique, t: number, cast: Cast = {}) {
  const { angle = 0, power = 1, direction = 1 } = cast
  c.save()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.globalAlpha *= kind === 'charge' ? 1 : Math.min(1, (1 - t) * 4.2)
  switch (kind) {
    case 'clockwise': eightBranches(c, t, angle); break
    case 'counterclockwise': reanimation(c, t, angle); break
    case 'middle': rashomon(c, t); break
    case 'combo':
    case 'double':
    case 'click':
      c.rotate(angle)
      hands(c, t, kind === 'click' ? 3 : kind === 'double' ? 5 : 12)
      break
    case 'context': curse(c, t); break
    case 'charge': coil(c, clamp(t), t, false); break
    case 'release':
    case 'flick':
      c.rotate(angle)
      sword(c, t, power, kind === 'flick')
      break
    case 'dwell':
    case 'arrival': gaze(c, t); break
    case 'departure': coil(c, 1, t, true); break
    case 'wheel': scroll(c, t, direction); break
    case 'hover':
    case 'stroke':
      c.translate(-110, 0)
      snake(c, curve(1, u => ({ x: u * 220, y: 23 * Math.sin(u * 9 - t * 5) })), kind === 'stroke' ? 10 : 5)
      break
    case 'task':
    case 'selection':
    case 'writing':
    case 'save': {
      const tint = kind === 'task' ? jade : gold
      const size = 66 * out(t * 4)
      glow(c, 0, 0, size * 1.5, violet, 0.7)
      seal(c, size, t * 2, tint)
      mark(c, size * 0.6, '#fff5d9', -2 * t)
      scales(c, 12, t, 99, tint)
      break
    }
  }
  c.restore()
}
