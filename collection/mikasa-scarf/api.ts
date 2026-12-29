export type Point = { x: number; y: number }
export type Rect = [number, number, number, number]
export type Heading = { art: Rect; slot: number }
export type Pen = CanvasRenderingContext2D
export type Cue = 'tap' | 'scene' | 'task' | 'wheel' | 'circle' | 'middle' | 'save' | 'milestone' | 'heading'

export interface Input extends Point {
  name: string
  active: boolean
  device: string
  button: number
  buttons: number
  shift: boolean
  modified: boolean
  dx: number
  dy: number
  kind?: string
  checked?: boolean
  box?: Rect
}

type Message =
  | { type: 'event'; value: Input }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'selection'; value: { collapsed: boolean; rows: Rect[] } }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'celebrate'; value: 'save' | 'milestone' | 'heading' }
  | { type: 'blur' | 'focus' | 'scroll' }

type Flag = 'charge' | 'wheel' | 'flick' | 'circle' | 'dwell' | 'stroke' | 'middle' | 'arrival' | 'departure' |
  'combo' | 'selection' | 'click' | 'scene' | 'hover' | 'writing' | 'reduce' | 'pause' | 'themeMotionReduce'
type Level = 'off' | 'gentle' | 'full'

declare global {
  interface Window {
    themePlugin: {
      layer: 'interaction' | 'motion' | 'background' | 'gallery'
      locale: string
      slot?: number
      settings: Record<Flag, boolean> & { level: Level; themeMotion: Level }
      media: Record<string, string>
      send(kind: 'cue' | 'close', value?: Cue): void
      listen(callback: (message: Message) => void): void
    }
  }
}

export const api = window.themePlugin
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')

export function surface(name: string, host = document.body) {
  const canvas = document.createElement('canvas')
  canvas.className = name
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  host.append(canvas)
  return ctx
}

export function resize(c: Pen, width = innerWidth, height = innerHeight, budget = 1800000) {
  const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(budget / Math.max(1, width * height)))
  c.canvas.width = Math.ceil(width * ratio)
  c.canvas.height = Math.ceil(height * ratio)
  c.setTransform(ratio, 0, 0, ratio, 0, 0)
  c.lineJoin = c.lineCap = 'round'
}
