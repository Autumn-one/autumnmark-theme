import type { Point } from '../../src/themeInteraction/canvas'

export type Rect = [number, number, number, number]
export type Heading = { art: Rect; slot: number }
export type Cue = 'tap' | 'scene' | 'story' | 'task' | 'save' | 'heading' | 'milestone' | 'wheel' | 'middle' | 'circle'

export interface Input extends Point {
  name: string
  active: boolean
  button: number
  buttons: number
  shift: boolean
  modified: boolean
  device: string
  kind?: string
  checked: boolean
  detail: number
  dy: number
  dx: number
}

type Message =
  | { type: 'event'; value: Input }
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'selection'; value: { rows: Rect[]; collapsed: boolean } }
  | { type: 'celebrate'; value: 'save' | 'heading' | 'milestone' }
  | { type: 'blur' | 'focus' | 'scroll' }

type Toggle = 'hover' | 'click' | 'charge' | 'middle' | 'scene' | 'circle' | 'wheel' | 'arrival'
  | 'departure' | 'dwell' | 'stroke' | 'flick' | 'combo' | 'selection' | 'writing' | 'reduce' | 'pause'
type Level = 'off' | 'gentle' | 'full'
interface Plugin {
  layer: 'interaction' | 'background' | 'motion' | 'gallery'
  settings: Record<Toggle, boolean> & { level: Level; themeMotion: Level }
  media: Record<string, string>
  locale: string
  slot: number
  listen: (handle: (message: Message) => void) => void
  send: (type: 'cue' | 'close', cue?: Cue) => void
}

export const api = (window as Window & typeof globalThis & { themePlugin: Plugin }).themePlugin
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export const art = ['rain', 'dawn', 'gravity', 'repulsion', 'rebirth'] as const

export function drawingSurface(parent: HTMLElement, name: string) {
  const el = document.createElement('canvas')
  el.className = name
  el.style.cssText = 'position:absolute;inset:0;pointer-events:none;width:100%;height:100%;max-height:none'
  el.setAttribute('aria-hidden', 'true')
  const ctx = el.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  parent.append(el)
  return ctx
}

export function resize(ctx: CanvasRenderingContext2D, width: number, height: number, budget = 1800000) {
  const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(budget / Math.max(1, width * height)))
  ctx.canvas.width = Math.ceil(width * ratio)
  ctx.canvas.height = Math.ceil(height * ratio)
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
}
