import type { Point } from '../canvas'

type Rect = [number, number, number, number]
export interface Layout {
  headings: { art: Rect; box: Rect; slot: number }[]
  editorWidth: string
}
export interface Input extends Point {
  name: string
  active: boolean
  button: number
  buttons: number
  device: string
  modified?: boolean
  shift?: boolean
  detail: number
  kind?: string
  checked?: boolean
  dy: number
  dx: number
  box?: Rect
}
type Message =
  | { type: 'layout'; value: Layout }
  | { type: 'event'; value: Input }
  | { type: 'selection'; value: { collapsed: boolean; rows: Rect[] } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'celebrate'; value: 'save' | 'heading' | 'milestone' }
  | { type: 'progress'; value: number }
  | { type: 'scroll' | 'blur' | 'focus' }

type Flags = 'click' | 'scene' | 'writing' | 'charge' | 'hover' | 'circle' | 'stroke' | 'wheel' |
  'middle' | 'arrival' | 'departure' | 'dwell' | 'combo' | 'flick' | 'selection' | 'pause' | 'reduce'

export interface Plugin {
  layer: 'background' | 'motion' | 'interaction' | 'gallery'
  locale: string
  slot: number
  settings: Record<Flags, boolean> & { level: 'off' | 'gentle' | 'full'; themeMotion: 'full' | 'gentle' }
  listen: (callback: (message: Message) => void) => void
  send: (message: 'cue' | 'close', value?: string) => void
}

export function prepareLayer(layer: Plugin['layer']) {
  // A light child document in the dark editor gets an opaque white canvas from Chromium.
  document.documentElement.style.colorScheme = 'dark'
  if (layer === 'interaction') {
    const pane = document.createElement('div')
    pane.id = 'pane'
    document.body.append(pane)
  }
}
