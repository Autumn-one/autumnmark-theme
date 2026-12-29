import type { Pen, Point } from './api'
import { clamp, ease, feather, feathers, fill, glow, gold, ice, navy, noise, polar, ribbon, ring, scarf, sparks, star, stroke, tau, wine } from './drawing'
import { anchors, cross, cyclone, grapnel, reel, slash, windup } from './gear'
import { barrage, burst, thunder } from './thunder'
import { badge, flock, frost, homeward, leaf, salute, sunrise, surf, wings } from './wings'

export const arts = {
  cyclone: ['双刃回旋', 'Twin Blade Cyclone', 1660],
  barrage: ['雷枪齐射', 'Thunder Spear Salvo', 1960],
  windup: ['绞盘蓄势', 'Wind the Reels', 1060],
  thunder: ['雷枪突击', 'Thunder Spear', 1300],
  cross: ['交叉斩', 'Crosscut', 590],
  hooks: ['双锚弹射', 'Twin Grapples', 950],
  wings: ['自由之翼', 'Wings of Freedom', 1770],
  thread: ['红巾随风', 'Scarlet Trail', 1230],
  draw: ['瞬身拔刃', 'Quick Draw', 535],
  vents: ['瓦斯喷射', 'Gas Jets', 640],
  watch: ['哨羽', 'On Watch', 1270],
  zip: ['钢索牵引', 'Cable Pull', 640],
  flurry: ['阿克曼连斩', 'Ackerman Flurry', 925],
  land: ['落锚', 'Touchdown', 735],
  lift: ['腾空', 'Liftoff', 780],
  sortie: ['开门出击', 'Sortie', 1370],
  return: ['收翼归途', 'Homeward', 982],
  tether: ['锚线标记', 'Anchor Line', 730],
  perimeter: ['合围护阵', 'Defensive Perimeter', 1160],
  stitch: ['绯线落针', 'Scarlet Stitch', 393],
  salute: ['任务达成', 'Mission Complete', 845],
  crest: ['兵团印记', 'Scout Insignia', 1000],
  flock: ['越过高墙', 'Over the Wall', 1280],
  horizon: ['破晓一线', 'Daybreak', 875],
  still: ['止风', 'Still Air', 1010],
  dawn: ['城头晨光', 'Sunrise Patrol', 1610],
  grove: ['林间折返', 'Forest Pursuit', 1160],
  breach: ['破甲连爆', 'Armor Breach', 1340],
  winter: ['初雪暖意', 'Warmth in Winter', 1800],
  tide: ['海风与白鸟', 'The Sea Breeze', 1710]
} as const

export type Art = keyof typeof arts
export const covers: Art[] = ['dawn', 'grove', 'breach', 'winter', 'tide']

export function trailInk(c: Pen, points: Point[], t: number, held: boolean) {
  const tip = points.at(-1)
  if (!tip) return
  if (held) {
    const path = new Path2D()
    for (const p of points) path.lineTo(p.x, p.y)
    stroke(c, path, 3, navy)
    stroke(c, path, 1, ice)
  } else {
    ribbon(c, points, 8)
  }
  for (let i = 1; i < points.length; i += 5) {
    const { x, y } = points[i]
    star(c, x, y + 6 * Math.sin(t * 14 + i), 4.5, held ? '#438293' : '#d89544', t + i)
  }
  glow(c, tip.x, tip.y, 11, held ? ice : '#ffc576')
  star(c, tip.x, tip.y, 9, held ? navy : wine, .5)
}

function exhaust(c: Pen, t: number, thrust: number) {
  for (const side of [-1, 1]) {
    c.save()
    c.translate(18 * side, 0)
    c.rotate(-.31 * side)
    c.scale(1, thrust * ease(t * 3))
    fill(c, 'M-5 0Q-4 51-15 94L-3 75 1 164 7 82 19 120Q7 46 6 0Z', '#99ccddec')
    fill(c, 'M-3 0L0 120 4 0Z', '#fff')
    for (let i = 0; i < 11; i++) {
      const p = (noise(i) + t) % 1
      const x = (noise(i * 4) - .5) * p * 62
      glow(c, x, 141 * p, 4 + 14 * p, '#90cada')
    }
    c.restore()
  }
}

function bind(c: Pen, t: number, wide: boolean) {
  const s = ease(t * 4)
  const width = wide ? 228 : 152
  if (wide) {
    c.save()
    c.scale(s, s)
    fill(c, 'M-226-122H226V122H-226Z', '#81b7c512', navy, 1.6)
    stroke(c, 'M-220-116H220V116H-220Z', 1.5, '#d7a256')
    c.restore()
    badge(c, .9 * s)
  }
  for (const side of [-1, 1]) {
    c.save()
    c.translate(0, wide ? 122 * side * s : 0)
    c.scale(side, side)
    grapnel(c, 0, width * s, 19 * (1 - s))
    if (wide) grapnel(c, Math.PI, width * s, 19 * (1 - s))
    c.restore()
  }
}

export function draw(c: Pen, art: Art, t: number) {
  const open = ease(t * 3.8)
  switch (art) {
    case 'cyclone': return cyclone(c, t)
    case 'barrage': return barrage(c, t)
    case 'windup': return windup(c, t)
    case 'thunder': return thunder(c, t)
    case 'cross': return cross(c, t)
    case 'hooks': return anchors(c, t, 211)
    case 'wings': return wings(c, t)
    case 'draw': return slash(c, t, 0)
    case 'tether': return bind(c, t, false)
    case 'perimeter': return bind(c, t, true)
    case 'salute': return salute(c, t)
    case 'flock': return flock(c, t, 12, 449)
    case 'dawn': return sunrise(c, t)
    case 'winter': return frost(c, t)
    case 'tide': return surf(c, t)
    case 'return': return homeward(c, t)
    case 'thread': {
      const path = Array.from({ length: 28 }, (_, i) => {
        const x = i * 10 - 136 + 62 * (t - .5)
        return { x, y: 42 * Math.sin(.021 * x - 4 * t) }
      })
      c.scale(1.5, 1.5)
      trailInk(c, path, t, false)
      break
    }
    case 'vents':
      c.translate(0, -87 * t)
      exhaust(c, t, 1.13)
      break
    case 'watch':
      feather(c, 7, 42 - 73 * t, -1.24 + Math.sin(t * 5) * .32, 72)
      star(c, 2, 37 - 70 * t, 18, gold)
      break
    case 'zip':
      c.translate(-140 + 86 * open, 0)
      grapnel(c, 0, 216 * open, 51 * (1 - open))
      reel(c, t, .46)
      break
    case 'flurry':
      for (let i = 0; i < 4; i++) slash(c, (t - .124 * i) * 1.56, -.98 + i * .78, i % 2 === 0)
      sparks(c, t, 187, 34)
      break
    case 'land':
      c.translate(0, 56 * (1 - open))
      ring(c, 43 * open, 1.5, '#518287')
      grapnel(c, -1.04, 110 * open, 23 * (1 - open))
      sparks(c, t, 75, 17)
      break
    case 'lift':
      c.translate(0, -137 * t)
      exhaust(c, t, .85)
      feather(c, -22, 0, -.3 - t, 57, true)
      break
    case 'sortie':
      c.save()
      c.translate(0, 90 * (1 - open))
      anchors(c, t, 273)
      c.restore()
      feathers(c, t, 11, 195)
      badge(c, 1.32 * ease((t - .09) * 4))
      if (t > .18) {
        c.translate(0, 74)
        scarf(c, t, 418 * ease((t - .18) * 3), 27, 23)
      }
      break
    case 'stitch':
      c.translate(14, -13 - 16 * t)
      c.rotate(-.62)
      scarf(c, t, 38 * open, 6, 4)
      star(c, 18 * open, 0, 9, gold)
      break
    case 'crest':
      badge(c, open)
      ring(c, 68 * open, 1.7, wine)
      ring(c, 77 * open, 3, '#cf9d5f', -Math.PI * .5, tau * ease(t * 2))
      star(c, 42, -48, 42)
      break
    case 'horizon':
      flock(c, t, 4, 210)
      glow(c, 0, 0, 88, gold)
      star(c, 0, 0, open * 73)
      c.scale(1, .18)
      ring(c, 224 * open, 4, '#b78545')
      break
    case 'still':
      c.scale(1, .27)
      for (let i = 0; i < 4; i++) ring(c, 22 + 33 * i + t * 66, 1.9, '#468493')
      break
    case 'grove':
      for (let i = 0; i < 26; i++) {
        const p = polar(i * 2.4 + t * 1.4, noise(i) * 223 * open)
        leaf(c, p.x, p.y * .79, i + t * 4, 7 + 9 * noise(i + 5))
      }
      grapnel(c, -2.65 + t, 174 * open, -34)
      slash(c, t, -.29)
      slash(c, (t - .24) / .76, .34, true)
      break
    case 'breach':
      for (const side of [-1, 1]) {
        c.save()
        c.translate(side * 101 * open, -side * 48 * open)
        burst(c, clamp((t - (side > 0 ? .22 : 0)) * 1.35), .6)
        c.restore()
      }
      slash(c, t, -.44, true)
      break
  }
}
