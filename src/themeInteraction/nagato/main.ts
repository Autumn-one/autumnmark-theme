import type { Point } from '../canvas'
import type { Rect } from './effects'
import { gallery } from './gallery'
import { interaction } from './input'
import { arc, basalt, crimson, gold, halo, mint, paper, pulse, rain, rainField, seed, spark, tau, type Pen } from './ink'

export interface Input extends Point {
  name: string
  active: boolean
  device: string
  button: number
  buttons: number
  modified: boolean
  shift: boolean
  detail: number
  dx: number
  dy: number
  kind?: string
  checked?: boolean
  box?: Rect
}

export interface Heading {
  art: Rect
  slot: number
}

type Message =
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'selection'; value: { collapsed: boolean; rows: Rect[] } }
  | { type: 'event'; value: Input }
  | { type: 'celebrate'; value: 'save' | 'milestone' | 'heading' }
  | { type: 'focus' | 'blur' | 'scroll' | 'progress' }

type Gesture = 'arrival' | 'departure' | 'click' | 'charge' | 'combo' | 'scene' | 'middle' | 'wheel' | 'flick'
  | 'circle' | 'dwell' | 'stroke' | 'hover' | 'writing' | 'selection'

export interface Plugin {
  layer: 'motion' | 'background' | 'interaction' | 'gallery'
  settings: Record<Gesture | 'pause' | 'reduce', boolean> & {
    level: 'off' | 'gentle' | 'full'
    themeMotion: 'full' | 'gentle'
  }
  locale: string
  slot?: number
  send: (type: 'cue' | 'close', value?: string) => void
  listen: (listener: (message: Message) => void) => void
}

function chapter(c: Pen, { art: [x, y, w, h], slot }: Heading, t: number, count: number) {
  if (!w || !h || y + h <= 0 || y >= innerHeight) return
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  c.translate(x, y)
  if (slot === 1 || slot === 3 || slot === 4) {
    c.globalAlpha = slot === 3 ? 0.24 : 0.46
    rainField(c, t, w, h, count * 4)
  }
  for (let i = 0; i < count; i++) {
    const p = (t * (0.13 + seed(i) * 0.15) + seed(i + 55)) % 1
    const left = seed(i + 11) * w
    const top = seed(i) * h
    c.save()
    c.globalAlpha = pulse(p) * 0.73
    if (slot === 1 && left < w * 0.51) {
      c.translate(left, h * (0.81 + seed(i) * 0.19))
      arc(c, p * 24, rain, 0.9, 0, tau, 0.23)
    } else if (slot === 2) {
      paper(c, w * (1 - p), top * 0.6 + 16 * Math.sin(p * tau), 3 + seed(i) * 4, p * 4)
    } else if (slot === 4) {
      spark(c, left + 60 * p, h * (1 - p), 1 + seed(i) * 3, crimson)
    } else if (slot === 5) {
      const a = 0.37 * tau + p * 1.55 + i * 0.032
      const r = w * (0.31 - p * 0.17)
      basalt(c, w * 0.75 + Math.cos(a) * r, h * 0.23 + Math.sin(a) * r * 0.81, 2 + seed(i) * 5, a * 5, i)
    } else if (slot === 6) {
      spark(c, left + Math.sin(p * tau) * 16, h * (1 - p), 2 + 4 * seed(i), i % 2 ? mint : gold)
    }
    c.restore()
  }
  c.restore()
}

function atmosphere(api: Plugin, pane: HTMLElement) {
  const canvas = document.createElement('canvas')
  canvas.className = 'theme-motion-scene'
  const pen = canvas.getContext('2d')
  if (!pen) return
  const c = pen
  pane.append(canvas)
  const background = api.layer === 'background'
  const count = api.settings.themeMotion === 'full' ? 21 : 9
  let headings: Heading[] = []
  let active = true
  let timer = 0

  function refresh() {
    clearTimeout(timer)
    if (!active || document.hidden) return
    if (canvas.width !== innerWidth || canvas.height !== innerHeight) {
      canvas.width = innerWidth
      canvas.height = innerHeight
    }
    c.clearRect(0, 0, innerWidth, innerHeight)
    const t = performance.now() / 1000
    if (background) {
      c.save()
      c.globalAlpha = 0.16
      halo(c, innerWidth * 0.98, innerHeight * 0.77, innerHeight * 0.48, '#514391', 0.74)
      rainField(c, t * 0.57, innerWidth, innerHeight, 60)
      c.restore()
    } else {
      if (!headings.length) return
      for (const heading of headings) chapter(c, heading, t, count)
    }
    timer = window.setTimeout(refresh, 50)
  }
  api.listen(message => {
    if (message.type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
      headings = message.value.headings
      if (!background || !timer) refresh()
    } else if (message.type === 'active') {
      active = message.value === true
      refresh()
    }
  })
  window.addEventListener('resize', refresh)
  document.addEventListener('visibilitychange', refresh)
}

export function mount(api: Plugin) {
  document.documentElement.style.colorScheme = 'dark'
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  if (api.layer === 'interaction') interaction(api, pane)
  else if (api.layer === 'gallery') gallery(api)
  else atmosphere(api, pane)
}
