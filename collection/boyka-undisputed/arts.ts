import { type Point, responseCanvas } from '../../src/themeInteraction/canvas'
import { clamp, ease, type Pen } from './api'
import { belt, chain, faith, gong, rig, ropes } from './arena'
import { flash, gold, ice, impact, scarlet, shock, sparks, star, stroke, sweep, white } from './impact'
import { backswing, guyver, knockout, straight, tornado, windUp } from './kicks'

type Painter = (c: Pen, t: number, angle: number) => void

function art(zh: string, en: string, gesture: string, action: string, ms: number, radius: number, paint: Painter) {
  return { zh, en, gesture, action, ms, radius, paint }
}

function combination(c: Pen, t: number, hits: number) {
  const step = .6 / hits
  for (let i = 0; i < hits; i++) {
    const p = (t - i * step) / .4
    if (p < 0 || p >= 1) continue
    c.save()
    c.translate((i % 2 ? 1 : -1) * 62, 54 - i * 112 / (hits - 1))
    c.scale(.65, .65)
    c.globalAlpha *= 1 - p
    straight(c, p, i % 2 ? Math.PI + .42 : -.53, i % 2 ? ice : scarlet)
    c.restore()
  }
  if (hits === 5 && t > .6) {
    c.scale(.82, .82)
    knockout(c, (t - .6) / .4)
  }
}

function sweepLeg(c: Pen, t: number, up: boolean) {
  c.scale(1, up ? -1 : 1)
  const color = up ? ice : scarlet
  sweep(c, u => [145 * Math.sin(u * 2.7) - 99, 328 * u - 164], t * 1.78, .65, 19, color)
  c.translate(0, 71)
  shock(c, (t - .32) * 1.48, 159, color, .28)
  sparks(c, (t - .31) * 1.47, 42, 155, gold, Math.PI / 2, 1.95)
}

export const arts = {
  clockwise: art('540° 腾空旋踢', '540° Tornado Kick', '顺时针画圈', 'Clockwise', 1900, 266, tornado),
  counterclockwise: art('博伊卡踢', 'Guyver Kick', '逆时针画圈', 'Counterclockwise', 2080, 266, guyver),
  middle: art('擂台鸣钟', 'Ringside Gong', '中键点击', 'Middle click', 1770, 215, gong),
  click: art('前手刺拳', 'Lead Jab', '左键点击', 'Click', 620, 80, (c, t) => straight(c, t, -.16, scarlet)),
  context: art('反身后踢', 'Spinning Back Kick', '右键点击', 'Right-click', 1280, 162, backswing),
  charge: art('缠手蓄力', 'Tighten the Wraps', '按住左键', 'Hold', 1130, 146, windUp),
  release: art('重拳终结', 'Knockout Cross', '蓄力松开', 'Release', 1560, 237, knockout),
  double: art('左右直拳', 'One Two', '双击', 'Double-click', 1030, 132, (c, t) => combination(c, t, 2)),
  combo: art('三记连击', 'Triple Strike', '三连击', 'Triple-click', 1330, 167, (c, t) => combination(c, t, 3)),
  five: art('五击决胜', 'Five Hit Finish', '五连击', 'Five clicks', 1980, 221, (c, t) => combination(c, t, 5)),
  hover: art('拳锋火屑', 'Hot Knuckles', '鼠标移动', 'Move', 970, 110, (c, t) => {
    sweep(c, u => [-167 + u * 324, -53 * Math.cos(u * 5)], t * 1.36, .44, 6, scarlet)
  }),
  stroke: art('拳缠留痕', 'Hand Wraps', '拖曳', 'Drag', 1370, 142, (c, t) => {
    sweep(c, u => [160 * Math.sin(u * 6.2), 103 * Math.sin(u * 11.6)], t * 1.35, .65, 9, gold)
  }),
  flick: art('飞膝突进', 'Flying Knee', '快速甩动', 'Flick', 800, 160, (c, t, angle) => {
    c.rotate(angle)
    sweep(c, u => [u * 365 - 182, Math.sin(u * 3) * -38], t * 1.9, .84, 22, gold)
    straight(c, t, 0, gold)
  }),
  dwell: art('沉息守势', 'Eight Point Guard', '悬停', 'Dwell', 1770, 87, (c, t) => {
    const s = ease(t * 3)
    star(c, 0, 0, 131 * s, (1 - s) * 1.4)
    shock(c, t, 161, gold, 1)
    flash(c, 0, 0, 28 * Math.sin(t * Math.PI), gold)
  }),
  up: art('腾膝上挑', 'Rising Knee', '向上滚动', 'Scroll up', 855, 114, (c, t) => sweepLeg(c, t, true)),
  down: art('战斧下劈', 'Axe Kick', '向下滚动', 'Scroll down', 850, 120, (c, t) => sweepLeg(c, t, false)),
  arrival: art('跨绳入场', 'Through the Ropes', '移入编辑区', 'Pointer enters', 960, 122, (c, t) => ropes(c, t)),
  departure: art('退步收势', 'Back Step', '移出编辑区', 'Pointer leaves', 815, 112, (c, t) => ropes(c, t, true)),
  enter: art('聚光开场', 'Lights Up', '进入文档', 'Document opens', 1590, 268, (c, t) => rig(c, t)),
  leave: art('终场熄灯', 'Lights Out', '离开文档', 'Document changes', 970, 231, (c, t) => rig(c, t, true)),
  selection: art('封锁擂台', 'Ring Lock', '全选', 'Select all', 1530, 215, (c, t) => {
    c.rotate(Math.PI / 4)
    for (let n = 0; n < 4; n++) {
      c.rotate(Math.PI / 2)
      const r = 137 * ease(t * 4)
      c.beginPath()
      c.moveTo(-r, -r)
      c.lineTo(r, -r)
      stroke(c, n % 2 ? scarlet : ice, 4)
      star(c, r, -r, 31, t * 2)
    }
    impact(c, t, gold)
  }),
  writing: art('拳台粉尘', 'Chalk Dust', '输入文字', 'Typing', 498, 27, (c, t) => sparks(c, t, 26, 171, white, -1.54, 2.2)),
  task: art('红角得分', 'Point Scored', '完成任务', 'Complete task', 952, 69, (c, t) => {
    star(c, 0, 0, 119 * ease(t * 3.5))
    sparks(c, t, 60, 198, gold)
    c.beginPath()
    c.moveTo(-60, -2)
    c.lineTo(-11, 41)
    c.lineTo(91, -76)
    stroke(c, scarlet, 28)
    stroke(c, white, 12)
  }),
  save: art('回合封存', 'Score Recorded', '保存', 'Save', 1200, 67, (c, t) => {
    const r = 168 - ease(t * 5) * 50
    c.rotate(-.22)
    c.strokeStyle = scarlet
    c.lineWidth = 8
    c.strokeRect(-r, -r, 2 * r, 2 * r)
    star(c, 0, 0, r * .9)
    flash(c, 0, 0, 57 * (1 - t) ** 3, scarlet)
  }),
  heading: art('回合开始', 'New Round', '新增标题', 'New heading', 1190, 116, (c, t) => {
    ropes(c, t)
    shock(c, t, 155, ice, 1)
  }),
  milestone: art('卫冕', 'Title Defense', '写作里程碑', 'Milestone', 1710, 174, (c, t) => {
    shock(c, t, 201, gold, 1)
    belt(c, t)
  }),
  guard: art('红角重围', 'Red Corner', '题图一', 'Cover I', 1620, 200, (c, t) => {
    ropes(c, t)
    combination(c, t, 3)
  }),
  yard: art('铁锁崩断', 'Break the Chain', '题图二', 'Cover II', 1670, 200, chain),
  strike: art('侧踢破阵', 'Power Side Kick', '题图三', 'Cover III', 1390, 211, (c, t) => {
    c.rotate(-.2)
    c.scale(-1, 1)
    sweep(c, u => [421 * u - 228, 22 * Math.sin(u * 5)], t * 1.87, .83, 34, scarlet)
    impact(c, (t - .23) / .77, gold)
  }),
  prayer: art('烛火救赎', 'Redemption', '题图四', 'Cover IV', 2210, 184, faith),
  victory: art('冠军腰带', 'Champion', '题图五', 'Cover V', 2220, 226, belt)
}
export const covers = ['guard', 'yard', 'strike', 'prayer', 'victory'] as const
export type Art = keyof typeof arts

export function draw(c: Pen, key: Art, point: Point, radius: number, t: number, angle = -.32) {
  c.save()
  c.translate(point.x, point.y)
  c.scale(radius / 200, radius / 200)
  c.lineCap = 'round'
  c.lineJoin = 'round'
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
    const size = Math.min(options.radius ?? radius, width * .47, height * .48) * (full ? 1 : .68)
    const c = responseCanvas(width, height, kind, full ? 1600000 : 960000, host)
    if (!c) return
    c.canvas.dataset.technique = key
    if (kind === 'circle') c.canvas.dataset.direction = key
    const run = { c, frame: 0 }
    const created = performance.now()
    const start = created + (options.delay ?? 0)
    let previous = -Infinity
    active.set(kind, run)
    function render(time: number) {
      const f = (time - start) / ms
      if (key !== 'charge' && f >= 1) {
        stop(kind)
        return
      }
      if (f >= 0 && time - previous >= (full ? 15 : 32)) {
        previous = time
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
