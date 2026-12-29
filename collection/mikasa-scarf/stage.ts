import { api, resize, surface, type Point, type Cue } from './api'
import { clamp } from './drawing'
import { arts, trailInk, draw, type Art } from './techniques'
import type { Sample } from '../../src/themeInteraction/pointerPath'

interface Cast {
  at: Point
  art: Art
  kind: string
  size?: number
  angle?: number
  direction?: string
  cue?: Cue
  delay?: number
}

export function stage() {
  const full = api.settings.level === 'full'
  const pane = document.createElement('div')
  pane.id = 'pane'
  pane.style.cssText = 'position:absolute;inset:0;pointer-events:none'
  document.body.append(pane)
  const ink = surface('thread', pane)
  const visible = new Map<string, { stop: () => void; resize: () => void }>()
  let trail: Sample[] = []
  let motion = 0
  let drag = false

  function cancel(kind: string) {
    visible.get(kind)?.stop()
  }

  function clearTrail() {
    if (!motion && !trail.length) return
    cancelAnimationFrame(motion)
    motion = 0
    trail = []
    ink.clearRect(0, 0, innerWidth, innerHeight)
  }

  function clear() {
    clearTrail()
    for (const layer of visible.values()) layer.stop()
  }

  function resizePane() {
    // The tab strip can appear after a document transition has begun.
    for (const [kind, layer] of visible) {
      if (kind.startsWith('document-')) layer.resize()
      else layer.stop()
    }
    clearTrail()
    resize(ink, innerWidth, innerHeight, 1150000)
  }

  function paintTrail(now: number) {
    motion = 0
    const life = drag ? 340 : 255
    trail = trail.filter(point => point.time > now - life)
    ink.clearRect(0, 0, innerWidth, innerHeight)
    const last = trail.at(-1)
    if (!last) return
    ink.save()
    ink.globalAlpha = (full ? .91 : .59) * clamp(1 - (now - last.time) / life)
    trailInk(ink, trail, now / 1000, drag)
    ink.restore()
    motion = requestAnimationFrame(paintTrail)
  }

  function move(p: Sample, held: boolean) {
    drag = held
    trail.push(p)
    if (trail.length > 28) trail.shift()
    if (!motion) motion = requestAnimationFrame(paintTrail)
  }

  function play({ at, art, kind, size = 1, angle = 0, direction, cue, delay = 0 }: Cast) {
    if (kind.startsWith('document-')) cancel(kind)
    else {
      if (['dwell', 'arrival', 'departure', 'flick', 'wheel'].includes(kind) &&
        ['circle', 'release', 'middle', 'charge', 'scene'].some(key => visible.has(key))) return
      for (const key of visible.keys()) {
        if (kind === 'flick' && key === 'arrival') continue
        if (!key.startsWith('document-')) cancel(key)
      }
    }
    const c = surface('theme-response scout', pane)
    c.canvas.dataset.response = kind
    c.canvas.dataset.technique = art
    if (direction) c.canvas.dataset.direction = direction
    const start = performance.now() + delay
    let scale = 1
    function fit() {
      resize(c, innerWidth, innerHeight, full ? 1920000 : 1120000)
      scale = size * (full ? 1 : .73) * Math.min(1.16, Math.max(.55, Math.min(innerWidth, innerHeight) / 584))
      if (kind.startsWith('document-')) at = { x: innerWidth * .5, y: innerHeight * .47 }
    }
    fit()
    const held = art === 'windup'
    const duration = arts[art][2]
    let frame = 0
    function stop() {
      cancelAnimationFrame(frame)
      visible.delete(kind)
      c.canvas.remove()
    }
    function update(now: number) {
      const elapsed = now - start
      if (elapsed >= duration && !held) {
        stop()
        return
      }
      if (elapsed >= 0) {
        const p = elapsed / duration
        const t = held && p > 1 ? .96 + .04 * Math.cos(p * 7 - 7) : p
        c.clearRect(0, 0, innerWidth, innerHeight)
        c.save()
        c.translate(at.x, at.y)
        c.rotate(angle)
        c.scale(scale, scale)
        const alpha = held ? 1 : clamp((1 - t) * 3.7)
        c.globalAlpha = (full ? .97 : .72) * alpha
        draw(c, art, t)
        c.restore()
      }
      frame = requestAnimationFrame(update)
    }
    visible.set(kind, { stop, resize: fit })
    frame = requestAnimationFrame(update)
    if (cue) api.send('cue', cue)
  }

  resizePane()
  addEventListener('resize', resizePane)
  return { play, move, cancel, clear, clearTrail, has: (name: string) => visible.has(name) }
}
