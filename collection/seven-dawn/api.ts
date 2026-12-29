import type { Point } from '../../src/themeInteraction/canvas'

export type Box = [number, number, number, number]
export interface Heading {
  art: Box
  text: Box
  slot: number
}

export interface Gesture extends Point {
  name: string
  button: number
  buttons: number
  active: boolean
  modified?: boolean
  shift?: boolean
  device?: string
  checked?: boolean
  detail?: number
  dy: number
  dx: number
  kind?: string
  box?: Box
}

export type Settings = Record<
  'click' | 'scene' | 'hover' | 'writing' | 'charge' | 'wheel' | 'flick' | 'circle' | 'dwell' |
  'stroke' | 'middle' | 'arrival' | 'departure' | 'combo' | 'selection' | 'pause' | 'reduce',
  boolean
> & { level: 'off' | 'gentle' | 'full'; themeMotion: 'gentle' | 'full' }

type Message =
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'selection'; value: { rows: Box[]; collapsed: boolean } }
  | { type: 'event'; value: Gesture }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'celebrate'; value: 'save' | 'milestone' }
  | { type: 'progress'; value: number }
  | { type: 'scroll' | 'blur' | 'focus' }

export interface Plugin {
  layer: 'gallery' | 'motion' | 'background' | 'interaction'
  locale: string
  media: Record<string, string>
  slot?: number
  settings: Settings
  listen: (handle: (message: Message) => void) => void
  send: (type: 'cue' | 'close', cue?: string) => void
}

export const chapters = ['king', 'sea', 'altar', 'adversary', 'turn', 'offering', 'home'] as const
export const chapterNames = {
  zh: ['独守石国', '北海振翼', '西陵古祭', '黄羽临城', '轮回一瞬', '祭骨焚天', '雪尽归途'],
  en: ['The Stone Emperor', 'The Northern Sea', 'Altar of Xiling', 'The Golden Crane', 'Turn of Time', 'The Offering', 'The Road Home']
}

export type Chapter = typeof chapters[number]
export type Action = Chapter | 'clockwise' | 'counterclockwise' | 'click' | 'context' | 'middle' | 'charge' |
  'release' | 'move' | 'arrival' | 'departure' | 'double' | 'combo' | 'flick' | 'stroke' | 'wheel' |
  'selection' | 'dwell' | 'input' | 'task' | 'save' | 'milestone' | 'focus' | 'all'

export interface Cast extends Point {
  radius: number
  angle?: number
  rows?: Box[]
}
