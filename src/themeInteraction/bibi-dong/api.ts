import type { Point } from '../canvas'

export type Rect = [number, number, number, number]
export interface Cast extends Point {
  radius?: number
  angle?: number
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

type Message =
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

// Duration in milliseconds, compositing layer, and the two gallery labels.
export const techniques = {
  circle: [3300, 'cast', '顺时针 · 死亡领域', 'Clockwise · Death Domain'],
  reverseCircle: [2980, 'cast', '逆时针 · 永恒之创', 'Counterclockwise · Eternal Wound'],
  click: [640, 'cast', '左击 · 蛛皇毒刺', 'Click · Venom fang'],
  context: [1260, 'cast', '右击 · 死亡蛛网束缚', 'Right-click · Web binding'],
  middle: [1360, 'cast', '中键 · 蛛刺破地', 'Middle · Ground spikes'],
  charge: [1350, 'cast', '蓄力 · 九镰归一', 'Hold · Ninefold charge'],
  release: [1620, 'cast', '松手 · 罗刹魔镰', 'Release · Rakshasa scythe'],
  double: [1520, 'cast', '双击 · 蛛皇分身', 'Double-click · Spider doubles'],
  combo: [1800, 'cast', '三连击 · 杀神领域', 'Triple-click · Deathgod Domain'],
  arrival: [1970, 'edge', '进入 · 九环临殿', 'Enter · Nine spirit rings'],
  departure: [1600, 'edge', '离开 · 不死之身', 'Leave · Undying spirit'],
  hover: [450, 'silk', '移动 · 引魂丝', 'Move · Soul silk'],
  dwell: [1750, 'silk', '停留 · 紫露垂丝', 'Dwell · Amethyst dew'],
  stroke: [640, 'silk', '拖动 · 织网', 'Drag · Weave'],
  flick: [680, 'dash', '快划 · 翡翠镰刃', 'Flick · Jade blade'],
  wheel: [1020, 'scroll', '滚轮 · 魂环潮汐', 'Scroll · Ring tide'],
  selection: [880, 'ink', '选字 · 金丝封印', 'Select · Silken seal'],
  type: [460, 'ink', '输入 · 碎晶', 'Type · Crystal dust'],
  save: [1220, 'ink', '保存 · 教皇印', 'Save · Imperial seal'],
  reward: [1470, 'ink', '完成 · 加冕', 'Complete · Coronation'],
  decree: [2250, 'cast', '临殿 · 权杖敕令', 'Hall · Imperial decree'],
  prison: [2420, 'cast', '蛛皇 · 毒网天牢', 'Death Spider · Silk prison'],
  abyss: [2450, 'cast', '噬魂 · 空间撕裂之深渊斩', 'Soul Eater · Abyssal rift'],
  eclipse: [2840, 'cast', '罗刹 · 九镰蚀日', 'Rakshasa · Eclipse'],
  dawn: [2580, 'cast', '晨曦 · 冠冕之外', 'Dawn · Beyond the crown']
} as const

export type Effect = keyof typeof techniques
export type Layer = (typeof techniques)[Effect][1]
export const chapters: Effect[] = ['decree', 'prison', 'abyss', 'eclipse', 'dawn']
