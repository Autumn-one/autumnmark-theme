import { responseCanvas } from '../../src/themeInteraction/canvas'
import type { Action, Cast } from './api'
import { paint } from './arts'
import { clamp, gold, rise, star, type Pen } from './drawing'

const durations: Record<Action, number> = {
  clockwise: 2290, counterclockwise: 2420, click: 680, context: 1190, middle: 1760,
  charge: 11000, release: 1470, arrival: 1460, departure: 1330, double: 790,
  combo: 1170, move: 540, wheel: 820, dwell: 1260, flick: 640, stroke: 770,
  selection: 790, input: 540, task: 1110, save: 1210, milestone: 2120, focus: 1650,
  all: 1780, king: 1680, sea: 2060, altar: 1720, adversary: 1570, turn: 1780, offering: 1790, home: 1980
}

function selection(c: Pen, { rows }: Cast, t: number) {
  if (!rows) return
  for (const [x, y, w, h] of rows) {
    const r = w * rise(t * 1.65)
    const end = y + h
    const color = c.createLinearGradient(x, end, x + w, end)
    color.addColorStop(0, '#12686300')
    color.addColorStop(.5, '#27b9a9')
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
    const extent = cast.rows ? Math.max(innerWidth, innerHeight) : cast.radius * 2.55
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
      if (t >= 1) {
        this.stop(kind)
        continue
      }
      pen.clearRect(0, 0, width, height)
      pen.save()
      pen.globalAlpha = (this.full ? 1 : .8) * (1 - clamp((t - .58) / .42) ** 1.4)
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
