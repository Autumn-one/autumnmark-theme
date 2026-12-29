import { polish, wrappedGrip } from '../../src/themeInteraction/steel'
import type { Pen, Point } from './api'
import { bolt, burst, clamp, fill, iris, leaf, light, noise, out, oval, plasma, star, stroke, tau } from './brush'
import { chidori, indra, kirin } from './lightning'
import { amaterasu, fan, gravity, kagutsuchi, swap } from './ocular'

export const covers = ['chidori', 'amaterasu', 'kirin', 'indra', 'home'] as const

export const arts = {
  indra: ['因陀罗之矢', 'Indra’s Arrow', 1750],
  kagutsuchi: ['炎遁 · 加具土命', 'Kagutsuchi', 1720],
  kirin: ['雷遁 · 麒麟', 'Kirin', 1550],
  gather: ['掌心聚雷', 'Gather lightning', 1050],
  swap: ['天手力', 'Heavenly Hand Power', 1220],
  amaterasu: ['天照', 'Amaterasu', 1050],
  chidori: ['千鸟', 'Chidori', 630],
  home: ['木叶归途', 'Homeward', 1530],
  awakening: ['写轮眼开眼', 'Sharingan', 860],
  feathers: ['鹰羽散去', 'Hawk feathers', 970],
  gate: ['宇智波族印', 'Uchiha crest', 1130],
  vanish: ['残影归鞘', 'Sheathe the blade', 890],
  current: ['千鸟流', 'Chidori Stream', 840],
  kusanagi: ['草薙剑', 'Sword of Kusanagi', 650],
  spear: ['千鸟锐枪', 'Sharp Spear', 790],
  needles: ['千鸟千本', 'Chidori Senbon', 640],
  shuriken: ['操风车三之大刀', 'Wire Shuriken', 950],
  ripple: ['六勾玉轮回眼', 'Six-tomoe Rinnegan', 1180],
  bind: ['写轮眼 · 缚', 'Sharingan bind', 820],
  gravity: ['地爆天星', 'Planetary Devastation', 1570],
  spark: ['刃上流光', 'Blade sparks', 415],
  seal: ['团扇印', 'Fan seal', 800],
  soar: ['鹰之翼', 'Hawk wings', 1190]
} as const
export type Art = keyof typeof arts

const plume = new Path2D('M0 22C-1 -4 -14 -10 3 -42L9 -53Q9 -23 6 -20L10 -23Q12 4 0 22Z')
const pinwheel = new Path2D('M0 -7L-5 -24L0 -39L7 -12L7 0Z')

function wire(c: Pen, t: number) {
  const p = out(t * 2)
  for (let i = 0; i < 3; i++) {
    c.save()
    c.rotate(i * tau / 3 + t * 2.05)
    const x = (42 + 59 * p) * (1 - clamp((t - .58) / .42))
    const path = new Path2D()
    path.moveTo(-x * .5, -.866 * x)
    path.lineTo(x, 0)
    path.lineTo(0, 0)
    plasma(c, path, .9, '#30549d')
    c.translate(x, 0)
    c.rotate(t * 16)
    for (let j = 0; j < 4; j++) {
      c.rotate(tau / 4)
      fill(c, pinwheel, '#24304d')
      stroke(c, pinwheel, 1, '#9acafa')
    }
    stroke(c, oval(0, 0, 6), 4, '#111a35')
    star(c, 0, -34, 19)
    c.restore()
  }
  iris(c, 'sharingan', 18, -t * 4)
}

function wind(c: Pen, art: 'feathers' | 'home' | 'soar', t: number) {
  const warm = art === 'home'
  light(c, 0, 0, 118, warm ? '#ffab51' : '#7ea1ee')
  for (let j = 0; j < 21; j++) {
    const p = clamp(t * 1.42 - noise(j) * .42)
    const a = (j % 2 ? 1 : -1) * (.4 + noise(j) * .8)
    const x = a * out(p) * (art === 'soar' ? 252 : 188)
    const y = art === 'soar' ? -Math.abs(x) * .5 + j * 3 : Math.sin(j * 7 + p * 4) * 85 * p - 41 * p
    c.save()
    c.globalAlpha *= Math.sin(Math.PI * p) ** .6
    if (warm) {
      leaf(c, x, y, 5 + noise(j) * 16, j + t * 3, j % 2 ? '#c4372b' : '#efa13c')
    } else {
      c.translate(x, y)
      c.rotate(a * (art === 'soar' ? .94 : 5 * t))
      const scale = .27 + noise(j * 3) * .76
      c.scale(scale, scale)
      fill(c, plume, j % 2 ? '#213556' : '#4765ab')
      stroke(c, new Path2D('M-3 24L7 -41'), 1.1, '#dfecff')
    }
    c.restore()
  }
  if (warm) fan(c, 36 * out(t * 5))
  star(c, 0, 0, 112, '#fff3c9')
}

export function current(c: Pen, path: Point[], seed: number, held = false) {
  if (!path.length) return
  const { x, y } = path[path.length - 1]
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]
    const b = path[i]
    c.save()
    c.globalAlpha *= i / path.length
    bolt(c, a.x, a.y, b.x - a.x, b.y - a.y, seed + 13 * i, held ? 1.6 : .9)
    if (i % 4 === 1) star(c, a.x, a.y, 8, '#5598ff')
    c.restore()
  }
  light(c, x, y, held ? 28 : 16, '#2698ff')
  star(c, x, y, held ? 28 : 15)
}

const kusanagi = new Path2D('M-154 -6L127 -5L178 0L128 6H-154Z')

export function draw(c: Pen, art: Art, t: number) {
  const p = out(t * 3.5)
  const seed = Math.floor(t * 14)
  switch (art) {
    case 'chidori': return chidori(c, t)
    case 'gather': return chidori(c, t, true)
    case 'kirin': return kirin(c, t)
    case 'indra': return indra(c, t)
    case 'kagutsuchi': return kagutsuchi(c, t)
    case 'amaterasu': return amaterasu(c, t)
    case 'swap': return swap(c, t)
    case 'gravity': return gravity(c, t)
    case 'shuriken': return wire(c, t)
    case 'feathers':
    case 'soar':
    case 'home': return wind(c, art, t)
    case 'gate':
    case 'seal': {
      for (let i = 0; i < 2; i++) {
        const r = (i ? 69 : 60) * p + 16 * t
        plasma(c, oval(0, 0, r), 1.4, i ? '#3867c1' : '#bb2346')
      }
      burst(c, t, 169, '#bc2541')
      fan(c, 44 * p)
      star(c, -12, -31, 41)
      break
    }
    case 'ripple':
    case 'awakening': {
      const violet = art === 'ripple'
      const tone = violet ? '#7241d3' : '#e32a44'
      light(c, 0, 0, 125 * p, tone)
      iris(c, violet ? 'rinnegan' : 'sharingan', 45 * p, (violet ? -1 : 1) * out(t) * 3)
      if (violet) {
        for (let i = 0; i < 4; i++) {
          const r = (i / 4 + t) % 1
          stroke(c, oval(0, 0, 46 + r * 93), 3 * (1 - r), tone + '9b')
        }
      } else burst(c, t, 122, tone)
      star(c, -14, -21, 46)
      break
    }
    case 'needles': {
      for (let i = -4; i <= 4; i++) {
        c.save()
        c.translate(i * 16, 138 * t - 118 + noise(i) * 66)
        c.rotate(-.32 - i * .055)
        plasma(c, new Path2D('M0 -54V48L-2 38H2L0 48'), 1.26, '#2268bb')
        star(c, 0, 45, 16)
        c.restore()
      }
      break
    }
    case 'vanish':
    case 'kusanagi':
    case 'spear':
    case 'bind': {
      const bind = art === 'bind'
      const reach = art === 'vanish' ? 228 * (1 - t) : 165 * p
      const tint = bind ? '#9252cf' : '#0a7dc9'
      c.scale(reach / 165, 1)
      plasma(c, new Path2D('M-168 0L130 -4L178 0L130 4Z'), 1.8, tint)
      if (bind) {
        for (const x of [-152, 152]) {
          c.save()
          c.translate(x, 0)
          iris(c, 'sharingan', 12, t * 4)
          c.restore()
        }
      } else if (art === 'spear') {
        bolt(c, -163, 0, 330, 0, seed)
        burst(c, t, 78, tint, 19)
      } else {
        polish(c, kusanagi, {
          root: [-154, 0], tip: [178, 0], halfWidth: 6, shadow: '#192455', tint: '#598be8', light: '#edffff'
        })
        wrappedGrip(c, [-211, 0], [-151, 0], 12, '#1c2240', '#7b7ea1')
        fill(c, new Path2D('M-158 -12H-152V12H-158Z'), '#151836')
        stroke(c, new Path2D('M-206 0H-159'), 1.5, '#df375e')
      }
      star(c, 240 * t - 86, 0, 76)
      break
    }
    case 'spark':
      light(c, 0, 0, 21, '#449ddb')
      burst(c, t, 42, '#5a60b7', 9)
      star(c, 0, 0, 18)
      break
    case 'current': {
      const line = Array.from({ length: 29 }, (_, i) => {
        const x = 460 * t + 8 * i - 330
        return { x, y: 33 * Math.sin(x / 42) }
      })
      current(c, line, seed)
    }
  }
}
