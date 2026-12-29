import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['master', 'court', 'rebirth', 'cup', 'twig', 'spring', 'heaven', 'academy'] as const
export const fullChargeMs = 1330
export const effects = {
  clockwise: [3340, '昆仑 · 冷暖双剑', '顺时针画圈', 'Frost and Flame', 'Circle clockwise'],
  counterclockwise: [3650, '大椿功 · 三十年春秋', '逆时针画圈', 'Thirty Springs', 'Circle counterclockwise'],
  click: [800, '折枝点剑', '单击', 'Twig Thrust', 'Click'],
  context: [1980, '止水剑法', '右键', 'Still Water', 'Right-click'],
  middle: [2380, '引天雷震剑', '中键', 'Thunderclap', 'Middle-click'],
  charge: [1920, '绣剑十九式', '按住左键', 'Nineteen Stitches', 'Hold'],
  release: [1460, '一线穿云', '蓄力松开', 'Silk through Clouds', 'Release'],
  breakthrough: [2890, '十九剑开天', '满蓄松开', 'Split the Sky', 'Release at full charge'],
  move: [1390, '灵虚步', '移动鼠标', 'Ethereal Steps', 'Move'],
  arrival: [1830, '学堂开卷', '进入文档', 'Unroll the Scroll', 'Enter document'],
  departure: [1440, '御风归山', '离开文档', 'Into the Mist', 'Leave document'],
  double: [1060, '刀剑同出', '双击', 'Sabre and Sword', 'Double-click'],
  combo: [1230, '三叩山门', '快速三击', 'Three Knocks', 'Triple-click'],
  cascade: [1740, '五虎断山刀', '快速五击', 'Five Tigers', 'Five clicks'],
  wheel: [1190, '昆仑落雪', '向下滚动', 'Kunlun Snow', 'Scroll down'],
  updraft: [1260, '椿叶乘风', '向上滚动', 'Rising Leaves', 'Scroll up'],
  flick: [740, '掠影无痕', '快速划过', 'Passing Shadow', 'Flick'],
  stroke: [1240, '游丝引剑', '拖过空白', 'Silk and Steel', 'Drag in a margin'],
  dwell: [1820, '醉倚春风', '悬停一秒', 'Tipsy Breeze', 'Hover for 1 s'],
  heading: [1230, '开山立章', '点击二至六级标题', 'Open the Pass', 'Click subheading'],
  quote: [1630, '先生赐酒', '点击引用', 'A Toast', 'Click quote'],
  selection: [1290, '金线绣字', '选中文字', 'Gold Embroidery', 'Select text'],
  all: [2110, '藏书万卷', '全选', 'Library of the Wind', 'Select all'],
  input: [610, '落笔生春', '输入文字', 'Spring Ink', 'Type'],
  task: [1150, '点朱批红', '勾选任务', 'Vermilion Mark', 'Check task'],
  save: [1450, '学堂落印', '保存修改', 'The Master’s Seal', 'Save'],
  milestone: [2400, '千字入神游', '每写千字', 'A Thousand Words', 'Every 1,000 characters'],
  focus: [1730, '一叶静心', '进入专注模式', 'A Single Leaf', 'Enter focus mode'],
  master: [2160, '学堂先生', '', 'The Master', ''],
  court: [2410, '天启问剑', '', 'In the Capital', ''],
  rebirth: [2450, '大椿回春', '', 'Rebirth', ''],
  cup: [2120, '一盏春风', '', 'Spring Wine', ''],
  twig: [2150, '折枝成剑', '', 'A Branch for a Blade', ''],
  spring: [2350, '南宫春水', '', 'Nangong Chunshui', ''],
  heaven: [2370, '神游天外', '', 'Beyond the Clouds', ''],
  academy: [2750, '春山归隐', '', 'Home to the Hills', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  power?: number
  rows?: Rect[]
}
