import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['guard', 'academy', 'resolve', 'river', 'curtain', 'wings'] as const

export const effects = {
  clockwise: [2880, '逝水 · 大河东去', '顺时针画圈', 'River to the sea', 'Circle clockwise'],
  counterclockwise: [2780, '天子垂首', '逆时针画圈', 'Sovereign domain', 'Circle counterclockwise'],
  click: [780, '良人点水', '单击', 'A touch of steel', 'Click'],
  context: [1810, '天语通 · 群燕', '右键', 'Call of swallows', 'Right-click'],
  charge: [2380, '钱塘聚雨', '按住左键', 'Gather the rain', 'Hold'],
  release: [1860, '一剑开潮', '蓄力后松开', 'Cleave the tide', 'Release'],
  middle: [2020, '天门剑雨', '中键', 'Rain of blades', 'Middle-click'],
  move: [1380, '蝶引流光', '移动鼠标', 'A silken current', 'Move'],
  arrival: [1810, '学宫启扉', '进入文档', 'Academy gates', 'Enter document'],
  departure: [1330, '归蝶敛翅', '离开文档', 'Wings fold', 'Leave document'],
  double: [1080, '双弧破浪', '双击', 'Twin crescents', 'Double-click'],
  combo: [1250, '三叠潮', '快速三击', 'Three tides', 'Triple-click'],
  cascade: [1840, '五瓣藏锋', '快速五击', 'Petals of steel', 'Five clicks'],
  flick: [670, '横江一线', '快速划过', 'Split the river', 'Flick'],
  stroke: [1110, '曳练穿云', '拖过空白处', 'Silk through clouds', 'Drag blank space'],
  wheel: [910, '顺流', '向下滚动', 'Downstream', 'Scroll down'],
  upstream: [980, '溯源', '向上滚动', 'Upstream', 'Scroll up'],
  dwell: [1640, '蝶栖兰心', '停留一秒', 'Orchid perch', 'Hover one second'],
  selection: [1070, '流波勾字', '选中文字', 'Waterline', 'Select text'],
  all: [1800, '万道心门', '全选', 'Paths of the heart', 'Select all'],
  input: [620, '落笔凝珠', '输入文字', 'Dew on ink', 'Type'],
  task: [1100, '良人落印', '勾选任务', 'A vow fulfilled', 'Check a task'],
  uncheck: [940, '解佩', '取消勾选', 'Unbind the knot', 'Uncheck a task'],
  save: [1490, '南宫封笺', '保存修改', 'Nangong seal', 'Save'],
  milestone: [2210, '千里归帆', '每写千字', 'Sails at dusk', 'Every 1,000 characters'],
  focus: [1960, '止水澄心', '进入专注模式', 'Still water', 'Enter focus mode'],
  guard: [1910, '执剑护行', '', 'Standing guard', ''],
  academy: [2020, '学宫春晓', '', 'Academy dawn', ''],
  resolve: [1850, '静听万籁', '', 'Listening', ''],
  river: [2090, '良人破浪', '', 'Parting the waves', ''],
  curtain: [1760, '掀帘望月', '', 'Moon behind silk', ''],
  wings: [2150, '暮蝶传书', '', 'Dusk messenger', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  power?: number
  rows?: Rect[]
}
