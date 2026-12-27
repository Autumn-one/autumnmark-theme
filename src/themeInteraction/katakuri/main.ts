import { interactions } from './input'
import { gallery } from './gallery'
import { scenery } from './scenery'

export interface PointerData {
  name: string
  x: number
  y: number
  button: number
  buttons: number
  device: string
  dx: number
  dy: number
  modified: boolean
  shift: boolean
  detail: number
  kind?: string
  checked?: boolean
  box?: number[]
}

export interface Layout {
  headings: { box: number[]; art: number[]; slot: number }[]
  editorWidth: string
}

type Message =
  | { type: 'event'; value: PointerData }
  | { type: 'layout'; value: Layout }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'selection'; value: { rows: number[][]; collapsed: boolean } }
  | { type: 'celebrate'; value: string }
  | { type: 'focus' | 'scroll' | 'blur' }

type Option = 'hover' | 'stroke' | 'charge' | 'click' | 'wheel' | 'circle' | 'middle' | 'flick' |
  'combo' | 'selection' | 'scene' | 'writing' | 'dwell' | 'arrival' | 'departure' | 'reduce' | 'pause'

export interface Plugin {
  settings: Record<Option, boolean> & { level: string; themeMotion: string }
  layer: 'gallery' | 'motion' | 'background' | 'interaction'
  locale: string
  send(key: string, value?: string): void
  listen(listener: (event: Message) => void): void
}

export function mount(api: Plugin) {
  // Chromium paints an opaque canvas when an embedded page uses a different color scheme from its host.
  document.documentElement.style.colorScheme = 'dark'
  if (api.layer === 'gallery') {
    gallery(api)
    return
  }
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  if (api.layer === 'interaction') interactions(api, pane)
  else scenery(api, pane)
}
