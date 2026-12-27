import strings from '../../../collection/phantom/strings.json'
import { attach } from './interaction'
import { ambient } from './ambient'

export type Rect = [number, number, number, number]
export interface Layout {
  headings: { art: Rect; slot: number }[]
  editorWidth: string
}

export interface Input {
  name: string
  active: boolean
  x: number
  y: number
  device: string
  button: number
  buttons: number
  detail: number
  dx: number
  dy: number
  modified: boolean
  shift: boolean
  kind?: string
  checked?: boolean
}

type Message =
  | { type: 'layout'; value: Layout }
  | { type: 'event'; value: Input }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'selection'; value: { rows: Rect[]; collapsed: boolean } }
  | { type: 'document'; value: { previous: boolean } }
  | { type: 'celebrate'; value: string }
  | { type: 'blur' | 'scroll' | 'focus' | 'progress' }

type Switch = 'click' | 'scene' | 'charge' | 'middle' | 'circle' | 'dwell' | 'arrival' | 'departure'
  | 'wheel' | 'hover' | 'stroke' | 'flick' | 'combo' | 'selection' | 'writing' | 'reduce' | 'pause'

export interface Plugin {
  layer: 'interaction' | 'motion' | 'background' | 'gallery'
  settings: Record<Switch, boolean> & { level: 'gentle' | 'full' | 'off'; themeMotion: string }
  locale?: string
  translate?: (key: string) => string
  send: (name: 'cue', value: string) => void
  listen: (handler: (message: Message) => void) => void
}

const api = (window as Window & { themePlugin?: Plugin }).themePlugin
// Chromium gives a cross-origin frame an opaque canvas when its color scheme differs from the editor.
document.documentElement.style.colorScheme = 'dark'
if (api?.layer === 'gallery') {
  const labels = api.locale?.startsWith('zh') ? strings.zh : strings.en
  api.translate = key => {
    let value: unknown = labels
    for (const segment of key.split('.')) {
      if (!value || typeof value !== 'object') return key
      value = (value as Record<string, unknown>)[segment]
    }
    return typeof value === 'string' ? value : key
  }
} else if (api) {
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  if (api.layer === 'interaction') attach(api)
  else ambient(api, pane)
}
