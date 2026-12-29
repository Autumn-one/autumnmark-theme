import type { Pen } from './api'
import { dragon, impact, immortalQi, skyDragon } from '../../src/themeInteraction/ten-crowns/dragon'
import { sweep } from '../../src/themeInteraction/ten-crowns/tree'
import { arc, clamp, glow, gold, ice, jade, out, polar, sparks, star, turn } from '../../src/themeInteraction/ten-crowns/light'
import { charge, currents, eclipse, seal, strike, talons } from './combat'
import { forest, sapling } from './forest'
import { blade, blue, bronze, coronation, crown, mist, rays, tide, world } from './signs'

type Painter = (c: Pen, t: number, angle: number) => void
function art(zh: string, en: string, gesture: string, action: string, ms: number, radius: number, paint: Painter) {
  return { zh, en, gesture, action, ms, radius, paint }
}

function gate(c: Pen, t: number, close: boolean) {
  const f = close ? 1 - out(t) : out(t * 2.7)
  mist(c, 220 * f + 15, blue, .79)
  coronation(c, 155 * f + 5, f * .75, f * 10)
  glow(c, 0, 0, 213, gold, .79, 11)
  for (let i = 0; i < 10; i++) {
    const { x, y } = polar(i * turn / 10 + f * .75, f * 142)
    glow(c, x, y, 11, ice, .84, 141 * f * (1 - t))
  }
  if (close) {
    world(c, 0, 0, 50 * (1 - t), -t * turn)
    sparks(c, 174, 1 - t, jade, 72, true)
  } else {
    crown(c, 85 * f, true)
    rays(c, t, 226, blue)
    star(c, 0, 0, 24, ice)
  }
}

function clash(c: Pen, t: number, paired = false) {
  mist(c, 185, '#723911', .78)
  for (let i = 0; i < (paired ? 2 : 1); i++) {
    const color = i ? ice : gold
    dragon(c, u => polar(i * Math.PI + t * turn - 3.03 * (1 - u),
      (137 - u * 74) * (1 - .62 * t)), 18, color, t * 12)
  }
  impact(c, 184, t)
  rays(c, t, 185, bronze, 23)
}

function fly(c: Pen, t: number, angle: number) {
  c.rotate(angle)
  const x = (out(t * 1.3) - .55) * 280
  dragon(c, u => ({ x: x - 290 * (1 - u), y: 49 * Math.sin(u * 7 + t * 10) }), 15, ice, t * 15)
  glow(c, 0, 0, 185, ice, 1, 11)
  sparks(c, 177, t, gold, 24)
}

function pillar(c: Pen, t: number, count: number) {
  const rise = out(t * 3.2)
  mist(c, 217, blue)
  for (let i = 0; i < count; i++) {
    c.save()
    c.rotate(i * turn / count + rise * 1.46)
    c.translate(0, -112 * rise)
    glow(c, 0, 0, 22, i % 2 ? ice : gold, .9, 124)
    crown(c, count === 10 ? 34 : 56, i % 2 === 0)
    c.restore()
  }
  world(c, 0, 0, 35, t * turn)
  if (t > .32) impact(c, 186, (t - .32) / .68)
}

export const arts = {
  clockwise: art('双龙逐日', 'Twin Dragons', '顺时针画圈', 'Clockwise', 2840, 288, eclipse),
  counterclockwise: art('世界树开界', 'World Tree', '逆时针画圈', 'Counterclockwise', 3150, 300, forest),
  middle: art('三道仙气', 'Three Immortal Currents', '中键点击', 'Middle click', 2320, 224, currents),
  click: art('龙拳', 'Dragon Fist', '单击', 'Click', 730, 84, (c, t) => clash(c, t)),
  context: art('真龙爪', 'True Dragon Claw', '右键', 'Right-click', 1350, 156, talons),
  charge: art('十冠蓄势', 'Gather Ten Crowns', '按住左键', 'Hold left button', 1260, 165, charge),
  release: art('真龙贯空', 'Pierce the Sky', '蓄力松开', 'Release', 1630, 242, strike),
  double: art('双龙交锋', 'Clashing Dragons', '双击', 'Double-click', 1270, 139, (c, t) => clash(c, t, true)),
  combo: art('三气合一', 'Confluence', '三连击', 'Triple-click', 1530, 176, (c, t) => pillar(c, t, 3)),
  five: art('十世无双', 'Tenfold Glory', '五连击', 'Five clicks', 1870, 225, (c, t) => pillar(c, t, 10)),
  hover: art('游鳞逐光', 'Wake of Scales', '移动鼠标', 'Move', 1120, 113, (c, t) => {
    for (let i = 0; i < 22; i++) {
      const a = i / 21
      blade(c, 340 * a - 170, 42 * Math.sin(a * 8 + t * 8), t * 4 + a, 4 + a * 14, i % 4 === 0)
    }
    star(c, 170, 42 * Math.sin(8 + t * 8), 20, gold)
  }),
  stroke: art('引龙手', 'Guide the Dragon', '拖动', 'Drag', 1390, 152, (c, t) => {
    dragon(c, u => ({ x: (u - .5) * 313, y: Math.sin(6.5 * u + 6 * t) * 61 }), 17, gold, t * 10)
  }),
  flick: art('神龙摆尾', 'Lashing Tail', '快速甩动', 'Flick', 880, 152, fly),
  dwell: art('一叶藏天', 'A Sky in a Leaf', '悬停', 'Dwell', 1840, 84, sapling),
  up: art('海上升界', 'Rising Worlds', '向上滚动', 'Scroll up', 1040, 145, (c, t) => tide(c, t, true)),
  down: art('青叶逐浪', 'Leaves on the Tide', '向下滚动', 'Scroll down', 940, 150, (c, t) => tide(c, t, false)),
  arrival: art('银冠迎风', 'Silver Crest', '移入编辑区', 'Pointer enters', 1130, 99, (c, t) => {
    mist(c, 143, blue, .65)
    crown(c, 105 * out(t * 4), false)
    arc(c, 126 * out(t * 3), bronze, 2, -t * turn, turn * out(t * 2))
    rays(c, t, 184, blue, 30)
  }),
  departure: art('青叶归枝', 'Returning Leaves', '移出编辑区', 'Pointer leaves', 1060, 136, (c, t) => {
    for (let i = 0; i < 23; i++) {
      const a = i * 2.4 - t * 5
      const p = polar(a, (118 + 62 * Math.sin(i)) * (1 - t))
      blade(c, p.x, p.y, a, 22 * (1 - t), i % 3 === 0)
    }
    world(c, 0, 0, 29 * Math.sin(t * Math.PI), t * 7)
  }),
  enter: art('仙古开门', 'Ancient Gates', '进入文档', 'Document opens', 1820, 197, (c, t) => gate(c, t, false)),
  leave: art('十冠归一', 'Return to the Seed', '离开文档', 'Document changes', 1230, 214, (c, t) => gate(c, t, true)),
  selection: art('真龙困天', 'Dragon Enclosure', '全选', 'Select all', 1790, 215, (c, t) => {
    mist(c, 214, blue)
    for (let i = 1; i <= 8; i++) {
      c.rotate(turn / 8)
      arc(c, 164 * out(t * 4), gold, 3, -1.25, 2.5, .6)
    }
    world(c, 0, 0, 43, t * 9)
    sparks(c, 208, t, ice, 60)
  }),
  writing: art('叶尖凝露', 'Dewdrop', '输入', 'Typing', 580, 21, (c, t) => {
    blade(c, 0, -78 * t, -.95, 102 * (1 - t))
    world(c, -57, -83 * t, 39 * (1 - t), t * 5)
  }),
  task: art('冠印点金', 'Gilded Crest', '勾选任务', 'Complete task', 1150, 78, (c, t) => {
    crown(c, 122 * out(t * 4))
    sparks(c, 183, t, gold, 34, true)
  }),
  save: art('天子落印', 'Seal of Tianzi', '保存', 'Save', 1360, 80, (c, t) => seal(c, t, '天')),
  milestone: art('十冠登顶', 'Tenth Ascent', '写作里程碑', 'Milestone', 1950, 173, (c, t) => {
    coronation(c, 143 * out(t * 3), t, 28 * t)
    seal(c, t, '冠')
  }),
  zenith: art('仙古擂台', 'Ancient Arena', '题图一', 'Cover I', 2120, 181, (c, t) => {
    mist(c, 203, blue)
    c.save()
    c.scale(1, .45)
    coronation(c, 173 * out(t * 3), t * 2, 30 * t)
    c.restore()
    c.translate(0, -93 * out(t * 2))
    crown(c, 70)
    sparks(c, 150, t, gold, 48)
  }),
  dragon: art('龙动九天', 'Dragon Ascendant', '题图二', 'Cover II', 2250, 183, (c, t) => skyDragon(c, 135, t, -.64)),
  seed: art('宝树横扫', 'Sweep of the Bough', '题图三', 'Cover III', 2090, 165, (c, t) => {
    mist(c, 220, '#096a63', .84)
    sweep(c, 145, t)
    for (let i = -2; i <= 2; i++) world(c, i * 60, i * -36, 18 * out(t * 3), i + t * 7)
  }),
  horizon: art('三气化龙', 'Three Dragon Spirits', '题图四', 'Cover IV', 2430, 186, (c, t) => {
    mist(c, 218, '#2d3062')
    immortalQi(c, 146, t)
  }),
  fist: art('拳破仙台', 'Shatter the Arena', '题图五', 'Cover V', 2070, 190, (c, t) => {
    mist(c, 198, '#773314')
    coronation(c, 145 * (1 - out(t * 1.75)) + 14, t * 4, 10)
    if (t > .21) clash(c, (t - .21) / .79, true)
    if (t > .33) rays(c, (t - .33) / .67, 235, bronze)
  })
}
export const covers = ['zenith', 'dragon', 'seed', 'horizon', 'fist'] as const
export type Art = keyof typeof arts

export function draw(c: Pen, key: Art, point: { x: number; y: number }, radius: number, t: number, angle = 1) {
  c.save()
  c.translate(point.x, point.y)
  c.scale(radius / 200, radius / 200)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  if (key !== 'charge') c.globalAlpha *= clamp((1 - t) * 4.4)
  arts[key].paint(c, t, angle)
  c.restore()
}
