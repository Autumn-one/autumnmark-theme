import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['moon', 'ice', 'rain', 'mask', 'court', 'cangshan'] as const
export const fullChargeMs = 1400
export const effects = {
  clockwise: [2950, '月夕花晨', '顺时针画圈', 'Moonlit Bloom', 'Circle clockwise'],
  counterclockwise: [2750, '八月飞雪', '逆时针画圈', 'August Snow', 'Circle counterclockwise'],
  click: [800, '一剑挑花', '单击', 'Blossom Cut', 'Click'],
  context: [1640, '纸落云烟', '右键', 'Cloud and Ink', 'Right-click'],
  middle: [2170, '双剑齐鸣', '中键', 'Twin Swords', 'Middle-click'],
  charge: [1860, '霜凝剑心', '按住左键', 'Frost Gathers', 'Hold'],
  release: [1670, '一剑断雪山', '蓄力后松开', 'Cleave the Peak', 'Release'],
  summit: [2430, '剑开昆仑', '霜环蓄满后松开', 'Part the Kunlun Range', 'Release at full charge'],
  move: [1220, '飞花剑痕', '移动鼠标', 'Petal Trail', 'Move'],
  arrival: [1680, '雪月开城', '进入文档', 'City Gates', 'Enter document'],
  departure: [1250, '归剑入鞘', '离开文档', 'Sheathe the Blade', 'Leave document'],
  heading: [1160, '横剑拂雪', '点击二至六级标题', 'Sweep the Snow', 'Click a heading (H2–H6)'],
  quote: [1490, '一枝桃信', '点击引用', 'A Sprig of Peach', 'Click a quote'],
  double: [1070, '听雨两声', '双击', 'Twin Raindrops', 'Double-click'],
  combo: [1310, '三剑之约', '快速三击', 'Three Strokes', 'Triple-click'],
  cascade: [1790, '雪满长空', '快速五击', 'Snowfall', 'Five clicks'],
  flick: [690, '断霰', '快速划过', 'Cut the Sleet', 'Flick'],
  stroke: [950, '剑开一线', '在空白处拖动', 'Blade Trace', 'Drag in a margin'],
  wheel: [950, '露红烟绿', '滚动滚轮', 'Willows in Mist', 'Scroll'],
  dwell: [1430, '一瓣入湖', '悬停一秒', 'Petal on Water', 'Hover for 1 s'],
  selection: [940, '银霜缀句', '选中文字', 'Frost Line', 'Select text'],
  all: [1720, '山河入剑', '全选', 'Peaks Within', 'Select all'],
  input: [570, '落笔生花', '输入文字', 'Petal Stroke', 'Type'],
  task: [1040, '一诺千金', '勾选任务', 'A Promise Kept', 'Check a task'],
  save: [1360, '雪月印', '保存修改', 'Snow Moon Seal', 'Save'],
  milestone: [2340, '满城春灯', '每写千字', 'Spring Lanterns', 'Every 1,000 characters'],
  focus: [1800, '心如止水', '进入专注模式', 'Quiet Heart', 'Enter focus mode'],
  moon: [2060, '月夕花晨', '', 'Moonlit Bloom', ''],
  ice: [1940, '铁马冰河', '', 'Frozen River', ''],
  rain: [1910, '听雨传剑', '', 'Rain Listener', ''],
  mask: [1740, '登阁问剑', '', 'Broken Mask', ''],
  court: [2100, '青城桃信', '', 'Peach Blossom', ''],
  cangshan: [2200, '苍山止水', '', 'Still Waters', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  power?: number
  rows?: Rect[]
}
