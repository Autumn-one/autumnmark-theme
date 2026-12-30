import { clamp, ease, type Pen } from './api'
import { type Point, responseCanvas } from '../../src/themeInteraction/canvas'
import { tenHeavens } from './heavens'
import { reversingPalm } from './reversingPalm'
import { soaringRoc } from './soaringRoc'
import { invertedWorld } from './invertedWorld'
import { smooth } from './reversalInk'
import { grass, plunge, slash, swords, thunder } from './combat'
import { kunpeng, rain, scripture, spring, tide } from './spirits'
import { amber, dial, jade, leaf, pearl, seed, sparks, star, sun } from './ink'

type Painter = (c: Pen, t: number, angle: number) => void
function art(zh: string, en: string, gesture: string, action: string, ms: number, radius: number, paint: Painter) {
  return { zh, en, gesture, action, ms, radius, paint }
}

function willowTrail(c: Pen, t: number) {
  for (let i = 0; i < 16; i++) {
    const x = (i / 16 - .5) * 340
    const y = Math.sin(i / 3 - t * 5) * 56
    leaf(c, x, y, 26, .7 * Math.cos(i / 3 - t * 5), i % 4 === 0)
    star(c, x, y, 8, amber)
  }
}

function seal(c: Pen, t: number) {
  c.rotate(-.15)
  const s = 1 + (1 - ease(t * 4))
  c.scale(s, s)
  sun(c, 0, 0, 191, '#ffbd47')
  c.fillStyle = '#ae331c'
  c.beginPath()
  c.roundRect(-89, -89, 178, 178, 18)
  c.fill()
  c.lineWidth = 4
  c.strokeStyle = '#ffe7a5'
  c.strokeRect(-78, -78, 156, 156)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = 'bold 133px STKaiti, KaiTi, serif'
  c.fillStyle = '#fff9da'
  c.fillText('荒', 0, 5)
  sparks(c, t, 32, 209)
}

export const arts = {
  clockwise: art('十洞天归一', 'Ten Heavens as One', '顺时针画圈', 'Clockwise', 2420, 242, (c, t) => tenHeavens(c, t, false)),
  counterclockwise: {
    zh: '随机三式', en: 'Random art', gesture: '逆时针画圈', action: 'Counterclockwise', ms: 2620, radius: 244,
    choices: [
      { variant: 'palm', zh: '金掌 · 逆转山河', en: 'Golden Palm', paint: reversingPalm },
      { variant: 'roc', zh: '鲲鹏 · 扶摇破海', en: 'Soaring Kunpeng', paint: soaringRoc },
      { variant: 'realms', zh: '轮回 · 天地倒悬', en: 'Inverted Realms', paint: invertedWorld }
    ]
  },
  middle: art('鲲鹏破浪', 'Kunpeng Ascendant', '中键点击', 'Middle click', 1960, 231, kunpeng),
  click: art('雷帝指', 'Thunder Point', '单击', 'Click', 670, 83, (c, t) => thunder(c, t, false)),
  context: art('九叶剑草', 'Nine Blades of Grass', '右键', 'Right-click', 1270, 196, grass),
  charge: art('洞天蓄势', 'Gathering Heavens', '按住左键', 'Hold left button', 1120, 145, (c, t) => tenHeavens(c, t, true)),
  release: art('大罗剑胎', 'Daluo Sword', '蓄力松开', 'Release', 1520, 221, plunge),
  double: art('荒无剑诀', 'Sword of Desolation', '双击', 'Double-click', 880, 160, (c, t) => {
    slash(c, t, -.56)
    slash(c, clamp((t - .1) * 1.12), .56)
  }),
  combo: art('六道轮回天功', 'Six Paths', '快速三击', 'Triple-click', 1540, 193, (c, t) => scripture(c, t, true)),
  hover: art('柳叶引路', 'Willow Trail', '移动鼠标', 'Move', 1100, 130, willowTrail),
  dwell: art('道种初醒', 'Awakening Seed', '悬停', 'Hover still', 1180, 76, (c, t) => {
    dial(c, 132 * ease(t * 3), t * 2, amber, 10)
    seed(c, 0, 0, 2 * ease(t * 6), t * 6)
    sparks(c, t, 20, 165, jade)
  }),
  flick: art('一剑横天', 'Sky Splitter', '快速甩动', 'Flick', 730, 200, slash),
  stroke: art('执草为剑', 'Grass Blade', '拖动画线', 'Drag', 810, 160, slash),
  wheel: art('北冥潮生', 'Northern Tide', '滚轮', 'Wheel', 890, 144, (c, t, angle) => {
    c.rotate(angle)
    tide(c, t)
  }),
  arrival: art('柳神守护', 'Willow Ward', '移入编辑区', 'Pointer enters', 1110, 135, (c, t) => spring(c, t, false)),
  departure: art('飞仙光雨', 'Rain of Light', '移出编辑区', 'Pointer leaves', 1000, 134, rain),
  enter: art('重返石村', 'Homecoming', '进入文档', 'Document opens', 1580, 203, (c, t) => spring(c, t, true)),
  leave: art('他化万古', 'Through the Ages', '离开文档', 'Document changes', 1090, 219, (c, t) => {
    dial(c, 163 * (1 - ease(t)), -t, amber)
    rain(c, t)
  }),
  selection: art('剑镇山河', 'Wall of Swords', '全选', 'Select all', 1620, 241, (c, t) => swords(c, t, true)),
  writing: art('骨文生辉', 'Bone Script', '输入文字', 'Typing', 510, 21, (c, t) => {
    star(c, 0, 0, 127 * Math.sin(t * Math.PI), amber)
    star(c, 0, 0, 86, pearl)
    sparks(c, t, 11, 174, jade)
  }),
  task: art('一叶回春', 'New Life', '勾选任务', 'Complete task', 950, 87, (c, t) => {
    for (let i = 0; i < 7; i++) leaf(c, 0, 0, 131 * ease(3 * t), i * .9 + t, i % 2 === 0)
    seed(c, 0, 0, 1.35, t * 7)
  }),
  save: art('荒字印', 'Seal of Huang', '保存', 'Save', 1060, 85, seal),
  dawn: art('以身为种', 'The Seed Within', '题图一', 'Cover I', 2050, 240, (c, t) => scripture(c, t, false)),
  willow: art('柳神法', 'Willow Art', '题图二', 'Cover II', 1820, 200, (c, t) => spring(c, t, true)),
  thunder: art('九天劫光', 'Celestial Storm', '题图三', 'Cover III', 1470, 191, (c, t) => thunder(c, t, true)),
  sword: art('草字剑诀', 'Sword Grass', '题图四', 'Cover IV', 1590, 216, (c, t) => swords(c, t, false)),
  ocean: art('鲲鹏扶摇', 'Wings over the Sea', '题图五', 'Cover V', 2210, 231, (c, t) => {
    dial(c, 171 * ease(3 * t), t * 2, amber)
    kunpeng(c, t)
  })
}
export const covers = ['dawn', 'willow', 'thunder', 'sword', 'ocean'] as const
export type Art = keyof typeof arts

type Playback = ReturnType<typeof art> & { variant?: string }

// A playback owns its choice through the final frame, including seeks and resizes in the gallery.
export function pickArt(key: Art): Playback {
  const item = arts[key]
  if (!('choices' in item)) return item
  const index = Math.floor(Math.random() * item.choices.length)
  return { ...item, ...item.choices[index] }
}

export function draw(c: Pen, item: Playback, point: Point, radius: number, t: number, angle = -.32) {
  c.save()
  c.translate(point.x, point.y)
  c.lineCap = 'round'
  if (item.variant) {
    // The three landscape scenes share a 960 × 640 stage centered at the gesture.
    const scale = radius / 260
    c.scale(scale, scale)
    c.lineJoin = 'round'
    c.globalAlpha *= smooth(0, .044, t) * (1 - smooth(.918, 1, t))
  } else {
    c.scale(radius / 200, radius / 200)
    if (item !== arts.charge) c.globalAlpha *= clamp((1 - t) * 4.5)
  }
  item.paint(c, t, angle)
  c.restore()
}

const large = new Set(['circle', 'middle', 'scene', 'selection', 'charge', 'release', 'combo'])
type Play = { angle?: number; radius?: number; delay?: number }

export function stage(host: HTMLElement, full: boolean) {
  const active = new Map<string, { c: Pen; frame: number }>()

  function stop(kind: string) {
    const item = active.get(kind)
    if (!item) return
    cancelAnimationFrame(item.frame)
    item.c.canvas.remove()
    active.delete(kind)
  }
  function clear() {
    for (const kind of active.keys()) stop(kind)
  }
  function play(kind: string, key: Art, p: Point, options: Play = {}) {
    if (large.has(kind)) clear()
    stop(kind)
    if (active.size >= 5) stop(Array.from(active.keys()).find(k => !large.has(k)) ?? kind)
    const width = innerWidth
    const height = innerHeight
    if (!width || !height) return
    const c = responseCanvas(width, height, kind, full ? 1600000 : 960000, host)
    if (!c) return
    const item = pickArt(key)
    const { ms, radius } = item
    const limit = item.variant ? Math.min(width * .27, height * .406) : Math.min(width * .48, height * .54)
    const size = Math.min(options.radius ?? radius, limit) * (full ? 1 : .81)
    c.canvas.dataset.technique = key
    if (item.variant) c.canvas.dataset.variant = item.variant
    if (kind === 'circle') c.canvas.dataset.direction = key
    const run = { c, frame: 0 }
    const start = performance.now() + (options.delay ?? 0)
    active.set(kind, run)
    function render(time: number) {
      const f = (time - start) / ms
      if (key !== 'charge' && f >= 1) {
        stop(kind)
        return
      }
      if (f >= 0) {
        run.c.clearRect(0, 0, width, height)
        run.c.globalAlpha = full ? 1 : .82
        draw(run.c, item, p, size, f, options.angle)
      }
      run.frame = requestAnimationFrame(render)
    }
    render(start - (options.delay ?? 0))
  }
  function resize() {
    // The new document can acquire a scrollbar just after its entrance starts.
    for (const kind of active.keys()) {
      if (!kind.startsWith('document-')) stop(kind)
    }
  }
  return { play, clear, stop, resize }
}
