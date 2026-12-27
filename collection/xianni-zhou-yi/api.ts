export type Rect = [number, number, number, number]
export interface Heading { art: Rect; slot: number }

export interface Input {
  name: string
  x: number
  y: number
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
}

export type Message =
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'event'; value: Input }
  | { type: 'selection'; value: { collapsed: boolean; rows: Rect[] } }
  | { type: 'celebrate'; value: 'milestone' | 'heading' | 'save' }
  | { type: 'progress'; value: number }
  | { type: 'blur' | 'focus' | 'scroll'; value: undefined }

type Toggle = 'click' | 'hover' | 'scene' | 'charge' | 'middle' | 'circle' | 'arrival' | 'departure' |
  'wheel' | 'combo' | 'dwell' | 'flick' | 'stroke' | 'writing' | 'selection' | 'reduce' | 'pause'
type Level = 'off' | 'gentle' | 'full'
interface Plugin {
  layer: 'interaction' | 'gallery' | 'background' | 'motion'
  settings: Record<Toggle, boolean> & { level: Level; themeMotion: Level }
  locale: string
  slot: number
  listen: (fn: (message: Message) => void) => void
  send: (type: 'cue' | 'close', value?: string) => void
}

declare global {
  interface Window { themePlugin: Plugin }
}

export const api = window.themePlugin
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')

export function surface(parent: HTMLElement, className: string) {
  const canvas = document.createElement('canvas')
  canvas.className = className
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:absolute;inset:0;pointer-events:none'
  parent.append(canvas)
  const pen = canvas.getContext('2d')
  if (!pen) throw new Error('Rain Sword needs a 2D canvas')
  return pen
}

export function size(c: CanvasRenderingContext2D, width: number, height: number, limit = 1800000) {
  const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(limit / Math.max(1, width * height)))
  const canvas = c.canvas
  canvas.width = Math.ceil(width * ratio)
  canvas.height = Math.ceil(height * ratio)
  canvas.style.width = width + 'px'
  canvas.style.height = height + 'px'
  c.setTransform(ratio, 0, 0, ratio, 0, 0)
}
