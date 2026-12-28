import type { Point } from '../canvas'
import { techniques, type Cast, type Effect } from './api'
import { gather, hail, horn, meteor, slash, wall } from './arsenal'
import { badge, extract, flower, glacier, jaegers } from './chapters'
import { mahapadma, volley } from './domains'
import {
  aqua, blue, cracks, crystal, fade, flake, gold, halo, line, out, phase, pulse, ring,
  seed, shock, snow, splinters, star, tau, type Pen
} from './ice'

function passage(c: Pen, w: number, h: number, t: number, leaving: boolean) {
  const reach = leaving ? out(t / 0.78) : 1 - out(phase(t, 0.12, 1))
  const alpha = c.globalAlpha
  for (const side of [-1, 1]) {
    c.save()
    c.translate(side < 0 ? w : 0, 0)
    c.scale(side, 1)
    c.globalAlpha = alpha * fade(t, 0.08, 0.69) * (leaving ? 0.82 : 0.57)
    for (let i = -1; i <= 19; i++) {
      const length = w * (0.12 + 0.37 * reach) * (0.45 + 0.64 * seed(i))
      const y = h * i / 18
      crystal(c, -8, y, length, h * 0.073, Math.PI / 2 + (seed(i + 13) - 0.5) * 0.59, i % 3 ? 'ice' : 'dusk')
      star(c, length, y, 12 * pulse(t))
    }
    c.restore()
  }
  c.translate(w * 0.5, h * 0.5)
  const r = Math.min(w, h) * 0.33
  if (leaving) {
    c.globalAlpha *= fade(t)
    flake(c, 0, 0, reach * r, -t * 0.6)
    badge(c, reach * r * 0.35)
  } else {
    shock(c, 0.62 * w, t, 0.85)
    splinters(c, 0.62 * w, t, 68, 'ice', 0.17)
  }
}

function wind(c: Pen, cast: Cast, t: number, w: number, h: number) {
  c.globalAlpha *= fade(t, 0.07, 0.5) * 0.73
  const direction = cast.power ?? 1
  for (let i = 0; i < 54; i++) {
    const p = (seed(i + 45) + t * (0.36 + seed(i) * 0.6)) % 1
    const x = seed(i + 88) * w + Math.sin(8 * p + i) * 0.043 * w
    const y = h * (direction > 0 ? 1 - p : p)
    if (i % 4 === 0) flake(c, x, y, 3 + seed(i) * 10, p * tau)
    else line(c, '#2779b381', 1.2, x, y, x - Math.cos(8 * p + i) * 12, y + direction * 27)
  }
}

function trail(c: Pen, path: Point[], t: number, drag: boolean) {
  const alpha = c.globalAlpha
  for (let i = 0; i < path.length; i++) {
    const { x, y } = path[i]
    const p = (i + 1) / path.length
    c.globalAlpha = alpha * p * (1 - t)
    const last = path[i - 1]
    if (last) {
      line(c, drag ? '#3166be' : '#55a6cf', p * 2.8, last.x, last.y, x, y)
      line(c, snow, p * 1.2, last.x, last.y, x, y)
    }
    if (drag && i % 2 === 0) crystal(c, x, y, 23 * p, 5 * p, (i % 4 ? -1 : 1) * 0.66)
    else if (i % 5 === 0) flake(c, x, y + t * 14, p * 8.5, i + t)
    else star(c, x, y + i % 3 * 4, p * 2.9, blue)
  }
}

export function frozen(effect: Effect, age: number) {
  const t = age / techniques.circle[0]
  return effect === 'circle' && t >= 0.36 && t < 0.6
}

export function paint(c: Pen, effect: Effect, cast: Cast, age: number, w: number, h: number, intensity = 1) {
  const t = age / techniques[effect][0]
  const { x, y, power = 1 } = cast
  const r = Math.max(48, Math.min(w * 0.315, h * 0.32, 209)) * intensity
  const domain = Math.min(r * 1.08, Math.max(r * 0.69, (cast.radius ?? r * 0.55) * 1.76))
  c.save()
  c.lineJoin = 'round'
  if (effect === 'arrival' || effect === 'departure') passage(c, w, h, t, effect === 'departure')
  else if (effect === 'wheel') wind(c, cast, t, w, h)
  else if (effect === 'frontier') glacier(c, w, h, t)
  else if (effect === 'hover' || effect === 'stroke') trail(c, cast.path ?? [cast], t, effect === 'stroke')
  else if (effect === 'selection') {
    c.globalAlpha *= fade(t)
    for (const [left, top, width, height] of cast.rows ?? []) {
      const end = left + width * out(t * 2.85)
      line(c, blue, 1.3, left, top + height, end, top + height)
      crystal(c, end, top + height, height * 0.84, 3, 0.21)
    }
  } else {
    c.translate(x, y)
    switch (effect) {
      case 'circle':
        mahapadma(c, cast, t, domain, Math.hypot(w, h))
        break
      case 'reverseCircle':
        volley(c, cast, t, Math.min(domain, w * 0.254, h * 0.256))
        break
      case 'click':
        c.globalAlpha *= fade(t, 0.035, 0.5)
        cracks(c, 63 * intensity, t * 2.5, 7)
        shock(c, 69 * intensity, t, 0.76)
        splinters(c, 91 * intensity, t, 29)
        star(c, 0, 0, 20 * (1 - t))
        break
      case 'context':
        wall(c, t, r * 0.7)
        break
      case 'middle':
        horn(c, t, r * 0.91)
        break
      case 'charge':
        gather(c, t, r * 0.82)
        break
      case 'release':
        meteor(c, t, r * 0.83, power, y)
        break
      case 'flick':
        slash(c, t, r * 0.84, cast.angle ?? -0.37)
        break
      case 'double':
        slash(c, phase(t, 0, 0.83), r, -0.59)
        slash(c, phase(t, 0.15, 1), r, 0.59)
        break
      case 'combo':
        hail(c, t, r, 29, 'ice')
        break
      case 'dwell':
        c.globalAlpha *= fade(t)
        halo(c, 0, 0, 66, aqua)
        flake(c, 0, 0, 43 * out(t * 2.5), t)
        star(c, 0, 0, 7, gold)
        break
      case 'type':
        splinters(c, 29, t, 12, 'ice', -0.73)
        break
      case 'save':
      case 'reward': {
        const saving = effect === 'save'
        const size = (saving ? 36 : 27) * out(t * 3.7)
        c.globalAlpha *= fade(t)
        flake(c, 0, 0, size * 1.53, t, saving ? blue : gold)
        ring(c, size, saving ? blue : gold, 2)
        badge(c, size * 0.8, saving)
        splinters(c, size * 2, t, 22, saving ? 'ice' : 'dawn')
        break
      }
      case 'jaegers':
        jaegers(c, t, r)
        break
      case 'needles':
        hail(c, t, r * 1.7, 61, 'sea')
        shock(c, r * 1.35, phase(t, 0.32, 1))
        break
      case 'extract':
        extract(c, t, r)
        break
      case 'island':
        flower(c, t, r)
        break
    }
  }
  c.restore()
}
