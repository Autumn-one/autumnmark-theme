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
  send: (type: 'cue' | 'close', cue?: 'tap' | 'scene' | 'wheel' | 'circle' | 'middle' | 'task' | 'save' | 'milestone') => void
}

export const chapters = ['mistress', 'fan', 'smile', 'dream', 'plumes', 'veil'] as const
export const chapterNames = {
  zh: ['雀阴堂主', '玄扇敛光', '笑里藏锋', '六欲入梦', '赤羽临风', '碧幕护心'],
  en: ['Mistress of Queyin', 'Under the Fan', 'A Knowing Smile', 'Six Desires', 'Scarlet Plumes', 'The Azure Ward']
}
export type Chapter = typeof chapters[number]
export type Action = Chapter | 'clockwise' | 'counterclockwise' | 'click' | 'context' | 'middle' | 'charge' |
  'release' | 'move' | 'arrival' | 'departure' | 'double' | 'combo' | 'flick' | 'stroke' | 'wheel' |
  'selection' | 'dwell' | 'input' | 'task' | 'save' | 'milestone' | 'focus' | 'all'

export interface Cast extends Point {
  radius: number
  angle?: number
  rows?: Box[]
  power?: number
}
