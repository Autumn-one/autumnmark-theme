import { fit, surface, type Rect } from './api'
import { gold, jade, leaf, sparkle, stroke, thread } from './brush'
import type { Sample } from '../../src/themeInteraction/pointerPath'

export function traces(host: HTMLElement, gentle: boolean) {
  const c = surface(host, 'willow-trail')
  const marks = surface(host, 'willow-selection')
  const points: (Sample & { index: number; dragging: boolean })[] = []
  let frame = 0
  let serial = 0

  function draw(time: number) {
    frame = 0
    while (points.length && time - points[0].time > (points[0].dragging ? 880 : 510)) points.shift()
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (!points.length) return
    c.save()
    c.globalAlpha = gentle ? .55 : .85
    for (const [i, p] of points.entries()) {
      const prev = points[i - 1]
      const age = Math.max(0, (time - p.time) / (p.dragging ? 880 : 510))
      const a = prev ? Math.atan2(p.y - prev.y, p.x - prev.x) : -.6
      const y = p.y + 26 * age ** 2
      c.globalAlpha = (gentle ? .51 : .88) * (1 - age)
      if (prev && p.time - prev.time < 86 && Math.hypot(p.x - prev.x, p.y - prev.y) < 98) {
        c.beginPath()
        c.moveTo(prev.x, prev.y + 26 * age ** 2)
        c.lineTo(p.x, y)
        thread(c, p.dragging ? gold : jade, (p.dragging ? 3.3 : 1.8) * (1 - age) + .2)
      }
      if (p.index % 3 === 0 || !prev) {
        leaf(c, p.x, y, a + Math.PI + (p.index % 2 ? .53 : -.53) + age, p.dragging ? 31 : 20, p.index % 2 === 0)
      }
      if (p.index % 4 === 0 || i === points.length - 1) sparkle(c, p.x, y, 9)
    }
    c.restore()
    frame = requestAnimationFrame(draw)
  }

  function select(rows: Rect[]) {
    marks.clearRect(0, 0, innerWidth, innerHeight)
    for (const [x, y, w, h] of rows) {
      if (w < 4 || h < 6 || h > 92 || y + h < 0 || y >= innerHeight) continue
      const end = y + h + 1
      marks.beginPath()
      marks.moveTo(x, end)
      marks.quadraticCurveTo(x + w * .5, end + 2, x + w, end)
      stroke(marks, '#409369b0', 1.5)
      if (w > 34) leaf(marks, x + w, end, Math.PI + .3, 16, true)
    }
  }

  function clear() {
    points.length = 0
    cancelAnimationFrame(frame)
    frame = 0
    c.clearRect(0, 0, innerWidth, innerHeight)
    select([])
  }
  window.addEventListener('resize', () => {
    fit(c)
    fit(marks)
    clear()
  })
  return {
    select, clear,
    add(p: Sample, dragging: boolean) {
      const last = points.at(-1)
      if (last && Math.hypot(p.x - last.x, p.y - last.y) < 4) return
      points.push({ ...p, index: serial++, dragging })
      if (points.length > 66) points.shift()
      if (!frame) frame = requestAnimationFrame(draw)
    }
  }
}
