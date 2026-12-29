import { responseCanvas } from '../../src/themeInteraction/canvas'
import { clamp, type Pen } from './api'
import { draw, underline } from './arts'
import { effects, type Action, type Cast } from './techniques'

export function render(c: Pen, kind: Action, position: Cast, elapsed: number, level = 1) {
  const held = kind === 'charge'
  const t = held ? elapsed / 1000 : clamp(elapsed / effects[kind][0])
  c.save()
  c.lineCap = c.lineJoin = 'round'
  c.globalAlpha = level * (held ? 1 : 1 - clamp((t - .66) / .34) ** 1.45)
  if (position.rows) underline(c, position.rows, t)
  else {
    c.translate(position.x, position.y)
    const size = level * position.radius / 100
    c.scale(size, size)
    draw(c, kind, t, position)
  }
  c.restore()
}

interface Run {
  pen: Pen
  cast: Cast
  start?: number
  left: number
  top: number
  width: number
  height: number
}

export class Stage {
  private readonly live = new Map<Action, Run>()
  private frame = 0

  constructor(private full: boolean) {}

  has(kind: Action) {
    return this.live.has(kind)
  }

  stop(...kinds: Action[]) {
    for (const kind of kinds) {
      this.live.get(kind)?.pen.canvas.remove()
      this.live.delete(kind)
    }
  }

  clear() {
    cancelAnimationFrame(this.frame)
    this.frame = 0
    this.stop(...this.live.keys())
  }

  show(kind: Action, cast: Cast, start?: number) {
    if (kind === 'clockwise' || kind === 'counterclockwise') this.stop('clockwise', 'counterclockwise', 'flick', 'dwell')
    if (kind === 'salvo' || kind === 'release') this.stop('salvo', 'release', 'click')
    this.stop(kind)
    const oldest = this.live.keys().next().value
    if (oldest && this.live.size >= 5) this.stop(oldest)
    // Trim to the viewport, keeping the gesture origin in pane coordinates.
    const extent = cast.rows ? Math.max(innerWidth, innerHeight) : cast.radius * 1.56
    const left = Math.max(0, Math.floor(cast.x - extent))
    const top = Math.max(0, Math.floor(cast.y - extent))
    const width = Math.ceil(Math.min(innerWidth, cast.x + extent) - left)
    const height = Math.ceil(Math.min(innerHeight, cast.y + extent) - top)
    if (width <= 0 || height <= 0) return
    const pen = responseCanvas(width, height, kind, this.full ? 1440000 : 750000)
    if (!pen) return
    pen.canvas.style.left = left + 'px'
    pen.canvas.style.top = top + 'px'
    pen.translate(-left, -top)
    this.live.set(kind, { pen, cast, start, left, top, width, height })
    if (!this.frame) this.frame = requestAnimationFrame(this.tick)
  }

  private tick = (now: number) => {
    this.frame = 0
    for (const [kind, run] of this.live) {
      run.start ??= now
      const elapsed = Math.max(0, now - run.start)
      if (kind !== 'charge' && elapsed >= effects[kind][0]) {
        this.stop(kind)
        continue
      }
      const { pen, cast, left, top, width, height } = run
      pen.clearRect(left, top, width, height)
      render(pen, kind, cast, elapsed, this.full ? 1 : .8)
    }
    if (this.live.size) this.frame = requestAnimationFrame(this.tick)
  }
}
