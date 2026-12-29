import { type Point, responseCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { clamp, type Rect } from './api'
import { flash, gold, ice, scarlet, star, stroke as line, white } from './impact'

export function trails(host: HTMLElement) {
  let path: (Sample & { accent: boolean; cool: boolean })[] = []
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
    const lifetime = stroke ? 620 : 325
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
        line(c, stroke ? '#bb7a41ca' : '#ea41289c', (stroke ? 7 : 3.1) * (1 - age))
        line(c, stroke ? '#ffe4bf' : '#ffbe74', (stroke ? 3.2 : 1.15) * (1 - age))
      }
      if (!p.accent) continue
      const dir = a ? Math.atan2(p.y - a.y, p.x - a.x) : -.5
      if (stroke) {
        star(c, p.x, p.y, 10 * (1 - age), dir, gold)
      } else {
        c.save()
        c.translate(p.x, p.y - age * 18)
        c.rotate(dir + .5)
        for (let j = -1; j <= 1; j++) {
          c.beginPath()
          c.moveTo(-2, j * 3)
          c.lineTo(-6 - 11 * age, j * (4 + age * 9))
          line(c, j ? scarlet : p.cool ? ice : gold, 1.28)
        }
        c.restore()
      }
    }
    if (path.length && last) {
      flash(c, last.x, last.y, stroke ? 10 : 7, stroke ? gold : scarlet)
    }
    const f = clamp((now - since) / 830)
    c.globalAlpha = (1 - f) * .87
    for (const [x,y,w,h] of rows) {
      const end = x + w * Math.min(1, f * 2.5)
      c.fillStyle = scarlet
      c.fillRect(x, y + h, end - x, 1.3)
      flash(c, end, y + h, 6, gold)
      star(c, x, y + h, 5, f, white)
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
      if (stroke !== drag || p.time - (path.at(-1)?.time ?? 0) > 130) {
        path = []
        last = undefined
      }
      stroke = drag
      spacing += last ? Math.hypot(p.x - last.x, p.y - last.y) : 0
      const accent = !path.length || spacing > (drag ? 40 : 28)
      if (accent) spacing = 0
      path.push({ ...p, accent, cool: p.y < (last?.y ?? p.y) })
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
