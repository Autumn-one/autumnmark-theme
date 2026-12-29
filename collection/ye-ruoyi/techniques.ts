import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['parasol', 'strategy', 'lantern', 'sleeve', 'stars', 'home'] as const
export const effects = {
  clockwise: [3020, '上谱 · 云门', '顺时针画圈', 'Cloud Gate', 'Circle clockwise'],
  counterclockwise: [2760, '下谱 · 杀阵', '逆时针画圈', 'Battle Array', 'Circle counterclockwise'],
  click: [900, '指上花开', '单击', 'Blossom at hand', 'Click'],
  context: [1660, '一子定局', '右键', 'Decisive stone', 'Right-click'],
  middle: [2320, '钦天星盘', '中键', 'Celestial chart', 'Middle-click'],
  charge: [2300, '敛锋听雨', '按住左键', 'Gather the rain', 'Hold left button'],
  release: [1880, '一剑穿花', '蓄力后松开', 'Part the petals', 'Release'],
  move: [1400, '绿袖牵花', '移动鼠标', 'Silk and petals', 'Move'],
  arrival: [1940, '雪月迎春', '进入文档', 'Spring in Xueyue', 'Enter document'],
  departure: [1500, '花落归流', '离开文档', 'Petals downstream', 'Leave document'],
  double: [1250, '水火相济', '双击', 'Water and flame', 'Double-click'],
  combo: [1430, '三步回锋', '快速三击', 'Three turns', 'Triple-click'],
  cascade: [2010, '百花赴宴', '快速五击', 'A hundred blooms', 'Five clicks'],
  flick: [720, '飞叶裁风', '快速划过', 'Leaf in the wind', 'Flick'],
  stroke: [1050, '剑指引路', '拖过空白处', 'Trace a blade', 'Drag on blank space'],
  wheel: [930, '听雨漪澜', '滚动滚轮', 'Rain ripples', 'Scroll'],
  dwell: [1500, '檐下听雨', '悬停一秒', 'Rain at the eaves', 'Hover a second'],
  selection: [1070, '连星缀句', '选中文字', 'Connect the stars', 'Select text'],
  all: [1960, '合围天元', '全选', 'Encircle the centre', 'Select all'],
  input: [610, '落墨生叶', '输入文字', 'A leaf in ink', 'Type'],
  task: [1110, '花灯许愿', '勾选任务', 'A wish lantern', 'Check a task'],
  save: [1280, '玉佩藏书', '保存修改', 'Jade bookmark', 'Save'],
  milestone: [2450, '万灯入夜', '每写千字', 'River of lights', 'Every 1,000 characters'],
  focus: [2000, '月照心湖', '进入专注模式', 'Moonlit lake', 'Enter focus mode'],
  parasol: [2210, '春庭听雨', '', 'Spring Rain', ''],
  strategy: [1970, '弈定山河', '', 'Quiet Strategy', ''],
  lantern: [2070, '百花夜宴', '', 'Lantern Feast', ''],
  sleeve: [2140, '云门引剑', '', 'The Sword Dance', ''],
  stars: [2270, '浮海观星', '', 'Stars at Sea', ''],
  home: [2240, '天启归心', '', 'Tianqi at Dawn', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  rows?: Rect[]
}
