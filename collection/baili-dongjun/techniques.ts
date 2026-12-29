import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['steed', 'market', 'garden', 'blade', 'dragon', 'dream'] as const
export const chargeTime = 1400

export const effects = {
  clockwise: [3080, '西楚剑歌 · 青龙吟', '顺时针画圈', 'Dragon of Western Chu', 'Circle clockwise'],
  counterclockwise: [3040, '黄粱醉梦 · 酒海归壶', '逆时针画圈', 'Sea into a gourd', 'Circle counterclockwise'],
  click: [890, '碎盏飞花', '单击', 'Petals in a cup', 'Click'],
  context: [1560, '秋水诀', '右键', 'Autumn Water', 'Right-click'],
  charge: [2260, '聚酒成剑', '按住左键', 'Gather the wine', 'Hold'],
  release: [2050, '问道于天', '蓄力后松开', 'Ask the heavens', 'Release'],
  middle: [1980, '双手刀剑术', '中键', 'Sabre and sword', 'Middle-click'],
  move: [1480, '春风拂酒', '移动鼠标', 'Spring breeze', 'Move'],
  arrival: [1840, '东归开坛', '进入文档', 'Unseal the jar', 'Enter document'],
  departure: [1400, '乘风归舟', '离开文档', 'Homeward sail', 'Leave document'],
  double: [1160, '两盏相逢', '双击', 'A toast to friendship', 'Double-click'],
  combo: [1360, '三杯入怀', '快速三击', 'Three rounds', 'Triple-click'],
  cascade: [1910, '满城桃花', '快速五击', 'A city in bloom', 'Five clicks'],
  flick: [780, '剑挑飞花', '快速划过', 'Petal strike', 'Flick'],
  stroke: [1100, '一线长风', '拖过空白处', 'A line of wind', 'Drag over blank space'],
  wheel: [920, '翻浪', '滚动滚轮', 'Rolling waves', 'Scroll'],
  dwell: [1510, '温一壶酒', '停留一秒', 'Wine over a flame', 'Hover a second'],
  selection: [1070, '桃枝点墨', '选中文字', 'Branch in ink', 'Select text'],
  all: [1960, '风花雪月', '全选', 'Four seasons', 'Select all'],
  input: [620, '笔底生花', '输入文字', 'Ink blossom', 'Type'],
  task: [1250, '一诺千金', '勾选任务', 'A vow kept', 'Check a task'],
  save: [1560, '封坛留春', '保存修改', 'Seal the spring', 'Save'],
  milestone: [2340, '千杯不醉', '每写千字', 'A thousand cups', 'Every 1,000 characters'],
  focus: [1820, '止水澄心', '进入专注模式', 'Still water', 'Enter focus mode'],
  steed: [1830, '白马天启', '', 'To Tianqi', ''],
  market: [2130, '柴桑东归', '', 'Donggui Tavern', ''],
  garden: [2100, '桃林听风', '', 'Peach Grove', ''],
  blade: [1900, '不染尘', '', 'Dustless', ''],
  dragon: [2410, '西楚剑歌', '', 'Sword Song', ''],
  dream: [2220, '黄粱醉梦', '', 'Golden Dream', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  power?: number
  rows?: Rect[]
}
