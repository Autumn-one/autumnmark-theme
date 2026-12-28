import type { Point } from '../canvas'

export type Box = [number, number, number, number]
export interface Heading {
  slot: number
  box: Box
  art: Box
  text: Box
}
export interface Origin extends Point {
  angle?: number
  radius?: number
  strength?: number
  path?: Point[]
  rows?: Box[]
}
export interface Input extends Point {
  name: string
  buttons: number
  button: number
  detail: number
  shift?: boolean
  modified?: boolean
  device?: string
  dx: number
  dy: number
  kind?: string
  box?: Box
  checked?: boolean
}

type Message =
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean } }
  | { type: 'event'; value: Input }
  | { type: 'selection'; value: { collapsed: boolean; rows: Box[] } }
  | { type: 'celebrate'; value: 'save' | 'heading' | 'milestone' }
  | { type: 'focus' | 'blur' | 'scroll' | 'progress' }

type Flag = 'pause' | 'reduce' | 'click' | 'scene' | 'hover' | 'writing' | 'charge' | 'wheel' | 'flick' |
  'circle' | 'dwell' | 'stroke' | 'middle' | 'arrival' | 'departure' | 'combo' | 'selection'

export interface Plugin {
  layer: 'interaction' | 'background' | 'motion' | 'gallery'
  media: Record<string, string>
  locale?: string
  slot?: number
  settings: Record<Flag, boolean> & { level: 'off' | 'full' | 'gentle'; themeMotion: 'gentle' | 'full' }
  listen(receive: (message: Message) => void): void
  send(type: 'close' | 'cue', value?: string): void
}

// Effects share a layer only when a new gesture should interrupt the previous one.
export const moves = {
  circle: [3100, 'spell', '顺时针 · 万叶飞花流', 'Clockwise · Storm of Leaves'],
  reverseCircle: [3800, 'spell', '逆时针 · 枯木逢春', 'Counterclockwise · Rebirth'],
  click: [730, 'spell', '左击 · 摘叶飞锋', 'Click · Leaf dart'],
  context: [1480, 'spell', '右击 · 藤萝缚影', 'Right-click · Vine snare'],
  middle: [2300, 'spell', '中键 · 九宫移魂', 'Middle click · Nine Palaces'],
  charge: [1400, 'spell', '蓄力 · 掌中凝碧', 'Hold · Gathering jade'],
  release: [1650, 'spell', '松手 · 千叶破空', 'Release · Leaf barrage'],
  double: [1500, 'spell', '双击 · 阴阳双叶', 'Double-click · Twin leaves'],
  combo: [1800, 'spell', '三连击 · 三重绞叶', 'Three clicks · Triple helix'],
  quintet: [1990, 'spell', '五连击 · 五行归木', 'Five clicks · Five elements'],
  arrival: [1950, 'edge', '进入 · 青藤开卷', 'Enter · Parting vines'],
  departure: [1490, 'edge', '离开 · 叶随风隐', 'Leave · Into the wind'],
  hover: [470, 'trail', '移动 · 叶脉牵丝', 'Move · Silk veins'],
  stroke: [720, 'trail', '拖动 · 画地生藤', 'Drag · Growing tendril'],
  flick: [730, 'wind', '快划 · 一叶封喉', 'Flick · Razor leaf'],
  dwell: [2080, 'trail', '停留 · 蝶栖指尖', 'Rest · A butterfly alights'],
  wheel: [1200, 'scroll', '滚轮 · 落叶回风', 'Scroll · Turning wind'],
  selection: [890, 'row', '选字 · 兰叶成笺', 'Select · Orchid underline'],
  type: [520, 'ink', '输入 · 新芽', 'Type · New shoots'],
  save: [1400, 'ink', '保存 · 木部印', 'Save · The Wood seal'],
  task: [1240, 'ink', '勾选 · 花信', 'Check · First bloom'],
  milestone: [1960, 'ink', '里程碑 · 叶上星河', 'Milestone · River of stars'],
  forest: [2400, 'spell', '卷壹 · 万叶飞花', 'I · Ten Thousand Leaves'],
  hall: [2740, 'spell', '卷贰 · 罗生堂下', 'II · Below Luosheng Hall'],
  wings: [2680, 'spell', '卷叁 · 木叶成蝶', 'III · Leaf Wings'],
  blades: [2200, 'spell', '卷肆 · 叶刃千重', 'IV · The Hidden Edge'],
  orchid: [2850, 'spell', '卷伍 · 紫兰无言', 'V · Silent Orchids']
} as const

export type Move = keyof typeof moves
export type Layer = (typeof moves)[Move][1]
export const chapters: Move[] = ['forest', 'hall', 'wings', 'blades', 'orchid']
