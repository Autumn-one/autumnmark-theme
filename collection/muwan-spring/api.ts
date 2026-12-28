export type Rect = [number, number, number, number]
export interface Heading {
  art: Rect
  slot: number
}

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

type Message =
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'event'; value: Input }
  | { type: 'selection'; value: { collapsed: boolean; rows: Rect[] } }
  | { type: 'celebrate'; value: 'milestone' | 'heading' | 'save' }
  | { type: 'blur' | 'focus' | 'scroll'; value: undefined }

type Flag =
  | 'click'
  | 'hover'
  | 'scene'
  | 'charge'
  | 'middle'
  | 'circle'
  | 'arrival'
  | 'departure'
  | 'wheel'
  | 'combo'
  | 'dwell'
  | 'flick'
  | 'stroke'
  | 'writing'
  | 'selection'
  | 'reduce'
  | 'pause'
type Level = 'off' | 'gentle' | 'full'

interface Plugin {
  layer: 'interaction' | 'gallery' | 'background' | 'motion'
  settings: Record<Flag, boolean> & { level: Level; themeMotion: Level }
  locale: string
  slot: number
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
export type Pen = CanvasRenderingContext2D

export function surface(parent: HTMLElement, className: string) {
  const canvas = document.createElement('canvas')
  canvas.className = className
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText =
    'display:block;position:absolute;inset:0;max-height:none;max-width:none;pointer-events:none'
  parent.append(canvas)
  const c = canvas.getContext('2d')
  if (!c) throw new Error('Canvas 2D unavailable')
  return c
}

export function fit(c: Pen, w: number, h: number) {
  const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(1750000 / Math.max(1, w * h)))
  c.canvas.width = Math.ceil(w * ratio)
  c.canvas.height = Math.ceil(h * ratio)
  c.canvas.style.width = w + 'px'
  c.canvas.style.height = h + 'px'
  c.setTransform(ratio, 0, 0, ratio, 0, 0)
  c.lineJoin = 'round'
  c.lineCap = 'round'
}
