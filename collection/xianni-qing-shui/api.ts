export type Rect = [number, number, number, number]
export interface Heading { slot: number; art: Rect }

export interface Input {
  name: string
  active: boolean
  x: number
  y: number
  device: string
  buttons: number
  button: number
  kind?: string
  checked?: boolean
  modified: boolean
  shift: boolean
  dx: number
  dy: number
}

type Message =
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'event'; value: Input }
  | { type: 'selection'; value: { rows: Rect[]; collapsed: boolean } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'celebrate'; value: 'save' | 'milestone' | 'heading' }
  | { type: 'blur' | 'focus' | 'scroll'; value: undefined }

type Flag = 'click' | 'charge' | 'hover' | 'combo' | 'circle' | 'scene' | 'dwell' | 'middle'
  | 'flick' | 'arrival' | 'departure' | 'wheel' | 'stroke' | 'selection' | 'reduce' | 'writing' | 'pause'
type Level = 'off' | 'gentle' | 'full'

declare global {
  interface Window {
    themePlugin: {
      layer: 'motion' | 'background' | 'interaction' | 'gallery'
      settings: Record<Flag, boolean> & { level: Level; themeMotion: Level }
      locale: string
      media: Record<string, string>
      slot?: number
      listen(fn: (msg: Message) => void): void
      send(type: 'cue' | 'close', cue?: string): void
    }
  }
}

export const api = window.themePlugin
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export type Pen = CanvasRenderingContext2D

export function surface(host: HTMLElement, className: string) {
  const canvas = document.createElement('canvas')
  canvas.className = className
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:absolute;inset:0;pointer-events:none'
  host.append(canvas)
  const pen = canvas.getContext('2d')
  if (!pen) throw new Error('Canvas 2D unavailable')
  return pen
}

export function resize(pen: Pen, width: number, height: number) {
  const scale = Math.min(devicePixelRatio, 2, Math.sqrt(1800000 / Math.max(1, width * height)))
  const canvas = pen.canvas
  canvas.width = Math.ceil(width * scale)
  canvas.height = Math.ceil(height * scale)
  canvas.style.width = width + 'px'
  canvas.style.height = height + 'px'
  pen.setTransform(scale, 0, 0, scale, 0, 0)
}
