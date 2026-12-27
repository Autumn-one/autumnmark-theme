import { atmosphere } from './atmosphere'
import { gallery } from './gallery'
import { interact } from './interact'

export type Rect = [number, number, number, number]
export interface Heading {
  slot: number
  art: Rect
  box: Rect
}

export interface Input {
  name: string
  x: number
  y: number
  dx: number
  dy: number
  button: number
  buttons: number
  device: string
  detail: number
  modified: boolean
  shift: boolean
  active: boolean
  kind?: string
  box?: Rect
  checked?: boolean
}

type Message =
  | { type: 'event'; value: Input }
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'celebrate'; value: string }
  | { type: 'selection'; value: { collapsed: boolean; rows: Rect[] } }
  | { type: 'scroll' | 'blur' | 'focus' }

type Flag =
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
  | 'reduce'
  | 'pause'

export interface Plugin {
  layer: 'motion' | 'interaction' | 'background' | 'gallery'
  settings: Record<Flag, boolean> & { level: 'off' | 'gentle' | 'full'; themeMotion: string }
  locale: string
  slot?: number
  listen(fn: (message: Message) => void): void
  send(type: 'cue' | 'close', value?: string): void
}

export function mount(api: Plugin) {
  // Chromium paints an opaque canvas behind an iframe whose color scheme differs from the document.
  document.documentElement.style.colorScheme = 'dark'
  if (api.layer === 'gallery') gallery(api)
  else if (api.layer === 'interaction') interact(api)
  else atmosphere(api)
}
