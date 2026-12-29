import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['blade', 'meeting', 'wager', 'petals', 'sangu', 'vow', 'guard', 'snow'] as const
export const fullChargeMs = 1320

// Duration in milliseconds, followed by the Chinese and English name and gesture.
export const effects = {
  clockwise: [3220, '三刀连舞', '顺时针画圈', 'Three Blades', 'Circle clockwise'],
  counterclockwise: [3540, '明珠逆局', '逆时针画圈', 'Pearls of Fortune', 'Circle counterclockwise'],
  click: [810, '一刃出袖', '单击', 'Sleeve Knife', 'Click'],
  context: [1690, '掷骰定局', '右键', 'Roll the Dice', 'Right-click'],
  middle: [2180, '击刃穿月', '中键', 'Pierce the Moon', 'Middle-click'],
  canopy: [2530, '满堂红绫', 'Shift + 中键', 'Silken Canopy', 'Shift + middle-click'],
  charge: [1790, '红袖藏锋', '按住左键', 'Gather Knives', 'Hold'],
  release: [1510, '飞刃逐星', '蓄力后松开', 'Star Chaser', 'Release'],
  salvo: [2860, '三刃破千灯', '三刃齐明后松开', 'Shatter the Lanterns', 'Release at full charge'],
  move: [1520, '绫上流珠', '移动鼠标', 'Pearl Thread', 'Move'],
  arrival: [1680, '开帘迎客', '进入文档', 'Open the Curtains', 'Enter document'],
  departure: [1270, '卷帘收局', '离开文档', 'Close the House', 'Leave document'],
  heading: [1170, '金冠垂缨', '点击二至六级标题', 'Gilded Crest', 'Click a subheading'],
  quote: [1280, '灯下寄语', '点击引用', 'Lantern Letter', 'Click a quote'],
  double: [1060, '双袖交锋', '双击', 'Twin Edges', 'Double-click'],
  combo: [1560, '足尖挑刃', '快速三击', 'The Third Knife', 'Triple-click'],
  cascade: [1930, '五瓣胭脂', '快速五击', 'Rouge Bloom', 'Five clicks'],
  flick: [790, '破绫一线', '快速划过', 'Silk Cutter', 'Flick'],
  stroke: [1130, '绯练横空', '拖动空白处', 'Scarlet Sash', 'Drag in a margin'],
  wheel: [1020, '卷珠帘', '滚动滚轮', 'Strings of Pearls', 'Scroll'],
  dwell: [1590, '一盏待君', '停留一秒', 'Leave a Light', 'Dwell for 1 s'],
  selection: [1240, '织金绣线', '选中文字', 'Gold Brocade', 'Select text'],
  all: [2020, '满盘皆珠', '全选', 'Pearl Tray', 'Select all'],
  input: [580, '点绛', '输入文字', 'Rouge Dot', 'Type'],
  task: [1110, '落骰为凭', '勾选任务', 'The Die Is Cast', 'Check a task'],
  save: [1560, '朱砂落印', '保存修改', 'Vermilion Seal', 'Save'],
  milestone: [2440, '花灯满城', '每写千字', 'Lights of Sangu', 'Every 1,000 characters'],
  focus: [1920, '莲心入定', '进入专注模式', 'Lotus Heart', 'Enter focus mode'],
  blade: [1740, '袖底藏锋', '', 'Hidden Edge', ''],
  meeting: [2130, '灯下逢莲', '', 'Lantern Tryst', ''],
  wager: [2400, '月下惊局', '', 'Moonlit Feint', ''],
  petals: [2050, '飞花逐影', '', 'Petal Chase', ''],
  sangu: [2530, '三顾夜宴', '', 'Sangu at Dusk', ''],
  vow: [2140, '并蒂同心', '', 'Twin Lotuses', ''],
  guard: [2220, '风月并肩', '', 'Side by Side', ''],
  snow: [2460, '雪落归期', '', 'Return in Snow', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  power?: number
  rows?: Rect[]
}
