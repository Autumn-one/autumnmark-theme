import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['snow', 'academy', 'road', 'tome', 'dream', 'junyu', 'summit', 'legacy'] as const
export const chargeMs = 1400

export const effects = {
  clockwise: [3040, '天凝 · 昆仑七剑', '顺时针画圈', 'Seven swords of Kunlun', 'Circle clockwise'],
  counterclockwise: [3190, '仙人书 · 入梦', '逆时针画圈', 'The Immortal Book', 'Circle counterclockwise'],
  click: [790, '君语出鞘', '单击', 'Draw Junyu', 'Click'],
  context: [1740, '开卷问心', '右键', 'Unroll the scroll', 'Right-click'],
  middle: [2080, '七剑落雪', '中键', 'Rain of swords', 'Middle-click'],
  charge: [2360, '七星聚寒', '按住左键', 'Gather frost', 'Hold'],
  release: [2120, '一剑断峰', '蓄力后松开', 'Cleave the peak', 'Release'],
  move: [1480, '踏雪留痕', '移动鼠标', 'Frost trail', 'Move'],
  arrival: [1710, '白衣出山', '进入文档', 'Leave the mountains', 'Enter document'],
  departure: [1410, '掩卷归云', '离开文档', 'Close the book', 'Leave document'],
  double: [1050, '寒光交错', '双击', 'Crossed blades', 'Double-click'],
  combo: [1340, '三式问剑', '快速三击', 'Three trials', 'Triple-click'],
  cascade: [1840, '一化万剑', '快速五击', 'Countless edges', 'Five clicks'],
  flick: [710, '白虹过隙', '快速划过', 'White rainbow', 'Flick'],
  stroke: [1060, '冰封长河', '拖过空白处', 'Frozen river', 'Drag blank space'],
  wheel: [940, '风翻书页', '滚动滚轮', 'Wind in the pages', 'Scroll'],
  dwell: [1620, '六出凝花', '悬停一秒', 'Snow blossom', 'Hover a second'],
  selection: [1060, '金线批注', '选中文字', 'Gilt margin', 'Select text'],
  all: [1840, '藏卷万千', '全选', 'The library', 'Select all'],
  input: [590, '点墨成霜', '输入文字', 'Frozen ink', 'Type'],
  task: [1180, '君子一诺', '勾选任务', 'A promise kept', 'Check a task'],
  save: [1450, '白衣留印', '保存修改', 'Baiyi’s seal', 'Save changes'],
  milestone: [2030, '学宫千卷', '每写千字', 'A thousand books', '1,000 characters'],
  focus: [1880, '雪止心明', '进入专注模式', 'A quiet mind', 'Focus mode'],
  snow: [1870, '白衣问雪', '', 'First Snow', ''],
  academy: [1920, '学宫春晓', '', 'The Academy', ''],
  road: [1660, '快马江湖', '', 'On the Road', ''],
  tome: [2110, '仙人残卷', '', 'Lost Pages', ''],
  dream: [1840, '一念入梦', '', 'Red Dream', ''],
  junyu: [1980, '君语凝霜', '', 'Frost on Junyu', ''],
  summit: [2240, '一剑开山', '', 'Split Summit', ''],
  legacy: [2360, '昆仑授剑', '', 'Seven Swords', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  power?: number
  rows?: Rect[]
}
