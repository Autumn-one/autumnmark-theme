import type { Point } from '../canvas'

export type Rect = [number, number, number, number]
export interface Cast extends Point {
  radius?: number
  angle?: number
  origin?: number
  power?: number
  path?: Point[]
  rows?: Rect[]
}
export interface Heading {
  slot: number
  box: Rect
  art: Rect
  text: Rect
}

export interface Input extends Point {
  name: string
  device: string
  buttons: number
  button: number
  detail: number
  modified: boolean
  shift: boolean
  dx: number
  dy: number
  kind?: string
  checked?: boolean
  box?: Rect
}

export type Message =
  | { type: 'event'; value: Input }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'document'; value: { previous: boolean } }
  | { type: 'selection'; value: { collapsed: boolean; rows: Rect[] } }
  | { type: 'celebrate'; value: 'save' | 'heading' | 'milestone' }
  | { type: 'blur' | 'focus' | 'scroll' | 'progress' }

type Switch = 'click' | 'scene' | 'hover' | 'writing' | 'charge' | 'wheel' | 'flick' | 'circle' |
  'dwell' | 'stroke' | 'middle' | 'arrival' | 'departure' | 'combo' | 'selection' | 'pause' | 'reduce'

export interface Plugin {
  layer: 'motion' | 'background' | 'interaction' | 'gallery'
  settings: Record<Switch, boolean> & { level: 'full' | 'gentle' | 'off'; themeMotion: 'full' | 'gentle' }
  locale: string
  slot?: number
  media: Record<string, string>
  send(type: 'cue' | 'close', value?: string): void
  listen(receive: (message: Message) => void): void
}

// Each entry pairs its duration in milliseconds with a drawing layer and two gallery labels.
export const techniques = {
  circle: [3450, 'cast', '顺时针 · 摩珂钵特摩', 'Clockwise · Mahapadma'],
  reverseCircle: [2960, 'cast', '逆时针 · 冰枪齐射', 'Counterclockwise · Lance volley'],
  click: [670, 'cast', '左击 · 碎冰', 'Click · Shatter'],
  context: [1400, 'cast', '右击 · 层叠冰壁', 'Right-click · Ice rampart'],
  middle: [1470, 'cast', '中键 · 破地巨角', 'Middle · Ice horn'],
  charge: [1280, 'cast', '蓄力 · 凝结冰核', 'Hold · Ice core'],
  release: [1800, 'cast', '松开 · 天坠冰陨', 'Release · Ice meteor'],
  double: [1080, 'cast', '双击 · 十字剑痕', 'Double-click · Crosscut'],
  combo: [1850, 'cast', '三连击 · 三重冰雹', 'Triple-click · Hailstorm'],
  arrival: [1820, 'edge', '进入 · 北境开道', 'Enter · Open the pass'],
  departure: [1450, 'edge', '离开 · 冰封城门', 'Leave · Seal the gates'],
  hover: [430, 'trail', '移动 · 霜迹', 'Move · Rime trail'],
  dwell: [1950, 'trail', '停留 · 六出冰花', 'Linger · Snow crystal'],
  stroke: [660, 'trail', '拖动 · 冰棘小径', 'Drag · Ice thorns'],
  flick: [720, 'dash', '快划 · 军刀出鞘', 'Flick · Draw the blade'],
  wheel: [1120, 'scroll', '滚轮 · 极北风雪', 'Scroll · Polar wind'],
  selection: [1040, 'ink', '选字 · 霜封', 'Select · Frost seal'],
  type: [460, 'ink', '输入 · 雪屑', 'Type · Snow dust'],
  save: [1400, 'ink', '保存 · 将军印', 'Save · Imperial seal'],
  reward: [1590, 'ink', '完成 · 授勋', 'Complete · Decoration'],
  frontier: [2450, 'cast', '北境凯旋 · 冰川拔地', 'Northern Front · Glacier'],
  jaegers: [2310, 'cast', '狩人集结 · 六骑军徽', 'The Jaegers · Six badges'],
  needles: [2260, 'cast', '白冰穿刺 · 冰枪骤雨', 'Ice Lance · Spear rain'],
  extract: [2690, 'cast', '摩珂钵特摩 · 魔神显现', 'Mahapadma · Demon’s Extract'],
  island: [2680, 'cast', '孤岛晨光 · 掌心冰莲', 'Island Dawn · Crystal lily']
} as const

export type Effect = keyof typeof techniques
export type Layer = (typeof techniques)[Effect][1]
export const chapters: Effect[] = ['frontier', 'jaegers', 'needles', 'extract', 'island']
