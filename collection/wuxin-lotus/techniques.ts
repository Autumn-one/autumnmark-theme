import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['temple', 'coffin', 'mirror', 'mudra', 'vow', 'return'] as const
export const effects = {
  clockwise: [2720, '般若心钟', '顺时针画圈', 'Prajna Bell', 'Clockwise circle'],
  counterclockwise: [2580, '八方天魔舞', '逆时针画圈', 'Eightfold Dance', 'Counterclockwise circle'],
  click: [930, '一步一莲', '单击', 'Lotus Underfoot', 'Click'],
  context: [1660, '心魔引', '右键', 'Inner Demons', 'Right-click'],
  middle: [2180, '破棺出世', '中键', 'Burst the Coffin', 'Middle-click'],
  charge: [2110, '聚念成珠', '按住左键', 'Mala of Light', 'Hold left'],
  release: [1870, '掌落千莲', '蓄力后松开', 'Thousand Lotus Palm', 'Release'],
  move: [1350, '神足通 · 踏水', '移动鼠标', 'Steps on Water', 'Move'],
  arrival: [1630, '寒水开山', '进入文档', 'The Temple Opens', 'Enter document'],
  departure: [1450, '一苇渡江', '离开文档', 'A Reed Crosses the River', 'Leave document'],
  double: [1140, '天耳通 · 闻风', '双击', 'Divine Hearing', 'Double-click'],
  combo: [1510, '三友同途', '快速三击', 'Three Travelers', 'Triple-click'],
  cascade: [1760, '五剑回锋', '快速五击', 'Five Returning Swords', 'Five clicks'],
  flick: [710, '白袖拂尘', '快速划过', 'Sleeve of Silk', 'Flick'],
  stroke: [1080, '一指断流', '空白处拖动', 'Part the River', 'Drag on blank space'],
  wheel: [1110, '梵音乘风', '向下滚动', 'Winds of Prayer', 'Scroll down'],
  rise: [1250, '倒卷飞雪', '向上滚动', 'Snow on the Wind', 'Scroll up'],
  dwell: [1680, '檐下听雪', '悬停一秒', 'Snow on the Eaves', 'Hover a second'],
  selection: [1100, '念珠连句', '选择文字', 'Beaded Verse', 'Select text'],
  all: [1950, '罗刹藏卷', '全选', 'Forbidden Scroll', 'Select all'],
  input: [620, '笔尖点朱', '输入文字', 'Vermilion Ink', 'Type'],
  task: [1260, '明灯还愿', '完成任务', 'Votive Lamp', 'Check a task'],
  save: [1400, '寒水落印', '保存文档', 'Temple Seal', 'Save'],
  milestone: [2470, '万灯朝天', '每写千字', 'A Sky of Lanterns', 'Every 1,000 characters'],
  focus: [2030, '澄心见月', '进入专注模式', 'Still Moon', 'Enter focus mode'],
  temple: [2010, '寒水初晴', '', 'Snow at Hanshui', ''],
  coffin: [1890, '金棺乍破', '', 'The Gilded Coffin', ''],
  mirror: [2080, '金瞳照心', '', 'Gaze into Memory', ''],
  mudra: [1950, '一掌止戈', '', 'The Open Palm', ''],
  vow: [2070, '梵音渡远', '', 'A Vow at Sunset', ''],
  return: [2200, '天外归人', '', 'Beyond the Sky', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  rows?: Rect[]
}
