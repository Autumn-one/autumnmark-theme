import { interaction } from './interaction'
import { motion } from './motion'
import { gallery } from './gallery'
import type { Point } from '../canvas'

type Toggle = 'click' | 'scene' | 'writing' | 'hover' | 'wheel' | 'stroke' | 'flick' | 'combo' |
  'middle' | 'dwell' | 'charge' | 'arrival' | 'departure' | 'selection' | 'circle' | 'pause' | 'reduce'

export interface Input extends Point {
  name: string
  device: string
  active: boolean
  modified: boolean
  shift: boolean
  buttons: number
  button: number
  detail: number
  kind?: string
  checked?: boolean
  dx: number
  dy: number
}

export interface Heading {
  art: number[]
  slot: number
}

type Message =
  | { type: 'event'; value: Input }
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'selection'; value: { rows: number[][]; collapsed: boolean } }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'celebrate'; value: 'heading' | 'save' | 'milestone' }
  | { type: 'focus' | 'blur' | 'scroll' | 'progress' }

export interface Plugin {
  layer: 'interaction' | 'background' | 'motion' | 'gallery'
  settings: Record<Toggle, boolean> & { level: 'gentle' | 'full' | 'off'; themeMotion: 'gentle' | 'full' }
  locale: string
  listen: (callback: (message: Message) => void) => void
  send: (name: 'close' | 'cue', value?: string) => void
}

export function surface(parent: HTMLElement, className: string) {
  const canvas = document.createElement('canvas')
  canvas.className = className
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  parent.append(canvas)
  const c = canvas.getContext('2d')
  if (!c) throw new Error('Canvas 2D unavailable')
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(3200000 / Math.max(1, w * h)))
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  resize()
  new ResizeObserver(resize).observe(canvas)
  return c
}

export function mount(api: Plugin) {
  // Chromium paints an opaque backdrop when the frame and the dark editor disagree.
  document.documentElement.style.colorScheme = 'dark'
  if (api.layer === 'gallery') {
    gallery(api)
    return
  }
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  if (api.layer === 'interaction') interaction(api, surface(pane, 'theme-response'), () => surface(pane, 'moon-crossing'))
  else motion(api, surface(pane, 'theme-motion-scene'))
}
