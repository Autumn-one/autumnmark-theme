import type { Point } from '../canvas'

export type Box = [number, number, number, number]
export interface Heading {
  box: Box
  art: Box
  slot: number
}

export interface Pointer extends Point {
  name: string
  button: number
  buttons: number
  device: string
  kind?: string
  checked?: boolean
  box?: Box
  modified: boolean
  shift: boolean
  dx: number
  dy: number
  detail: number
  active: boolean
}

type Message =
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'selection'; value: { collapsed: boolean; rows: Box[] } }
  | { type: 'event'; value: Pointer }
  | { type: 'progress'; value: number }
  | { type: 'celebrate'; value: 'heading' | 'save' | 'milestone' }
  | { type: 'blur' | 'scroll' | 'focus' }

type Switch = 'click' | 'scene' | 'hover' | 'writing' | 'charge' | 'wheel' | 'flick' | 'circle' |
  'dwell' | 'stroke' | 'middle' | 'arrival' | 'departure' | 'combo' | 'selection' | 'pause' | 'reduce'

export interface Plugin {
  layer: 'motion' | 'background' | 'interaction' | 'gallery'
  locale: string
  settings: Record<Switch, boolean> & { level: 'full' | 'gentle' | 'off' }
  listen(fn: (message: Message) => void): void
  send(type: 'cue' | 'close', value?: string): void
}
