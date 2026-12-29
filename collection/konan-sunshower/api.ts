import type { Point } from '../../src/themeInteraction/canvas'

export type Box = [x: number, y: number, width: number, height: number]
export type Heading = { art: Box; slot: number }
export type Layout = { headings: Heading[]; editorWidth: string }
export type Flags =
  | 'click'
  | 'scene'
  | 'hover'
  | 'writing'
  | 'charge'
  | 'wheel'
  | 'flick'
  | 'circle'
  | 'dwell'
  | 'stroke'
  | 'middle'
  | 'arrival'
  | 'departure'
  | 'combo'
  | 'selection'

export interface Input extends Point {
  name: string
  active?: boolean
  button?: number
  buttons?: number
  shift?: boolean
  modified?: boolean
  device?: string
  detail?: number
  dx: number
  dy: number
  kind?: string
  box?: Box
  checked?: boolean
}

type Message =
  | { type: 'layout'; value: Layout }
  | { type: 'selection'; value: { rows: Box[]; collapsed: boolean } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'event'; value: Input }
  | { type: 'celebrate'; value: 'save' | 'milestone' | 'heading' }
  | { type: 'scroll' | 'focus' | 'blur' }

export interface Plugin {
  layer: 'interaction' | 'motion' | 'background' | 'gallery'
  settings: Record<Flags, boolean> & {
    level?: 'gentle' | 'full' | 'off'
    reduce?: boolean
    pause?: boolean
    themeMotion?: 'gentle' | 'full' | 'off'
  }
  locale?: string
  slot?: number
  media: Record<string, string>
  send(type: 'cue' | 'close', cue?: string): void
  listen(fn: (message: Message) => void): void
}
