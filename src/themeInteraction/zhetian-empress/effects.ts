import type { Point } from '../canvas'
import { aureole, dissolve, gather, sever, volley } from './blades'
import { duration, type Cast, type Effect, type Plugin } from './host'
import { arc, beam, blossom, clamp, ease, flash, glow, gold, ice, ivory, jade, petal, pollen, pulse, rose, seed, spark, tau, type Pen } from './ink'
import { devour, reign, seal } from './rituals'

function ring(c: Pen, r: number, t: number) {
  c.save()
  c.rotate(-0.63 + t * 0.36)
  const g = c.createLinearGradient(-r, -r, r, r)
  for (const [i, color] of ['#584631', ivory, '#d2a669', '#345950', '#996038', '#fcda88', '#547365'].entries()) {
    g.addColorStop(i / 6, color)
  }
  glow(c, 0, 0, r * 2.1, '#995a2e', 0.45)
  for (let i = 0; i < 4; i++) {
    arc(c, r, g, r * 0.17, 0, tau, 0.75)
    c.translate(0, r * 0.038)
  }
  arc(c, r, '#ffe9b5', 1, 3.3, 2.2, 0.75)
  arc(c, r, '#ffecb6', 1.4, 0.41, 1.2, 0.75)
  const a = 3.4 + t * 3
  spark(c, Math.cos(a) * r, Math.sin(a) * r * 0.75, r * 0.31)
  c.restore()
}

function homecoming(c: Pen, unit: number, t: number, full: boolean) {
  const size = unit * (0.062 + 0.082 * (1 - ease(t * 1.63)))
  for (let i = 0; i < (full ? 100 : 51); i++) {
    const p = clamp((t - seed(i + 6) * 0.35) * 1.75)
    const d = size + unit * (0.2 + seed(i) * 0.64) * (1 - p) ** 1.3
    const a = i * 2.4 - p * 1.6
    c.save()
    c.translate(Math.cos(a) * d, Math.sin(a) * d * 0.79)
    c.rotate(a + 0.36)
    c.globalAlpha *= pulse(p)
    if (i % 7 === 0) petal(c, 0, 0, 10 + 12 * seed(i), p * 6, 0.94, ivory)
    else {
      beam(c, 0, 0, 2 + p * 32, 0, '#ffd79370', 1.1)
      spark(c, 0, 0, 2 + seed(i) * 6, i % 3 ? gold : jade)
    }
    c.restore()
  }
  ring(c, size, t)
  flash(c, 0, 0, unit * 0.42 * pulse((t - 0.45) * 2.1))
}

function silk(c: Pen, path: Point[], t: number, dragged: boolean) {
  const color = dragged ? ice : gold
  for (let i = 0; i < path.length; i++) {
    const { x, y } = path[i]
    const prev = path[i - 1]
    const p = (i + 1) / path.length
    const fall = 1 - p + t
    const a = (x + y) / 50
    c.save()
    c.globalAlpha *= p ** 0.72 * (1 - t)
    if (prev) {
      const w = Math.sin(p * Math.PI) * (dragged ? 8 : 4)
      beam(c, prev.x, prev.y, x, y, color + '4a', w + 2)
      beam(c, prev.x, prev.y, x, y, ivory, 1.15)
      const offset = 6 * Math.sin(a) * (1 - p)
      beam(c, prev.x, prev.y + offset, x, y + offset, color, 1)
    }
    const top = y + fall * fall * 23
    if (!dragged && i % 5 === 0) petal(c, x, top, 9 + 6 * p, a + t * 4, 0.82, rose)
    else spark(c, x, top, 1.3 + 3.9 * seed(i + 3), color)
    c.restore()
  }
}

function wind(c: Pen, w: number, h: number, t: number, direction: number, full: boolean) {
  c.globalAlpha *= pulse(t) ** 0.54 * 0.84
  for (let i = 0; i < (full ? 45 : 23); i++) {
    const p = (seed(i + 21) + t * (0.36 + 0.51 * seed(i))) % 1
    const top = h * (direction < 0 ? p : 1 - p)
    const x = w * seed(i + 55) + 66 * Math.sin(p * 4 + i)
    const a = i + t * direction * 5
    if (i % 3) petal(c, x, top, 7 + 19 * seed(i), a, Math.cos(a), i % 2 ? rose : ivory)
    else spark(c, x, top, 7 * pulse(p), gold)
  }
}

export function createPainter(api: Plugin) {
  const image = (name: string) => {
    const art = new Image()
    art.src = api.media['assets/themes/zhetian-empress/' + name + '.webp']
    return art
  }
  const jar = image('jar')
  const vessel = image('vessel')

  return function paint(c: Pen, kind: Effect, cast: Cast, age: number, w: number, h: number, full: boolean) {
    const t = clamp(age / duration[kind])
    const unit = Math.min(w, h)
    const size = full ? 1 : 0.82
    const r = Math.min(unit * 0.29, Math.max(unit * 0.206, (cast.radius ?? 90) * 1.48)) * size
    c.save()
    if (kind !== 'charge') c.globalAlpha *= clamp((1 - t) * 4.2)
    if (kind === 'hover' || kind === 'stroke') silk(c, cast.path ?? [], t, kind === 'stroke')
    else if (kind === 'wheel') wind(c, w, h, t, cast.power ?? 1, full)
    else if (kind === 'selection') {
      for (const [x, y, width, height] of cast.rows ?? []) {
        if (!width) continue
        const end = x + width * ease(t * 1.6)
        beam(c, x, y + height, end, y + height, gold)
        spark(c, end, y + height, 5 * pulse(t), jade)
      }
    } else {
      c.translate(cast.x, cast.y)
      switch (kind) {
        case 'circle':
          reign(c, r, t, cast.origin ?? -Math.PI / 2, full)
          break
        case 'reverseCircle':
          devour(c, r, t, full, jar)
          break
        case 'arrival':
          aureole(c, unit * 0.26 * size, t)
          break
        case 'departure':
          homecoming(c, unit * size, t, full)
          break
        case 'click':
          blossom(c, 52 * size * pulse(t) ** 0.46, t * 2.2, t * 0.66, 2)
          pollen(c, 112 * size, t, 28, gold, 0.6)
          break
        case 'context':
          dissolve(c, Math.min(125, unit * 0.22) * size, t)
          break
        case 'charge':
          gather(c, Math.min(95, unit * 0.2) * size, t, age / 1000)
          break
        case 'release':
          volley(c, r, t, cast.power ?? 1)
          break
        case 'double':
          sever(c, Math.max(w, h) * 0.8, t, -0.37)
          break
        case 'combo':
          for (let i = 0; i < 3; i++) sever(c, unit * 0.86, clamp(t * 1.5 - 0.24 * i), i * tau / 3 - 0.5)
          pollen(c, unit * 0.64, t, 78, ice)
          break
        case 'middle':
          seal(c, r, t, vessel)
          break
        case 'flick':
          sever(c, Math.min(205, unit * 0.34), t, cast.angle ?? -0.26)
          break
        case 'dwell':
          ring(c, 31 * size * ease(t * 3), t)
          break
        case 'type':
          petal(c, 1, -t * 30, pulse(t) * 14, t * 3, 0.75, jade)
          spark(c, 0, 0, 4 * pulse(t))
          break
        case 'reward':
          blossom(c, 46 * size, t * 1.3, t * 0.54)
          pollen(c, 84, t, 24, jade, 1)
          break
        case 'save':
          ring(c, 22 * size, t)
          pollen(c, 68, t, 24, gold, -1.5)
          flash(c, 0, 0, 68 * pulse(t))
          break
      }
    }
    c.restore()
  }
}
