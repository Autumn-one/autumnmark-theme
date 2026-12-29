import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['wind', 'ride', 'silver', 'rest', 'magpie', 'gate', 'sky', 'moon'] as const
export const fullChargeMs = 1340
export const effects = {
  clockwise: [3140, '百鸟朝凤', '顺时针画圈', 'A Hundred Birds', 'Circle clockwise'],
  counterclockwise: [3140, '翻云覆雨', '逆时针画圈', 'Cloudburst', 'Circle counterclockwise'],
  click: [780, '银月点星', '单击', 'Star Thrust', 'Click'],
  context: [1580, '朱雀守阵', '右键', 'Vermilion Guard', 'Right-click'],
  middle: [2150, '燎原百里', '中键', 'Prairie Fire', 'Middle-click'],
  charge: [1950, '七曜聚锋', '按住左键', 'Gather Seven Stars', 'Hold'],
  release: [1430, '断风一枪', '蓄力松开', 'Windbreaker', 'Release'],
  breakthrough: [2820, '一枪入逍遥', '七星满蓄松开', 'Beyond the Sky', 'Release at full charge'],
  move: [1200, '流缨引风', '移动鼠标', 'Trailing Silk', 'Move'],
  arrival: [1840, '登天阁开', '进入文档', 'Tower Ascent', 'Enter document'],
  departure: [1350, '银月归鞘', '离开文档', 'Moonlit Return', 'Leave document'],
  heading: [1170, '挑云分章', '点击二至六级标题', 'Part the Clouds', 'Click subheading'],
  quote: [1510, '雁字回书', '点击引用', 'Return Letter', 'Click quote'],
  double: [1060, '双色流瞳', '双击', 'Twin Jewels', 'Double-click'],
  combo: [1350, '三叠追风', '快速三击', 'Triple Thrust', 'Triple-click'],
  cascade: [1680, '五羽穿花', '快速五击', 'Five Plumes', 'Five clicks'],
  flick: [690, '斜挑破空', '快速划过', 'Sky Pierce', 'Flick'],
  stroke: [1180, '红缨扫雪', '拖过空白', 'Sweep the Snow', 'Drag in a margin'],
  wheel: [1030, '落英逐浪', '向下滚动', 'Petal Cascade', 'Scroll down'],
  updraft: [1030, '燕起苍山', '向上滚动', 'Swallows Rise', 'Scroll up'],
  dwell: [1590, '枪尖栖羽', '悬停一秒', 'Resting Wing', 'Hover for 1 s'],
  selection: [1120, '缨络描金', '选中文字', 'Golden Thread', 'Select text'],
  all: [1890, '满城飞雪', '全选', 'City of Snow', 'Select all'],
  input: [560, '笔落流金', '输入文字', 'Gilded Ink', 'Type'],
  task: [1080, '红缨作结', '勾选任务', 'Tassel Knot', 'Check task'],
  save: [1420, '雪月封缄', '保存修改', 'Moon Seal', 'Save'],
  milestone: [2250, '千羽凌霄', '每写千字', 'Wings Aloft', 'Every 1,000 characters'],
  focus: [1660, '止水观澜', '进入专注模式', 'Still Water', 'Enter focus mode'],
  wind: [1840, '掌上春风', '', 'Spring Wind', ''],
  ride: [1950, '白马出城', '', 'White Steed', ''],
  silver: [1930, '银月横枪', '', 'Silver Moon', ''],
  rest: [2080, '山间小憩', '', 'A Moment’s Rest', ''],
  magpie: [2150, '花下听羽', '', 'The Magpie', ''],
  gate: [2300, '朱门听雪', '', 'At the Red Gate', ''],
  sky: [2370, '一枪入逍遥', '', 'Beyond the Sky', ''],
  moon: [2220, '明月同归', '', 'One Moon', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  power?: number
  rows?: Rect[]
}
