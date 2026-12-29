import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chargeMs = 1400
export const chapters = ['pass', 'tavern', 'trial', 'fire', 'whisper', 'wrath', 'oath'] as const

export const effects = {
  clockwise: [3180, '魔仙剑 · 破阵', '顺时针画圈', 'Demon Sword Array', 'Circle clockwise'],
  counterclockwise: [3300, '虚念功 · 九重归一', '逆时针画圈', 'Ninefold Void', 'Circle counterclockwise'],
  click: [790, '玄风出鞘', '单击', 'Draw Xuanfeng', 'Click'],
  context: [1650, '大迦叶掌', '右键', 'Kāśyapa Palm', 'Right-click'],
  charge: [2340, '九脉聚气', '按住左键', 'Gather Qi', 'Hold left button'],
  release: [2080, '一剑成魔', '蓄力后松开', 'Demon Cleave', 'Release'],
  middle: [2420, '幽冥九狱 · 金刚狱', '中键', 'Vajra Prison', 'Middle-click'],
  move: [1400, '红蓝牵锋', '移动鼠标', 'Braided Wake', 'Move pointer'],
  arrival: [1940, '剑开山门', '进入文档', 'Mountain Gate', 'Enter document'],
  departure: [1320, '收剑归鞘', '离开文档', 'Sheathe', 'Leave document'],
  heading: [1470, '断水分山', '点击二至六级标题', 'Cleave the Peaks', 'Click H2–H6'],
  quote: [1660, '结绳为诺', '点击引用', 'Knotted Vow', 'Click a quote'],
  double: [1100, '双锋交错', '双击', 'Crossed Edges', 'Double-click'],
  combo: [1400, '三叠剑气', '快速三击', 'Triple Gale', 'Triple-click'],
  cascade: [2010, '一念剑雨', '快速五击', 'Storm of Blades', 'Five clicks'],
  flick: [740, '惊鸿掠影', '快速划过', 'Passing Flash', 'Flick'],
  stroke: [1190, '一线断江', '空白处拖动', 'Part the River', 'Drag on blank space'],
  wheel: [980, '卷地北风', '滚动滚轮', 'Northern Wind', 'Scroll'],
  dwell: [1660, '银坠听风', '悬停一秒', 'Silver Pendant', 'Hover a second'],
  selection: [1120, '剑痕点墨', '选中文字', 'Ink and Steel', 'Select text'],
  all: [2020, '剑围天启', '全选', 'Encircle Tianqi', 'Select all'],
  input: [640, '笔锋流火', '输入文字', 'Ember Ink', 'Type'],
  task: [1160, '落印践诺', '勾选任务', 'Promise Kept', 'Check a task'],
  save: [1520, '封缄旧事', '保存修改', 'Sealed Letter', 'Save'],
  milestone: [2460, '火树千灯', '每写千字', 'Lantern Sky', 'Every 1,000 characters'],
  focus: [1760, '止水照心', '进入专注模式', 'Still Waters', 'Enter focus mode'],
  pass: [2100, '岭北山人', '', 'From Lingbei', ''],
  tavern: [2050, '斗笠春风', '', 'A Toast', ''],
  trial: [1980, '学宫问剑', '', 'The Exam', ''],
  fire: [2200, '金焰照夜', '', 'Fire on Steel', ''],
  whisper: [2080, '月下故人', '', 'By Moonlight', ''],
  wrath: [2380, '不动明王', '', 'Wisdom King', ''],
  oath: [2300, '并肩天涯', '', 'Side by Side', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  power?: number
  rows?: Rect[]
}
