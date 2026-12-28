import { chapters, techniques, type Cast, type Effect } from './api'
import { decree, dawn, domain, eclipse, eternal, rift } from './domains'
import { immortal, reap, rupture, seal, silk, spirits, summon, twins, venom } from './gestures'
import { arc, burst, clamp, ease, gate, glow, gold, jade, jewel, lilac, line, pulse, purple, ring, ruby, star, tau, type Pen } from './ink'
import { bloom, vortex } from './light'
import { coronet, fang, slash, spider, web } from './relics'

export function paint(c: Pen, effect: Effect, cast: Cast, age: number, width: number, height: number, scale = 1) {
  const t = clamp(age / techniques[effect][0])
  const span = Math.min(height, width * 0.76)
  const large = effect === 'circle' || effect === 'reverseCircle' || chapters.includes(effect)
  const radius = scale * Math.min(span * 0.375, 356, span * 0.3 + (cast.radius ?? span * 0.21) * 0.34)
  const r = scale * Math.min(164, span * 0.29)
  const power = cast.power ?? 1
  c.save()
  if (effect !== 'charge') c.globalAlpha *= 1 - gate(t, large ? 0.78 : 0.66, 1)
  if (effect === 'hover' || effect === 'stroke') {
    silk(c, cast.path ?? [cast], t, effect === 'stroke')
  } else if (effect === 'selection') {
    seal(c, cast.rows ?? [], t)
  } else {
    // Cover scenes can move in from the document edge. A traced circle owns its centre.
    const settle = (value: number, limit: number) => {
      const margin = Math.min(limit / 2, radius * 1.12)
      const target = Math.max(margin, Math.min(limit - margin, value))
      return value + (target - value) * ease(t * 5)
    }
    if (chapters.includes(effect)) c.translate(settle(cast.x, width), settle(cast.y, height))
    else c.translate(cast.x, cast.y)
    if (large) c.globalAlpha *= ease(t * 8)

    switch (effect) {
      case 'circle':
        domain(c, radius, t)
        break
      case 'reverseCircle':
        eternal(c, radius, t)
        break
      case 'decree':
        decree(c, radius, t)
        break
      case 'abyss':
        rift(c, radius, t)
        break
      case 'eclipse':
        eclipse(c, radius, t)
        break
      case 'dawn':
        dawn(c, radius, t)
        break
      case 'prison':
        glow(c, 0, 0, radius * 1.59, '#451876')
        for (let i = 0; i < 3; i++) {
          c.save()
          c.rotate(i * tau / 3 + t * 0.36)
          c.translate(0, -radius * 0.58 * (1 - ease(t)))
          web(c, radius * (1.39 - i * 0.3) * ease(3.8 * t - i * 0.48), i * 0.46, pulse(t), 4, 8)
          c.restore()
        }
        spider(c, radius * 0.44 * ease(t * 2), pulse(t), t)
        break
      case 'click':
        venom(c, Math.min(66, r * 0.6), t)
        break
      case 'context':
        glow(c, 0, 0, r * 1.09, purple, 0.55)
        burst(c, r * 1.24, t, lilac, 31, true)
        web(c, r * ease(3.5 * t) * (1 - 0.77 * gate(t, 0.48, 1) ** 2), 0.67 * ease(t), t)
        jewel(c, 0, 0, r * 0.17 * pulse(t), lilac)
        break
      case 'middle':
        rupture(c, r, t)
        break
      case 'charge':
        summon(c, r * 0.9, t, age / 1000)
        break
      case 'release':
        reap(c, radius * (0.75 + power * 0.55), t, power)
        break
      case 'double':
        twins(c, r, t)
        break
      case 'combo':
        glow(c, 0, 0, radius * 1.4, '#870535', 0.72)
        vortex(c, radius * ease(t * 3), t, ruby)
        ring(c, radius * ease(t * 2.7), t, ruby)
        for (let i = 0; i < 12; i++) {
          c.save()
          c.rotate(i * tau / 12 - t)
          c.translate(radius * ease(t * 2.7), 0)
          c.rotate(Math.PI)
          fang(c, radius * pulse(t) * (i % 2 ? 0.59 : 0.93), radius * 0.076, ruby)
          c.restore()
        }
        burst(c, radius * 1.45, gate(t, 0.4, 1), ruby)
        break
      case 'flick':
        slash(c, r * 1.22, cast.angle ?? -0.42, t, jade)
        break
      case 'wheel':
        spirits(c, r * 1.26, t, Math.sign(power))
        break
      case 'arrival':
        spirits(c, radius * 1.19, t)
        break
      case 'departure':
        immortal(c, radius, t)
        break
      case 'dwell': {
        const drop = r * (0.74 * ease(t * 2.1) + gate(t, 0.65, 1) ** 2 * 0.7 - 0.77)
        line(c, lilac, 0.95, 0, -r * 0.77, 0, drop)
        jewel(c, 0, drop, r * 0.1, purple)
        star(c, 0, drop - 3, r * 0.09, lilac)
        c.scale(1, 0.26)
        arc(c, r * 0.56 * ease(gate(t, 0.58, 1)), lilac, 1.2)
        break
      }
      case 'type':
        burst(c, 25, t, lilac, 9)
        break
      case 'save':
        ring(c, 47 * ease(3 * t), t, gold)
        spider(c, 33 * ease(4 * t), ease(2 * t), t)
        break
      case 'reward':
        burst(c, 97, t, gold)
        coronet(c, 43 * ease(t * 3))
        break
    }
  }
  c.restore()
  if (large || ['middle', 'charge', 'release', 'arrival', 'departure', 'combo', 'context', 'double'].includes(effect)) {
    bloom(c, width, height)
  }
}
