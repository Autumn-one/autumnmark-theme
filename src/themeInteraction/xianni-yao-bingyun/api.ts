import type { Point } from '../canvas'

export interface Input extends Point {
  name: string
  device: string
  modified: boolean
  shift: boolean
  active: boolean
  buttons: number
  button: number
  detail: number
  kind?: string
  dx: number
  dy: number
  checked?: boolean
  box?: number[]
}

interface Heading {
  slot: number
  art: [number, number, number, number]
}

type Message =
  | { type: 'event'; value: Input }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'selection'; value: { collapsed: boolean; rows: number[][] } }
  | { type: 'celebrate'; value: 'save' | 'heading' | 'milestone' }
  | { type: 'progress'; value: number }
  | { type: 'focus' | 'blur' | 'scroll'; value?: undefined }

type Switch = 'click' | 'scene' | 'hover' | 'writing' | 'charge' | 'wheel' | 'flick' | 'circle' |
  'dwell' | 'stroke' | 'middle' | 'arrival' | 'departure' | 'combo' | 'selection' | 'pause' | 'reduce'

export interface API {
  layer: 'motion' | 'background' | 'interaction' | 'gallery'
  settings: Record<Switch, boolean> & { level: 'full' | 'gentle'; themeMotion: 'full' | 'gentle' }
  locale?: string
  media: Record<string, string>
  listen(fn: (message: Message) => void): void
  send(type: 'cue' | 'close', value?: string): void
}

export function loadCrest(api: API) {
  const image = new Image()
  image.src = api.media['assets/themes/yao-bingyun/crest.webp']
  return image
}
