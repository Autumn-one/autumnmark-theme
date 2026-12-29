import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['journey', 'arrow', 'scarf', 'azusa', 'shikon', 'tomorrow'] as const
export const effects = {
  clockwise: [2900, '四魂归一', '顺时针画圈', 'Purify the Jewel', 'Circle clockwise'],
  counterclockwise: [3000, '食骨之井', '逆时针画圈', 'Bone-Eater’s Well', 'Circle counterclockwise'],
  click: [820, '破魔一闪', '单击', 'Sacred bolt', 'Click'],
  context: [1600, '坐下！', '右键', 'Sit, boy!', 'Right-click'],
  middle: [1970, '灵玉飞散', '中键', 'Shatter the Jewel', 'Middle-click'],
  charge: [2450, '梓弓满弦', '按住左键', 'Draw the bow', 'Hold'],
  release: [1920, '破瘴贯空', '蓄力后松开', 'Pierce the miasma', 'Release'],
  move: [1140, '碎片感应', '移动鼠标', 'Sense the shards', 'Move'],
  arrival: [1640, '穿井入战国', '进入文档', 'Into the past', 'Enter document'],
  departure: [1480, '日暮神社', '离开文档', 'Return to the shrine', 'Leave document'],
  double: [1100, '双羽交锋', '双击', 'Crossed arrows', 'Double-click'],
  combo: [1370, '三矢齐发', '快速三击', 'Three arrows', 'Triple-click'],
  cascade: [1870, '净灵箭雨', '快速五击', 'Purifying rain', 'Five clicks'],
  flick: [720, '白羽掠风', '快速划过', 'White fletching', 'Flick'],
  stroke: [1130, '牵弦', '空白处拖动', 'Bowstring', 'Drag on blank space'],
  wheel: [910, '井波', '滚动滚轮', 'Ripples', 'Scroll'],
  dwell: [1550, '瓶中微光', '悬停一秒', 'Shard vial', 'Hover a second'],
  selection: [1010, '念珠缀句', '选中文字', 'Beaded thread', 'Select text'],
  all: [1880, '灵力结界', '全选', 'Spirit barrier', 'Select all'],
  input: [590, '落樱', '输入文字', 'Sakura', 'Type'],
  task: [1060, '愿签', '勾选任务', 'Wish card', 'Check a task'],
  save: [1360, '御守', '保存修改', 'Protective charm', 'Save'],
  milestone: [2250, '千瓣迎风', '每写千字', 'Blossom gale', 'Every 1,000 characters'],
  focus: [1870, '静心瞄准', '进入专注模式', 'Take aim', 'Focus mode'],
  journey: [1950, '风过御神木', '', 'The Sacred Tree', ''],
  arrow: [1700, '破魔之矢', '', 'Sacred Arrow', ''],
  scarf: [1770, '日暮归途', '', 'The Way Home', ''],
  azusa: [2250, '梓弓映心', '', 'Bow of Mount Azusa', ''],
  shikon: [2120, '四魂之愿', '', 'The One Wish', ''],
  tomorrow: [2300, '井畔明日', '', 'Beyond the Well', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  rows?: Rect[]
}
