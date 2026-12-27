import type { Point } from '../canvas'

export type Box = [number, number, number, number]
export type Heading = { art: Box; slot: number }
export type Cue = 'wheel' | 'circle' | 'tap' | 'scene' | 'middle' | 'save' | 'milestone' | 'task' | 'heading'

export interface Input extends Point {
  name: string
  device: string
  modified: boolean
  shift: boolean
  buttons: number
  button: number
  detail: number
  dx: number
  dy: number
  kind?: string
  box?: Box
  checked?: boolean
}

type Notice =
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'document'; value: { previous: boolean } }
  | { type: 'selection'; value: { collapsed: boolean; rows: Box[] } }
  | { type: 'event'; value: Input }
  | { type: 'celebrate'; value: 'save' | 'milestone' | 'heading' }
  | { type: 'focus' | 'blur' | 'scroll' | 'progress' }

type Toggle = 'click' | 'scene' | 'hover' | 'charge' | 'middle' | 'flick' | 'combo' | 'stroke' | 'circle'
  | 'dwell' | 'wheel' | 'selection' | 'writing' | 'arrival' | 'departure' | 'reduce' | 'pause'

export interface Plugin {
  layer: 'motion' | 'background' | 'interaction' | 'gallery'
  settings: Record<Toggle, boolean> & { level: 'off' | 'gentle' | 'full'; themeMotion: 'gentle' | 'full' }
  locale?: string
  media: Record<string, string>
  slot?: number
  listen(listener: (message: Notice) => void): void
  send(type: 'cue' | 'close', value?: Cue): void
}

export interface Cast extends Point {
  radius?: number
  origin?: number
  angle?: number
  power?: number
  path?: Point[]
  rows?: Box[]
}

export const duration = {
  circle: 3180, reverseCircle: 3240, click: 800, context: 1220, middle: 2170, charge: 1140, release: 1680,
  double: 1060, combo: 1860, arrival: 1580, departure: 1490, hover: 640, stroke: 780, wheel: 1020,
  flick: 660, dwell: 1720, selection: 860, type: 530, save: 1220, reward: 1360
}
export type Effect = keyof typeof duration
export const chapters: Effect[] = ['arrival', 'circle', 'reverseCircle', 'release', 'dwell', 'departure']
