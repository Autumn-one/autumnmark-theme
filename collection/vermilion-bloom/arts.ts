import { type Point } from '../../src/themeInteraction/canvas'
import { clamp, ease, noise, tau, type Pen } from './api'
import { ascension, charge, feather, firefall, vermilion, ward } from './bird'
import { city, farewell, lantern, scripture, torch } from './city'
import { blossom, bloomTree, butterfly, garland, petals, reunion } from './grove'
import { arc, blood, burst, ember, flare, flower, garnet, glow, gold, light, petal, ramp, star, swirl } from './paint'

type Painter = (c: Pen, t: number, angle: number) => void

function art(gesture: string, zh: string, action: string, en: string, ms: number, radius: number, paint: Painter) {
  return { gesture, zh, action, en, ms, radius, paint }
}

function slash(c: Pen, t: number, angle: number) {
  c.save()
  c.rotate(angle)
  const x = 374 * ease(t * 1.25) - 187
  const y = -.0016 * x * x + 23
  const slash = new Path2D()
  slash.moveTo(-210, -49)
  slash.quadraticCurveTo(0, 129 - t * 65, x, y)
  slash.quadraticCurveTo(0, 15, -210, -49)
  c.fillStyle = ramp(c, -211, 0, x, 0, '#ff6f2200', '#e21426bb', gold, light)
  c.fill(slash)
  feather(c, x - 89, y + 16, .06, 92)
  flare(c, x, y, 31)
  c.restore()
}

function sparks(c: Pen, t: number, n: number) {
  const d = 104 * Math.sin(t * Math.PI)
  for (let i = 0; i < n; i++) {
    const a = i * tau / n + t * 3
    torch(c, d * Math.cos(a), d * Math.sin(a), 1.1, t + i)
  }
  flare(c, 0, 0, 62)
  burst(c, t, n * 10, 193)
}

function drift(c: Pen, t: number, angle: number) {
  c.rotate(angle)
  for (let i = 0; i < 20; i++) {
    const f = (t + noise(i)) % 1
    const x = Math.sin(5 * f + i) * 114
    const y = 340 * f - 170
    if (i % 3) petal(c, x, y, 31 * Math.sin(f * Math.PI), i + 8 * f, .8)
    else feather(c, x, y, 1.7 + .32 * Math.sin(t * 9 + i), 78 * Math.sin(f * Math.PI))
  }
}

function trail(c: Pen, t: number, stroke: boolean) {
  for (let i = 0; i < 36; i++) {
    const x = (i / 36 - .5) * 346
    const y = 49 * Math.sin(i / 7 - 6 * t)
    if (!(i % 5)) {
      if (stroke) feather(c, x, y, Math.cos(i / 7 - 6 * t) + .3, 59, true)
      else petal(c, x, y, 28, i + t * 3)
    }
    star(c, x, y, i * .35, i % 2 ? gold : ember, t * 4)
  }
  flare(c, 167, 49 * Math.sin(5 - 6 * t), 26)
}

function seal(c: Pen, t: number) {
  c.rotate(-.1)
  const s = 1.7 - .7 * ease(5 * t)
  c.scale(s, s)
  glow(c, 0, 0, 195, '#ff9933')
  c.fillStyle = garnet
  c.beginPath()
  c.roundRect(-88, -88, 176, 176, 24)
  c.fill()
  c.strokeStyle = gold
  c.lineWidth = 4
  c.strokeRect(-76, -76, 152, 152)
  c.fillStyle = '#fffad8'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = 'bold 121px STKaiti, KaiTi, serif'
  c.fillText('灵', -1, 6)
  flower(c, 76, -76, 34, t * 2)
  burst(c, t, 27, 185)
}

export const arts = {
  clockwise: art('顺时针画圈', '朱雀破日', 'Clockwise', 'Vermilion Ascension', 2610, 257, ascension),
  counterclockwise: art('逆时针画圈', '落英归桑', 'Counterclockwise', 'Blossoms Return', 2950, 252, bloomTree),
  middle: art('中键点击', '圣皇经开卷', 'Middle click', 'The Sacred Scroll', 2110, 248, scripture),
  click: art('单击', '指上火桑', 'Click', 'A Spark in Bloom', 710, 82, blossom),
  context: art('右键', '朱羽护印', 'Right-click', 'Feather Ward', 1460, 185, ward),
  charge: art('左键蓄力', '真血凝珠', 'Hold', 'Gathering Blood', 1200, 141, charge),
  release: art('蓄力松开', '天火焚霄', 'Release', 'Fire from Heaven', 1690, 232, firefall),
  double: art('双击', '双翎交错', 'Double-click', 'Crossing Plumes', 860, 146, (c, t) => {
    slash(c, t, -.61)
    slash(c, clamp(t * 1.25 - .25), .61)
  }),
  triple: art('快速三击', '三焰同心', 'Triple-click', 'Three Flames', 1230, 168, (c, t) => sparks(c, t, 3)),
  five: art('快速五击', '五火燎原', 'Five clicks', 'Five Wildfires', 1590, 222, (c, t) => sparks(c, t, 5)),
  hover: art('移动鼠标', '飞花流金', 'Move', 'Gilded Petals', 1430, 140, (c, t) => trail(c, t, false)),
  stroke: art('拖动画线', '执羽为笔', 'Drag', 'Plume and Ink', 1150, 140, (c, t) => trail(c, t, true)),
  dwell: art('停驻', '火蝶栖枝', 'Rest', 'A Butterfly Alights', 1650, 92, (c, t) => {
    flower(c, -7, 58, 74 * ease(t * 2), -.4)
    butterfly(c, 102 * (1 - ease(t * 2)), -127 + 104 * ease(t * 2), 1.7, .57, t * 31)
  }),
  flick: art('甩动', '朱翎掠空', 'Flick', 'Feather Cut', 680, 178, slash),
  wheel: art('上下滚动', '花羽随风', 'Wheel', 'A Turn of Wind', 910, 167, drift),
  arrival: art('移入编辑区', '赤羽迎风', 'Pointer enters', 'Greeting Plumes', 1080, 139, (c, t) => {
    c.rotate(t * .47 - .2)
    for (let i = -3; i <= 3; i++) feather(c, 0, 32, -1.22 + i * .47 * ease(3 * t), 173 - Math.abs(i) * 16, i % 2 === 0)
    blood(c, 0, 14, 43)
  }),
  departure: art('移出编辑区', '余烬辞枝', 'Pointer leaves', 'Drifting Embers', 1030, 137, (c, t) => {
    burst(c, t, 36, 166)
    petals(c, t, 23)
  }),
  enter: art('进入文档', '朝阳照离火', 'Open document', 'Dawn over Lihuo', 1780, 229, (c, t) => city(c, t)),
  leave: art('离开文档', '落红入水', 'Leave document', 'Flowers on Water', 1160, 212, farewell),
  selection: art('全选', '朱雀结界', 'Select all', 'Sanctuary', 1470, 224, (c, t) => {
    for (let i = 0; i < 12; i++) {
      const a = i * tau / 12 + t
      const d = 118 * ease(4 * t)
      feather(c, d * Math.cos(a), d * Math.sin(a), a + 1.2, 116, i % 2 === 0)
    }
    torch(c, 0, 0, 1.5, t)
  }),
  writing: art('输入', '笔端星火', 'Typing', 'Ink Sparks', 510, 24, (c, t) => {
    flare(c, 0, -71 * t, 74 * Math.sin(t * Math.PI))
    burst(c, t, 13, 165)
  }),
  task: art('完成任务', '金蕊缀枝', 'Task', 'Golden Stamen', 920, 76, (c, t) => {
    feather(c, -62, 43, -.33, 191 * ease(t * 3), true)
    flower(c, -50, 43, 86 * ease(t * 4), t)
  }),
  save: art('保存', '灵字朱印', 'Save', 'Ling’s Seal', 1130, 78, seal),
  heading: art('新增标题', '落笔生花', 'New heading', 'Flowers in Ink', 990, 114, (c, t) => {
    for (let i = -3; i <= 3; i++) flower(c, 52 * i, 21 * Math.sin(i), 44 * ease(2.8 * t - i * .2), t + i)
  }),
  milestone: art('写作里程碑', '千灯愿', 'Milestone', 'Wishing Lights', 1630, 177, (c, t) => {
    for (let i = 0; i < 15; i++) lantern(c, noise(i + 8) * 351 - 176, 185 - 357 * ((t + noise(i)) % 1), .6 + noise(i), .16 * Math.cos(i + t))
    burst(c, t, 39, 182)
  }),
  prayer: art('题图一', '凤冠祈春', 'Cover I', 'Spring Blessing', 1910, 211, (c, t) => {
    const open = ease(t * 3)
    for (const sign of [-1, 1]) {
      c.save()
      c.scale(sign * open, open)
      for (let i = 0; i < 6; i++) {
        feather(c, i * 5, 36, -.87 + i * .265, 144 + 15 * Math.sin(i), true)
        const x = 69 + i * 19
        const y = (53 + i * 15) * open
        c.fillStyle = gold
        c.fillRect(x, 1, 1, y)
        blood(c, x, y, 8)
      }
      c.restore()
    }
    arc(c, open * 49, 0, tau, gold, 6)
    flower(c, 0, 0, 52 * open, t)
    burst(c, t, 33, 172)
  }),
  grove: art('题图二', '一林花信', 'Cover II', 'The Flower Letter', 2080, 186, garland),
  wings: art('题图三', '真血化翼', 'Cover III', 'Wings of Flame', 2170, 229, (c, t) => {
    vermilion(c, t)
    swirl(c, t * 7, 154 * ease(3 * t), 18, 1)
    burst(c, t, 82, 216)
  }),
  lanterns: art('题图四', '满城灯火', 'Cover IV', 'City of Lanterns', 2540, 234, (c, t) => city(c, t, true)),
  promise: art('题图五', '双蝶逢月', 'Cover V', 'Under One Moon', 2350, 202, reunion)
}
export const covers = ['prayer', 'grove', 'wings', 'lanterns', 'promise'] as const
export type Art = keyof typeof arts

export function draw(c: Pen, key: Art, p: Point, radius: number, t: number, angle = -.32) {
  c.save()
  c.translate(p.x, p.y)
  c.scale(radius / 200, radius / 200)
  c.lineCap = c.lineJoin = 'round'
  if (key !== 'charge') c.globalAlpha *= clamp((1 - t) * 4.7)
  arts[key].paint(c, Math.max(0, t), angle)
  c.restore()
}
