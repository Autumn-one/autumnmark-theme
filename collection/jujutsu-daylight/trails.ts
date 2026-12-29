import { type Point, responseCanvas } from '../../src/themeInteraction/canvas'
import type { Sample } from '../../src/themeInteraction/pointerPath'
import { api, clamp, type Pen, type Rect } from './api'
import { blue, cyan, flare, ink, line, red, star, violet } from './light'

interface Speck extends Sample { spark: boolean }

export function ribbon(c: Pen, points: Speck[], now: number, stroke: boolean) {
  c.save()
  c.lineCap = 'round'
  const opacity = c.globalAlpha
  const life = stroke ? 620 : 415
  for (let i = 0; i < points.length; i++) {
    const p = points[i]
    const before = points[i - 1]
    const age = clamp((now - p.time) / life)
    const k = 1 - age
    if (!k) continue
    const a = before ? Math.atan2(p.y - before.y, p.x - before.x) : -.4
    c.globalAlpha = opacity * k
    if (before) {
      const offset = (t: number) => Math.sin((now - t) * .025) * (stroke ? 3.5 : 5)
      for (const side of [-1, 1]) {
        c.beginPath()
        c.moveTo(before.x, before.y + side * offset(before.time))
        c.lineTo(p.x, p.y + side * offset(p.time))
        line(c, stroke ? side > 0 ? red : ink : side > 0 ? blue : violet, (stroke ? 4.3 : 2.2) * k)
        line(c, stroke ? '#ffebcf' : cyan, 1.1 * k)
      }
    }
    if (p.spark) {
      const y = p.y - age * 19 * Math.cos(p.time)
      star(c, p.x, y, 5 * k, stroke ? ink : blue, a + age, 1.65)
      star(c, p.x, y, 3 * k, '#fff', a)
    }
  }
  const last = points.at(-1)
  if (last) flare(c, last.x, last.y, stroke ? 8 : 6, stroke ? red : blue, -.3)
  c.restore()
}

export function trails(host: HTMLElement) {
  let path: Speck[] = []
  let previous: Point | undefined
  let spacing = 0
  let stroke = false
  let pen: Pen | undefined
  let frame = 0
  let rows: Rect[] = []
  let since = 0

  function reset() {
    cancelAnimationFrame(frame)
    frame = 0
    path = []
    rows = []
    previous = undefined
    spacing = 0
    pen?.canvas.remove()
    pen = undefined
  }

  function render(now: number) {
    frame = 0
    if (!pen) return
    path = path.filter(p => now - p.time < (stroke ? 620 : 415))
    if (now - since > 825) rows = []
    if (!rows.length && !path.length) {
      reset()
      return
    }
    pen.clearRect(0, 0, innerWidth, innerHeight)
    pen.globalAlpha = api.settings.level === 'full' ? 1 : .72
    ribbon(pen, path, now, stroke)
    const u = clamp((now - since) / 825)
    pen.globalAlpha = 1 - u
    for (const [x,y,w,h] of rows) {
      const end = x + w * Math.min(1, u * 2.8)
      pen.fillStyle = blue
      pen.fillRect(x, y + h, end - x, 1.3)
      star(pen, end, y + h, 7, violet)
      star(pen, x, y + h, 6, red)
    }
    frame = requestAnimationFrame(render)
  }

  function queue(kind: string) {
    if (!pen) pen = responseCanvas(innerWidth, innerHeight, kind, 1200000, host)
    if (!pen) return
    pen.canvas.dataset.response = kind
    if (!frame) frame = requestAnimationFrame(render)
  }

  return {
    reset,
    follow(p: Sample, drag: boolean) {
      if (stroke !== drag) path = []
      stroke = drag
      spacing += previous ? Math.hypot(p.x - previous.x, p.y - previous.y) : 0
      const spark = !path.length || spacing > 23
      if (spark) spacing = 0
      path.push({ ...p, spark })
      if (path.length > 88) path.shift()
      previous = p
      queue(drag ? 'stroke' : 'hover')
    },
    select(boxes: Rect[]) {
      rows = boxes.filter(([, , width]) => width > 3).slice(-52)
      since = performance.now()
      if (rows.length) queue('selection')
    }
  }
}
