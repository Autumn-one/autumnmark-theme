import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['sky', 'blade', 'captain', 'palace', 'throne', 'orb', 'blue'] as const

export const effects = {
  clockwise: [3000, '镜花水月 · 完全催眠', '顺时针画圈', 'Perfect hypnosis', 'Circle clockwise'],
  counterclockwise: [2880, '破道之九十 · 黑棺', '逆时针画圈', 'Black Coffin', 'Circle counterclockwise'],
  click: [760, '碎裂吧', '单击', 'Shatter', 'Click'],
  context: [1540, '镜里倒月', '右键', 'Inverted moon', 'Right-click'],
  charge: [2260, '崩玉共鸣', '按住左键', 'Resonance', 'Hold'],
  release: [1920, '超越界限', '蓄力松开', 'Transcendence', 'Release'],
  middle: [2020, '缚道之八十一 · 断空', '中键', 'Splitting Void', 'Middle-click'],
  move: [1300, '灵子留痕', '移动鼠标', 'Reishi wake', 'Move'],
  arrival: [1720, '镜门初开', '进入文档', 'Beyond the mirror', 'Enter document'],
  departure: [1250, '水月消融', '离开文档', 'Vanishing image', 'Leave document'],
  double: [940, '双重错觉', '双击', 'Double image', 'Double-click'],
  combo: [1290, '三重断界', '快速三击', 'Three cuts', 'Triple-click'],
  cascade: [1780, '五感易位', '快速五击', 'Five senses', 'Five clicks'],
  flick: [670, '瞬步', '快速划过', 'Flash step', 'Flick'],
  stroke: [1110, '一线断空', '拖过空白处', 'Part the sky', 'Drag on blank space'],
  wheel: [920, '虚沙回旋', '滚动滚轮', 'Desert spiral', 'Scroll'],
  dwell: [1480, '花映镜心', '停留一秒', 'Mirror bloom', 'Hover a second'],
  selection: [1030, '水面折光', '选中文字', 'Refraction', 'Select text'],
  all: [1800, '万象入镜', '全选', 'Infinite mirrors', 'Select all'],
  input: [590, '点墨成波', '输入文字', 'Ink ripple', 'Type'],
  task: [1150, '镜片归位', '勾选任务', 'Restored shard', 'Check a task'],
  save: [1380, '五番印记', '保存修改', 'Fifth seal', 'Save'],
  milestone: [2080, '破茧新生', '每写千字', 'Metamorphosis', 'Every 1,000 characters'],
  focus: [1740, '无间', '进入专注模式', 'Muken', 'Focus mode'],
  sky: [1850, '苍穹裂隙', '', 'Rift in the sky', ''],
  blade: [2070, '镜花水月', '', 'Mirror flower', ''],
  captain: [1550, '五番队长', '', 'The fifth captain', ''],
  palace: [2020, '虚夜宫', '', 'Las Noches', ''],
  throne: [1900, '空悬王座', '', 'Vacant throne', ''],
  orb: [2090, '崩玉觉醒', '', 'Awakening', ''],
  blue: [2240, '天之上', '', 'Above heaven', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  power?: number
  rows?: Rect[]
}
