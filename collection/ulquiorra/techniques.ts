import type { Point } from '../../src/themeInteraction/canvas'
import type { Rect } from './api'

export const chapters = ['cuatro', 'cero', 'murcielago', 'lanza', 'corazon'] as const
export const effects = {
  clockwise: [2660, '黑翼大魔 · 月蚀', '顺时针画圈', 'Murciélago · Eclipse', 'Circle clockwise'],
  counterclockwise: [2440, '雷霆之枪 · 坠爆', '逆时针画圈', 'Lanza · Detonation', 'Circle counterclockwise'],
  click: [780, '翠绿虚闪', '单击', 'Emerald Cero', 'Click'],
  context: [1380, '黑虚闪', '右键', 'Cero Oscuras', 'Right-click'],
  middle: [1950, '共眼界', '中键', 'Solita Vista', 'Middle-click'],
  charge: [2200, '灵压凝枪', '按住左键', 'Forge the lance', 'Hold left button'],
  release: [1570, '雷枪贯空', '蓄力后松开', 'Hurl the lance', 'Release'],
  move: [1400, '响转残光', '移动鼠标', 'Sonído trail', 'Move'],
  arrival: [1650, '黑腔启门', '进入文档', 'Garganta', 'Enter document'],
  departure: [1330, '归于虚无', '离开文档', 'Return to ash', 'Leave document'],
  double: [1100, '超速再生', '双击', 'Regeneration', 'Double-click'],
  combo: [1160, '虚弹三连', '快速三击', 'Bala salvo', 'Triple-click'],
  cascade: [1630, '月光枪雨', '快速五击', 'Luz de la Luna', 'Five clicks'],
  flick: [695, '响转瞬斩', '快速划过', 'Sonído cut', 'Flick'],
  stroke: [970, '尾鞭横扫', '在空白处拖动', 'Látigo', 'Drag on blank space'],
  wheel: [925, '灵压之雨', '滚动滚轮', 'Black rain', 'Scroll'],
  dwell: [1510, '碧痕垂泪', '停留一秒', 'Jade tear', 'Hover a second'],
  heading: [1230, '骨刃出鞘', '点击小标题或引用', 'Bare blade', 'Click heading or quote'],
  selection: [900, '探查回声', '选中文字', 'Pesquisa', 'Select text'],
  all: [1820, '虚圈天盖', '全选', 'Sky over Hueco Mundo', 'Select all'],
  input: [555, '落墨成砂', '输入文字', 'Ink to sand', 'Type'],
  task: [990, '钢皮结晶', '勾选任务', 'Hierro', 'Check a task'],
  save: [1350, '四刃刻印', '保存修改', 'Seal of four', 'Save'],
  milestone: [2140, '虚夜宫浮现', '每写千字', 'Las Noches', '1,000 characters'],
  focus: [1840, '月下静域', '进入专注模式', 'Still moon', 'Enter focus mode'],
  cuatro: [1560, '第四十刃', '', 'Cuatro Espada', ''],
  cero: [1620, '苍翠虚闪', '', 'Emerald beam', ''],
  murcielago: [1890, '黑翼大魔', '', 'Black wings', ''],
  lanza: [1910, '雷霆之枪', '', 'Lightning lance', ''],
  corazon: [2180, '心之所在', '', 'The heart', '']
} as const

export type Action = keyof typeof effects
export interface Cast extends Point {
  radius: number
  angle?: number
  rows?: Rect[]
}
