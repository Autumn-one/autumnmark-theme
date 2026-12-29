import { responseCanvas } from '../../src/themeInteraction/canvas'
import type { Action, Cast } from './api'
import { paint } from './arts'
import { clamp, gold, rise, star, type Pen } from './drawing'

const durations: Record<Action, number> = {
  clockwise: 2580, counterclockwise: 2690, click: 620, context: 1340, middle: 1820,
  charge: 3200, release: 1580, arrival: 1490, departure: 1170, double: 820,
  combo: 1190, move: 1080, wheel: 720, dwell: 1230, flick: 675, stroke: 770,
  selection: 775, input: 520, task: 1090, save: 1270, milestone: 2110, focus: 1610,
  all: 1820, vow: 1690, listen: 1780, cut: 1510, moon: 2030, reveal: 1850, union: 2210
}

function selection(c: Pen, { rows }: Cast, t: number) {
  if (!rows) return
  for (const [x, y, w, h] of rows) {
    const r = w * rise(t * 1.65)
    const end = y + h
    const color = c.createLinearGradient(x, end, x + w, end)
    color.addColorStop(0, '#1676af00')
    color.addColorStop(.5, '#179fdd')
    color.addColorStop(1, gold)
    c.fillStyle = color
    c.fillRect(x, end - 2, r, 2)
    star(c, x + r, end, 8, gold)
  }
}

export class Stage {
  private readonly runs = new Map<Action, { pen: Pen; start?: number; cast: Cast; left: number; top: number; width: number; height: number }>()
  private frame = 0

  constructor(private full = true, private host = document.body) {}

  stop(kind: Action) {
    this.runs.get(kind)?.pen.canvas.remove()
    this.runs.delete(kind)
  }

  clear() {
    cancelAnimationFrame(this.frame)
    this.frame = 0
    for (const kind of this.runs.keys()) this.stop(kind)
  }

  show(kind: Action, cast: Cast) {
    if (!innerWidth || !innerHeight) return
    if (kind === 'clockwise' || kind === 'counterclockwise') {
      this.stop('clockwise')
      this.stop('counterclockwise')
      this.stop('flick')
    }
    this.stop(kind)
    const oldest = this.runs.keys().next().value
    if (this.runs.size >= 5 && oldest) this.stop(oldest)
    const extent = cast.rows ? Math.max(innerWidth, innerHeight) : cast.radius * 2.16
    const left = Math.max(0, Math.floor(cast.x - extent))
    const top = Math.max(0, Math.floor(cast.y - extent))
    const width = Math.ceil(Math.min(innerWidth, cast.x + extent) - left)
    const height = Math.ceil(Math.min(innerHeight, cast.y + extent) - top)
    if (width <= 0 || height <= 0) return
    const pen = responseCanvas(width, height, kind, this.full ? 1650000 : 850000, this.host)
    if (!pen) return
    Object.assign(pen.canvas.style, { left: left + 'px', top: top + 'px' })
    pen.lineCap = 'round'
    pen.lineJoin = 'round'
    this.runs.set(kind, { pen, cast, left, top, width, height })
    if (!this.frame) this.frame = requestAnimationFrame(this.tick)
  }

  private tick = (now: number) => {
    this.frame = 0
    for (const [kind, run] of this.runs) {
      const { pen, cast, left, top, width, height } = run
      run.start ??= now
      const elapsed = now - run.start
      const t = elapsed / durations[kind]
      if (t >= 1 && (kind !== 'charge' || this.host !== document.body)) {
        this.stop(kind)
        continue
      }
      pen.clearRect(0, 0, width, height)
      pen.save()
      const fade = kind === 'charge' && this.host === document.body ? 1 : 1 - clamp((t - .66) / .34) ** 1.4
      pen.globalAlpha = (this.full ? 1 : .83) * fade
      pen.translate(-left, -top)
      if (cast.rows) selection(pen, cast, t)
      else {
        pen.translate(cast.x, cast.y)
        const scale = (this.full ? 1 : .8) * cast.radius / 100
        pen.scale(scale, scale)
        paint(pen, kind, kind === 'charge' ? elapsed / 1000 : t, cast)
      }
      pen.restore()
    }
    if (this.runs.size) this.frame = requestAnimationFrame(this.tick)
  }
}
