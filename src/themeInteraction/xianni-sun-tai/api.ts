import type { Box } from './effects'
import type { Point } from '../canvas'

export type Heading = { art: Box; slot: number }
export interface Input extends Point {
  name: string
  button: number
  buttons: number
  device: string
  kind?: string
  modified: boolean
  active: boolean
  dx: number
  dy: number
  checked?: boolean
}
type Flag =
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
  | 'click'
  | 'scene'
  | 'hover'
  | 'writing'
type Message =
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'event'; value: Input }
  | { type: 'selection'; value: { rows: Box[]; collapsed: boolean } }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'celebrate'; value: 'save' | 'milestone' }
  | { type: 'scroll' | 'blur' | 'focus' | 'progress'; value?: number }

export interface Plugin {
  layer: 'motion' | 'background' | 'interaction' | 'gallery'
  locale?: string
  settings: Record<Flag, boolean> & {
    themeMotion: string
    level: string
    reduce: boolean
    pause: boolean
  }
  listen: (fn: (message: Message) => void) => void
  send: (type: 'cue' | 'close', value?: string) => void
}

export function sizeCanvas(canvas: HTMLCanvasElement, w: number, h: number) {
  const scale = Math.min(2, devicePixelRatio, Math.sqrt(3200000 / Math.max(1, w * h)))
  canvas.width = Math.ceil(w * scale)
  canvas.height = Math.ceil(h * scale)
  canvas.style.width = w + 'px'
  canvas.style.height = h + 'px'
  const ctx = canvas.getContext('2d')!
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  return ctx
}
