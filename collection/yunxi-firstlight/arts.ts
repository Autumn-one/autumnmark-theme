import { clamp, ease, type Pen } from './api'
import { type Point, responseCanvas } from '../../src/themeInteraction/canvas'
import { charge, immortal, rain, ribbon, sunrise, vow, ward, water } from './light'
import { blooming, convergence, lotus, mirror, rings } from './relics'
import { crystal, dust, feather, flare, glow, gold, gradient, lilac, pearl, pendant, rim, setting, star } from './jewels'

type Painter = (c: Pen, t: number, angle: number) => void
function art(zh: string, en: string, gesture: string, action: string, ms: number, radius: number, paint: Painter) {
  return { zh, en, gesture, action, ms, radius, paint }
}

function seal(c: Pen, t: number) {
  const scale = 1.64 - .64 * ease(t * 4)
  c.rotate(-.1)
  c.scale(scale, scale)
  c.fillStyle = gradient(c, -83, -83, 83, 83, '#4b246f', '#96459b', '#692093')
  c.beginPath()
  c.roundRect(-88, -88, 176, 176, [34, 7])
  c.fill()
  c.lineWidth = 4
  c.strokeStyle = '#f4ce8e'
  c.strokeRect(-73, -73, 146, 146)
  c.fillStyle = pearl
  c.font = 'bold 125px KaiTi, STKaiti, serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText('曦', 0, 8)
  dust(c, t, 36, 193, gold)
}

export const arts = {
  clockwise: art('白莲震空', 'Lotus Skybreak', '顺时针画圈', 'Clockwise', 2540, 258, blooming),
  counterclockwise: art('天命石归一', 'Crystal Convergence', '逆时针画圈', 'Counterclockwise', 2780, 255, convergence),
  middle: art('晶莹神环', 'Divine Rings', '中键点击', 'Middle click', 2070, 228, rings),
  click: art('灵犀一动', 'Lingxi Pendant', '单击', 'Click', 760, 82, (c, t) => vow(c, t, false)),
  context: art('宝镜凝光', 'Mirror Ward', '右键', 'Right-click', 1490, 153, (c, t) => mirror(c, t, false)),
  charge: art('聚光成印', 'Weaving the Mark', '按住左键', 'Hold left button', 1120, 149, charge),
  release: art('不灭印记', 'Immortal Mark', '蓄力松开', 'Release', 1860, 232, immortal),
  double: art('双坠相应', 'Two Pendants', '双击', 'Double-click', 1280, 149, (c, t) => vow(c, t)),
  combo: art('天人护阵', 'Celestial Ward', '三连击', 'Triple-click', 1750, 215, (c, t) => ward(c, t, 6)),
  five: art('五莲齐放', 'Five Blossoms', '五连击', 'Five clicks', 1980, 227, (c, t) => {
    setting(c, 155 * ease(t * 4), t, 10)
    for (let i = 0; i < 5; i++) {
      c.rotate(Math.PI * .4)
      c.save()
      c.translate(0, -114 * ease(t * 3.3))
      lotus(c, t, .4)
      c.restore()
    }
    crystal(c, 0, 0, 52, t * 4)
    dust(c, t, 64, 215)
  }),
  hover: art('披帛飞花', 'Gauze and Petals', '移动鼠标', 'Move', 1100, 113, (c, t) => ribbon(c, t, -.26)),
  dwell: art('朝霞初绽', 'Flower of Dawn', '悬停', 'Dwell', 1720, 88, (c, t) => {
    glow(c, 0, 0, 190, '#ffc8af')
    for (let i = 0; i < 12; i++) {
      c.rotate(Math.PI / 6 + t * .013)
      feather(c, 0, 0, (i % 2 ? 92 : 150) * ease(t * 3), .32, true)
    }
    flare(c, 0, 0, 41)
    dust(c, t, 32, 204, gold)
  }),
  flick: art('金角破禁', 'Horn of Light', '快速甩动', 'Flick', 790, 167, (c, t, a) => ribbon(c, t, a, true)),
  stroke: art('灵犀金线', 'Golden Thread', '拖动画线', 'Drag', 940, 133, (c, t) => {
    for (let i = 0; i < 13; i++) {
      const x = i * 28 - 168
      const y = 54 * Math.sin(i * .63 + t * 6)
      crystal(c, x, y, 21, t * 6, i * .14)
      star(c, x + 12, y, 9, gold)
    }
  }),
  down: art('花雨入尘', 'Petal Rain', '向下滚动', 'Scroll down', 940, 150, (c, t) => rain(c, t, false)),
  up: art('紫晶浮空', 'Rising Crystals', '向上滚动', 'Scroll up', 1010, 138, (c, t) => rain(c, t, true)),
  arrival: art('灵犀引路', 'First Glimmer', '移入编辑区', 'Pointer enters', 1260, 113, (c, t) => {
    rim(c, 156 * ease(t * 2.3), lilac, 3, .41)
    rim(c, 184 * ease(t * 2.4), gold, 2, .41)
    pendant(c, 0, -90 * (1 - ease(t * 3)), .93, .38 * Math.sin(t * 6))
    dust(c, t, 31, 174, gold)
  }),
  departure: art('花散云归', 'Petals Adrift', '移出编辑区', 'Pointer leaves', 1150, 147, (c, t) => {
    for (let i = 0; i < 16; i++) {
      c.rotate(.39)
      feather(c, 0, -161 * t, 72 * (1 - t), .4 + t * 5, i % 3 === 0)
    }
    dust(c, t, 24, 204)
  }),
  enter: art('天神山开', 'The Mountain Gate', '进入文档', 'Document opens', 1870, 199, (c, t) => sunrise(c, t)),
  leave: art('灵犀归心', 'Homeward', '离开文档', 'Document changes', 1200, 196, (c, t) => {
    setting(c, 175 * (1 - t), -t * 2.3, 8)
    pendant(c, 0, 0, 1 - t * t, .2 * Math.sin(t * 8))
    dust(c, t, 57, 211, lilac, true)
  }),
  selection: art('天命结界', 'Crystal Sanctuary', '全选', 'Select all', 1750, 224, (c, t) => ward(c, t, 10)),
  writing: art('坠光点墨', 'Ink Drop', '输入文字', 'Typing', 580, 24, (c, t) => {
    crystal(c, 0, -51 * t, 87 * (1 - t), t * 6)
    dust(c, t, 25, 164)
  }),
  task: art('莲心结露', 'Dew on Lotus', '勾选任务', 'Complete task', 1200, 79, (c, t) => {
    lotus(c, t, .8)
    crystal(c, 0, -109 * ease(t * 2.4), 49 * ease(t * 4), t * 4)
  }),
  save: art('曦字落印', 'Seal of Dawn', '保存', 'Save', 1270, 75, seal),
  summit: art('云海霞光', 'Sunlit Clouds', '题图一', 'Cover I', 1920, 202, (c, t) => {
    sunrise(c, t, true)
    ribbon(c, t, -.25)
  }),
  lotus: art('白莲映水', 'Lotus Reflections', '题图二', 'Cover II', 2080, 208, water),
  destiny: art('天命相融', 'Soul of the Stone', '题图三', 'Cover III', 2170, 215, (c, t) => {
    const size = 1 - ease((t - .56) * 2.38)
    glow(c, 0, 0, 203, lilac)
    for (let i = 0; i < 3; i++) {
      c.rotate(Math.PI * 2 / 3)
      crystal(c, 0, 113 * size, 58, t * 3, .2)
    }
    crystal(c, 0, 0, 70 + 85 * (1 - size), t * 7)
    flare(c, 0, 0, 40 * (1 - size))
    dust(c, t, 55, 207, gold, true)
  }),
  vow: art('花下相思', 'Wisteria Vow', '题图四', 'Cover IV', 2040, 193, (c, t) => {
    rain(c, t, false)
    pendant(c, 0, 0, 1.25, .4 * Math.sin(t * 7))
    dust(c, t, 42, 171, gold)
  }),
  mirror: art('神光破禁', 'Mirror Shatter', '题图五', 'Cover V', 2110, 206, (c, t) => mirror(c, t, true))
}
export const covers = ['summit', 'lotus', 'destiny', 'vow', 'mirror'] as const
export type Art = keyof typeof arts

export function draw(c: Pen, key: Art, point: Point, radius: number, t: number, angle = -.32) {
  c.save()
  c.translate(point.x, point.y)
  c.scale(radius / 200, radius / 200)
  c.lineCap = 'round'
  if (key !== 'charge') c.globalAlpha *= clamp((1 - t) * 4.5)
  arts[key].paint(c, t, angle)
  c.restore()
}

const large = new Set(['circle', 'middle', 'scene', 'selection', 'charge', 'release', 'combo', 'five', 'context', 'double'])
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
    if (active.size >= 4) stop(Array.from(active.keys()).find(k => !large.has(k)) ?? Array.from(active.keys())[0])
    const width = innerWidth
    const height = innerHeight
    if (!width || !height) return
    const size = Math.min(options.radius ?? radius, width * .48, height * .54) * (full ? 1 : .81)
    const c = responseCanvas(width, height, kind, full ? 1600000 : 960000, host)
    if (!c) return
    c.canvas.dataset.technique = key
    if (kind === 'circle') c.canvas.dataset.direction = key
    const run = { c, frame: 0 }
    const created = performance.now()
    const start = created + (options.delay ?? 0)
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
    render(created)
  }
  function clearGestures() {
    for (const kind of active.keys()) {
      if (!kind.startsWith('document-')) stop(kind)
    }
  }
  return { play, clear, stop, clearGestures }
}
