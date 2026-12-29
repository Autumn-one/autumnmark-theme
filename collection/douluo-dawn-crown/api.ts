export type Pen = CanvasRenderingContext2D
export type Rect = [number, number, number, number]
export type Heading = { art: Rect; slot: number }
export type Input = {
  name: string
  active: boolean
  x: number
  y: number
  button: number
  buttons: number
  modified: boolean
  shift: boolean
  device: string
  dx: number
  dy: number
  checked?: boolean
  kind?: string
  box?: Rect
}
type Message =
  | { type: 'layout'; value: { headings: Heading[] } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'selection'; value: { rows: Rect[]; collapsed: boolean } }
  | { type: 'event'; value: Input }
  | { type: 'celebrate'; value: 'save' | 'heading' | 'milestone' }
  | { type: 'blur' | 'scroll' | 'focus'; value: undefined }

type Toggle =
  | 'click'
  | 'scene'
  | 'hover'
  | 'charge'
  | 'middle'
  | 'circle'
  | 'stroke'
  | 'combo'
  | 'arrival'
  | 'departure'
  | 'wheel'
  | 'flick'
  | 'dwell'
  | 'writing'
  | 'selection'
  | 'pause'
  | 'reduce'
  | 'themeMotionReduce'
type Level = 'off' | 'gentle' | 'full'
type Plugin = {
  layer: 'interaction' | 'motion' | 'background' | 'gallery'
  settings: Record<Toggle, boolean> & { level: Level; themeMotion: Level }
  slot?: number
  locale: string
  media: Record<string, string>
  listen(fn: (message: Message) => void): void
  send(type: 'cue' | 'close', value?: string): void
}

declare global {
  interface Window {
    themePlugin: Plugin
  }
}
export const api = window.themePlugin
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')

export function surface(host: HTMLElement, name: string) {
  const el = document.createElement('canvas')
  el.className = name
  el.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  el.setAttribute('aria-hidden', 'true')
  const c = el.getContext('2d')
  if (!c) throw new Error('Canvas unavailable')
  host.append(el)
  return c
}

export function resize(c: Pen, w: number, h: number) {
  const ratio = Math.min(2, devicePixelRatio, Math.sqrt(2100000 / Math.max(1, w * h)))
  c.canvas.width = Math.ceil(w * ratio)
  c.canvas.height = Math.ceil(h * ratio)
  c.setTransform(ratio, 0, 0, ratio, 0, 0)
}
