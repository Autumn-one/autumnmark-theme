export type Pen = CanvasRenderingContext2D
export type Box = [number, number, number, number]
export interface Cover {
  art: Box
  slot: number
}

export interface Input {
  name: string
  active: boolean
  x: number
  y: number
  dx: number
  dy: number
  button: number
  buttons: number
  detail?: number
  shift: boolean
  modified: boolean
  device: string
  kind?: string
  checked?: boolean
  box?: Box
}

type Reward = 'save' | 'heading' | 'milestone'
type Cue = Reward | 'tap' | 'circle' | 'scene' | 'story' | 'task' | 'wheel' | 'middle'
type Message =
  | { type: 'event'; value: Input }
  | { type: 'layout'; value: { headings: Cover[]; editorWidth: string } }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'celebrate'; value: Reward }
  | { type: 'selection'; value: { rows: Box[]; collapsed: boolean } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'scroll' | 'blur' | 'focus' | 'progress' }

type Level = 'off' | 'gentle' | 'full'
type Flag = 'click' | 'scene' | 'hover' | 'writing' | 'charge' | 'wheel' | 'flick' | 'circle' |
  'dwell' | 'stroke' | 'middle' | 'arrival' | 'departure' | 'combo' | 'selection' | 'reduce' | 'pause'

interface ThemePlugin {
  layer: 'interaction' | 'gallery' | 'background' | 'motion'
  settings: Record<Flag, boolean> & { level: Level; themeMotion: Level }
  locale?: string
  slot?: number
  media: Record<string, string>
  listen: (receive: (message: Message) => void) => void
  send: (message: 'cue' | 'close', value?: Cue) => void
}

declare global {
  interface Window { themePlugin: ThemePlugin }
}

export const api = window.themePlugin
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')

export function surface(host = document.body) {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  const pen = canvas.getContext('2d')
  if (!pen) throw new Error('Missing 2D context')
  host.append(canvas)
  return pen
}

export function resize(c: Pen, w = innerWidth, h = innerHeight) {
  const ratio = Math.min(2, devicePixelRatio, Math.sqrt(2400000 / Math.max(1, w * h)))
  c.canvas.width = Math.ceil(w * ratio)
  c.canvas.height = Math.ceil(h * ratio)
  c.setTransform(ratio, 0, 0, ratio, 0, 0)
  c.lineCap = c.lineJoin = 'round'
}
