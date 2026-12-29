export type Rect = [number, number, number, number]
export type Heading = { art: Rect; slot: number }
export type Pen = CanvasRenderingContext2D
export type Cue = 'tap' | 'task' | 'circle' | 'middle' | 'wheel' | 'scene' | 'story' | 'heading' | 'milestone' | 'save'
export interface Input {
  name: string
  x: number
  y: number
  active: boolean
  device?: string
  shift?: boolean
  modified?: boolean
  detail?: number
  button?: number
  buttons?: number
  dy?: number
  checked?: boolean
  kind?: string
  box?: Rect
}

type Message =
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'event'; value: Input }
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'selection'; value: { rows: Rect[]; collapsed: boolean } }
  | { type: 'celebrate'; value: 'save' | 'heading' | 'milestone' }
  | { type: 'blur' | 'scroll' | 'focus'; value: undefined }

type Flag = 'hover' | 'click' | 'charge' | 'middle' | 'combo' | 'dwell' | 'stroke' | 'flick' | 'scene' |
  'circle' | 'wheel' | 'arrival' | 'departure' | 'writing' | 'selection' | 'pause' | 'reduce' | 'themeMotionReduce'
type Level = 'off' | 'gentle' | 'full'

interface Plugin {
  layer: 'interaction' | 'motion' | 'background' | 'gallery'
  settings: Record<Flag, boolean> & { level: Level; themeMotion: Level }
  media: Record<string, string>
  locale: string
  slot: number
  send: (type: 'close' | 'cue', value?: Cue) => void
  listen: (fn: (event: Message) => void) => void
}

export const api = (window as Window & typeof globalThis & { themePlugin: Plugin }).themePlugin
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export const tau = Math.PI * 2
export const clamp = (n: number) => Math.max(0, Math.min(1, n))
export const ease = (n: number) => 1 - (1 - clamp(n)) ** 3

// All layers share the same phase when a frame is replayed or scrubbed in the gallery.
export function noise(i: number) {
  const n = Math.sin(i * 111.31 + 23.23) * 17351.17
  return n - Math.floor(n)
}
