import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['snow', 'blossoms', 'veil', 'courtyard', 'watch', 'promise'] as const

export const effects = {
  clockwise: [3120, '五瓣千锋', '顺时针画圈', 'Plum Needle Array', 'Circle clockwise'],
  counterclockwise: [3020, '一指熄烛', '逆时针画圈', 'Eclipse the Flame', 'Circle counterclockwise'],
  click: [880, '指上春', '单击', 'Touch of Spring', 'Click'],
  context: [1640, '白纱照月', '右键', 'Moon behind Silk', 'Right-click'],
  charge: [2400, '袖里藏针', '按住左键', 'Gather Needles', 'Hold'],
  release: [1960, '飞梅破雪', '蓄力后松开', 'Pierce the Snow', 'Release'],
  middle: [2160, '北阙针雨', '中键', 'Northern Needle Rain', 'Middle-click'],
  move: [1450, '踏雪留香', '移动鼠标', 'Silken Trail', 'Move'],
  arrival: [1920, '雪开宫阙', '进入文档', 'Snow Gates Open', 'Enter document'],
  departure: [1450, '烟归袖底', '离开文档', 'Into the Sleeve', 'Leave document'],
  double: [1140, '并蒂双梅', '双击', 'Twin Blossoms', 'Double-click'],
  combo: [1280, '三针封雪', '快速三击', 'Three Silver Pins', 'Triple-click'],
  cascade: [2070, '繁花一树', '快速五击', 'A Tree in Bloom', 'Five clicks'],
  flick: [760, '一线飞霜', '快速划过', 'Silver Flash', 'Flick'],
  stroke: [1290, '长袖流云', '空白处拖动', 'Cloud Sleeves', 'Drag on blank space'],
  wheel: [1080, '朔风卷雪', '滚动滚轮', 'Winter Gust', 'Scroll'],
  dwell: [1760, '玉坠凝露', '悬停一秒', 'Dew on Jade', 'Hover a second'],
  selection: [1180, '细雪描笺', '选中文字', 'Snow on Paper', 'Select text'],
  all: [2150, '天外星图', '全选', 'Northern Stars', 'Select all'],
  input: [650, '落笔成花', '输入文字', 'Petal Ink', 'Type'],
  task: [1180, '梅印点成', '勾选任务', 'Blossom Seal', 'Check a task'],
  save: [1610, '北阙封书', '保存修改', 'Seal the Letter', 'Save'],
  milestone: [2370, '千盏春灯', '每写千字', 'A Thousand Lights', 'Every 1,000 characters'],
  focus: [2060, '澄心一月', '进入专注模式', 'Quiet Moon', 'Enter focus mode'],
  snow: [2100, '月映天外', '', 'Moonlit Snow', ''],
  blossoms: [2180, '花下听弦', '', 'Petals and Strings', ''],
  veil: [1980, '轻纱初见', '', 'A Veiled Glance', ''],
  courtyard: [2280, '风过庭前', '', 'In the Courtyard', ''],
  watch: [2010, '长夜藏针', '', 'Night Vigil', ''],
  promise: [2460, '与君同行', '', 'Side by Side', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  power?: number
  rows?: Rect[]
}
