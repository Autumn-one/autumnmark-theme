import { gallery } from './gallery'
import { interact } from './gestures'
import { scenery } from './scenery'
import type { Point } from '../canvas'

type Rect = [number, number, number, number]
export interface Heading {
  slot: number
  art: Rect
}
type Option =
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
  | 'pause'
  | 'reduce'

export interface Input extends Point {
  name: string
  active: boolean
  device: string
  button: number
  buttons: number
  modified: boolean
  shift: boolean
  kind?: string
  checked?: boolean
  detail: number
  dx: number
  dy: number
}
type Message =
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'layout'; value: { editorWidth: string; headings: Heading[] } }
  | { type: 'selection'; value: { collapsed: boolean; rows: Rect[] } }
  | { type: 'event'; value: Input }
  | { type: 'celebrate'; value: 'save' | 'milestone' }
  | { type: 'scroll' | 'focus' | 'blur' | 'progress'; value: unknown }
export interface Plugin {
  layer: 'gallery' | 'background' | 'motion' | 'interaction'
  settings: Record<Option, boolean> & { level: 'off' | 'gentle' | 'full'; themeMotion: string }
  locale: string
  slot: number
  listen: (callback: (message: Message) => void) => void
  send: (type: 'cue' | 'close', value?: string) => void
}

export function mount(api: Plugin) {
  // Chromium paints an opaque canvas when the iframe and its dark host disagree on the color scheme.
  document.documentElement.style.colorScheme = 'dark'
  if (api.layer === 'gallery') {
    gallery(api)
  } else {
    const host = document.createElement('div')
    host.id = 'pane'
    document.body.append(host)
    if (api.layer === 'interaction') interact(api, host)
    else scenery(api, host)
  }
}
