import { responseCanvas } from '../../src/themeInteraction/canvas'
import { distance, type Sample } from '../../src/themeInteraction/pointerPath'
import { dragon } from '../../src/themeInteraction/ten-crowns/dragon'
import { clamp, gold, ink, star } from '../../src/themeInteraction/ten-crowns/light'
import type { Pen, Rect } from './api'
import { blade, blue, bronze } from './signs'

export function trails(host: HTMLElement, full: boolean) {
  const points: (Sample & { marked: boolean })[] = []
  let spacing = 0
  let stroke = false
  let pen: Pen | undefined
  let frame = 0
  let rows: Rect[] = []
  let since = 0

  function reset() {
    cancelAnimationFrame(frame)
    frame = 0
    points.length = 0
    spacing = 0
    rows = []
    pen?.canvas.remove()
    pen = undefined
  }

  function render(now: number) {
    frame = 0
    const c = pen
    if (!c) return
    const life = stroke ? 625 : 395
    while (points.length && now - points[0].time >= life) points.shift()
    if (now - since > 800) rows = []
    const last = points.at(-1)
    if (!rows.length && !last) {
      reset()
      return
    }
    c.clearRect(0, 0, innerWidth, innerHeight)
    c.save()
    c.lineCap = 'round'
    for (const [i, p] of points.entries()) {
      const a = points[i - 1] ?? p
      const f = clamp((now - p.time) / life)
      c.globalAlpha = (1 - f) * (full ? .95 : .64)
      c.beginPath()
      c.moveTo(a.x, a.y)
      c.lineTo(p.x, p.y)
      ink(c, stroke ? bronze : blue, (stroke ? 5 : 2.8) * (1 - f))
      ink(c, '#ffe59b', (stroke ? 2 : 1) * (1 - f))
      if (p.marked && !stroke) {
        const angle = Math.atan2(p.y - a.y, p.x - a.x)
        blade(c, p.x, p.y + 24 * f, angle + f * 3, (full ? 10 : 6) * (1 - f), i % 2 === 0)
      }
    }
    if (last) {
      const strength = 1 - clamp((now - last.time) / life)
      c.globalAlpha = strength
      if (stroke && points.length > 4) {
        dragon(c, u => {
          const index = u * (points.length - 1)
          const low = Math.floor(index)
          const a = points[low]
          const b = points[low + 1] ?? a
          return { x: a.x + (b.x - a.x) * (index - low), y: a.y + (b.y - a.y) * (index - low) }
        }, full ? 6 : 4, gold, now * .01)
      }
      star(c, last.x, last.y, 11 * strength, gold)
    }
    const f = clamp((now - since) / 800)
    c.globalAlpha = (1 - f) * .87
    for (const [x,y,w,h] of rows) {
      const end = x + w * Math.min(1, f * 2.45)
      c.fillStyle = bronze
      c.fillRect(x, y + h, end - x, 1.4)
      blade(c, end, y + h, -.62, 8)
    }
    c.restore()
    frame = requestAnimationFrame(render)
  }

  function queue(kind: string) {
    if (!pen) pen = responseCanvas(innerWidth, innerHeight, kind, full ? 1280000 : 800000, host)
    if (!pen) return
    pen.canvas.dataset.response = kind
    if (!frame) frame = requestAnimationFrame(render)
  }

  return {
    reset,
    follow(p: Sample, drag: boolean) {
      const last = points.at(-1)
      if (last && (stroke !== drag || p.time - last.time > 130)) points.length = 0
      else if (last) spacing += distance(last, p)
      stroke = drag
      const marked = !points.length || spacing > (full ? 24 : 38)
      if (marked) spacing = 0
      points.push({ ...p, marked })
      if (points.length > 84) points.shift()
      queue(drag ? 'stroke' : 'hover')
    },
    select(boxes: Rect[]) {
      rows = boxes.filter(([, , width]) => width > 3).slice(-48)
      since = performance.now()
      if (rows.length) queue('selection')
    }
  }
}
