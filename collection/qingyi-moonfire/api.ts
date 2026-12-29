export type Pen = CanvasRenderingContext2D
export type Point = { x: number; y: number }
export type Rect = [number, number, number, number]
export type Heading = { art: Rect; slot: number }
export type Cue = 'tap' | 'scene' | 'story' | 'task' | 'heading' | 'save' | 'milestone' | 'wheel' | 'middle' | 'circle'

export interface Input extends Point {
  name: string
  device?: string
  button?: number
  buttons?: number
  detail?: number
  dx?: number
  dy?: number
  active: boolean
  modified?: boolean
  shift?: boolean
  kind?: string
  checked?: boolean
  box?: Rect
}

type Flag = 'click' | 'hover' | 'scene' | 'writing' | 'charge' | 'wheel' | 'flick' | 'circle' |
  'dwell' | 'stroke' | 'middle' | 'arrival' | 'departure' | 'combo' | 'selection' | 'reduce' | 'pause' | 'themeMotionReduce'
type Level = 'off' | 'gentle' | 'full'
type Message =
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'selection'; value: { rows: Rect[]; collapsed: boolean } }
  | { type: 'event'; value: Input }
  | { type: 'celebrate'; value: 'save' | 'heading' | 'milestone' }
  | { type: 'blur' | 'focus' | 'scroll'; value: undefined }

interface Host {
  layer: 'background' | 'motion' | 'interaction' | 'gallery'
  settings: Record<Flag, boolean> & { level: Level; themeMotion: Level }
  media: Record<string, string>
  locale: string
  slot?: number
  send: (type: 'close' | 'cue', value?: Cue) => void
  listen: (fn: (message: Message) => void) => void
}

export const api = (window as Window & typeof globalThis & { themePlugin: Host }).themePlugin
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')

export function context(canvas: HTMLCanvasElement) {
  const pen = canvas.getContext('2d')
  if (!pen) throw new Error('Canvas 2D unavailable')
  return pen
}
