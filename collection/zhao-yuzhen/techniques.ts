import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['spring', 'court', 'leisure', 'violet', 'fire', 'guard', 'spirit', 'vow'] as const
export const fullChargeMs = 1320
export const effects = {
  clockwise: [3380, '无量剑阵', '顺时针画圈', 'Boundless Swords', 'Circle clockwise'],
  counterclockwise: [3670, '离火阵心诀', '逆时针画圈', 'Snow into Blossom', 'Circle counterclockwise'],
  click: [900, '桃花一剑', '单击', 'Peachwood Cut', 'Click'],
  context: [1530, '八卦护体', '右键', 'Eightfold Ward', 'Right-click'],
  middle: [2650, '太乙狮子诀', '中键', 'Lion of Taiyi', 'Middle-click'],
  charge: [1990, '引气入剑', '按住左键', 'Gather Qi', 'Hold'],
  release: [1550, '青霄出鞘', '蓄力后松开', 'Draw Qingxiao', 'Release'],
  ascend: [2910, '一剑入神游', '八卦全亮后松开', 'Beyond the Heavens', 'Release at full charge'],
  move: [1370, '桃花随剑', '移动鼠标', 'Petal Wake', 'Move'],
  arrival: [1920, '青城开山', '进入文档', 'Mountain Gate', 'Enter document'],
  departure: [1440, '收剑归山', '离开文档', 'The Return', 'Leave document'],
  heading: [1340, '横剑问道', '点击二至六级标题', 'A Question of Steel', 'Click a subheading'],
  quote: [1560, '眼前月', '点击引用', 'Moon in the Water', 'Click a quote'],
  double: [1150, '两剑相逢', '双击', 'Blades Meet', 'Double-click'],
  combo: [1400, '三清剑影', '快速三击', 'Three Pure Ones', 'Triple-click'],
  cascade: [1930, '五气朝元', '快速五击', 'Five Currents', 'Five clicks'],
  flick: [770, '掠云光', '快速划过', 'Cloud Splitter', 'Flick'],
  stroke: [1030, '一枝春', '在空白处拖动', 'A Spring Bough', 'Drag in a margin'],
  wheel: [960, '剑气乘风', '滚动滚轮', 'Wind Rider', 'Scroll'],
  dwell: [2010, '树下等桃', '悬停一秒', 'Waiting for a Peach', 'Hover for 1 s'],
  selection: [1050, '桃枝圈点', '选中文字', 'Petal Marks', 'Select text'],
  all: [2060, '山河入卷', '全选', 'Scroll of Peaks', 'Select all'],
  input: [620, '落笔成花', '输入文字', 'Ink Blossom', 'Type'],
  task: [1160, '卦成', '勾选任务', 'Fate Sealed', 'Check a task'],
  save: [1580, '青城落印', '保存修改', 'Qingcheng Seal', 'Save'],
  milestone: [2460, '千峰剑雨', '每写千字', 'Rain of Swords', 'Every 1,000 characters'],
  focus: [1950, '太极归静', '进入专注模式', 'Yin and Yang', 'Enter focus mode'],
  spring: [2040, '桃花初见', '', 'First Bloom', ''],
  court: [1960, '雪庭问剑', '', 'The Snow Court', ''],
  leisure: [1790, '青城闲日', '', 'A Day on Qingcheng', ''],
  violet: [2160, '紫衣听雪', '', 'Listening to Snow', ''],
  fire: [2230, '离火催春', '', 'Springfire', ''],
  guard: [2480, '大龙象力', '', 'Dragon and Elephant', ''],
  spirit: [2260, '一剑神游', '', 'One Sword Beyond', ''],
  vow: [2470, '桃花为聘', '', 'A Vow in Blossom', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  power?: number
  rows?: Rect[]
}
