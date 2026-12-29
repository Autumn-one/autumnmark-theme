import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['lake', 'wind', 'night', 'stone', 'gate', 'meridian'] as const

export const effects = {
  clockwise: [3120, '八卦开蓬莱', '顺时针画圈', 'Penglai Ascendant', 'Circle clockwise'],
  counterclockwise: [2950, '逆转鬼门阵', '逆时针画圈', 'The Ghost Gate', 'Circle counterclockwise'],
  click: [780, '仙人一指', '单击', 'Golden Touch', 'Click'],
  context: [1560, '八卦心门', '右键', 'Eight Trigrams', 'Right-click'],
  middle: [2100, '移山换石', '中键', 'Orbiting Stones', 'Middle-click'],
  charge: [2200, '掌中聚雷', '按住左键', 'Gather the Storm', 'Hold'],
  release: [1690, '引雷入海', '蓄力后松开', 'Call Down Thunder', 'Release'],
  move: [1260, '流风青叶', '移动鼠标', 'Leaves on the Wind', 'Move'],
  arrival: [2030, '仙山出海', '进入文档', 'Isle of Mists', 'Enter document'],
  departure: [1280, '化风而去', '离开文档', 'Into the Wind', 'Leave document'],
  enter: [890, '风过松梢', '移入编辑区', 'Pine Breeze', 'Enter editor'],
  leave: [960, '退潮', '移出编辑区', 'Ebb Tide', 'Leave editor'],
  double: [1090, '两仪相生', '双击', 'Yin and Yang', 'Double-click'],
  combo: [1370, '三叠浪', '快速三击', 'Triple Tide', 'Triple-click'],
  cascade: [1720, '五雷齐落', '快速五击', 'Five Thunders', 'Five clicks'],
  flick: [700, '拂袖飞石', '快速划过', 'A Sweep of Silk', 'Flick'],
  stroke: [940, '分海', '空白处拖动', 'Part the Sea', 'Drag in empty space'],
  wheel: [890, '潮生潮落', '滚动滚轮', 'Turning Tide', 'Scroll'],
  dwell: [1560, '一叶知秋', '悬停一秒', 'Last Leaf', 'Hover a second'],
  selection: [970, '隐脉流金', '选中文字', 'Golden Meridian', 'Select text'],
  all: [1910, '八方归一', '全选', 'Eight Paths Home', 'Select all'],
  input: [540, '点墨生烟', '输入文字', 'Ink on Water', 'Type'],
  task: [1090, '如愿', '勾选任务', 'Wish Fulfilled', 'Check a task'],
  save: [1340, '封山入梦', '保存修改', 'Mountain Seal', 'Save'],
  milestone: [2260, '群鹤渡海', '每写千字', 'Flight of Cranes', 'Every 1,000 characters'],
  focus: [1840, '神游玄境', '进入专注模式', 'Stillness', 'Enter focus mode'],
  lake: [1820, '临水见仙', '', 'By the Water', ''],
  wind: [1810, '白衣听风', '', 'In the Wind', ''],
  night: [2090, '长夜独念', '', 'Longing', ''],
  stone: [1790, '移石列阵', '', 'Rising Stones', ''],
  gate: [1990, '一念鬼仙', '', 'The Ghost Immortal', ''],
  meridian: [2000, '一指续脉', '', 'Healing Touch', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  rows?: Rect[]
}
