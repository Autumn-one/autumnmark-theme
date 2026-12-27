import { loadDragon } from './dragon'
import { interactions } from './gestures'
import { motion } from './motion'
import { gallery } from './gallery'

export interface Chapter {
  slot: number
  art: number[]
}

export interface Pointer {
  name: string
  x: number
  y: number
  active: boolean
  button: number
  buttons: number
  detail: number
  device: string
  modified: boolean
  shift: boolean
  kind?: string
  checked?: boolean
  dx: number
  dy: number
}

type Message =
  | { type: 'active', value: boolean | 'hidden' }
  | { type: 'layout', value: { editorWidth: string, headings: Chapter[] } }
  | { type: 'event', value: Pointer }
  | { type: 'document', value: { previous: boolean, slot: number } }
  | { type: 'selection', value: { rows: number[][], collapsed: boolean } }
  | { type: 'celebrate', value: 'save' | 'milestone' | 'heading' }
  | { type: 'blur' | 'scroll' | 'focus' | 'progress', value: unknown }

type Flag = 'click' | 'hover' | 'scene' | 'charge' | 'wheel' | 'circle' | 'flick' | 'stroke' | 'dwell'
  | 'combo' | 'middle' | 'selection' | 'arrival' | 'departure' | 'writing' | 'reduce' | 'pause'

export interface Plugin {
  layer: 'background' | 'motion' | 'interaction' | 'gallery'
  locale: string
  slot: number
  settings: Record<Flag, boolean> & { level: 'off' | 'gentle' | 'full', themeMotion: 'gentle' | 'full' }
  media: Record<string, string>
  listen: (receive: (message: Message) => void) => void
  send: (type: 'cue' | 'close', cue?: string) => void
}

export function mount(api: Plugin) {
  // Chromium paints an opaque canvas when the sandbox and the dark editor use different color schemes.
  document.documentElement.style.colorScheme = 'dark'
  if (api.layer === 'interaction' || api.layer === 'gallery') {
    loadDragon(api.media['themeInteraction/ten-crowns/dragon.webp'])
    if (api.layer === 'gallery') gallery(api)
    else interactions(api)
  } else motion(api)
}
