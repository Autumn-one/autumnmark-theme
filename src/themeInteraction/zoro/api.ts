export type Heading = { art: number[]; slot: number }
export type Input = {
  name: string
  x: number
  y: number
  button: number
  buttons: number
  active: boolean
  shift: boolean
  modified: boolean
  device: string
  kind?: string
  checked?: boolean
  dx: number
  dy: number
  detail: number
}
type Message =
  | { type: 'event'; value: Input }
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'selection'; value: { rows: number[][]; collapsed: boolean } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'celebrate'; value: 'save' | 'milestone' | 'heading' }
  | { type: 'blur' | 'scroll' | 'focus'; value?: undefined }
export type Api = {
  layer: 'gallery' | 'motion' | 'background' | 'interaction'
  locale: string
  slot: number
  settings: {
    themeMotion?: string
    level: string
    pause: boolean
    reduce: boolean
    click: boolean
    hover: boolean
    scene: boolean
    writing: boolean
    arrival: boolean
    departure: boolean
    circle: boolean
    charge: boolean
    wheel: boolean
    dwell: boolean
    flick: boolean
    middle: boolean
    stroke: boolean
    combo: boolean
    selection: boolean
  }
  listen: (fn: (message: Message) => void) => void
  send: (type: 'cue' | 'close', value?: string) => void
}

export function surface(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d')
  if (!c) throw new Error('A 2D drawing context is required')
  const { width, height } = canvas.getBoundingClientRect()
  const ratio = Math.min(2, window.devicePixelRatio, Math.sqrt(2800000 / Math.max(1, width * height)))
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)
  c.scale(ratio, ratio)
  return c
}
