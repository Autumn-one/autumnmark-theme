import type { Box } from './effects'
import type { Point } from '../canvas'

export interface Input extends Point {
  name: string
  button: number
  buttons: number
  detail: number
  active: boolean
  modified: boolean
  shift: boolean
  dx: number
  dy: number
  device: string
  kind?: string
  checked?: boolean
  box?: Box
}

export type Heading = { art: Box; slot: number }
type Message =
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'event'; value: Input }
  | { type: 'layout'; value: { editorWidth: string; headings: Heading[] } }
  | { type: 'selection'; value: { rows: Box[]; collapsed: boolean } }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'celebrate'; value: 'save' | 'milestone' | 'heading' }
  | { type: 'scroll' | 'blur' | 'focus' | 'progress'; value?: number }

type Setting =
  | 'charge'
  | 'circle'
  | 'hover'
  | 'middle'
  | 'flick'
  | 'stroke'
  | 'click'
  | 'wheel'
  | 'combo'
  | 'dwell'
  | 'scene'
  | 'writing'
  | 'selection'
  | 'arrival'
  | 'departure'
  | 'reduce'
  | 'pause'

export function bindEditorWidth(width: string) {
  document.documentElement.style.setProperty('--editor-area-width', width)
}

export interface Plugin {
  layer: 'gallery' | 'motion' | 'interaction' | 'background'
  locale: string
  slot?: number
  settings: Record<Setting, boolean> & { level: string; themeMotion: string }
  listen: (receive: (message: Message) => void) => void
  send: (type: 'close' | 'cue', cue?: string) => void
}
