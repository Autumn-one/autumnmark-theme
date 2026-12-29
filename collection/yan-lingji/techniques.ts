import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['ember', 'dance', 'heart', 'volley', 'gaze', 'court', 'silk', 'moon'] as const
export const fullChargeMs = 1340
export const effects = {
  clockwise: [3100, '双刃旋焰', '顺时针画圈', 'Blade Tempest', 'Circle clockwise'],
  counterclockwise: [3150, '水镜回魂', '逆时针画圈', 'Mirror of Memory', 'Circle counterclockwise'],
  click: [870, '指上生火', '单击', 'Kindle', 'Click'],
  context: [1620, '火盾护身', '右键', 'Burning Shield', 'Right-click'],
  middle: [2160, '双剑破夜', '中键', 'Crossfire', 'Middle-click'],
  charge: [1840, '引火入簪', '按住左键', 'Gather Fire', 'Hold'],
  release: [1480, '离弦火矢', '蓄力后松开', 'Fire Arrows', 'Release'],
  salvo: [2690, '百越焚天', '六簪全亮后松开', 'Sky of Arrows', 'Release at full charge'],
  move: [1230, '游火牵丝', '移动鼠标', 'Silken Embers', 'Move'],
  arrival: [1750, '破水出牢', '进入文档', 'Crystal Break', 'Enter document'],
  departure: [1380, '焰归水底', '离开文档', 'Return to Water', 'Leave document'],
  heading: [1230, '簪影过隙', '点击二至六级标题', 'Passing Pin', 'Click a subheading'],
  quote: [1430, '烛照旧梦', '点击引用', 'Candlelit Dream', 'Click a quote'],
  double: [980, '并蒂火苗', '双击', 'Twin Flames', 'Double-click'],
  combo: [1350, '三簪追月', '快速三击', 'Moon Chasers', 'Triple-click'],
  cascade: [1820, '五重火幕', '快速五击', 'Five Fire Veils', 'Five clicks'],
  flick: [720, '赤刃一闪', '快速划过', 'Scarlet Flash', 'Flick'],
  stroke: [1050, '绫上流火', '在空白处拖动', 'Fire on Silk', 'Drag in a margin'],
  wheel: [900, '蹈火逐浪', '滚动滚轮', 'Wake of Fire', 'Scroll'],
  dwell: [1540, '火悬一线', '悬停一秒', 'A Hanging Spark', 'Hover for 1 s'],
  selection: [980, '金线缠焰', '选中文字', 'Gilded Thread', 'Select text'],
  all: [1910, '满卷灯火', '全选', 'Sea of Lamps', 'Select all'],
  input: [540, '落笔飞星', '输入文字', 'Firefly Ink', 'Type'],
  task: [1080, '以火为誓', '勾选任务', 'Oath of Fire', 'Check a task'],
  save: [1480, '百越火印', '保存修改', 'Baiyue Seal', 'Save'],
  milestone: [2430, '九霄流星', '每写千字', 'Nine Meteors', 'Every 1,000 characters'],
  focus: [1780, '静水藏焰', '进入专注模式', 'Still Waters', 'Enter focus mode'],
  ember: [1830, '指尖流焰', '', 'Fingertip Flame', ''],
  dance: [2100, '蓝衣踏水', '', 'Azure Dance', ''],
  heart: [1920, '一念心火', '', 'A Spark of Affection', ''],
  volley: [2310, '六簪焰阵', '', 'Six Burning Pins', ''],
  gaze: [2020, '火媚窥心', '', 'Veil of Memories', ''],
  court: [2130, '夜闯韩宫', '', 'At the Han Palace', ''],
  silk: [1910, '绛衣过关', '', 'Crimson Veil', ''],
  moon: [2430, '月照百越', '', 'Moon over Baiyue', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  power?: number
  rows?: Rect[]
}
