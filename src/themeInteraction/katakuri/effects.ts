import { arc, clamp, debris, ease, glint, gold, gradient, ivory, light, mochi, noise, path, red, shard, type Pen } from './art'
import { barrage, buzzCut, charge, foresight, punch, sight, thrust } from './combat'
import type { Point } from '../canvas'

export const times = {
  click: 565, double: 840, context: 950, middle: 1220, charge: 1100, release: 990, combo: 1170,
  circle: 1950, reverseCircle: 2160, arrival: 1380, departure: 1080, hover: 310, stroke: 465,
  flick: 710, dwell: 1950, wheel: 810, type: 470, save: 1110, selection: 890, task: 950, scene: 1080
}

export type Move = keyof typeof times
export interface Params {
  power?: number
  direction?: number
  points?: Point[]
  slot?: number
}

function doughnut(c: Pen, t: number) {
  c.save()
  const size = .1 + ease(t * 5) * (.92 + .08 * Math.sin(t * 13))
  c.translate(0, -33 * Math.sin(t * 3.14))
  c.rotate(-.4 + t * .74)
  c.scale(size, size * .86)
  light(c, 110, '#ff984a', .32)
  c.translate(0, 9)
  arc(c, 39, 42, '#6a2535')
  arc(c, 39, 38, '#d77c38')
  c.translate(0, -8)
  arc(c, 39, 40, '#ffbd67')
  arc(c, 39, 35, '#b12150')
  c.translate(0, -4)
  arc(c, 39, 35, '#fb5582')
  arc(c, 50, 4, '#ffd5c5', -2.9, -1.48)
  arc(c, 25, 2, '#ff9b9e', .45, 2.1)
  for (let i = 0; i < 27; i++) {
    c.save()
    c.rotate(2.4 * i)
    c.translate(28 + noise(i) * 20, 0)
    c.rotate(4 * noise(i + 13))
    c.fillStyle = [ivory, gold, '#763443', '#a1ebe4'][i % 4]
    c.fillRect(-4, -1.6, 8, 3.2)
    c.restore()
  }
  c.translate(36, -39)
  glint(c, .38 + .19 * Math.cos(t * 15), gold)
  c.restore()
  debris(c, t, 130, 14)
}

function mirrors(c: Pen, t: number, enter: boolean) {
  const open = enter ? ease(t * 3.8) : 1 - ease(t * 1.9)
  c.save()
  c.globalAlpha *= clamp((1 - t) * 2.3)
  const sweep = enter ? t : 1 - t
  for (let side = 0; side < 2; side++) {
    c.save()
    if (side) c.scale(-1, 1)
    for (let i = 0; i < 17; i++) {
      c.save()
      const speed = noise(i)
      c.translate(40 + sweep * (110 + 130 * speed), (i % 2 ? 1 : -1) * (6 + 140 * noise(i + 9)) * sweep)
      c.rotate(-1 + 2 * speed + t * .78)
      c.scale(.4 + .6 * Math.sin(i + t * 5), 1)
      shard(c, .4 + 1.4 * speed, enter ? '#ff507e' : '#dfb8ff')
      c.restore()
    }
    c.restore()
  }
  if (enter) {
    sight(c, open * clamp((1 - t) * 2.35), 0)
  } else {
    c.scale(1, .05 + open)
    path(c, 'M-146 0L0 -81L146 0L0 81Z', gradient(c, -80, 80, '#7c396377', '#35356688', '#a77eab66'), '#ffdfc0', 2)
    path(c, 'M-110 0L0 -63L-54 33L-70 25L-8 -58L-91 10Z', '#ffeccc8c')
    glint(c, 1.5, '#d595ff')
  }
  c.restore()
  if (!enter) debris(c, (t - .39) / .61, 218, 34, '#d7bbff', true)
}

function wheel(c: Pen, t: number, sign: number) {
  c.save()
  c.translate(0, sign * 38 * t)
  c.rotate(sign * .29)
  c.scale(1, .4)
  for (let i = 0; i < 3; i++) {
    c.save()
    c.translate(0, sign * (i - 1) * 69)
    c.rotate(sign * (t * 3 + i * 1.3))
    const r = 46 + t * 60 + i * 19
    arc(c, r, 8 - 4 * t, i % 2 ? '#ff456e' : '#fff1dc', 0, 3.6)
    arc(c, r - 10, 2, gold, 3.81, 5.99)
    c.translate(r, 0)
    shard(c, .6, ivory)
    c.restore()
  }
  c.restore()
}

export function trail(c: Pen, points: Point[], sticky: boolean, t: number) {
  const end = points.at(-1)
  if (!end || points.length < 2) return
  const start = points[Math.max(0, points.length - 4)]
  const angle = Math.atan2(end.y - start.y, end.x - start.x)
  c.save()
  c.lineCap = 'round'
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]
    const b = points[i]
    const u = i / points.length
    const thickness = (sticky ? 7 : 2.9) * (.25 + u) * (1 - t)
    c.globalAlpha = u * (1 - t)
    c.beginPath()
    c.moveTo(a.x, a.y)
    c.lineTo(b.x, b.y)
    c.lineWidth = 3 * thickness
    c.strokeStyle = sticky ? '#b8395377' : '#fe165846'
    c.stroke()
    c.lineWidth = thickness
    c.strokeStyle = sticky ? ivory : '#ff5277'
    c.stroke()
    if (i % 5 === 2) {
      c.save()
      c.translate(a.x, a.y + 16 * (t + 1 - u))
      c.rotate(i)
      shard(c, .25 * u, sticky ? gold : ivory)
      c.restore()
    }
  }
  c.translate(end.x, end.y)
  c.rotate(angle)
  if (!sticky) {
    const distance = Math.hypot(end.x - start.x, end.y - start.y)
    c.translate(Math.min(54, distance * .68) * (1 - t), 0)
    glint(c, .45, red)
  } else {
    c.scale(1, .56)
    mochi(c, .23, t)
  }
  c.restore()
}

export function paint(c: Pen, kind: Move, progress: number, params: Params, seconds: number) {
  const t = clamp(progress)
  const { power = 1, direction = 0 } = params
  c.save()
  c.lineJoin = 'round'
  if (kind !== 'charge') c.globalAlpha *= clamp((1 - t) * 4)
  switch (kind) {
    case 'click': punch(c, t, 0, false); break
    case 'double': barrage(c, t, 2, .17); break
    case 'combo': barrage(c, t, 3, -.58); break
    case 'context': thrust(c, t, direction || -.52); break
    case 'flick': thrust(c, t, direction, true); break
    case 'middle': buzzCut(c, t); break
    case 'charge': charge(c, t, seconds); break
    case 'release': punch(c, t, power, true); break
    case 'circle': barrage(c, t, 6, direction); break
    case 'reverseCircle': foresight(c, t); break
    case 'arrival': case 'departure': mirrors(c, t, kind === 'arrival'); break
    case 'dwell': case 'task': doughnut(c, t); break
    case 'wheel': wheel(c, t, direction || 1); break
    case 'stroke': case 'hover': trail(c, params.points ?? [], kind === 'stroke', t); break
    case 'selection':
      for (const [i, p] of (params.points ?? []).entries()) {
        c.save()
        c.translate(p.x, p.y)
        c.rotate(i ? .34 : -.34)
        shard(c, .56 + .16 * Math.sin(t * 6), '#ff7798')
        glint(c, .26)
        c.restore()
      }
      break
    case 'type': glint(c, .25 * (1 - t), gold); debris(c, t, 36, 7, ivory); break
    case 'save':
      mochi(c, .75 * Math.sin(t * Math.PI), t * 5)
      glint(c, .85 * Math.sin(t * Math.PI), gold)
      debris(c, t, 122, 21)
      break
    case 'scene':
      switch (params.slot) {
        case 2: thrust(c, t, -2.47); break
        case 3: barrage(c, t, 4, 0); break
        case 4: doughnut(c, t); break
        case 5: mirrors(c, t, false); break
        default: sight(c, Math.sin(t * Math.PI)); debris(c, t, 167, 12, red, true)
      }
  }
  c.restore()
}
