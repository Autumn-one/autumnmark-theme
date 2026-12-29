import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['sign', 'smile', 'fan', 'shadow', 'forget', 'city', 'challenge', 'vermilion'] as const
export const fullChargeMs = 1440
export const effects = {
  clockwise: [3190, '十二飞剑阵', '顺时针画圈', 'Twelve Flying Swords', 'Circle clockwise'],
  counterclockwise: [3270, '朱雀振翅', '逆时针画圈', 'Vermilion Rising', 'Circle counterclockwise'],
  click: [870, '云梭破空', '单击', 'Cloud Shuttle', 'Click'],
  context: [1560, '青霜护剑', '右键', 'Frost Guard', 'Right-click'],
  middle: [2280, '一匣开五剑', '中键', 'Five from One', 'Middle-click'],
  charge: [2020, '十二剑听令', '按住左键', 'Answer the Call', 'Hold'],
  release: [1560, '齐出', '蓄力后松开', 'Loose the Blades', 'Release'],
  phoenix: [2670, '第十三剑', '十二剑亮齐后松开', 'The Thirteenth Sword', 'Release at full charge'],
  move: [1350, '绕指柔', '移动鼠标', 'Silken Sword', 'Move'],
  arrival: [1880, '剑匣启封', '进入文档', 'Break the Seal', 'Enter document'],
  departure: [1230, '飞剑归匣', '离开文档', 'Return to the Case', 'Leave document'],
  heading: [1320, '凤箫引路', '点击二至六级标题', 'Phoenix Flute', 'Click a subheading'],
  quote: [1500, '蝴蝶入梦', '点击引用', 'Butterfly Dream', 'Click a quote'],
  double: [1250, '苍茫并起', '双击', 'Twin Horizons', 'Double-click'],
  combo: [1480, '三剑叠浪', '快速三击', 'Three Tides', 'Triple-click'],
  cascade: [1890, '五剑争鸣', '快速五击', 'Five in Harmony', 'Five clicks'],
  flick: [790, '绝影一线', '快速划过', 'Shadowless', 'Flick'],
  stroke: [1080, '破劫分江', '空白处拖动', 'Part the River', 'Drag in a margin'],
  wheel: [1180, '红叶逐风', '滚动滚轮', 'Sailing Maples', 'Scroll'],
  dwell: [1560, '偷闲一口', '悬停一秒', 'Apple Break', 'Hover for 1 s'],
  selection: [1140, '金丝引剑', '选中文字', 'Gilded Thread', 'Select text'],
  all: [1980, '千里同锋', '全选', 'A Thousand Miles', 'Select all'],
  input: [610, '剑尖点墨', '输入文字', 'A Touch of Ink', 'Type'],
  task: [1150, '剑诺已成', '勾选任务', 'Promise Kept', 'Check a task'],
  save: [1560, '城主印', '保存修改', 'City Seal', 'Save'],
  milestone: [2520, '一剑千里', '每写千字', 'Beyond the Peaks', 'Every 1,000 characters'],
  focus: [1810, '玉如意定心', '进入专注模式', 'Jade Stillness', 'Enter focus mode'],
  sign: [1880, '指落云梭', '', 'Sword Sign', ''],
  smile: [1850, '少年意气', '', 'Young and Free', ''],
  fan: [2220, '五剑出匣', '', 'Unfurl', ''],
  shadow: [2160, '绝影追风', '', 'Chase the Wind', ''],
  forget: [1920, '一笑忘名', '', 'Names Forgotten', ''],
  city: [2100, '问鼎无双', '', 'A New Lord', ''],
  challenge: [2250, '抬眸问剑', '', 'Challenge', ''],
  vermilion: [2550, '大明朱雀', '', 'Vermilion Sword', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  power?: number
  rows?: Rect[]
}
