import { chapters, moves, type Move, type Origin } from './api'
import {
  blossom, clamp, flare, glow, jade, jadeLeaf, leaf, limeLeaf, line, motes, open, pearl, phase, pulse, rays,
  ring, silk, star, violet, type Pen
} from './botany'
import { armillary, bamboo, canopy, flock, orchid } from './chapters'
import { bind, dart, gather, orbit, passage, tide, vine, wake } from './gestures'
import { dial, palaces, spring, storm, volley } from './rituals'

export function paint(c: Pen, move: Move, origin: Origin, age: number, w: number, h: number, scale = 1) {
  const t = clamp(age / moves[move][0])
  const span = Math.min(w, h)
  const chapter = chapters.includes(move)
  const large = chapter || move === 'circle' || move === 'reverseCircle'
  const r = scale * Math.min(span * 0.28, 167)
  const radius = scale * Math.min(336, span * 0.4, 0.29 * span + (origin.radius ?? span * 0.2) * 0.43)
  const strength = origin.strength ?? 1
  c.save()
  c.globalAlpha *= 0.42 + 0.58 * scale
  if (move !== 'charge') c.globalAlpha *= 1 - phase(t, large ? 0.76 : 0.63, 1)
  if (large) c.globalAlpha *= open(t * 7)
  if (move === 'hover' || move === 'stroke') {
    const draw = move === 'stroke'
    vine(c, origin.path ?? [origin], draw ? 2.9 : 1.3, (draw ? 20 : 15) * scale, draw)
    leaf(c, origin.x, origin.y, (draw ? 29 : 17) * scale, -0.48 - t, jadeLeaf)
  } else if (move === 'selection') {
    for (const [x, y, width, height] of origin.rows ?? []) {
      if (width < 4 || height > 100) continue
      const end = x + width * open(t * 2)
      line(c, jade, 1.3, x, y + height, end, y + height)
      leaf(c, end, y + height + 1, Math.min(19, width), -0.31, limeLeaf)
    }
  } else {
    const { x, y } = origin
    if (chapter) {
      const u = open(t * 4)
      c.translate(x + (w / 2 - x) * u, y + (h / 2 - y) * u)
    } else c.translate(x, y)
    switch (move) {
      case 'circle':
        storm(c, radius, t, origin.angle ?? 0)
        break
      case 'reverseCircle':
        spring(c, radius, t)
        break
      case 'click':
        ring(c, scale * 42 * open(t * 2), jade, 1.4)
        glow(c, 0, 0, 49 * scale, '#c6ed7e')
        rays(c, 75 * scale * pulse(t), t, '#227e56')
        dart(c, Math.min(65, r * 0.57), t, -0.5)
        motes(c, 60 * scale, t, 15)
        break
      case 'context':
        bind(c, r, t)
        break
      case 'middle':
        palaces(c, radius * 0.83, t)
        break
      case 'charge':
        gather(c, r, t, age / 1000)
        break
      case 'release': {
        const reach = radius * (0.62 + 0.7 * strength)
        glow(c, 0, 0, reach, jade, 0.62 * pulse(t))
        rays(c, reach * 1.4 * open(t * 3), -t, '#a8ff97')
        dial(c, reach * open(t * 3) * 0.59, t)
        volley(c, reach, t, strength, 37)
        glow(c, 0, 0, reach * 0.37, pearl)
        flare(c, 0, 0, reach * (1 - t) * 0.56)
        break
      }
      case 'double':
      case 'combo':
      case 'quintet':
        orbit(c, move === 'double' ? r * 0.69 : radius * 0.83, t, move === 'double' ? 2 : move === 'combo' ? 3 : 5)
        break
      case 'arrival':
      case 'departure':
        passage(c, w, h, t, move === 'arrival')
        break
      case 'wheel':
        tide(c, r, t, Math.sign(strength))
        break
      case 'flick':
        dart(c, r * 1.31, t, origin.angle ?? -0.38)
        break
      case 'dwell':
        wake(c, r * 0.73, t)
        break
      case 'type':
        leaf(c, 10 * t, -15 * t, 17 * pulse(t), -0.93, jadeLeaf)
        leaf(c, -6 * t, -11 * t, 12 * pulse(t), -2.11, limeLeaf)
        break
      case 'save':
        dial(c, scale * 55 * open(t * 3), t, violet)
        blossom(c, 0, 0, scale * 35 * open(t * 3), -t)
        break
      case 'task':
        blossom(c, 0, 0, 33 * open(4 * t) * scale, t, 5)
        motes(c, 68 * scale, t, 22)
        break
      case 'milestone':
        for (let i = 0; i < 12; i++) {
          const u = i / 11
          const x = r * 2 * (0.5 - u)
          const y = -r * Math.sin(i * 0.4 + t * 4) * 0.28
          star(c, x, y, 17 * pulse(t + 0.21 - 0.5 * u))
          leaf(c, x, y + 20, 35 * pulse(t), u - t, silk)
        }
        break
      case 'forest':
        canopy(c, radius, t)
        break
      case 'hall':
        armillary(c, radius, t)
        break
      case 'wings':
        flock(c, radius, t)
        break
      case 'blades':
        bamboo(c, radius, t)
        break
      case 'orchid':
        orchid(c, radius, t)
        break
    }
  }
  c.restore()
}
