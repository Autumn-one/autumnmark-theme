export type Rect = [number, number, number, number]
export type Heading = { art: Rect; slot: number }
export interface Point { x: number; y: number }

export interface Input extends Point {
  name: string
  active: boolean
  button: number
  buttons: number
  device: string
  modified: boolean
  shift: boolean
  dx: number
  dy: number
  kind?: string
  checked?: boolean
  box?: Rect
}

type Message =
  | { type: 'layout'; value: { headings: Heading[] } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'event'; value: Input }
  | { type: 'selection'; value: { collapsed: boolean; rows: Rect[] } }
  | { type: 'celebrate'; value: 'milestone' | 'heading' | 'save' }
  | { type: 'progress'; value: number }
  | { type: 'blur' | 'focus' | 'scroll'; value: undefined }

type Toggle = 'click' | 'scene' | 'hover' | 'writing' | 'charge' | 'middle' | 'wheel' |
  'circle' | 'arrival' | 'departure' | 'dwell' | 'flick' | 'stroke' | 'selection' | 'combo' |
  'reduce' | 'pause' | 'themeMotionReduce'
type Level = 'off' | 'gentle' | 'full'
export type Cue = 'tap' | 'scene' | 'story' | 'task' | 'heading' | 'save' | 'milestone' | 'wheel' | 'circle' | 'middle'
interface Plugin {
  layer: 'background' | 'motion' | 'interaction' | 'gallery'
  settings: Record<Toggle, boolean> & { level: Level; themeMotion: Level }
  locale: string
  slot: number
  media: Record<string, string>
  listen: (receive: (message: Message) => void) => void
  send: (type: 'close' | 'cue', value?: Cue) => void
}

declare global {
  interface Window { themePlugin: Plugin }
}

export const api = window.themePlugin
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export type Pen = CanvasRenderingContext2D

export function surface(parent: HTMLElement) {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  parent.append(canvas)
  const c = canvas.getContext('2d')
  if (!c) throw new Error('Canvas 2D unavailable')
  return c
}

export function resize(c: Pen, w: number, h: number) {
  const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2200000 / Math.max(1, w * h)))
  c.canvas.width = Math.ceil(w * ratio)
  c.canvas.height = Math.ceil(h * ratio)
  c.setTransform(ratio, 0, 0, ratio, 0, 0)
}
