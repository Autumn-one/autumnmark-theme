import type { Point } from '../canvas'

export type Box = [number, number, number, number]
export interface Heading {
  box: Box
  art: Box
  slot: number
}

export interface Input extends Point {
  name: string
  kind?: string
  active: boolean
  modified: boolean
  shift: boolean
  button: number
  buttons: number
  device: string
  detail: number
  dx: number
  dy: number
}

type Flag = 'click' | 'scene' | 'hover' | 'writing' | 'charge' | 'wheel' | 'flick' | 'circle' |
  'dwell' | 'stroke' | 'middle' | 'arrival' | 'departure' | 'combo' | 'selection' | 'pause' | 'reduce'

type Message =
  | { type: 'event'; value: Input }
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'selection'; value: { collapsed: boolean; rows: Box[] } }
  | { type: 'celebrate'; value: 'save' | 'milestone' }
  | { type: 'blur' | 'focus' | 'scroll' | 'progress' }

export interface Plugin {
  layer: 'interaction' | 'background' | 'motion' | 'gallery'
  settings: Record<Flag, boolean> & { level: 'off' | 'gentle' | 'full'; themeMotion: string }
  slot: number
  locale: string
  listen(fn: (event: Message) => void): void
  send(type: 'cue' | 'close', cue?: string): void
}
