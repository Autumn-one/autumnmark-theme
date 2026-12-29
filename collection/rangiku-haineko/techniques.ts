import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['roofs', 'shikai', 'veranda', 'storm', 'persimmon', 'silk', 'ember', 'narcissus', 'kitten'] as const
export const effects = {
  clockwise: [2680, '猫轮舞', '顺时针画圈', 'Cat Round Dance', 'Circle clockwise'],
  counterclockwise: [2430, '聚灰还刃', '逆时针画圈', 'Reforge the blade', 'Circle counterclockwise'],
  click: [710, '灰刃一闪', '单击', 'Ash cut', 'Click'],
  context: [1530, '灰猫展帷', '右键', 'Ash screen', 'Right-click'],
  charge: [2250, '唤刀 · 低吟', '按住左键', 'A low growl', 'Hold'],
  release: [1630, '挥柄 · 裂空', '蓄力松开', 'Cleaving arc', 'Release'],
  middle: [1930, '破道之三十一 · 赤火炮', '中键', 'Hadō 31 · Red Flame Cannon', 'Middle-click'],
  move: [1340, '披巾曳灰', '鼠标移动', 'Silk and cinders', 'Move'],
  arrival: [1490, '十番队出阵', '进入文档', 'Squad Ten arrives', 'Enter document'],
  departure: [1320, '散刃归风', '离开文档', 'Steel into wind', 'Leave document'],
  double: [950, '双刃交错', '双击', 'Crosscut', 'Double-click'],
  combo: [1180, '三爪掠影', '快速三击', 'Claw marks', 'Triple-click'],
  cascade: [1740, '灰雨连斩', '快速五击', 'Rain of cuts', 'Five clicks'],
  flick: [680, '瞬步飞灰', '快速移动', 'Shunpo streak', 'Flick'],
  stroke: [900, '曳刀成锋', '在空白处拖动', 'Drawn edge', 'Drag on blank space'],
  wheel: [950, '灰流翻卷', '滚动滚轮', 'Ash current', 'Scroll'],
  dwell: [1580, '队花初绽', '悬停一秒', 'Narcissus', 'Hover for a second'],
  selection: [990, '银链缀句', '选中文字', 'Silver links', 'Select text'],
  all: [1770, '灰猫包围网', '全选', 'Ash enclosure', 'Select all'],
  input: [530, '碎银落笔', '输入文字', 'Silver dust', 'Type'],
  task: [1060, '队务完毕', '勾选任务', 'Duty complete', 'Check a task'],
  save: [1300, '十番队印', '保存修改', 'Squad seal', 'Save'],
  milestone: [2030, '与君共饮', '每写千字', 'A toast', 'Every 1,000 characters'],
  focus: [1850, '静庭月色', '进入专注模式', 'Courtyard moon', 'Enter focus mode'],
  roofs: [1880, '晴昼十番', '', 'Sunlit Eaves', ''],
  shikai: [1890, '低吟吧，灰猫', '', 'Growl, Haineko', ''],
  veranda: [1680, '廊下一盏', '', 'One More Cup', ''],
  storm: [2170, '猫轮舞', '', 'Cat Round Dance', ''],
  persimmon: [2140, '柿影留月', '', 'A Silver Moon', ''],
  silk: [1930, '绯带临风', '', 'Silk in the Wind', ''],
  ember: [2030, '赤火映瞳', '', 'Scarlet Reflection', ''],
  narcissus: [2050, '水仙花信', '', 'Division Flowers', ''],
  kitten: [1880, '檐下狸奴', '', 'The Little Visitor', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  rows?: Rect[]
}
