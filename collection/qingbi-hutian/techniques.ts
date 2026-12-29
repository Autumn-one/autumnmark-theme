import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['cloud', 'river', 'dew', 'sight', 'spirit'] as const
export const effects = {
  clockwise: [2650, '壶中天地', '顺时针画圈', 'World in a gourd', 'Circle clockwise'],
  counterclockwise: [2410, '玄棺破封', '逆时针画圈', 'Break the seal', 'Circle counterclockwise'],
  click: [810, '彼岸花开', '单击', 'Spider lily', 'Click'],
  context: [1420, '天眼照幽', '右键', 'Inner eye', 'Right-click'],
  middle: [2120, '元神结印', '中键', 'Spirit mudra', 'Middle-click'],
  charge: [2300, '纯阳火种', '按住左键', 'Pure yang spark', 'Hold'],
  release: [1730, '异火破障', '蓄力后松开', 'Burn the veil', 'Release'],
  move: [1160, '红线引露', '移动鼠标', 'Thread of dew', 'Move'],
  arrival: [1610, '宫门初启', '进入文档', 'Open the gate', 'Enter document'],
  departure: [1380, '楼船渡远', '离开文档', 'Sail into mist', 'Leave document'],
  double: [1010, '日月并照', '双击', 'Sun and moon', 'Double-click'],
  combo: [1200, '三光入镜', '快速三击', 'Triple radiance', 'Triple-click'],
  cascade: [1710, '赤华如雨', '快速五击', 'Scarlet shower', 'Five clicks'],
  flick: [660, '飞绫掠影', '快速划过', 'Flying silk', 'Flick'],
  stroke: [960, '一线隔阴阳', '在空白处拖动', 'Divide the realms', 'Drag on blank space'],
  wheel: [940, '奈河回潮', '滚动滚轮', 'Nai River tide', 'Scroll'],
  dwell: [1430, '露落无声', '悬停一秒', 'A falling drop', 'Hover a second'],
  selection: [900, '珠链缀句', '选中文字', 'Pearl thread', 'Select text'],
  all: [1800, '万象归壶', '全选', 'Gather the realm', 'Select all'],
  input: [550, '落笔成瓣', '输入文字', 'Petal stroke', 'Type'],
  task: [1080, '灯火如愿', '勾选任务', 'Wish lantern', 'Check a task'],
  save: [1330, '封存心火', '保存修改', 'Seal the flame', 'Save'],
  milestone: [2230, '万家灯火', '每写千字', 'Lights of home', 'Every 1,000 characters'],
  focus: [1920, '存想明月', '进入专注模式', 'Moon meditation', 'Enter focus mode'],
  cloud: [1850, '云海回眸', '', 'Above the Clouds', ''],
  river: [1950, '奈河传法', '', 'By the Nai River', ''],
  dew: [1820, '白露访宫', '', 'The Empty Palace', ''],
  sight: [1700, '三光聚眉', '', 'The Inner Eye', ''],
  spirit: [2320, '元神初现', '', 'Spirit Beyond the Sky', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  rows?: Rect[]
}
