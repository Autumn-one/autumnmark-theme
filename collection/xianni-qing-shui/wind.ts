import type { Pen } from './api'
import { blue, burst, clamp, disk, flare, glint, gold, ice, ink, line, mist, noise, out, pearl, pulse, ramp, ring, script, seal, shape, tau, vortex } from './ink'

const skull = new Path2D('M-24 2Q-6 14 18 10L31 6Q42 7 45 0L42-6L34-5L19-11L12-21L4-16L-26-28L-14-14L-34-15Z')
const antlers = new Path2D('M5-12Q-13-24-29-41L-24-30L-36-36L-51-48L-44-37L-54-38L-37-31L-43-29L-26-27L-8-14Z')
const eye = new Path2D('M1-10Q12-11 21-5Q10 0 1-10Z')

function dragonHead(c: Pen, time: number) {
  c.save()
  c.translate(9, 0)
  c.rotate(.33)
  c.fillStyle = '#92532a'
  c.fill(antlers)
  c.restore()
  c.fillStyle = '#b78445'
  c.fill(antlers)
  c.strokeStyle = '#ffde9b'
  c.lineWidth = 1
  c.stroke(antlers)
  c.fillStyle = ink
  c.fill(skull)
  c.strokeStyle = '#5eabc7'
  c.stroke(skull)
  shape(c, '#487c9e', -26, -27, 17, -10, 37, -5, 19, -8, 8, -13)
  shape(c, '#071427', -17, 1, 12, 7, 39, 14, 19, 19, -6, 14)
  shape(c, '#283e5a', -9, 10, 36, 15, 28, 19, -9, 15, -19, 22)
  for (let i = 0; i < 4; i++) {
    const x = 15 + 6 * i
    shape(c, pearl, x, 9 - i, x + 5, 8 - i, x + 2, 13 + i % 2 * 3)
    shape(c, pearl, x, 13 + i, x - 3, 12 + i, x, 9 + i)
  }
  for (let i = 0; i < 13; i++) {
    const y = i * 3 - 18
    const wave = Math.sin(time * 17 + i * .58)
    const end = -41 - noise(i) * 49
    c.beginPath()
    c.moveTo(-2, y)
    c.bezierCurveTo(-38, y * 1.8, -43, y + 16 * wave, end, y * 1.58 - 8 * wave)
    c.quadraticCurveTo(-25, y + 22 * wave, -5, y + 4)
    c.fillStyle = [ink, '#071729', '#225375', '#357ca0'][i % 4]
    c.fill()
  }
  for (let i = 0; i < 6; i++) {
    const u = (i - 3) * 5
    c.strokeStyle = i % 2 ? '#487e9a' : '#86c4cf'
    c.lineWidth = .8
    c.beginPath()
    c.moveTo(8, u)
    c.bezierCurveTo(-23, u + 7, -30, u * 1.9, -46 - noise(i) * 16, u * 2 + Math.sin(time * 10 + i) * 7)
    c.stroke()
  }
  line(c, gold, 1.6, -6, -20, 15, -10, 22, -12, 34, -6)
  c.fillStyle = '#ffe491'
  c.fill(eye)
  mist(c, 12, -7, 12, gold, .8)
  flare(c, 13, -7, 23, gold)
  glint(c, 13, -7, 4)
  disk(c, 37, -2, 2, '#020610')
  for (const sign of [1, -1]) {
    c.beginPath()
    c.moveTo(35, 1)
    c.bezierCurveTo(61, -1, 50, 20 * sign, 10, 22 * sign)
    c.bezierCurveTo(-16, 24 * sign, -16, 41 * sign, -59, 24 * sign + Math.sin(time * 12) * 14)
    c.lineWidth = 1.3
    c.strokeStyle = sign > 0 ? '#e2ab52' : '#5fbfd9'
    c.stroke()
  }
}

type Spine = (u: number) => [number, number]

// Each section is normal to the local tangent. The tail follows the bend behind the head.
function dragon(c: Pen, spine: Spine, size: number, time: number) {
  const back: number[] = []
  const belly: number[] = []
  const fins: number[] = []
  const scales: number[] = []
  let angle = 0
  for (let i = 0; i <= 42; i++) {
    const u = i / 42
    const [x, y] = spine(u)
    const [a, b] = spine(u + .008)
    const rotation = Math.atan2(y - b, x - a)
    if (!i) angle = rotation
    const radius = (1 - u) ** .7 * (15 + Math.sin(11 * u) * 3) * size
    const dx = radius * Math.sin(rotation)
    const dy = -radius * Math.cos(rotation)
    back.push(x + dx, y + dy)
    belly.unshift(x - dx, y - dy)
    const tooth = i % 2 ? 2 + noise(i) : 1
    fins.push(x + tooth * dx + (i % 2 ? dy : 0), y + tooth * dy - (i % 2 ? dx : 0))
    scales.push(x + dx * .25, y + dy * .25)
  }
  shape(c, '#296287', ...fins, ...belly)
  shape(c, ink, ...back, ...belly)
  shape(c, '#0a1728', ...scales, ...belly)
  line(c, '#6ccbe6', size * 1.3, ...back)
  line(c, '#d69c53', size * 1.6, ...belly)
  for (let i = 2; i < 74; i += 4) {
    const k = belly.length - i - 2
    line(c, '#699aba', size, back[i], back[i + 1], scales[i - 2], scales[i - 1], belly[k], belly[k + 1])
  }
  c.save()
  c.translate(...spine(0))
  c.rotate(angle)
  c.scale(size, size)
  dragonHead(c, time)
  c.restore()
}

export function current(c: Pen, r: number, angle: number, color: string, span: number, width: number) {
  const outer: number[] = []
  const inner: number[] = []
  for (let i = 0; i <= 32; i++) {
    const t = i / 32
    const a = angle - span * t
    const d = r - width * t
    const depth = d - width * pulse(t) * (1 - t)
    outer.push(d * Math.cos(a), d * Math.sin(a))
    inner.unshift(depth * Math.cos(a), depth * Math.sin(a))
  }
  shape(c, color, ...outer, ...inner)
}

export function gale(c: Pen, t: number, start: number) {
  const grow = out(t * 4.5)
  const strike = ramp(t, .65, .83)
  const spin = start + t * 3.2 + grow * 1.6 + strike ** 2 * 1.7
  const radius = (.4 + .6 * grow) * (1 - strike * .76)
  mist(c, 0, 0, 231, blue, .45)
  mist(c, 0, 0, 176, pearl, .95)
  c.save()
  c.globalAlpha *= grow * (1 - strike)
  vortex(c, t, spin, true)
  c.restore()
  for (let i = 0; i < 24; i++) {
    const a = spin + i * 2.4
    const r = (98 + noise(i) * 124) * radius
    current(c, r, a, [ink + 'ab', gold, blue + 'a8', pearl][i % 4], .8 + noise(i + 8) * 2, 1.5 + 13 * noise(i))
  }
  c.save()
  c.globalAlpha *= 1 - strike
  seal(c, 83 * grow, -t, '#a46520')
  for (let i = 0; i < 6; i++) {
    const a = spin + i * tau / 6
    dragon(c, u => {
      const phase = a - u * 1.27
      const d = (116 + u * 94 + 12 * Math.sin(7 * u + 14 * t)) * radius
      return [Math.cos(phase) * d, Math.sin(phase) * d]
    }, .84 * grow, t + i)
  }
  script(c, '呼风', 58 * grow, ink, '#fff0cb')
  c.restore()
  burst(c, t * 1.5, blue)
  if (strike > 0) {
    mist(c, 0, 0, strike * 205, ink, .87)
    const wave = out(ramp(t, .76, 1))
    ring(c, wave * 207, ice, 1 + (1 - wave) * 18)
    burst(c, wave * .93, ink, 96, 242)
    glint(c, 0, 0, 55 * pulse(strike))
    flare(c, 0, 0, 218 * pulse(strike), ice)
  }
}

export function singleDragon(c: Pen, t: number, flick: boolean) {
  const x = -175 + 328 * out(t * 1.25)
  const head = flick ? x : x * .44
  for (let i = 0; i < 9; i++) {
    const h = (noise(i) - .5) * 190
    const p = noise(i + 11) * 200
    line(c, i % 2 ? blue : gold, 1, head - p, h, head - p + 90, h - 24)
  }
  mist(c, head, 0, 156, blue, .4)
  dragon(c, u => {
    const phase = (head - u * 352) * .022 + t * 5
    return [head - u * 352, Math.sin(phase) * (flick ? 24 : 62) + 16 * u]
  }, (flick ? 1.1 : 1.74) * clamp(8 * t), t)
}

export function shelter(c: Pen, t: number) {
  const expand = out(t * 2.6)
  const phase = t * 3.5 + 1.2
  mist(c, 0, 0, 182, blue, .35)
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    dragon(c, u => {
      const a = Math.min(3, phase) - u * 2.6
      return [(18 + Math.sin(a) * 124) * expand, Math.cos(a) * 134 * expand]
    }, 1.06 * expand, t)
    c.restore()
  }
  seal(c, 99 * expand, -.26 * t, '#ad803f')
  mist(c, 0, 0, 95, pearl, .95)
  script(c, '护', 116 * expand)
  burst(c, t, gold, 42)
}
