import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['gate', 'canopy', 'vigil', 'rampart', 'array', 'dusk'] as const

export const effects = {
  clockwise: [2820, '十八剑阵', '顺时针画圈', 'Eighteen blades', 'Circle clockwise'],
  counterclockwise: [2620, '逆雨收锋', '逆时针画圈', 'Recall the blades', 'Circle counterclockwise'],
  click: [840, '滴水出刃', '单击', 'A blade in a drop', 'Click'],
  context: [1520, '撑伞听雨', '右键', 'Under the canopy', 'Right-click'],
  charge: [2360, '拈丝蓄势', '按住左键', 'Tension the silk', 'Hold'],
  release: [1860, '破伞惊雷', '蓄力后松开', 'Split the canopy', 'Release'],
  middle: [2050, '魆风骤雨', '中键', 'Driving rain', 'Middle-click'],
  move: [1270, '银丝缀雨', '移动鼠标', 'Silver thread', 'Move'],
  arrival: [1660, '执伞入巷', '进入文档', 'Rain in the lane', 'Enter document'],
  departure: [1280, '归伞渡河', '离开文档', 'Across the river', 'Leave document'],
  double: [1040, '双刃剪水', '双击', 'Crossed edges', 'Double-click'],
  combo: [1210, '三叠暗锋', '快速三击', 'Three hidden blades', 'Triple-click'],
  cascade: [1910, '七杀六灭', '快速五击', 'Seven cuts, six echoes', 'Five clicks'],
  flick: [640, '瞬杀一线', '快速划过', 'Flash cut', 'Flick'],
  stroke: [1080, '分雨成幕', '拖过空白处', 'Split the rain', 'Drag on blank space'],
  wheel: [930, '转伞飞珠', '滚动滚轮', 'Spinning spray', 'Scroll'],
  dwell: [1540, '竹叶听漏', '停留一秒', 'Bamboo drip', 'Hover a second'],
  selection: [940, '牵丝锁字', '选中文字', 'Silk under words', 'Select text'],
  all: [1840, '蛛影罗网', '全选', 'Web of shadow', 'Select all'],
  input: [560, '檐下落珠', '输入文字', 'Drops from the eaves', 'Type'],
  task: [1120, '一剑落定', '勾选任务', 'A decisive stroke', 'Check a task'],
  save: [1490, '暗河封缄', '保存修改', 'River seal', 'Save'],
  milestone: [2140, '千灯彼岸', '每写千字', 'A thousand lamps', 'Every 1,000 characters'],
  focus: [1960, '无剑澄心', '进入专注模式', 'Still as water', 'Enter focus mode'],
  gate: [1860, '暮雨拦城', '', 'At the gate', ''],
  canopy: [1860, '一伞遮天', '', 'A paper sky', ''],
  vigil: [1610, '暗河照影', '', 'Watchful eyes', ''],
  rampart: [1940, '城头列刃', '', 'At the wall', ''],
  array: [2110, '伞骨藏锋', '', 'Hidden steel', ''],
  dusk: [2080, '落日归舟', '', 'Home by dusk', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  power?: number
  rows?: Rect[]
}
