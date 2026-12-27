import type { Point } from '../canvas'
import type { Rect } from './effects'

export interface Input extends Point {
  name: string
  device: string
  modified: boolean
  shift: boolean
  buttons: number
  button: number
  detail: number
  kind?: string
  dx: number
  dy: number
  checked?: boolean
  box?: Rect
}

export interface Heading {
  slot: number
  art: Rect
}

type Message =
  | { type: 'event'; value: Input }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'selection'; value: { collapsed: boolean; rows: Rect[] } }
  | { type: 'celebrate'; value: 'save' | 'heading' | 'milestone' }
  | { type: 'focus' | 'blur' | 'scroll' | 'progress' }

type Switch = 'click' | 'scene' | 'hover' | 'writing' | 'charge' | 'wheel' | 'flick' | 'circle' |
  'dwell' | 'stroke' | 'middle' | 'arrival' | 'departure' | 'combo' | 'selection' | 'pause' | 'reduce'

export interface Plugin {
  layer: 'motion' | 'background' | 'interaction' | 'gallery'
  settings: Record<Switch, boolean> & { level: 'full' | 'gentle' | 'off'; themeMotion: 'full' | 'gentle' }
  locale: string
  media: Record<string, string>
  slot?: number
  send: (type: 'cue' | 'close', value?: string) => void
  listen: (receive: (message: Message) => void) => void
}
