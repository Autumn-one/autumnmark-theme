import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['pearl', 'void', 'oath', 'rebirth', 'ascend', 'companion'] as const
export const effects = {
  clockwise: [2860, '朱雀焚天', '顺时针画圈', 'Wings of the southern sky', 'Circle clockwise'],
  counterclockwise: [2700, '天逆吞寒', '逆时针画圈', 'Frozen vortex', 'Circle counterclockwise'],
  click: [780, '寂灭指', '单击', 'Finger of Extinction', 'Click'],
  context: [1510, '黄泉冰焰', '右键', 'Underworld ice flame', 'Right-click'],
  middle: [2070, '元神护双魂', '中键', 'Ward of two souls', 'Middle-click'],
  charge: [2200, '九窍聚灵', '按住左键', 'Light nine gates', 'Hold'],
  release: [1690, '一指碎空', '蓄力后松开', 'Rend the sky', 'Release'],
  move: [1120, '流火曳羽', '移动鼠标', 'Feather wake', 'Move'],
  arrival: [1510, '珠中天地开', '进入文档', 'Open the pearl', 'Enter document'],
  departure: [1360, '元神入珠', '离开文档', 'Spirit returns', 'Leave document'],
  double: [1120, '双焰交锋', '双击', 'Fire meets frost', 'Double-click'],
  combo: [1280, '三丹凝寒', '快速三击', 'Three cold cores', 'Triple-click'],
  cascade: [1750, '五行归珠', '快速五击', 'Five elements', 'Five clicks'],
  flick: [710, '朱羽破风', '快速划过', 'Piercing quill', 'Flick'],
  stroke: [1030, '横断黄泉', '空白处拖动', 'A river sundered', 'Drag on blank space'],
  wheel: [1020, '寒泉倒涌', '滚动滚轮', 'Rising spring', 'Scroll'],
  dwell: [1470, '一盏逍遥', '悬停一秒', 'Wine at rest', 'Hover a second'],
  selection: [1040, '金翎批注', '选中文字', 'Gilded notes', 'Select text'],
  all: [1880, '朱雀星图', '全选', 'Vermilion star chart', 'Select all'],
  input: [520, '星火落墨', '输入文字', 'Ember ink', 'Type'],
  task: [1060, '一诺千金', '勾选任务', 'A promise kept', 'Check a task'],
  save: [1340, '封珠留印', '保存修改', 'Seal the pearl', 'Save'],
  milestone: [2350, '千字封王', '每写千字', 'A prince at last', '1,000 characters'],
  focus: [1770, '静守寒丹', '进入专注模式', 'Still cold core', 'Focus mode'],
  pearl: [1850, '朱雀归来', '', 'Vermilion dawn', ''],
  void: [1650, '寂灭一指', '', 'Extinction', ''],
  oath: [2020, '断臂护魂', '', 'Two souls', ''],
  rebirth: [1950, '重塑肉身', '', 'Reborn', ''],
  ascend: [1900, '问鼎初醒', '', 'Awakening', ''],
  companion: [2110, '并肩远行', '', 'Side by side', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  power?: number
  rows?: Rect[]
}
