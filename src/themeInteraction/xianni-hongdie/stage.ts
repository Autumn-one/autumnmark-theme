import { responseCanvas, type Point } from '../canvas'
import { type Sample } from '../pointerPath'
import { butterfly, clamp, flare, gold, ice, line, petal, seed, shard, tau } from './art'
import { type Cast, type Spell, duration, paint } from './spells'

export interface Heading {
  art: number[]
  slot: number
}

export interface Input extends Point {
  name: string
  active: boolean
  device: string
  button: number
  buttons: number
  shift: boolean
  modified: boolean
  checked: boolean
  detail: number
  kind?: string
  box?: number[]
  dy: number
  dx: number
}

type Setting = 'click' | 'hover' | 'charge' | 'combo' | 'circle' | 'flick' | 'wheel' | 'stroke' |
  'middle' | 'arrival' | 'departure' | 'dwell' | 'selection' | 'scene' | 'writing' | 'pause' | 'reduce'

export interface Api {
  media: Record<string, string>
  layer: 'motion' | 'background' | 'interaction' | 'gallery'
  locale: string
  slot?: number
  settings: Record<Setting, boolean> & { level?: string, themeMotion?: string }
  send: (type: string, value?: string) => void
  listen: (fn: (message:
    | { type: 'event', value: Input }
    | { type: 'layout', value: { editorWidth: string, headings: Heading[] } }
    | { type: 'active', value: boolean | 'hidden' }
    | { type: 'document', value: { previous: boolean } }
    | { type: 'selection', value: { collapsed: boolean, rows: number[][] } }
    | { type: 'celebrate', value: string }
    | { type: 'scroll' | 'blur' | 'focus' | 'progress', value?: unknown }
  ) => void) => void
}

export function player(host: HTMLElement, full: boolean) {
  let active: Spell | undefined
  let frame = 0
  let canvas: HTMLCanvasElement | undefined
  let started = -Infinity

  function stop() {
    cancelAnimationFrame(frame)
    canvas?.remove()
    canvas = undefined
    active = undefined
  }

  function play(name: Spell, point: Point, cast: Cast = {}) {
    stop()
    const width = host.clientWidth
    const height = host.clientHeight
    if (!width || !height) return
    const radius = name === 'click' || name === 'writing' || name === 'dwell' ? 155 : name === 'double' ? 245 : Infinity
    const left = Math.max(0, point.x - radius)
    const top = Math.max(0, point.y - radius)
    const w = Math.min(width, point.x + radius) - left
    const h = Math.min(height, point.y + radius) - top
    if (w <= 0 || h <= 0) return
    const c = responseCanvas(w, h, name, 2200000, host)
    if (!c) return
    canvas = c.canvas
    canvas.dataset.design = 'hongdie'
    Object.assign(canvas.style, { position: 'absolute', left: left + 'px', top: top + 'px' })
    active = name
    started = performance.now()
    const edge = name === 'arrival' || name === 'departure'
    const absolute = edge || name === 'selection'
    const scale = full || absolute ? 1 : 0.76
    c.globalAlpha = full ? 1 : 0.78
    function draw(now: number) {
      if (!c) return
      const age = Math.max(0, now - started)
      if (age >= duration[name]) {
        stop()
        return
      }
      c.clearRect(0, 0, w, h)
      c.save()
      if (!absolute) c.translate(point.x - left, point.y - top)
      c.scale(scale, scale)
      paint(c, name, age, width, height, cast)
      c.restore()
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
  }
  return { play, stop, current: () => active, age: () => performance.now() - started }
}

export function silkTrail(host: HTMLElement, full: boolean) {
  let points: Sample[] = []
  let c: ReturnType<typeof responseCanvas>
  let frame = 0
  let dragging = false
  function stop() {
    cancelAnimationFrame(frame)
    c?.canvas.remove()
    c = undefined
    points = []
    frame = 0
  }
  function draw(now: number) {
    if (!c) return
    const life = dragging ? 720 : 390
    points = points.filter(p => now - p.time <= life)
    if (!points.length) {
      stop()
      return
    }
    c.clearRect(0, 0, host.clientWidth, host.clientHeight)
    const tip = points[points.length - 1]
    c.globalAlpha = Math.min(1, 1 - (now - tip.time) / life)
    c.beginPath()
    c.moveTo(points[0].x, points[0].y)
    for (let i = 1; i < points.length; i++) {
      const { x, y } = points[i]
      const last = points[i - 1]
      c.quadraticCurveTo(last.x, last.y, (last.x + x) / 2, (last.y + y) / 2)
    }
    line(c, dragging ? '#75dcff40' : '#ff315d4d', 4)
    line(c, dragging ? ice : gold, 0.9)
    for (let i = 0; i < points.length; i += full ? 2 : 4) {
      const p = points[i]
      const t = Math.max(0, now - p.time) / life
      const offset = 14 * Math.sin(p.x / 22 + t * 3)
      if (dragging) shard(c, p.x, p.y + 9, 21 * t, 3, offset / 27)
      else petal(c, p.x + t * offset, p.y + t * 21, 5 * (1 - t), t * 4 + p.x / 22)
    }
    if (!dragging && points.length > 2) {
      const a = points[Math.max(0, points.length - 6)]
      butterfly(c, a.x, a.y - 9, full ? 15 : 11, Math.atan2(tip.y - a.y, tip.x - a.x) + Math.PI / 2, now / 55)
    }
    frame = requestAnimationFrame(draw)
  }
  function add(p: Sample, stroke: boolean) {
    if (dragging !== stroke) stop()
    dragging = stroke
    points.push(p)
    if (points.length > 52) points.shift()
    if (frame) return
    c = responseCanvas(host.clientWidth, host.clientHeight, stroke ? 'stroke' : 'hover', 1300000, host)
    if (c) frame = requestAnimationFrame(draw)
  }
  return { add, stop }
}

// Face ellipses use the original 2172 × 724 pixels. Long titles crop the art around the CSS 74% 40% anchor.
const portraits: Partial<Record<number, { x: number, y: number, rx: number, ry: number }[]>> = {
  1: [{ x: 1634, y: 308, rx: 154, ry: 182 }],
  4: [{ x: 1626, y: 284, rx: 90, ry: 106 }],
  6: [{ x: 1682, y: 270, rx: 147, ry: 164 }],
  8: [{ x: 1718, y: 176, rx: 77, ry: 91 }],
  9: [{ x: 1361, y: 257, rx: 126, ry: 151 }, { x: 1882, y: 247, rx: 108, ry: 143 }],
  10: [{ x: 1706, y: 326, rx: 166, ry: 182 }]
}

function portraitBounds(slot: number, width: number, height: number) {
  const scale = Math.max(width / 2172, height / 724)
  return portraits[slot]?.map(face => ({
    x: (width - 2172 * scale) * 0.74 + face.x * scale,
    y: (height - 724 * scale) * 0.4 + face.y * scale,
    rx: face.rx * scale + 8,
    ry: face.ry * scale + 8
  })) ?? []
}

export function snow(api: Api) {
  const background = api.layer === 'background'
  const canvas = document.createElement('canvas')
  canvas.className = background ? 'am-air' : 'theme-motion-scene'
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'
  document.body.append(canvas)
  const c = canvas.getContext('2d')
  if (!c) return
  let headings: Heading[] = []
  let frame = 0
  let active = true
  let last = -Infinity
  const full = api.settings.themeMotion === 'full'

  function draw(now: number) {
    if (!c) return
    frame = requestAnimationFrame(draw)
    if (now - last < (full ? 40 : 66)) return
    last = now
    const w = innerWidth
    const h = innerHeight
    const ratio = Math.min(devicePixelRatio, Math.sqrt(1700000 / Math.max(1, w * h)))
    if (canvas.width !== Math.floor(w * ratio) || canvas.height !== Math.floor(h * ratio)) {
      canvas.width = Math.floor(w * ratio)
      canvas.height = Math.floor(h * ratio)
      c.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    c.clearRect(0, 0, w, h)
    const t = now / 1000
    if (background) {
      for (let i = 0; i < 64; i++) {
        const x = seed(i) * w + 32 * Math.cos(i + t * 0.38)
        const y = (seed(i + 8) * h + t * (10 + 21 * seed(i + 7))) % h
        c.globalAlpha = Math.abs(x / w - 0.5) * 0.85
        if (i % 11 === 0) petal(c, x, y, 6, i + t)
        else {
          c.fillStyle = ice
          c.beginPath()
          c.arc(x, y, 0.6 + seed(i), 0, tau)
          c.fill()
        }
      }
      return
    }
    for (const { art: [x, y, width, height], slot } of headings) {
      if (width < 1 || height < 1 || y + height <= 0 || y > h) continue
      c.save()
      c.translate(x, y)
      c.beginPath()
      c.rect(0, 0, width, height)
      c.clip()
      const faces = portraitBounds(slot, width, height)
      const light = [1, 3, 6, 9].includes(slot) ? ice : gold
      for (let i = 0; i < (full ? 32 : 17); i++) {
        const u = (seed(i) + t * (0.052 + 0.06 * seed(i + 1))) % 1
        const px = width * (0.12 + 0.92 * u)
        const py = height * (seed(i + 5) + 0.12 * Math.sin(t * 0.9 + i))
        c.globalAlpha = Math.sin(Math.PI * u) * (full ? 0.85 : 0.57)
        for (const face of faces) {
          const distance = Math.hypot((px - face.x) / face.rx, (py - face.y) / face.ry)
          c.globalAlpha *= clamp((distance - 1) * 3)
        }
        if (c.globalAlpha === 0) continue
        if (i % 6 === 0) petal(c, px, py, 3 + 3 * seed(i + 12), t + i)
        else flare(c, px, py, 1.4 + seed(i) * 2.6, light)
      }
      c.restore()
    }
  }

  function refresh() {
    cancelAnimationFrame(frame)
    if (active && !document.hidden && (background || headings.length)) frame = requestAnimationFrame(draw)
    else c?.clearRect(0, 0, innerWidth, innerHeight)
  }
  document.addEventListener('visibilitychange', refresh)
  api.listen(({ type, value }) => {
    if (type === 'active') active = value === true
    else if (type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', value.editorWidth)
      headings = value.headings
    } else return
    refresh()
  })
}
