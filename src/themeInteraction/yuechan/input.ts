import { circleIn, distance, flickFrom, nextCombo, type Sample } from '../pointerPath'
import { responseCanvas, type Point } from '../canvas'
import { clamp } from './light'
import { duration, holdDelay, paint, type Cast, type Effect, type Rect } from './techniques'

interface Input extends Point {
  name: string
  device: string
  buttons: number
  button: number
  detail: number
  modified: boolean
  shift: boolean
  active: boolean
  dx: number
  dy: number
  kind?: string
  checked?: boolean
  box?: Rect
}
type Layout = { editorWidth: string; headings: { art: Rect; slot: number }[] }
type Message =
  | { type: 'event'; value: Input }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'layout'; value: Layout }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'selection'; value: { collapsed: boolean; rows: Rect[] } }
  | { type: 'celebrate'; value: 'save' | 'milestone' }
  | { type: 'scroll' | 'blur' | 'focus' }
export interface Plugin {
  locale: string
  layer: 'background' | 'motion' | 'gallery' | 'interaction'
  media: Record<string, string>
  slot?: number
  settings: Partial<Record<Effect | 'writing' | 'pause' | 'reduce', boolean>> & {
    level: 'full' | 'gentle' | 'off'
    themeMotion: 'full' | 'gentle'
  }
  listen: (fn: (data: Message) => void) => void
  send: (type: 'cue' | 'close', cue?: string) => void
}

export const circleWindow = 3600
export function sample(path: Sample[], point: Sample) {
  const last = path.at(-1)
  if (last && distance(last, point) < 2) return
  if (last && point.time - last.time > 600) path.length = 0
  path.push(point)
  while (path.length > 320 || point.time - path[0].time > circleWindow) path.shift()
}

export function interaction(api: Plugin, pane: HTMLElement) {
  const settings = api.settings
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const scale = settings.level === 'full' ? 1 : 0.82
  const live = new Map<Effect, { pen: CanvasRenderingContext2D; data: Cast; start: number }>()
  const path: Sample[] = []
  let active = true
  let composing = false
  let selected = false
  let headings: Layout['headings'] = []
  let caret: Rect | undefined
  let pressed: Sample | undefined
  let moved = false
  let consumed = false
  let hold = 0
  let idle = 0
  let arrival = 0
  let frame = 0
  let muteUntil = 0
  let nextFlick = 0
  let nextLoop = 0
  let lastMiddle = -Infinity
  let combo: ReturnType<typeof nextCombo> | undefined
  const available = () => active && !document.hidden && !composing && settings.level !== 'off' &&
    !(settings.reduce && reduced.matches)
  const allowed = () => available() && performance.now() >= muteUntil
  const epic = () => live.has('circle') || live.has('reverseCircle') || live.has('middle') || live.has('release')
  const center = () => ({ x: innerWidth / 2, y: innerHeight / 2 })

  function stop(...kinds: Effect[]) {
    for (const kind of kinds) {
      live.get(kind)?.pen.canvas.remove()
      live.delete(kind)
    }
  }

  function animate(now: number) {
    frame = 0
    for (const [kind, effect] of live) {
      const { pen, start, data } = effect
      const age = Math.max(0, now - start)
      const t = clamp(age / duration[kind])
      if (t >= 1 && kind !== 'charge') {
        stop(kind)
        continue
      }
      pen.clearRect(0, 0, innerWidth, innerHeight)
      pen.save()
      if (kind === 'charge') data.angle = age / 330
      paint(pen, kind, data, innerWidth, innerHeight, t, scale)
      pen.restore()
    }
    if (live.size) frame = requestAnimationFrame(animate)
  }

  function play(kind: Effect, data: Cast, cue?: string) {
    if (!available() || !innerWidth || !innerHeight) return
    if (kind === 'circle' || kind === 'reverseCircle' || kind === 'middle' || kind === 'release') {
      stop('circle', 'reverseCircle', 'middle', 'release', 'flick', 'dwell', 'stroke', 'hover', 'arrival', 'departure')
    }
    const current = live.get(kind)
    const now = performance.now()
    if (current) {
      current.data = data
      if (kind !== 'wheel') current.start = now
      else if (now - current.start > 640) current.start = now - 180
    } else {
      const pen = responseCanvas(innerWidth, innerHeight, kind, 2_100_000, pane)
      if (!pen) return
      pen.canvas.style.opacity = String(scale)
      live.set(kind, { pen, start: now, data })
    }
    if (!frame) frame = requestAnimationFrame(animate)
    if (cue && (!current || kind !== 'wheel')) api.send('cue', cue)
  }

  function cancelPress() {
    clearTimeout(hold)
    pressed = undefined
    moved = false
    stop('charge', 'stroke')
  }

  function forgetPointer() {
    cancelPress()
    clearTimeout(idle)
    path.length = 0
    combo = undefined
    stop('hover', 'flick', 'dwell')
  }

  function reset() {
    clearTimeout(arrival)
    forgetPointer()
    stop(...live.keys())
    cancelAnimationFrame(frame)
    frame = 0
    nextFlick = nextLoop = 0
    consumed = false
    composing = selected = false
    caret = undefined
  }

  function enter() {
    clearTimeout(arrival)
    if (settings.arrival && allowed() && !epic()) play('arrival', center())
  }

  function move(point: Sample, event: Input) {
    if (event.buttons > 1) return
    if (pressed && !event.buttons) cancelPress()
    if (pressed && !moved) {
      if (distance(point, pressed) < 6) return
      moved = consumed = true
      clearTimeout(hold)
      stop('charge')
    }
    sample(path, point)
    if (settings.circle && point.time >= nextLoop) {
      const loop = circleIn(path, true, circleWindow)
      if (loop) {
        if (pressed) consumed = true
        forgetPointer()
        nextLoop = point.time + 420
        play(loop.spin > 0 ? 'circle' : 'reverseCircle', { ...loop, loop }, 'circle')
        return
      }
    }
    if (epic()) return
    if (event.buttons === 1) {
      if (settings.stroke && pressed) play('stroke', { ...point, path: path.slice(-66) })
      return
    }
    const fast = settings.flick && point.time >= nextFlick ? flickFrom(path) : undefined
    if (fast) {
      nextFlick = point.time + 520
      play('flick', { ...point, angle: Math.atan2(point.y - fast.y, point.x - fast.x) })
    }
    if (settings.hover) {
      play('hover', { ...point, path: path.slice(-42).filter(p => point.time - p.time < 360) })
    }
    if (settings.dwell) {
      clearTimeout(idle)
      stop('dwell')
      idle = window.setTimeout(() => {
        if (allowed() && !pressed && !epic()) play('dwell', point)
      }, 1900)
    }
  }

  function pointer(event: Input) {
    const { name, button, buttons, detail, x, y } = event
    const point = { x, y, time: performance.now() }
    if (name === 'pointercancel' || name === 'dragstart' || event.modified || event.shift) {
      forgetPointer()
      return
    }
    if (name === 'pointerleave') {
      forgetPointer()
      clearTimeout(arrival)
      stop('arrival')
      if (settings.departure && allowed()) play('departure', point)
      return
    }
    if (name === 'pointerenter') {
      stop('departure')
      enter()
      return
    }
    if (!allowed()) return
    if (name === 'wheel') {
      forgetPointer()
      if (settings.wheel && (event.dx || event.dy)) {
        const direction = Math.sign(Math.abs(event.dy) >= Math.abs(event.dx) ? event.dy : event.dx)
        play('wheel', { ...point, power: -direction }, 'wheel')
      }
      return
    }
    if (name === 'contextmenu') {
      forgetPointer()
      if (settings.click) play('context', point, 'tap')
      return
    }
    if (name === 'pointermove') {
      if (event.device !== 'touch') move(point, event)
      return
    }
    if ((button === 1 || buttons === 4) && (name === 'pointerdown' || name === 'auxclick')) {
      forgetPointer()
      if (settings.middle && (name === 'pointerdown' || point.time - lastMiddle > 650)) {
        lastMiddle = point.time
        play('middle', point, 'middle')
      }
      return
    }
    if (button !== 0) return
    if (name === 'pointerdown') {
      cancelPress()
      clearTimeout(idle)
      stop('dwell')
      path.length = 0
      consumed = false
      if (event.kind === 'INPUT') return
      pressed = point
      sample(path, point)
      if (settings.charge) {
        hold = window.setTimeout(() => {
          if (pressed && allowed() && !selected) play('charge', point)
        }, holdDelay)
      }
    } else if (name === 'pointerup' && pressed) {
      const age = point.time - pressed.time - holdDelay
      const charged = settings.charge && age >= 0 && !moved && !selected && distance(point, pressed) < 6
      cancelPress()
      path.length = 0
      if (charged) {
        consumed = true
        play('release', { ...point, power: clamp(age / duration.charge) }, 'scene')
      }
    } else if (name === 'click' && !consumed && event.kind !== 'INPUT') {
      const cover = headings.find(({ art: [left, top, w, h] }) =>
        x >= left && x <= left + w && y >= top && y <= top + h)
      combo = nextCombo(combo, point)
      if (settings.scene && cover) play('scene', { ...point, slot: cover.slot }, 'scene')
      else if (settings.combo && combo.count === 3) play('combo', point, 'scene')
      else if (settings.click && detail <= 1 && !selected) play('click', point, 'tap')
    } else if (name === 'change' && event.checked && settings.writing && event.kind === 'INPUT') {
      play('reward', event.box ? { x: event.box[0] + 8, y: event.box[1] + 8 } : point, 'task')
    }
  }

  api.listen(message => {
    switch (message.type) {
      case 'layout':
        headings = message.value.headings
        break
      case 'active':
        active = message.value === true
        if (!active) reset()
        break
      case 'document':
        reset()
        muteUntil = 0
        if (message.value.previous && settings.departure) {
          play('departure', center())
          arrival = window.setTimeout(enter, 880)
        } else enter()
        break
      case 'blur':
      case 'focus':
        forgetPointer()
        break
      case 'scroll':
        clearTimeout(idle)
        stop('selection', 'dwell')
        break
      case 'selection':
        selected = !message.value.collapsed
        caret = message.value.rows.at(-1)
        if (settings.selection && selected && !epic() && allowed()) {
          play('selection', { ...center(), rows: message.value.rows })
        }
        break
      case 'celebrate':
        if (settings.writing) play(message.value === 'save' ? 'save' : 'reward', center(), message.value)
        break
      case 'event': {
        const event = message.value
        if (event.name === 'compositionstart') {
          forgetPointer()
          composing = true
        } else if (event.name === 'compositionend' || event.name === 'input' || event.name === 'beforeinput') {
          if (event.name === 'compositionend') composing = false
          if (settings.pause) {
            forgetPointer()
            muteUntil = performance.now() + 1500
          } else if (event.name !== 'beforeinput' && settings.writing && caret && !selected) {
            play('type', { x: caret[0], y: caret[1] })
          }
        } else pointer(event)
        break
      }
    }
  })
  window.addEventListener('resize', reset)
  document.addEventListener('visibilitychange', reset)
  if (settings.reduce) reduced.addEventListener('change', reset)
}
