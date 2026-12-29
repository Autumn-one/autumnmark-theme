import { type Point, responseCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp, type Rect } from './api'
import { feather, flare, ramp } from './paint'
import { spire } from './thunder'

export function trails(host: HTMLElement) {
  let path: (Sample & { accent: boolean; blue: boolean })[] = []
  let spacing = 0
  let stroke = false
  let last: Point | undefined
  let c: CanvasRenderingContext2D | undefined
  let frame = 0
  let rows: Rect[] = []
  let since = 0

  function reset() {
    cancelAnimationFrame(frame)
    frame = 0
    path = []
    rows = []
    spacing = 0
    last = undefined
    c?.canvas.remove()
    c = undefined
  }

  function render(now: number) {
    frame = 0
    if (!c) return
    const lifetime = stroke ? 680 : 530
    path = path.filter(p => now - p.time < lifetime)
    if (now - since > 830) rows = []
    if (!rows.length && !path.length) {
      reset()
      return
    }
    c.clearRect(0, 0, innerWidth, innerHeight)
    c.save()
    c.lineCap = 'round'
    for (let i = 0; i < path.length; i++) {
      const p = path[i]
      const a = path[i - 1]
      const age = clamp((now - p.time) / lifetime)
      c.globalAlpha = 1 - age
      if (a) {
        c.beginPath()
        c.moveTo(a.x, a.y)
        c.lineTo(p.x, p.y)
        c.strokeStyle = stroke ? '#1f5e94da' : '#0c6470aa'
        c.lineWidth = (stroke ? 6 : 3.2) * (1 - age)
        c.stroke()
        c.strokeStyle = '#fff3b4'
        c.lineWidth = (stroke ? 2.3 : 1) * (1 - age)
        c.stroke()
      }
      if (p.accent) {
        const angle = a ? Math.atan2(p.y - a.y, p.x - a.x) : -.6
        if (stroke) spire(c, p.x, p.y, 6 + 16 * age, 3.8, angle + .64)
        else feather(c, p.x + 5 * Math.sin(5 * age), p.y + age * 21, angle + age * 1.3, 18, p.blue)
      }
    }
    if (path.length && last) {
      flare(c, last.x, last.y, 10)
    }
    const f = clamp((now - since) / 830)
    c.globalAlpha = (1 - f) * .87
    for (const [x, y, w, h] of rows) {
      const end = x + w * Math.min(1, f * 2.5)
      c.fillStyle = ramp(c, x, y, end, y, '#16426a', '#59c6cc', '#dc9637')
      c.fillRect(x, y + h, end - x, 1.3)
      flare(c, end, y + h, w > 39 ? 9 : 5, '#12aabd')
    }
    c.restore()
    frame = requestAnimationFrame(render)
  }

  function queue(kind: string) {
    if (!c) c = responseCanvas(innerWidth, innerHeight, kind, 1200000, host)
    if (!c) return
    c.canvas.dataset.response = kind
    if (!frame) frame = requestAnimationFrame(render)
  }

  return {
    reset,
    follow(p: Sample, drag: boolean) {
      if (stroke !== drag || (last && Math.hypot(p.x - last.x, p.y - last.y) > 145)) path = []
      stroke = drag
      spacing += last ? Math.hypot(p.x - last.x, p.y - last.y) : 0
      const accent = !path.length || spacing > (drag ? 21 : 33)
      if (accent) spacing = 0
      path.push({ ...p, accent, blue: Math.floor(p.time / 80) % 2 === 0 })
      if (path.length > 88) path.shift()
      last = p
      queue(drag ? 'stroke' : 'hover')
    },
    select(boxes: Rect[]) {
      rows = boxes.filter(([, , width]) => width > 3).slice(-52)
      since = performance.now()
      if (rows.length) {
        path = []
        queue('selection')
      }
    }
  }
}
