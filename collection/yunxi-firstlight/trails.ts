import { type Point, responseCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp, type Rect } from './api'
import { crystal, feather, flare, gold, lilac, pearl, star } from './jewels'

export function trails(host: HTMLElement) {
  let path: (Sample & { accent: boolean; pink: boolean })[] = []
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
    spacing = 0
    rows = []
    last = undefined
    c?.canvas.remove()
    c = undefined
  }

  function render(now: number) {
    frame = 0
    if (!c) return
    const lifetime = stroke ? 660 : 450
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
        c.strokeStyle = stroke ? '#ae6126ce' : '#9857d4aa'
        c.lineWidth = (stroke ? 5 : 2.8) * (1 - age)
        c.stroke()
        c.strokeStyle = stroke ? '#fff1a0' : '#ffeffd'
        c.lineWidth = (stroke ? 2.3 : 1) * (1 - age)
        c.stroke()
      }
      if (p.accent) {
        const angle = a ? Math.atan2(p.y - a.y, p.x - a.x) : -.6
        if (stroke) {
          crystal(c, p.x, p.y, 10, age * 4, angle)
          star(c, p.x + 7, p.y, 5, gold)
        } else {
          feather(c, p.x, p.y + age * 23, 17, angle + age * 2, p.pink)
        }
      }
    }
    if (path.length && last) {
      flare(c, last.x, last.y, 12, lilac)
      star(c, last.x, last.y, 7, pearl)
    }
    const f = clamp((now - since) / 830)
    c.globalAlpha = (1 - f) * .87
    for (const [x,y,w,h] of rows) {
      const end = x + w * Math.min(1, f * 2.5)
      c.fillStyle = lilac
      c.fillRect(x, y + h, end - x, 1.3)
      star(c, end, y + h, 7, gold)
      crystal(c, x, y + h, 5, f * 3, .5)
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
      if (stroke !== drag || p.time - (path.at(-1)?.time ?? 0) > 130) path = []
      stroke = drag
      spacing += last ? Math.hypot(p.x - last.x, p.y - last.y) : 0
      const accent = !path.length || spacing > (drag ? 40 : 28)
      if (accent) spacing = 0
      path.push({ ...p, accent, pink: Math.sin(p.time) > 0 })
      if (path.length > 88) path.shift()
      last = p
      queue(drag ? 'stroke' : 'hover')
    },
    select(boxes: Rect[]) {
      rows = boxes.filter(([, , width]) => width > 3).slice(-52)
      since = performance.now()
      if (rows.length) queue('selection')
    }
  }
}
