import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['blossom', 'draw', 'crown', 'mirage', 'snow', 'edge', 'vow', 'letter'] as const
export const fullChargeMs = 1320

export const effects = {
  clockwise: [3090, '月影剑 · 逐月', '顺时针画圈', 'Moonshadow Sword', 'Circle clockwise'],
  counterclockwise: [3100, '仿影术 · 归杀', '逆时针画圈', 'Shadow Mimicry', 'Circle counterclockwise'],
  click: [820, '束衣弧光', '单击', 'Sash Cut', 'Click'],
  context: [1690, '金帖落印', '右键', 'Death Warrant', 'Right-click'],
  middle: [2210, '刀剑相逢', '中键', 'Clash of Steel', 'Middle-click'],
  charge: [1910, '银带蓄月', '按住左键', 'Waxing Moon', 'Hold'],
  release: [1390, '弹剑穿霜', '蓄力后松开', 'Frost Thrust', 'Release early'],
  salvo: [2680, '满月破雪', '满月后松开', 'Snowbreak', 'Release at full moon'],
  move: [1340, '银带留痕', '移动鼠标', 'Silver Thread', 'Move'],
  arrival: [1650, '雪寺来帖', '进入文档', 'At the Temple Gate', 'Enter document'],
  departure: [1280, '收剑归影', '离开文档', 'Folding into Shadow', 'Leave document'],
  heading: [1290, '银簪挑月', '点击二至六级标题', 'Lifting the Moon', 'Click a subheading'],
  quote: [1650, '月下密语', '点击引用', 'Secret Message', 'Click a quote'],
  double: [950, '双弦剪影', '双击', 'Scissor Cut', 'Double-click'],
  combo: [1320, '三叠流光', '快速三击', 'Three Afterimages', 'Triple-click'],
  cascade: [1760, '五帖追魂', '快速五击', 'Five Pursuers', 'Five clicks'],
  flick: [690, '银锋掠隙', '快速划过', 'Silver Flash', 'Flick'],
  stroke: [1080, '软剑游丝', '在空白处拖动', 'Silken Edge', 'Drag in a margin'],
  wheel: [970, '飞雪穿帘', '滚动滚轮', 'Snow Flurry', 'Scroll'],
  dwell: [1550, '月坠微摇', '悬停一秒', 'Crescent Pendant', 'Hover for 1 s'],
  selection: [1060, '月线描金', '选中文字', 'Silver Inlay', 'Select text'],
  all: [1940, '月满长卷', '全选', 'Moonlit Scroll', 'Select all'],
  input: [550, '笔落凝霜', '输入文字', 'Frost Point', 'Type'],
  task: [1020, '金帖勾销', '勾选任务', 'Signed in Gold', 'Check a task'],
  save: [1520, '封帖藏月', '保存修改', 'Sealed in Silver', 'Save'],
  milestone: [2440, '千里霜华', '每写千字', 'A Thousand Leagues', 'Every 1,000 characters'],
  focus: [1920, '止水映月', '进入专注模式', 'Moon in Still Water', 'Enter focus mode'],
  blossom: [2000, '花下初逢', '', 'First Bloom', ''],
  draw: [1880, '束衣出鞘', '', 'Unbound Blade', ''],
  crown: [2170, '月照银冠', '', 'Silver Diadem', ''],
  mirage: [2300, '仿影流光', '', 'Phantom Light', ''],
  snow: [2030, '雪夜回眸', '', 'Through Snow', ''],
  edge: [1890, '一线月光', '', 'A Sliver of Light', ''],
  vow: [2120, '刀剑同行', '', 'Side by Side', ''],
  letter: [2150, '笑送金帖', '', 'Gilded Invitation', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  power?: number
  rows?: Rect[]
}
