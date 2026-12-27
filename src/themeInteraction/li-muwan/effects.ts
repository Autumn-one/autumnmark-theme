import type { Point } from '../canvas'
import type { Box } from './host'
import { azureDragon, crucible, nova, slip, ward, type Relics } from './ritual'
import {
  fade,
  fire,
  glow,
  gold,
  ice,
  jade,
  lotus,
  out,
  pearl,
  petal,
  polar,
  ring,
  rose,
  seal,
  seed,
  silk,
  sparks,
  star,
  turn,
  wave,
  white,
  type Pen
} from './drawing'

export const moves = {
  circle: [2880, '顺时针', '天离开炉', 'Clockwise', 'Tianli Furnace'],
  reverseCircle: [3060, '逆时针', '青龙出简', 'Counterclockwise', 'Azure Dragon'],
  click: [760, '单击', '灵露凝珠', 'Click', 'Dewdrop'],
  context: [1470, '右键', '洞府护阵', 'Right click', 'Cave Ward'],
  charge: [1150, '长按', '聚火温炉', 'Hold', 'Kindle'],
  release: [1460, '松开', '丹霞迸发', 'Release', 'Elixir Flare'],
  middle: [2130, '中键', '莲灯长明', 'Middle click', 'Lotus Lamp'],
  double: [1140, '双击', '并蒂双生', 'Double click', 'Twin Blooms'],
  combo: [1620, '三连击', '五行归元', 'Triple click', 'Five Essences'],
  arrival: [1660, '进入文档', '云开山门', 'Enter', 'Parting Clouds'],
  departure: [1530, '离开文档', '封简归匣', 'Leave', 'Seal the Slip'],
  hover: [550, '移动', '药香引路', 'Move', 'Herbal Mist'],
  wheel: [1130, '滚轮', '雾海翻潮', 'Scroll', 'Sea of Mist'],
  flick: [860, '快速划过', '流萤渡海', 'Flick', 'Firefly'],
  dwell: [1710, '悬停', '灵草新芽', 'Rest', 'New Shoots'],
  stroke: [950, '拖动', '刻简描金', 'Drag', 'Gold Inlay'],
  selection: [1290, '选中文字', '叶脉书签', 'Select text', 'Leaf Bookmark'],
  scene: [1630, '点击题图', '卷中四时', 'Cover', 'Seasons'],
  reward: [1340, '完成任务', '百草入药', 'Task', 'Harvest'],
  save: [1320, '保存', '玉简留痕', 'Save', 'Jade Record'],
  milestone: [1850, '每千字', '丹成花开', '1,000 characters', 'Flowering']
} as const

export type Move = keyof typeof moves
export interface Cast extends Point {
  kind: Move
  slot?: number
  radius?: number
  power?: number
  angle?: number
  points?: Point[]
  rows?: Box[]
}
const colors = [jade, fire, rose, '#97f39f', ice]

function rain(p: Pen, t: number, slot: number) {
  const color = colors[slot - 1]
  for (let i = 0; i < 52; i++) {
    const a = i * 2.4
    const radius = 18 + out(t) * (70 + seed(i) * 140)
    const { x, y } = polar(a + 0.8 * t, radius)
    const h = 0.53 * y + (slot === 2 ? -115 : 76) * t * t
    const size = (6 + seed(i + 3) * 12) * wave(t) ** 0.55
    if (slot === 3 || slot === 4) petal(p, x, h, size, a + t * 7, color, slot === 3 ? 1.65 : 0.78)
    else if (slot === 2) {
      glow(p, x, h, size, fire, 0.68)
      star(p, x, h, size * 0.7, gold)
    } else if (slot === 5) {
      star(p, x, h, size, ice)
      star(p, x, h, size * 0.3, white)
    } else pearl(p, x, h, size * 0.24, jade)
  }
}

function cloud(p: Pen, width: number, time: number, sign: number, tint: string) {
  for (let n = 0; n < 9; n++) {
    const path = []
    for (let i = 0; i <= 50; i++) {
      const u = i / 50
      const y = Math.sin(u * 8 + n * 0.18 + time * 3) * 20 + 9 * n + 40 * u * u
      path.push({ x: width * u * sign, y })
    }
    silk(p, path, tint, n % 3 === 0 ? 1.35 : 0.44)
    const { x, y } = path[Math.floor(50 * ((time + n * 0.347) % 1))]
    star(p, x, y, n + 3, white)
  }
}

function edge(p: Pen, t: number, w: number, h: number, leaving: boolean, tint: string) {
  const flow = leaving ? 1 - t ** 1.7 : out(t * 1.3)
  const radius = Math.min(w, h) * (0.19 + flow * 0.28)
  p.save()
  p.globalAlpha *= 0.74 * wave(t) ** 0.55
  p.translate(w / 2, h * 0.45)
  if (leaving) {
    p.save()
    p.scale(0.77 * flow, 0.77 * flow)
    slip(p, t)
    p.restore()
    for (let i = 0; i < 5; i++) currentRibbon(p, t, radius, i, tint)
    sparks(p, 1 - t, radius, gold, 54, 1.3)
  } else {
    for (const side of [-1, 1]) {
      p.save()
      p.translate(side * flow * 0.465 * w, 0)
      p.globalAlpha *= 0.6
      seal(p, radius * 0.86, side * t * 1.6, tint)
      p.restore()
    }
  }
  for (const side of [-1, 1]) {
    p.save()
    p.translate(side * w * 0.5, h * (0.24 - 0.18 * flow))
    cloud(p, w * (0.56 - flow * 0.17), t, -side, tint)
    p.translate(0, -h * 0.53)
    p.scale(1, -1)
    cloud(p, w * (0.47 - flow * 0.22), t, -side, gold)
    p.restore()
  }
  p.restore()
}

function currentRibbon(p: Pen, t: number, r: number, i: number, tint: string) {
  const path = []
  for (let j = 0; j < 25; j++) {
    const s = j / 24
    path.push(polar((i * turn) / 5 + s * 2 + t * 4, (0.04 + 1 - s) * r))
  }
  silk(p, path, tint, 1.6)
}

function trail(p: Pen, points: Point[], t: number, drag: boolean) {
  silk(p, points, drag ? gold : jade, drag ? 1.9 : 1.25)
  for (let i = 0; i < points.length; i += 3) {
    const { x, y } = points[i]
    star(p, x, y - t * 21, 2 + (i % 7), i % 2 ? white : jade)
    if (i % 9 === 0) petal(p, x, y - t * 9, 10, i + t * 3, drag ? gold : jade)
  }
  const head = points.at(-1)
  if (head) glow(p, head.x, head.y, drag ? 16 : 9, drag ? gold : jade)
}

function lamp(p: Pen, t: number) {
  const size = out(t * 3)
  p.save()
  p.translate(0, 65 - 65 * size - t * 36)
  glow(p, 0, 0, 184, fire, 0.38)
  p.scale(size, size)
  ring(p, 77, gold, 1.4)
  ring(p, 84, gold + '99', 0.8, 1, t * 3, t * 3 + 4.2)
  pearl(p, 0, -77, 5, gold)
  p.translate(0, 38)
  lotus(p, 80, size, rose)
  const flame = 58 + Math.sin(t * 22) * 6
  glow(p, 0, -54, 69, gold)
  petal(p, 0, -25, flame, 0.07 * Math.sin(t * 21), white, 1.2)
  pearl(p, 0, -37, 9, gold)
  p.restore()
  sparks(p, t, 180, gold, 56, 0.84)
  for (let j = 0; j < 3; j++) {
    p.save()
    p.translate(0, 92 + j * 9)
    ring(p, (t + 1) * (89 - 12 * j), j === 0 ? gold : rose + '80', 1, 0.12)
    p.restore()
  }
}

export function paint(
  p: Pen,
  shot: Cast,
  t: number,
  clock: number,
  w: number,
  h: number,
  art: Relics,
  scale: number
) {
  const { kind, x, y, slot = 1, power = 1, angle = 0 } = shot
  const tint = colors[slot - 1] ?? jade
  p.save()
  p.globalAlpha *= kind === 'charge' ? 1 : fade(t)
  if (kind === 'arrival' || kind === 'departure') {
    edge(p, t, w, h, kind === 'departure', tint)
  } else if (kind === 'wheel') {
    p.translate(0, 0.5 * h - Math.sign(angle) * (out(t) - 0.5) * h * 0.78)
    p.globalAlpha *= 0.76 * wave(t) ** 0.5
    cloud(p, w * 0.34, t, 1, tint)
    p.translate(w, -60)
    cloud(p, w * 0.34, t, -1, gold)
  } else if (kind === 'hover' || kind === 'stroke') {
    trail(p, shot.points ?? [], t, kind === 'stroke')
  } else if (kind === 'selection') {
    for (const [left, top, width, height] of shot.rows ?? []) {
      const end = left + width * out(t * 2)
      const base = top + height
      silk(
        p,
        [
          { x: left, y: base },
          { x: end, y: base }
        ],
        gold,
        1.15
      )
      petal(p, end, base, 15, 1.01, jade)
    }
  } else {
    p.translate(x, y)
    const radius = Math.min(w * 0.4, h * 0.41, Math.max(148, (shot.radius ?? 105) * 1.95))
    const unit = scale * (kind === 'circle' || kind === 'reverseCircle' ? radius / 210 : 1)
    p.scale(unit, unit)
    switch (kind) {
      case 'circle':
      case 'charge':
        crucible(p, t, art, clock, kind === 'charge')
        break
      case 'reverseCircle':
        azureDragon(p, t, art)
        break
      case 'release':
        nova(p, t, power)
        break
      case 'middle':
        lamp(p, t)
        break
      case 'click':
        for (let i = 0; i < 3; i++) {
          ring(p, 6 + (64 - 12 * i) * out(t), i === 0 ? jade : ice + 'ab', 1, 0.54)
        }
        pearl(p, 0, -22 * wave(t), 6 * (1 - t), jade)
        sparks(p, t, 66, gold, 21)
        break
      case 'context':
        p.scale(0.66, 0.66)
        ward(p, t)
        slip(p, t)
        break
      case 'double':
        for (const dir of [-1, 1]) {
          p.save()
          p.translate(dir * out(t * 2) * 46, 19 * dir)
          lotus(p, 57, out(t * 2), dir === 1 ? jade : rose)
          p.restore()
        }
        sparks(p, t, 89, white, 32)
        break
      case 'combo':
        seal(p, 115 * out(t * 2), t, gold)
        for (let i = 0; i < 5; i++) {
          const q = polar(t * turn + (i * turn) / 5, 114 * wave(t))
          pearl(p, q.x, q.y, 12, colors[i])
        }
        sparks(p, t, 150, jade, 48, -2)
        break
      case 'dwell':
      case 'reward':
        p.translate(0, 16)
        for (let i = 0; i < 7; i++) {
          const f = out((t - 0.053 * i) * 3.2)
          petal(p, 0, -3 * i * f, (42 - 3 * i) * f, (i % 2 ? 1 : -1) * (1.4 - i * 0.17), '#93f1ba')
        }
        if (kind === 'reward') {
          pearl(p, 0, -54, 9 * out(t * 2), gold)
          sparks(p, t, 104, gold, 27)
        }
        break
      case 'flick':
        p.rotate(angle)
        p.translate((out(t) - 1) * 150, 0)
        glow(p, 0, 0, 28, jade)
        star(p, 0, 0, 19, white)
        cloud(p, 164, t, -1, jade)
        break
      case 'scene':
        rain(p, t, slot)
        break
      case 'save':
        p.scale(0.5, 0.5)
        slip(p, t)
        ring(p, 96 * out(t * 2), gold)
        sparks(p, 1 - t, 147, jade, 36, 0.9)
        break
      case 'milestone':
        lotus(p, 110, out(t * 2))
        pearl(p, 0, -78, 14, gold)
        sparks(p, t, 178, gold, 66, 2.6)
        break
    }
  }
  p.restore()
}
