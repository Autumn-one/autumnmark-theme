export type Rect = [number, number, number, number]
export type Heading = { art: Rect; slot: number }
export type Point = { x: number; y: number }
export type Pen = CanvasRenderingContext2D

export interface Input extends Point {
  name: string
  active: boolean
  button: number
  buttons: number
  modified: boolean
  shift: boolean
  device: string
  kind?: string
  dy: number
  checked?: boolean
  box?: Rect
}

type Message =
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'selection'; value: { collapsed: boolean; rows: Rect[] } }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'event'; value: Input }
  | { type: 'celebrate'; value: 'save' | 'heading' | 'milestone' }
  | { type: 'blur' | 'focus' | 'scroll'; value: undefined }

type Option = 'click' | 'charge' | 'hover' | 'middle' | 'circle' | 'flick' | 'stroke' | 'combo' |
  'wheel' | 'scene' | 'dwell' | 'arrival' | 'departure' | 'writing' | 'selection' | 'pause' |
  'reduce' | 'themeMotionReduce'
type Level = 'off' | 'gentle' | 'full'

declare global {
  interface Window {
    themePlugin: {
      layer: 'background' | 'motion' | 'interaction' | 'gallery'
      settings: Record<Option, boolean> & { level: Level; themeMotion: Level }
      media: Record<string, string>
      locale: string
      slot: number
      listen(listener: (message: Message) => void): void
      send(type: 'cue' | 'close', cue?: string): void
    }
  }
}

export const api = window.themePlugin
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')

export function surface(parent: HTMLElement, name: string) {
  const canvas = document.createElement('canvas')
  canvas.className = name
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  const pen = canvas.getContext('2d')
  if (!pen) throw new Error('Canvas rendering unavailable')
  parent.append(canvas)
  return pen
}

export function size(c: Pen, w = innerWidth, h = innerHeight) {
  const scale = Math.min(devicePixelRatio, 2, Math.sqrt(1650000 / Math.max(w * h, 1)))
  c.canvas.width = Math.ceil(w * scale)
  c.canvas.height = Math.ceil(h * scale)
  c.setTransform(scale, 0, 0, scale, 0, 0)
  c.lineCap = c.lineJoin = 'round'
}
