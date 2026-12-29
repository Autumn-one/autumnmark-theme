export type Rect = [number, number, number, number]
export type Heading = { art: Rect; slot: number }
export type Pen = CanvasRenderingContext2D
export interface Input {
  name: string
  active: boolean
  x: number
  y: number
  buttons: number
  button: number
  device: string
  shift: boolean
  modified: boolean
  dx: number
  dy: number
  checked?: boolean
  kind?: string
}

type Message =
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'selection'; value: { rows: Rect[]; collapsed: boolean } }
  | { type: 'event'; value: Input }
  | { type: 'celebrate'; value: 'save' | 'heading' | 'milestone' }
  | { type: 'blur' | 'scroll' | 'focus'; value: undefined }

type Toggle = 'click' | 'hover' | 'scene' | 'charge' | 'middle' | 'circle' | 'arrival' | 'departure' |
  'wheel' | 'combo' | 'dwell' | 'flick' | 'stroke' | 'writing' | 'selection' | 'pause' | 'reduce' | 'themeMotionReduce'
type Level = 'off' | 'gentle' | 'full'

declare global {
  interface Window {
    themePlugin: {
      layer: 'interaction' | 'gallery' | 'background' | 'motion'
      settings: Record<Toggle, boolean> & { level: Level; themeMotion: Level }
      media: Record<string, string>
      slot: number
      locale: string
      listen: (handler: (message: Message) => void) => void
      send: (type: 'cue' | 'close', value?: string) => void
    }
  }
}

export const api = window.themePlugin
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')

export function surface(host: HTMLElement, name: string) {
  const canvas = document.createElement('canvas')
  canvas.className = name
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  canvas.setAttribute('aria-hidden', 'true')
  const c = canvas.getContext('2d')
  if (!c) throw new Error('A canvas is required for Nine Leaves')
  host.append(canvas)
  return c
}

export function resize(c: Pen, width: number, height: number) {
  const scale = Math.min(2, devicePixelRatio, Math.sqrt(1850000 / Math.max(1, width * height)))
  c.canvas.width = Math.ceil(width * scale)
  c.canvas.height = Math.ceil(height * scale)
  c.setTransform(scale, 0, 0, scale, 0, 0)
}
