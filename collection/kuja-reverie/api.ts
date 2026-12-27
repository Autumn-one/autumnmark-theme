export type Pen = CanvasRenderingContext2D
export type Rect = [number, number, number, number]
export interface Heading {
  art: Rect
  slot: number
}

export interface Input {
  name: string
  x: number
  y: number
  dx: number
  dy: number
  device: string
  button: number
  buttons: number
  detail?: number
  shift: boolean
  modified: boolean
  active: boolean
  kind?: string
  checked?: boolean
  box?: Rect
}

type Message =
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'event'; value: Input }
  | { type: 'selection'; value: { collapsed: boolean; rows: Rect[] } }
  | { type: 'celebrate'; value: 'save' | 'milestone' | 'heading' }
  | { type: 'focus' | 'scroll' | 'blur' | 'progress' }

type Toggle = 'charge' | 'circle' | 'click' | 'middle' | 'hover' | 'wheel' | 'flick' | 'dwell' |
  'arrival' | 'departure' | 'scene' | 'writing' | 'selection' | 'stroke' | 'combo' | 'reduce' | 'pause'
type Level = 'off' | 'gentle' | 'full'
export type Cue = 'tap' | 'scene' | 'story' | 'save' | 'milestone' | 'heading' | 'task' | 'wheel' | 'circle' | 'middle'
interface Plugin {
  layer: 'interaction' | 'motion' | 'background' | 'gallery'
  settings: Record<Toggle, boolean> & { level: Level; themeMotion: Level }
  locale: string
  slot: number
  media: Record<string, string>
  listen: (callback: (message: Message) => void) => void
  send: (type: 'cue' | 'close', value?: Cue) => void
}

declare global {
  interface Window { themePlugin: Plugin }
}

export const api = window.themePlugin
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')

export function surface(host: HTMLElement) {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  host.append(canvas)
  const pen = canvas.getContext('2d')
  if (!pen) throw new Error('Kuja Reverie requires Canvas 2D')
  return pen
}

export function size(pen: Pen, width: number, height: number) {
  const ratio = Math.min(2, devicePixelRatio, Math.sqrt(2100000 / Math.max(1, width * height)))
  pen.canvas.width = Math.ceil(width * ratio)
  pen.canvas.height = Math.ceil(height * ratio)
  pen.setTransform(ratio, 0, 0, ratio, 0, 0)
  pen.lineJoin = 'round'
  pen.lineCap = 'round'
}
