export type Pen = CanvasRenderingContext2D
export type Point = { x: number; y: number }
export type Rect = [number, number, number, number]
export type Heading = { art: Rect; slot: number }
export type Input = Point & {
  name: string
  active: boolean
  button: number
  buttons: number
  dy: number
  device: string
  shift: boolean
  modified: boolean
  kind?: string
  checked?: boolean
}

type Toggle = 'click' | 'charge' | 'middle' | 'circle' | 'hover' | 'wheel' | 'combo' | 'dwell' | 'arrival'
  | 'departure' | 'stroke' | 'flick' | 'writing' | 'selection' | 'scene' | 'reduce' | 'themeMotionReduce' | 'pause'
type Level = 'off' | 'gentle' | 'full'
type Message =
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'selection'; value: { rows: Rect[]; collapsed: boolean } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'event'; value: Input }
  | { type: 'celebrate'; value: 'save' | 'heading' | 'milestone' }
  | { type: 'focus' | 'blur' | 'scroll' }
declare global {
  interface Window {
    themePlugin: {
      layer: 'background' | 'motion' | 'interaction' | 'gallery'
      media: Record<string, string>
      locale: string
      slot: number
      settings: Record<Toggle, boolean> & { level: Level; themeMotion: Level }
      listen: (listener: (message: Message) => void) => void
      send: (type: 'cue' | 'close', value?: string) => void
    }
  }
}

export const api = window.themePlugin
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')

export function surface(parent: HTMLElement, name: string) {
  const canvas = document.createElement('canvas')
  canvas.className = name
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  canvas.ariaHidden = 'true'
  const pen = canvas.getContext('2d')
  if (!pen) throw new Error('Canvas unavailable')
  parent.append(canvas)
  fit(pen)
  return pen
}

export function fit(c: Pen) {
  const { clientWidth: w, clientHeight: h } = c.canvas
  const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(1650000 / Math.max(1, w * h)))
  c.canvas.width = Math.ceil(w * ratio)
  c.canvas.height = Math.ceil(h * ratio)
  c.setTransform(ratio, 0, 0, ratio, 0, 0)
  c.lineJoin = c.lineCap = 'round'
}
