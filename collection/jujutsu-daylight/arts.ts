import { type Point, responseCanvas } from '../../src/themeInteraction/canvas'
import { clamp, ease, noise, type Pen } from './api'
import { combo, furnace, lightning, petals, resonance } from './impact'
import { barrier, charge, hollowPurple, infinity, polarity, voidDomain } from './infinity'
import { blue, cyan, debris, flare, flash, violet } from './light'
import { garden, tide, ward } from './shadows'
import { cleave, curtain, shrine } from './shrine'
import { ribbon } from './trails'

type Painter = (c: Pen, t: number, angle: number) => void
function art(zh: string, en: string, gesture: string, action: string, ms: number, radius: number, paint: Painter) {
  return { zh, en, gesture, action, ms, radius, paint }
}

function trail(c: Pen, t: number, stroke: boolean) {
  c.scale(2, 2)
  const points = Array.from({ length: 58 }, (_, i) => ({
    x: (i - 29) * 3.5,
    y: Math.sin(i * .088 + t * 6) * 33,
    time: (i - 57) * 6,
    spark: i % 7 === 0
  }))
  ribbon(c, points, 0, stroke)
}

function cross(c: Pen, t: number) {
  cleave(c, t, -.55)
  cleave(c, clamp((t - .13) * 1.17), .55)
}

function web(c: Pen, t: number) {
  for (let i = 0; i < 5; i++) {
    c.save()
    c.rotate(i * Math.PI / 5)
    c.translate(0, 35 * flash(t))
    cross(c, clamp((t - i * .087) * 1.51))
    c.restore()
  }
}

export const arts = {
  clockwise: art('无量空处', 'Unlimited Void', '顺时针画圈', 'Clockwise', 2640, 265, voidDomain),
  counterclockwise: art('伏魔御厨子', 'Malevolent Shrine', '逆时针画圈', 'Counterclockwise', 2830, 267, shrine),
  middle: art('嵌合暗翳庭', 'Chimera Shadow Garden', '中键点击', 'Middle click', 2070, 241, garden),
  click: art('黑闪', 'Black Flash', '单击', 'Click', 570, 93, (c, t) => lightning(c, t)),
  context: art('刍灵咒法 · 共鸣', 'Resonance', '右键', 'Right-click', 1380, 182, (c, t) => resonance(c, t)),
  charge: art('苍赫相合', 'Blue Meets Red', '按住左键', 'Hold left button', 1120, 158, charge),
  release: art('虚式「茈」', 'Hollow Purple', '蓄力松开', 'Release', 1530, 214, hollowPurple),
  double: art('捌 · 双断', 'Cleave', '双击', 'Double-click', 940, 145, cross),
  combo: art('连锁黑闪', 'Black Flash Chain', '快速三击', 'Triple-click', 1630, 151, combo),
  five: art('捌 · 蜘蛛之丝', 'Spiderweb', '快速五击', 'Five clicks', 1560, 192, web),
  hover: art('无下限 · 残光', 'Limitless Trace', '移动鼠标', 'Move', 1160, 138, (c, t) => trail(c, t, false)),
  dwell: art('不可触及的无限', 'Infinity', '悬停', 'Hover still', 1400, 79, infinity),
  flick: art('解', 'Dismantle', '快速甩动', 'Flick', 720, 185, cleave),
  stroke: art('黑闪 · 残秽', 'Black Sparks', '拖动画线', 'Drag', 920, 148, (c, t) => trail(c, t, true)),
  wheel: art('影沼涌动', 'Shadow Current', '滚轮', 'Wheel', 780, 132, tide),
  arrival: art('六重结界', 'Sixfold Barrier', '移入编辑区', 'Pointer enters', 940, 105, barrier),
  departure: art('术式反转「赫」', 'Reversal Red', '移出编辑区', 'Pointer leaves', 980, 121, (c, t) => polarity(c, t, false)),
  enter: art('高专 · 揭帐', 'Lift the Curtain', '进入文档', 'Document opens', 1560, 224, (c, t) => curtain(c, t, false)),
  leave: art('高专 · 落帐', 'Lower the Curtain', '离开文档', 'Document changes', 1060, 215, (c, t) => curtain(c, t, true)),
  selection: art('结界 · 封锁', 'Barrier', '全选', 'Select all', 1460, 206, (c, t) => {
    for (let i = 0; i < 6; i++) {
      c.rotate(Math.PI / 3)
      c.save()
      c.translate(0, -126 * flash(t ** .55))
      cleave(c, t, 0, .42)
      c.restore()
    }
    flare(c, 0, 0, 50 * flash(t), blue)
  }),
  writing: art('咒力微光', 'Cursed Spark', '输入文字', 'Typing', 480, 19, (c, t) => {
    flare(c, 0, 0, 78 * flash(t), blue)
    debris(c, t, cyan, 16, 171)
  }),
  task: art('祓除', 'Exorcism', '勾选任务', 'Complete task', 980, 78, (c, t) => ward(c, t, false)),
  save: art('封印', 'Seal', '保存', 'Save', 1180, 80, (c, t) => ward(c, t, true)),
  heading: art('蔷薇散华', 'Scattered Roses', '新标题', 'New heading', 1070, 110, petals),
  milestone: art('咒力迸发', 'Cursed Energy', '写作里程碑', 'Milestone', 1460, 133, (c, t) => {
    infinity(c, t)
    debris(c, t, violet, 88)
  }),
  gojo: art('术式顺转「苍」', 'Lapse Blue', '五条悟', 'Gojo', 1650, 203, (c, t) => polarity(c, t, true)),
  yuji: art('逕庭拳', 'Divergent Fist', '虎杖悠仁', 'Itadori', 1270, 176, (c, t) => {
    const echo = clamp((t - .27) * 1.38)
    if (t < .56) lightning(c, t * 1.75)
    if (echo > 0) {
      c.rotate(.52)
      lightning(c, echo, true)
      flare(c, 0, 0, 38 * flash(echo), blue)
    }
  }),
  megumi: art('十种影法术 · 鵺雷', 'Nue’s Lightning', '伏黑惠', 'Fushiguro', 1680, 212, (c, t) => {
    garden(c, t)
    if (t > .22) lightning(c, (t - .22) / .78, true)
  }),
  nobara: art('刍灵咒法 · 簪', 'Hairpin', '钉崎野蔷薇', 'Kugisaki', 1430, 205, (c, t) => resonance(c, t, true)),
  sukuna: art('开 · 火矢', 'Flame Arrow', '两面宿傩', 'Sukuna', 1750, 214, furnace)
}
export const covers = ['gojo', 'yuji', 'megumi', 'nobara', 'sukuna'] as const
export type Art = keyof typeof arts

function inscription(c: Pen, t: number, accent: string) {
  const open = ease((t - .07) * 3.8)
  if (open <= 0) return
  c.save()
  c.translate(-188 - 45 * (1 - open), -110)
  c.rotate(.053)
  c.globalAlpha *= clamp((.93 - t) * 7) * open
  c.fillStyle = '#081121ed'
  c.beginPath()
  c.moveTo(-24, -21)
  c.lineTo(27, -33)
  for (let i = 0; i < 26; i++) c.lineTo(26 - 2 * i, (148 + noise(i) * 41) * open)
  c.closePath()
  c.fill()
  c.fillStyle = accent
  c.fillRect(22, -33, 2.5, 178 * open)
  c.font = 'bold 39px STKaiti, KaiTi, "Noto Serif CJK SC", serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = '#fff'
  for (const [i, char] of Array.from('領域展開').entries()) {
    c.save()
    const k = ease((t - .09 - i * .048) * 8.5)
    c.globalAlpha *= k
    c.fillText(char, -12 * (1 - k), 4 + i * 40)
    c.restore()
  }
  c.restore()
}

export function draw(c: Pen, key: Art, point: Point, radius: number, t: number, angle = -.32) {
  c.save()
  c.translate(point.x, point.y)
  c.scale(radius / 200, radius / 200)
  c.lineCap = 'round'
  if (key !== 'charge') c.globalAlpha *= clamp((1 - t) * 4.5)
  c.save()
  arts[key].paint(c, t, angle)
  c.restore()
  if (key === 'clockwise' || key === 'counterclockwise' || key === 'middle') {
    inscription(c, t, key === 'clockwise' ? cyan : key === 'middle' ? '#30ffd5' : '#ff3d4c')
  }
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
    const { ms, radius } = arts[key]
    if (large.has(kind)) clear()
    stop(kind)
    if (active.size >= 5) stop(Array.from(active.keys()).find(k => !large.has(k)) ?? kind)
    const width = innerWidth
    const height = innerHeight
    if (!width || !height) return
    const size = Math.min(options.radius ?? radius, width * .48, height * .54) * (full ? 1 : .81)
    const c = responseCanvas(width, height, kind, full ? 1600000 : 960000, host)
    if (!c) return
    c.canvas.dataset.technique = key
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
        draw(run.c, key, p, size, f, options.angle)
      }
      run.frame = requestAnimationFrame(render)
    }
    render(performance.now())
  }
  function resize() {
    // The editor may acquire a scrollbar while the document transition is playing.
    for (const kind of active.keys()) {
      if (!kind.startsWith('document-')) stop(kind)
    }
  }
  return { play, clear, stop, resize }
}
