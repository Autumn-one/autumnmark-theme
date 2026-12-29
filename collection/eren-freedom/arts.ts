import type { Point } from '../../src/themeInteraction/canvas'
import { clamp, ease, noise, tau, type Pen } from './api'
import { blade, cable, crest, gear, key, salute, wings } from './gear'
import { brass, feather, flare, glow, gull, gust, light, path, ramp, ripple, sparks, teal } from './paint'
import { memory, paths, rewind } from './paths'
import { gate, rumbling } from './rumbling'
import { farewell, hill, leaf, sea } from './shore'
import { bolt, charge, harden, lightning, spire, strike } from './thunder'

function art(gesture: string, zh: string, action: string, en: string, ms: number, radius: number,
  paint: (c: Pen, t: number, angle: number) => void) {
  return { gesture, zh, action, en, ms, radius, paint }
}

function trail(c: Pen, t: number, drag: boolean) {
  const curve = new Path2D()
  for (let i = 0; i <= 24; i++) {
    const x = i * 15 - 180
    const y = 56 * Math.sin(i * .27 - t * 5)
    curve.lineTo(x, y)
    if (i % 4 === 0) {
      if (drag) spire(c, x, y, 49, 12, .7)
      else feather(c, x, y, Math.cos(i * .27 - t * 5), 47, i % 8 === 0)
    }
  }
  path(c, curve, drag ? '#426192' : teal, 5)
  path(c, curve, light, 2)
}

function wingspan(c: Pen, t: number, count: number) {
  const f = ease(t * 3)
  for (let i = 0; i < count; i++) {
    const a = i * tau / count + 3 * t
    const x = f * 119 * Math.cos(a)
    const y = f * 119 * Math.sin(a)
    feather(c, x, y, a + 1.21, 133, i % 2 === 0)
  }
}

export const arts = {
  clockwise: art('顺时针画圈', '地鸣 · 高墙崩解', 'Clockwise', 'The Rumbling', 2880, 295, rumbling),
  counterclockwise: art('逆时针画圈', '记忆回流 · 道路之树', 'Counterclockwise', 'Paths of Memory', 3100, 295, paths),
  click: art('单击', '巨人化雷光', 'Click', 'Transformation Spark', 730, 89, (c, t) => lightning(c, t)),
  context: art('右键', '战锤 · 硬质化地刺', 'Right click', 'War Hammer Spikes', 1440, 182, harden),
  middle: art('中键点击', '立体机动 · 双钩回旋', 'Middle click', 'Twin Grapples', 1670, 236, gear),
  charge: art('长按左键', '掌心蓄雷', 'Hold', 'Gathering Storm', 1120, 134, charge),
  release: art('蓄力松开', '进击 · 落雷冲击', 'Release', 'Thunderous Impact', 1610, 268, strike),
  double: art('双击', '交叉斩', 'Double click', 'Crosscut', 890, 152, (c, t) => {
    blade(c, t, -.76)
    blade(c, clamp(t * 1.24 - .19), .76)
    sparks(c, t, 22, 124)
  }),
  triple: art('三连击', '三重城壁', 'Triple click', 'Three Walls', 1210, 171, (c, t) => {
    for (let i = 0; i < 3; i++) {
      const r = (183 - 48 * i) * ease(t * 4 - i * .34)
      ripple(c, 0, 0, r, r * .67, teal, 21)
      ripple(c, 0, -7, r, r * .67, '#e4c190', 6)
      for (let j = 0; j < 8; j++) {
        const a = j * tau / 8
        flare(c, r * Math.cos(a), r * .67 * Math.sin(a) - 7, 13)
      }
    }
    crest(c, .42)
  }),
  five: art('五连击', '战锤 · 晶枪阵', 'Five clicks', 'Crystal Barrage', 1700, 202, (c, t) => {
    for (let i = 0; i < 5; i++) {
      spire(c, 0, 0, 181 * ease(t * 5 - .31 * i), 27, i * tau / 5 + t * 2.2)
    }
    lightning(c, t, 5)
  }),
  hover: art('鼠标移动', '追风之羽', 'Move', 'Feather Wake', 1320, 90, (c, t) => trail(c, t, false)),
  stroke: art('左键拖动', '结晶轨迹', 'Drag', 'Crystal Trail', 1260, 93, (c, t) => trail(c, t, true)),
  dwell: art('停驻', '地下室的钥匙', 'Dwell', 'The Cellar Key', 1500, 102, key),
  flick: art('快速划过', '超硬质钢刃', 'Flick', 'Ultrahard Steel', 640, 154, blade),
  wheel: art('滚轮', '城上疾风', 'Wheel', 'Wind over the Wall', 910, 115, (c, t, a) => {
    c.rotate(a + .86)
    gust(c, t, 7, 78)
  }),
  arrival: art('移入编辑区', '钢索破风', 'Pointer enters', 'Grappling Line', 1110, 132, (c, t) => {
    cable(c, 0, 0, t, 1)
    cable(c, 0, 0, t, -1)
    flare(c, 0, 0, 48)
  }),
  departure: art('移出编辑区', '瓦斯逸散', 'Pointer leaves', 'Gas Vent', 1030, 116, (c, t) => {
    for (let i = 0; i < 22; i++) {
      const d = 180 * ease(t) * noise(i)
      glow(c, Math.cos(i) * d, Math.sin(i) * d - 58 * t, 58 * Math.sin(t * Math.PI), '#8badbd', '#fffef0')
    }
    sparks(c, t, 14, 190, true)
  }),
  enter: art('进入文档', '开启城门', 'Enter document', 'Open the Gate', 1850, 224, gate),
  leave: art('离开文档', '白羽落海', 'Leave document', 'Feather on the Tide', 1160, 196, farewell),
  select: art('选择文字', '坐标连线', 'Select text', 'Coordinate Thread', 960, 126, (c, t) => {
    for (let i = 0; i < 3; i++) {
      const y = 60 * (i - 1)
      const u = (310 - i * 56) * ease(3 * t - i * .37)
      c.fillStyle = ramp(c, -160, y, 150, y, teal, '#6fced5', brass)
      c.fillRect(-160, y, u, 5)
      flare(c, u - 160, y, 23)
    }
  }),
  selection: art('全选', '始祖 · 坐标共鸣', 'Select all', 'The Coordinate', 1770, 241, (c, t) => {
    glow(c, 0, 0, 202, '#157d9d')
    for (let i = 0; i < 9; i++) {
      const a = i * tau / 9 + 1.24 * t
      const r = 143 * ease(4 * t)
      const x = r * Math.cos(a)
      const y = r * Math.sin(a)
      bolt(c, 0, 0, x, y, i, 2, true)
      memory(c, x, y, 44, a + .4, i % 2 === 1)
    }
    flare(c, 0, 0, 65)
  }),
  writing: art('输入', '笔尖电弧', 'Typing', 'Static Arc', 450, 22, (c, t) => {
    bolt(c, 0, 0, 89, 35 - 175 * t, 2, 9)
    flare(c, 89, 35 - 175 * t, 58)
  }),
  task: art('完成任务', '调查归队', 'Complete task', 'Return to Base', 1030, 73, (c, t) => {
    const mark = new Path2D('M-106 3L-28 71L124 -90')
    path(c, mark, teal, 32)
    path(c, mark, light, 16)
    feather(c, 69, -66, -.86, 216 * ease(t * 4), true)
    sparks(c, t, 24, 181)
  }),
  save: art('保存', '兵团徽记', 'Save', 'Scout Insignia', 1200, 85, salute),
  heading: art('新增标题', '海风掠影', 'New heading', 'Seaward', 1140, 122, (c, t) => {
    for (let i = -1; i <= 1; i++) gull(c, i * 113, 58 * Math.abs(i) - 103 * t, 136, i + 12 * t)
    gust(c, t, 6, 44)
  }),
  milestone: art('写作里程碑', '展翼远征', 'Milestone', 'Expedition', 2200, 203, wings),
  focus: art('专注模式', '静听潮汐', 'Focus mode', 'Tide Pools', 1380, 175, (c, t) => {
    for (let i = 0; i < 4; i++) {
      const r = 196 * ease(1.55 * t - i * .14)
      ripple(c, 0, 0, r, r * .67, i % 2 ? brass : teal, 2.4)
    }
    feather(c, 0, 0, -.31, 173, true)
  }),
  freedom: art('题图一', '群鸟过海', 'Cover I', 'Over the Sea', 2200, 206, sea),
  scout: art('题图二', '自由之翼', 'Cover II', 'Wings of Freedom', 2070, 210, (c, t) => {
    wingspan(c, t, 13)
    crest(c, .66 * ease(4 * t))
    for (let i = 0; i < 11; i++) {
      const a = i + t * 7
      leaf(c, 172 * Math.cos(a), 157 * Math.sin(a), a, 35, true)
    }
  }),
  breach: art('题图三', '破城雷暴', 'Cover III', 'Lightning Breach', 2080, 222, (c, t) => {
    gate(c, t)
    strike(c, clamp(t * 1.33 - .26))
  }),
  paths: art('题图四', '未来的记忆', 'Cover IV', 'Memories of the Future', 2370, 222, rewind),
  tree: art('题图五', '树下再见', 'Cover V', 'Under the Tree', 2490, 209, hill)
}

export const covers = ['freedom', 'scout', 'breach', 'paths', 'tree'] as const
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
